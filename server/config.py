"""Model paths and server configuration."""

from pathlib import Path

PROJECT_ROOT = Path.home() / "Downloads" / "CodeProject"

# Aperture — 74M text DFM with tool calls + recursive reasoning
APERTURE_PROJECT = PROJECT_ROOT / "Aperture"
APERTURE_CHECKPOINT = APERTURE_PROJECT / "checkpoints" / "2026-03-06-aperture-74m-recurse-final.pt"

# Meridian — 50M text DFM for Apple Silicon
MERIDIAN_PROJECT = PROJECT_ROOT / "Meridian"
MERIDIAN_CHECKPOINT = MERIDIAN_PROJECT / "checkpoints" / "meridian-50m-sgr" / "meridian-50m-sgr-sgr-step_22500.pt"

# Dantian — 80M image generation
DANTIAN_PROJECT = PROJECT_ROOT / "Dantian"
DANTIAN_CHECKPOINT = DANTIAN_PROJECT / "checkpoints" / "dantian-80m-face-swap" / "dantian-80m-face-swap-sgr-sgr-step_15000.pt"

# Server
HOST = "127.0.0.1"
PORT = 8420
CORS_ORIGINS = ["http://localhost:5173", "http://localhost:5174", "http://localhost:4173"]
