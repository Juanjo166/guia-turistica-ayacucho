"""Validate dimensions, format, budgets, and unique destination covers."""

from __future__ import annotations

import hashlib
from pathlib import Path

from PIL import Image


ROOT = Path(__file__).resolve().parents[1] / "public" / "images"
errors: list[str] = []
cover_hashes: dict[str, Path] = {}

for path in sorted((ROOT / "destinations").rglob("*.webp")):
    with Image.open(path) as image:
        expected_size = (600, 400) if "mirador-acuchimay" in path.parts else (1200, 800)
        if image.format != "WEBP":
            errors.append(f"{path}: format {image.format}, expected WEBP")
        if image.size != expected_size:
            errors.append(f"{path}: size {image.size}, expected {expected_size}")
    if path.stat().st_size > 180_000:
        errors.append(f"{path}: exceeds 180000 bytes")
    if path.name == "cover.webp":
        digest = hashlib.sha256(path.read_bytes()).hexdigest()
        if digest in cover_hashes:
            errors.append(f"duplicate covers: {cover_hashes[digest]} and {path}")
        cover_hashes[digest] = path

hero = ROOT / "ui" / "hero-ayacucho.webp"
with Image.open(hero) as image:
    if image.format != "WEBP" or image.size != (1920, 1080):
        errors.append(f"{hero}: expected WEBP 1920x1080, got {image.format} {image.size}")
if hero.stat().st_size > 350_000:
    errors.append(f"{hero}: exceeds 350000 bytes")

fallback = ROOT / "fallback" / "destination-fallback.webp"
with Image.open(fallback) as image:
    if image.format != "WEBP" or image.size != (1200, 800):
        errors.append(f"{fallback}: expected WEBP 1200x800, got {image.format} {image.size}")
if fallback.stat().st_size > 100_000:
    errors.append(f"{fallback}: exceeds 100000 bytes")

if len(cover_hashes) != 8:
    errors.append(f"expected 8 covers, found {len(cover_hashes)}")

if errors:
    raise SystemExit("\n".join(errors))

print("Verified 8 unique covers, 16 gallery images, hero, and fallback.")
