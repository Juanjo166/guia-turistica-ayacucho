"""Generate the optimized local image library from verified source photographs.

Usage:
    python scripts/optimize_images.py --source-dir <downloaded-source-directory>

The expected source filenames and their Wikimedia Commons provenance are listed
in public/images/ATTRIBUTION.md. Originals remain outside public/ and are not
copied into the build.
"""

from __future__ import annotations

import argparse
from pathlib import Path

from PIL import Image, ImageDraw, ImageOps


ROOT = Path(__file__).resolve().parents[1]
OUTPUT_ROOT = ROOT / "public" / "images"
CARD_SIZE = (1200, 800)
HERO_SIZE = (1920, 1080)

DESTINATIONS = {
    "aguas-turquesas-millpu": ["millpu-1.jpg"] * 3,
    "pampa-ayacucho": ["pampa-1.jpg", "pampa-2.jpg", "pampa-3.jpg"],
    "complejo-wari": ["wari-1.jpg", "wari-3.jpg", "wari-1.jpg"],
    "vilcashuaman": ["vilca-1.jpg"] * 3,
    "catedral-huamanga": ["catedral-1.jpg", "catedral-2.jpg", "catedral-3.jpg"],
    "casona-boza-solis": ["boza-1.jpg"] * 3,
    "templo-santo-domingo": ["santo-2.jpg", "santo-1.jpg", "santo-1.jpg"],
    "mirador-acuchimay": ["acuchimay-1.jpg"] * 3,
}

CROP_CENTERS = ((0.5, 0.5), (0.42, 0.38), (0.58, 0.62))
SIZE_EXCEPTIONS = {"mirador-acuchimay": (600, 400)}


def save_webp(image: Image.Image, destination: Path, max_bytes: int, quality: int = 76) -> None:
    destination.parent.mkdir(parents=True, exist_ok=True)
    rgb_image = image.convert("RGB")

    for current_quality in range(quality, 39, -4):
        rgb_image.save(destination, "WEBP", quality=current_quality, method=6)
        if destination.stat().st_size <= max_bytes:
            return

    raise RuntimeError(f"{destination} exceeds {max_bytes} bytes after compression")


def optimized_crop(source: Path, size: tuple[int, int], centering: tuple[float, float]) -> Image.Image:
    with Image.open(source) as image:
        image = ImageOps.exif_transpose(image)
        return ImageOps.fit(image, size, Image.Resampling.LANCZOS, centering=centering)


def create_fallback() -> None:
    image = Image.new("RGB", CARD_SIZE, "#7f2f28")
    draw = ImageDraw.Draw(image)
    draw.rectangle((0, 0, 1200, 420), fill="#d8a55d")
    draw.polygon(((0, 500), (280, 260), (520, 500)), fill="#995044")
    draw.polygon(((300, 560), (680, 220), (1050, 560)), fill="#71362f")
    draw.polygon(((720, 560), (980, 320), (1200, 520), (1200, 800), (0, 800), (0, 590)), fill="#3e5960")
    draw.ellipse((510, 255, 690, 435), outline="#f5e4c4", width=18)
    draw.rectangle((580, 425, 620, 650), fill="#f5e4c4")
    save_webp(image, OUTPUT_ROOT / "fallback" / "destination-fallback.webp", 100_000, 72)


def main() -> None:
    parser = argparse.ArgumentParser()
    parser.add_argument("--source-dir", required=True, type=Path)
    args = parser.parse_args()

    for slug, sources in DESTINATIONS.items():
        target_size = SIZE_EXCEPTIONS.get(slug, CARD_SIZE)
        for index, source_name in enumerate(sources):
            output_name = "cover.webp" if index == 0 else f"gallery-{index:02d}.webp"
            crop = optimized_crop(args.source_dir / source_name, target_size, CROP_CENTERS[index])
            save_webp(crop, OUTPUT_ROOT / "destinations" / slug / output_name, 180_000)

    hero = optimized_crop(args.source_dir / "hero-1.jpg", HERO_SIZE, (0.5, 0.5))
    save_webp(hero, OUTPUT_ROOT / "ui" / "hero-ayacucho.webp", 350_000, 78)
    create_fallback()


if __name__ == "__main__":
    main()
