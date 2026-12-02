#!/usr/bin/env python3
"""Reproducibly build standalone CARDIA v9 from reviewed v8 plus presentation adapters.

Native physiology, original A/B state and Clinical review gate live in the v8
baseline; this build never substitutes its scripts or data.
"""
from pathlib import Path

root = Path(__file__).resolve().parents[1]
old = root / "prototypes" / "cardia-v8" / "index.html"
folder = root / "prototypes" / "cardia-v9"
base = old.read_text(encoding="utf-8")
if base.count('data-cardia-target="v8"') != 1:
    raise RuntimeError("Expected boot-gated v8 review HTML")
base = base.replace('data-cardia-target="v8"', 'data-cardia-target="v9"', 1)
css = (folder / "cardia-v9.css").read_text(encoding="utf-8")
js = (folder / "cardia-v9.js").read_text(encoding="utf-8")
if base.count("</head>") != 1 or base.count("</body>") != 1:
    raise RuntimeError("Unexpected baseline HTML structure")
if 'data-cardia-v9="true"' in base:
    raise RuntimeError("v9 adapter already present in baseline")
if "CardiaV8" not in base or "CardiaV7" not in base:
    raise RuntimeError("Reviewed v7/v8 baseline scripts missing")
html = base.replace(
    "</head>", '<style data-cardia-v9="true">\n' + css + '\n</style>\n</head>', 1
).replace(
    "</body>", '<script data-cardia-v9="true">\n' + js.replace('</script', '<\\/script') + '\n</script>\n</body>', 1
)
out = folder / "index.html"
out.write_text(html, encoding="utf-8")
print("CARDIA v9 single HTML:", out.relative_to(root), out.stat().st_size, "bytes")
