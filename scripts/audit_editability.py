#!/usr/bin/env python3
"""Audit a PPTX for medical-conference editability and structural risks.

Uses only the Python standard library. It does not modify the deck.
"""

from __future__ import annotations

import argparse
import json
import re
import sys
import zipfile
from dataclasses import asdict, dataclass, field
from pathlib import Path
from typing import Iterable
from xml.etree import ElementTree as ET


NS = {
    "a": "http://schemas.openxmlformats.org/drawingml/2006/main",
    "p": "http://schemas.openxmlformats.org/presentationml/2006/main",
}


@dataclass
class Finding:
    severity: str
    code: str
    message: str


@dataclass
class SlideAudit:
    slide: int
    native_text_chars: int
    text_shapes: int
    pictures: int
    full_slide_pictures: int
    pictures_without_alt: int
    minimum_font_pt: float | None
    has_reference_like_text: bool
    findings: list[Finding] = field(default_factory=list)


def natural_slide_key(name: str) -> int:
    match = re.search(r"slide(\d+)\.xml$", name)
    return int(match.group(1)) if match else 10**9


def read_xml(archive: zipfile.ZipFile, name: str) -> ET.Element:
    return ET.fromstring(archive.read(name))


def get_slide_size(archive: zipfile.ZipFile) -> tuple[int, int]:
    root = read_xml(archive, "ppt/presentation.xml")
    size = root.find("p:sldSz", NS)
    if size is None:
        raise ValueError("ppt/presentation.xml has no p:sldSz")
    return int(size.attrib["cx"]), int(size.attrib["cy"])


def text_of(element: ET.Element) -> str:
    return "".join(node.text or "" for node in element.findall(".//a:t", NS)).strip()


def shape_extent(element: ET.Element) -> tuple[int, int, int, int] | None:
    xfrm = element.find(".//a:xfrm", NS)
    if xfrm is None:
        return None
    off = xfrm.find("a:off", NS)
    ext = xfrm.find("a:ext", NS)
    if off is None or ext is None:
        return None
    try:
        return (
            int(off.attrib.get("x", "0")),
            int(off.attrib.get("y", "0")),
            int(ext.attrib.get("cx", "0")),
            int(ext.attrib.get("cy", "0")),
        )
    except ValueError:
        return None


def font_sizes_pt(element: ET.Element) -> Iterable[float]:
    for tag in ("a:rPr", "a:defRPr", "a:endParaRPr"):
        for node in element.findall(f".//{tag}", NS):
            raw = node.attrib.get("sz")
            if raw and raw.isdigit():
                yield int(raw) / 100.0


REFERENCE_RE = re.compile(
    r"(?:参考文献|文献|doi\b|et\s+al\.?|JAMA\b|Lancet\b|Nature\b|"
    r"Osteoporosis\s+International|New\s+England\s+Journal|BMJ\b|"
    r"\b(?:19|20)\d{2}\b)",
    re.IGNORECASE,
)


def audit_slide(root: ET.Element, index: int, slide_w: int, slide_h: int) -> SlideAudit:
    shapes = root.findall(".//p:sp", NS)
    pictures = root.findall(".//p:pic", NS)
    texts = [text_of(shape) for shape in shapes]
    native_text = "\n".join(value for value in texts if value)
    sizes = [size for shape in shapes for size in font_sizes_pt(shape)]

    full_slide = 0
    missing_alt = 0
    for picture in pictures:
        extent = shape_extent(picture)
        if extent:
            x, y, w, h = extent
            coverage = (w * h) / max(1, slide_w * slide_h)
            near_origin = x <= slide_w * 0.05 and y <= slide_h * 0.05
            if coverage >= 0.80 and near_origin:
                full_slide += 1
        props = picture.find("p:nvPicPr/p:cNvPr", NS)
        alt = "" if props is None else (props.attrib.get("descr") or props.attrib.get("title") or "")
        if not alt.strip():
            missing_alt += 1

    result = SlideAudit(
        slide=index,
        native_text_chars=len(re.sub(r"\s+", "", native_text)),
        text_shapes=sum(bool(value) for value in texts),
        pictures=len(pictures),
        full_slide_pictures=full_slide,
        pictures_without_alt=missing_alt,
        minimum_font_pt=min(sizes) if sizes else None,
        has_reference_like_text=bool(REFERENCE_RE.search(native_text)),
    )

    if full_slide and result.native_text_chars < 30:
        result.findings.append(Finding(
            "high",
            "image-only-slide",
            "A near-full-slide image carries the slide while little native text is editable; inspect for baked text.",
        ))
    if result.native_text_chars > 420:
        result.findings.append(Finding(
            "medium",
            "dense-text",
            f"Native text contains {result.native_text_chars} non-whitespace characters; inspect conference readability.",
        ))
    if result.text_shapes > 22:
        result.findings.append(Finding(
            "medium",
            "many-text-objects",
            f"Slide has {result.text_shapes} text-bearing shapes; inspect hierarchy and accidental duplication.",
        ))
    if result.minimum_font_pt is not None and result.minimum_font_pt < 10:
        result.findings.append(Finding(
            "medium",
            "very-small-text",
            f"Minimum explicit font size is {result.minimum_font_pt:g} pt.",
        ))
    if missing_alt:
        result.findings.append(Finding(
            "info",
            "missing-image-alt",
            f"{missing_alt} image(s) have no alternative description.",
        ))
    return result


def extract_deck_text(path: Path) -> str:
    with zipfile.ZipFile(path) as archive:
        names = sorted(
            (name for name in archive.namelist() if re.fullmatch(r"ppt/slides/slide\d+\.xml", name)),
            key=natural_slide_key,
        )
        return "\n".join(text_of(read_xml(archive, name)) for name in names)


NUMERIC_RE = re.compile(
    r"(?<![A-Za-z0-9])(?:≈|约|~)?\s*\d+(?:\.\d+)?\s*(?:%|倍|岁|年|mg|g|kg|mmol/L|μg|mL)?",
    re.IGNORECASE,
)


def normalized(value: str) -> str:
    return re.sub(r"\s+", "", value).lower()


def compare_source(source: Path, target_text: str) -> dict[str, list[str]]:
    source_text = extract_deck_text(source)
    target_norm = normalized(target_text)
    numeric = sorted({normalized(item) for item in NUMERIC_RE.findall(source_text) if normalized(item)})
    missing_numeric = [item for item in numeric if item not in target_norm]

    source_lines = [line.strip() for line in source_text.splitlines() if line.strip()]
    citations = sorted({line for line in source_lines if len(line) >= 8 and REFERENCE_RE.search(line)})
    missing_citations = [line for line in citations if normalized(line) not in target_norm]
    return {
        "missing_numeric_tokens": missing_numeric,
        "missing_reference_like_text": missing_citations,
    }


def audit_deck(path: Path, source: Path | None = None) -> dict:
    if not path.exists():
        raise FileNotFoundError(path)
    if not zipfile.is_zipfile(path):
        raise ValueError(f"Not a valid PPTX/ZIP container: {path}")

    with zipfile.ZipFile(path) as archive:
        slide_w, slide_h = get_slide_size(archive)
        slide_names = sorted(
            (name for name in archive.namelist() if re.fullmatch(r"ppt/slides/slide\d+\.xml", name)),
            key=natural_slide_key,
        )
        slides = [
            audit_slide(read_xml(archive, name), index, slide_w, slide_h)
            for index, name in enumerate(slide_names, start=1)
        ]
        deck_text = "\n".join(text_of(read_xml(archive, name)) for name in slide_names)

    high = sum(f.severity == "high" for slide in slides for f in slide.findings)
    medium = sum(f.severity == "medium" for slide in slides for f in slide.findings)
    result = {
        "file": str(path.resolve()),
        "slide_count": len(slides),
        "slide_size_emu": {"width": slide_w, "height": slide_h},
        "aspect_ratio": round(slide_w / slide_h, 4),
        "is_16_9": abs((slide_w / slide_h) - (16 / 9)) < 0.02,
        "summary": {"high": high, "medium": medium},
        "slides": [asdict(slide) for slide in slides],
    }
    if source:
        result["source_comparison"] = compare_source(source, deck_text)
    return result


def markdown_report(result: dict) -> str:
    lines = [
        "# PPTX editability audit",
        "",
        f"- File: `{result['file']}`",
        f"- Slides: {result['slide_count']}",
        f"- Aspect ratio: {result['aspect_ratio']} ({'16:9' if result['is_16_9'] else 'not 16:9'})",
        f"- Findings: {result['summary']['high']} high, {result['summary']['medium']} medium",
        "",
        "| Slide | Text chars | Text shapes | Pictures | Full-slide pictures | Min font | Findings |",
        "|---:|---:|---:|---:|---:|---:|---|",
    ]
    for slide in result["slides"]:
        findings = "; ".join(f"{item['severity']}:{item['code']}" for item in slide["findings"]) or "—"
        min_font = "—" if slide["minimum_font_pt"] is None else f"{slide['minimum_font_pt']:g}"
        lines.append(
            f"| {slide['slide']} | {slide['native_text_chars']} | {slide['text_shapes']} | "
            f"{slide['pictures']} | {slide['full_slide_pictures']} | {min_font} | {findings} |"
        )

    lines.extend(["", "## Findings", ""])
    any_finding = False
    for slide in result["slides"]:
        for item in slide["findings"]:
            any_finding = True
            lines.append(f"- Slide {slide['slide']} — **{item['severity']} / {item['code']}**: {item['message']}")
    if not any_finding:
        lines.append("- No structural editability warning was detected. Visual inspection is still required.")

    comparison = result.get("source_comparison")
    if comparison is not None:
        lines.extend(["", "## Source comparison", ""])
        missing_numbers = comparison["missing_numeric_tokens"]
        missing_refs = comparison["missing_reference_like_text"]
        lines.append(f"- Missing numeric tokens: {', '.join(missing_numbers) if missing_numbers else 'none detected'}")
        lines.append(f"- Missing reference-like text: {len(missing_refs)}")
        for value in missing_refs:
            lines.append(f"  - `{value}`")

    lines.extend([
        "",
        "> This structural audit cannot determine medical correctness or visually confirm overlap. Render and inspect every slide.",
        "",
    ])
    return "\n".join(lines)


def main() -> int:
    parser = argparse.ArgumentParser(description=__doc__)
    parser.add_argument("pptx", type=Path, help="PPTX file to audit")
    parser.add_argument("--source", type=Path, help="Optional source PPTX for numeric/reference comparison")
    parser.add_argument("--output", type=Path, help="Write report to this file")
    parser.add_argument("--json", action="store_true", help="Emit JSON instead of Markdown")
    parser.add_argument("--strict", action="store_true", help="Return exit code 2 when high-severity findings exist")
    args = parser.parse_args()

    try:
        result = audit_deck(args.pptx, args.source)
    except Exception as exc:  # concise CLI boundary
        print(f"ERROR: {exc}", file=sys.stderr)
        return 1

    output = json.dumps(result, ensure_ascii=False, indent=2) if args.json else markdown_report(result)
    if args.output:
        args.output.parent.mkdir(parents=True, exist_ok=True)
        args.output.write_text(output, encoding="utf-8")
    else:
        print(output)

    if args.strict and result["summary"]["high"]:
        return 2
    return 0


if __name__ == "__main__":
    raise SystemExit(main())
