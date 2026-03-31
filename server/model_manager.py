"""Lazy model loader — loads one model at a time, unloads previous to save memory."""

import sys
import gc
import time
import torch
from pathlib import Path
from typing import Optional

from server.config import (
    APERTURE_PROJECT, APERTURE_CHECKPOINT,
    MERIDIAN_PROJECT, MERIDIAN_CHECKPOINT,
    DANTIAN_PROJECT, DANTIAN_CHECKPOINT,
)


def _get_device() -> torch.device:
    if torch.backends.mps.is_available():
        return torch.device("mps")
    if torch.cuda.is_available():
        return torch.device("cuda")
    return torch.device("cpu")


class ModelManager:
    """Manages lazy loading/unloading of models. Only one model loaded at a time."""

    def __init__(self):
        self.device = _get_device()
        self.active_model: Optional[str] = None
        self._aperture = None
        self._meridian = None
        self._dantian = None
        self._tokenizer = None
        self._aperture_pipeline = None
        self._dantian_config = None

    def _unload_all(self):
        self._aperture = None
        self._meridian = None
        self._dantian = None
        self._tokenizer = None
        self._aperture_pipeline = None
        self._dantian_config = None
        self.active_model = None
        gc.collect()
        if torch.backends.mps.is_available():
            torch.mps.empty_cache()

    def _add_to_path(self, project: Path):
        p = str(project)
        if p not in sys.path:
            sys.path.insert(0, p)

    def load_aperture(self):
        if self.active_model == "aperture":
            return
        self._unload_all()
        self._add_to_path(APERTURE_PROJECT)

        from config import ModelConfig
        from core.model import DiffusionTransformerLM
        from core.flow_matching import get_scheduler
        from core.tokenizer_setup import load_tokenizer
        from tools.registry import ToolRegistry
        from rlm.engine import RLMEngine
        from orchestrator.pipeline import Pipeline

        tokenizer = load_tokenizer()
        config = ModelConfig()
        config.total_vocab_size = len(tokenizer)

        model = DiffusionTransformerLM(config).to(self.device)
        ckpt = torch.load(str(APERTURE_CHECKPOINT), map_location="cpu", weights_only=False)
        state = ckpt.get("model_state_dict", ckpt)
        model.load_state_dict(state, strict=False)
        model.eval()

        scheduler = get_scheduler("polynomial", n=2.0)
        tool_registry = ToolRegistry()
        rlm_engine = RLMEngine(
            model=model,
            tokenizer=tokenizer,
            scheduler=scheduler,
            tool_registry=tool_registry,
            device=self.device,
        )
        pipeline = Pipeline(
            model=model,
            tokenizer=tokenizer,
            rlm_engine=rlm_engine,
            tool_registry=tool_registry,
        )

        self._aperture = model
        self._tokenizer = tokenizer
        self._aperture_pipeline = pipeline
        self.active_model = "aperture"

    def load_meridian(self):
        if self.active_model == "meridian":
            return
        self._unload_all()
        self._add_to_path(MERIDIAN_PROJECT)

        from config import ModelConfig, load_config
        from core.model import DiffusionTransformerLM
        from core.flow_matching import generate, get_scheduler
        from core.tokenizer_setup import load_tokenizer
        from training.utils import load_checkpoint

        tokenizer = load_tokenizer()
        config = ModelConfig()
        config.total_vocab_size = len(tokenizer)

        model = DiffusionTransformerLM(config).to(self.device)
        load_checkpoint(str(MERIDIAN_CHECKPOINT), model)
        model.eval()

        self._meridian = model
        self._tokenizer = tokenizer
        self.active_model = "meridian"

    def load_dantian(self):
        if self.active_model == "dantian":
            return
        self._unload_all()
        self._add_to_path(DANTIAN_PROJECT)

        from config import load_config
        from core.model import VisionFlowTransformer
        from core.hypersphere import normalize_all_weights

        # Find config yaml next to checkpoint
        config_dir = DANTIAN_PROJECT / "configs" / "dantian" / "face_swap"
        config_path = config_dir / "80m-sgr.yaml"
        if not config_path.exists():
            # Fallback: try to find any yaml
            yamls = list(config_dir.glob("*.yaml"))
            config_path = yamls[0] if yamls else None

        if config_path:
            config = load_config(str(config_path))
        else:
            from config import VisionModelConfig
            config = VisionModelConfig()

        model = VisionFlowTransformer(config).to(self.device)
        ckpt = torch.load(str(DANTIAN_CHECKPOINT), map_location="cpu", weights_only=False)
        model.load_state_dict(ckpt["model_state_dict"], strict=False)

        if config.normalization_type == "hypersphere":
            normalize_all_weights(model)

        model.eval()

        self._dantian = model
        self._dantian_config = config
        self.active_model = "dantian"

    def generate_aperture(self, query: str, max_depth: int = 3, tools_enabled: bool = True, num_steps: int = 50, on_event=None):
        """Generate text with Aperture. Returns dict with content, tool_calls, thinking, tokens."""
        self.load_aperture()

        start = time.time()
        result = self._aperture_pipeline.run(
            query,
            max_depth=max_depth,
            num_steps=num_steps,
            on_event=on_event,
        )
        elapsed = time.time() - start

        # Count tokens in output
        tokens = len(self._tokenizer.encode(result.get("output", "")))

        return {
            "content": result.get("output", ""),
            "thinking": result.get("thinking", ""),
            "tool_calls": result.get("tool_calls", []),
            "tokens": tokens,
            "duration_ms": int(elapsed * 1000),
        }

    def generate_meridian(self, query: str, num_steps: int = 50, on_event=None):
        """Generate text with Meridian. Returns dict with content, tokens."""
        self.load_meridian()
        self._add_to_path(MERIDIAN_PROJECT)

        from core.flow_matching import generate, get_scheduler

        start = time.time()
        tokenizer = self._tokenizer

        prompt_ids = tokenizer.encode(query, return_tensors="pt").to(self.device)
        scheduler = get_scheduler("polynomial", n=2.0)

        output_ids = generate(
            model=self._meridian,
            seq_length=512,
            vocab_size=len(tokenizer),
            num_steps=num_steps,
            scheduler=scheduler,
            temperature=0.8,
            top_k=50,
            top_p=0.9,
            device=self.device,
            prompt_ids=prompt_ids[0] if prompt_ids.dim() > 1 else prompt_ids,
            on_event=on_event,
        )

        text = tokenizer.decode(output_ids[0], skip_special_tokens=True)
        elapsed = time.time() - start
        tokens = int(output_ids.shape[-1])

        return {
            "content": text,
            "tokens": tokens,
            "duration_ms": int(elapsed * 1000),
        }

    def generate_dantian(self, prompt: str, num_steps: int = 100, num_images: int = 2, on_event=None):
        """Generate images with Dantian. Returns dict with image bytes list."""
        self.load_dantian()
        self._add_to_path(DANTIAN_PROJECT)

        import io
        import base64
        from core.sample import euler_sample, denormalize
        from PIL import Image

        start = time.time()

        images_tensor = euler_sample(
            model=self._dantian,
            num_images=num_images,
            num_steps=num_steps,
            config=self._dantian_config,
            device=self.device,
        )

        images_tensor = denormalize(images_tensor)
        elapsed = time.time() - start

        image_b64s = []
        for i in range(images_tensor.shape[0]):
            img = images_tensor[i].permute(1, 2, 0).cpu().numpy()
            img = (img * 255).clip(0, 255).astype("uint8")
            pil_img = Image.fromarray(img)
            # Upscale small images for display
            if pil_img.width < 256:
                pil_img = pil_img.resize((256, 256), Image.NEAREST)
            buf = io.BytesIO()
            pil_img.save(buf, format="PNG")
            image_b64s.append(base64.b64encode(buf.getvalue()).decode())

        return {
            "images": image_b64s,
            "duration_ms": int(elapsed * 1000),
        }


# Singleton
manager = ModelManager()
