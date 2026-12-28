import os
import sys
from pathlib import Path

# Set before main is imported, so no real key is ever used in a test.
for name in (
    "ANTHROPIC_API_KEY", "UNSPLASH_ACCESS_KEY", "PEXELS_API_KEY",
    "ELEVENLABS_API_KEY", "PINTEREST_APP_ID", "PINTEREST_APP_SECRET",
):
    os.environ[name] = "test-only"

sys.path.insert(0, str(Path(__file__).resolve().parents[1]))
