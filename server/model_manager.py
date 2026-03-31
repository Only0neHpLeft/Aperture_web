"""Lazy model loader — loads one model at a time, unloads previous to save memory."""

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

    def load_aperture(self):
        if self.active_model == "aperture":
            return
        self._unload_all()

        from aperture.config import ModelConfig
        from aperture.core.model import DiffusionTransformerLM
        from aperture.core.tokenizer_setup import load_tokenizer
        from aperture.tools.registry import ToolRegistry
        from aperture.rlm.engine import RLMEngine
        from aperture.orchestrator.pipeline import Pipeline

        tokenizer = load_tokenizer()

        # Load checkpoint to get vocab size from saved weights
        ckpt = torch.load(str(APERTURE_CHECKPOINT), map_location="cpu", weights_only=False)
        state = ckpt.get("model_state_dict", ckpt)
        ckpt_vocab = state["embedding.embed.weight"].shape[0]

        config = ModelConfig()
        config.total_vocab_size = ckpt_vocab

        model = DiffusionTransformerLM(config)
        model.load_state_dict(state, strict=True)
        model = model.to(self.device)
        model.eval()

        tool_registry = ToolRegistry()
        rlm_engine = RLMEngine(
            model=model,
            tokenizer=tokenizer,
            tool_registry=tool_registry,
            config={"max_depth": 10, "num_steps": 50, "max_tokens": 512},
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

        from meridian.config import ModelConfig
        from meridian.core.model import DiffusionTransformerLM
        from meridian.core.tokenizer_setup import load_tokenizer

        tokenizer = load_tokenizer()

        ckpt = torch.load(str(MERIDIAN_CHECKPOINT), map_location="cpu", weights_only=False)
        state = ckpt.get("model_state_dict", ckpt)

        # Build config from checkpoint's stored yaml
        raw = ckpt.get("raw_yaml", {})
        config = ModelConfig()
        if isinstance(raw, dict) and "model" in raw:
            m = raw["model"]
            config.d_model = m.get("d_model", config.d_model)
            config.n_heads = m.get("n_heads", config.n_heads)
            config.d_ff = m.get("d_ff", config.d_ff)
            config.max_seq_len = m.get("max_seq_len", config.max_seq_len)
            config.embed_dim_small = m.get("embed_dim_small", config.embed_dim_small)
        config.total_vocab_size = state["embedding.embed.weight"].shape[0]

        model = DiffusionTransformerLM(config)
        model.load_state_dict(state, strict=False)
        model = model.to(self.device)
        model.eval()

        self._meridian = model
        self._tokenizer = tokenizer
        self.active_model = "meridian"

    def load_dantian(self):
        if self.active_model == "dantian":
            return
        self._unload_all()

        from dantian.config import load_config
        from dantian.core.model import VisionFlowTransformer
        from dantian.core.hypersphere import normalize_all_weights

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
            from dantian.config import VisionModelConfig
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
        """Generate text with Aperture. Returns dict with content, tokens."""
        self.load_aperture()

        # Update RLM engine settings
        self._aperture_pipeline.rlm_engine.max_depth = max_depth
        if on_event:
            self._aperture_pipeline._emit = on_event
            self._aperture_pipeline.rlm_engine._emit = on_event

        start = time.time()
        response = self._aperture_pipeline.run_turn(query)
        elapsed = time.time() - start

        tokens = len(self._tokenizer.encode(response))

        return {
            "content": response,
            "tokens": tokens,
            "duration_ms": int(elapsed * 1000),
        }

    def generate_meridian(self, query: str, num_steps: int = 50, on_event=None):
        """Generate text with Meridian. Returns dict with content, tokens."""
        self.load_meridian()

        from meridian.core.flow_matching import generate, get_scheduler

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

        import io
        import base64
        from dantian.core.sample import euler_sample, denormalize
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
