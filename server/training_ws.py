"""WebSocket endpoint for live training metrics.

Watches a metrics JSON file written by the training loop and pushes
updates to all connected browser clients.
"""

import json
import os
import asyncio
from pathlib import Path

from fastapi import APIRouter, WebSocket, WebSocketDisconnect

router = APIRouter()

METRICS_FILE = Path("/tmp/meridian_live_metrics.json")
POLL_INTERVAL = 1.0  # seconds


@router.websocket("/ws/training")
async def training_ws(ws: WebSocket):
    await ws.accept()
    last_mtime: float = 0
    try:
        while True:
            try:
                mtime = METRICS_FILE.stat().st_mtime
                if mtime > last_mtime:
                    last_mtime = mtime
                    data = json.loads(METRICS_FILE.read_text())
                    await ws.send_json(data)
            except FileNotFoundError:
                if last_mtime != -1:
                    await ws.send_json({"active": False})
                    last_mtime = -1
            except json.JSONDecodeError:
                pass  # partial write, wait for next poll
            await asyncio.sleep(POLL_INTERVAL)
    except WebSocketDisconnect:
        pass
    except Exception:
        await ws.close()
