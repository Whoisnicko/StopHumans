"""Encode actual browser-rendered atlas frames with their native frame timing."""
import json
from pathlib import Path
from PIL import Image
p=Path("b52o-motion")
for name in ("walk","attack","death"):
    durations=json.loads((p/f"{name}.json").read_text())
    frames=[Image.open(f).convert("RGB") for f in sorted(p.glob(f"{name}-*.png"))]
    assert len(frames)==len(durations) and all(d>0 for d in durations)
    # Hold the terminal pose briefly before replaying one-shot actions.
    durations[-1]+=500 if name!="walk" else 0
    frames[0].save(f"human-b52o-{name}.gif",save_all=True,append_images=frames[1:],duration=durations,loop=0,disposal=2,optimize=False)
