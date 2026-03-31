"""FastAPI inference server for Aperture models."""

import json
import asyncio
import traceback
from fastapi import FastAPI, Request
from fastapi.middleware.cors import CORSMiddleware
from fastapi.responses import StreamingResponse
from pydantic import BaseModel

from server.config import CORS_ORIGINS
from server.model_manager import manager

app = FastAPI(title="Aperture Inference")

app.add_middleware(
    CORSMiddleware,
    allow_origins=CORS_ORIGINS,
    allow_credentials=True,
    allow_methods=["*"],
    allow_headers=["*"],
)


class GenerateRequest(BaseModel):
    model: str  # "aperture" | "meridian" | "dantian"
    prompt: str
    num_steps: int = 50
    reasoning_depth: int = 3
    tools_enabled: bool = True
    num_images: int = 2


def sse_event(event: str, data: dict) -> str:
    return f"event: {event}\ndata: {json.dumps(data)}\n\n"


@app.get("/health")
def health():
    return {"ok": True, "active_model": manager.active_model, "device": str(manager.device)}


@app.post("/api/generate")
async def generate(req: GenerateRequest):
    """Stream generation events via SSE."""

    async def event_stream():
        try:
            yield sse_event("start", {"model": req.model})

            if req.model == "aperture":
                events: list[dict] = []

                def on_event(event_type: str, data: dict):
                    events.append({"type": event_type, **data})

                # Run in thread to avoid blocking
                result = await asyncio.to_thread(
                    manager.generate_aperture,
                    query=req.prompt,
                    max_depth=req.reasoning_depth,
                    tools_enabled=req.tools_enabled,
                    num_steps=req.num_steps,
                    on_event=on_event,
                )

                # Emit collected events
                for ev in events:
                    yield sse_event("event", ev)

                # Emit thinking if present
                if result.get("thinking"):
                    yield sse_event("thinking", {"content": result["thinking"]})

                # Emit tool calls
                for tc in result.get("tool_calls", []):
                    yield sse_event("tool_call", tc)

                # Final content
                yield sse_event("content", {
                    "text": result["content"],
                    "tokens": result["tokens"],
                    "duration_ms": result["duration_ms"],
                })

            elif req.model == "meridian":
                events: list[dict] = []

                def on_event(event_type: str, data: dict):
                    events.append({"type": event_type, **data})

                result = await asyncio.to_thread(
                    manager.generate_meridian,
                    query=req.prompt,
                    num_steps=req.num_steps,
                    on_event=on_event,
                )

                for ev in events:
                    yield sse_event("event", ev)

                yield sse_event("content", {
                    "text": result["content"],
                    "tokens": result["tokens"],
                    "duration_ms": result["duration_ms"],
                })

            elif req.model == "dantian":
                result = await asyncio.to_thread(
                    manager.generate_dantian,
                    prompt=req.prompt,
                    num_steps=req.num_steps,
                    num_images=req.num_images,
                )

                yield sse_event("images", {
                    "images": result["images"],  # base64 encoded PNGs
                    "duration_ms": result["duration_ms"],
                })

            else:
                yield sse_event("error", {"message": f"Unknown model: {req.model}"})

            yield sse_event("done", {})

        except Exception as e:
            traceback.print_exc()
            yield sse_event("error", {"message": str(e)})

    return StreamingResponse(
        event_stream(),
        media_type="text/event-stream",
        headers={"Cache-Control": "no-cache", "X-Accel-Buffering": "no"},
    )


@app.get("/api/models")
def list_models():
    return {
        "models": [
            {"id": "aperture", "name": "Aperture", "type": "text", "features": ["tools", "reasoning"]},
            {"id": "meridian", "name": "Meridian", "type": "text", "features": []},
            {"id": "dantian", "name": "Dantian", "type": "image", "features": ["face_synthesis"]},
        ],
        "active": manager.active_model,
    }
