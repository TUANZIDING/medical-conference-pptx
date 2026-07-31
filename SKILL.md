---
name: medical-conference-pptx
description: Audit, redesign, rebuild, and validate editable medical conference PowerPoint decks while preserving medical facts, scientific logic, original images, and references. Use for clinician or nurse conference presentations, medical science-popularization talks, academic medical lectures, osteoporosis or other disease-topic decks, existing PPTX cleanup, slide-image reconstruction, Nature Medicine-inspired styling, editable-text conversion, overlap repair, and pre-delivery PPTX quality assurance.
---

# Medical Conference PPTX

Create conference-ready medical decks without turning slides into screenshots or altering evidence.

## Required companion skill

Read and follow the local `presentations` skill before inspecting, creating, or editing a PPTX. Use `@oai/artifact-tool` for implementation. Do not use `python-pptx`.

## Non-negotiable constraints

1. Freeze medical facts, numerical values, causal wording, clinical recommendations, scientific logic, and reference text before redesign.
2. Do not add data, effect sizes, mechanisms, recommendations, or citations unless the user explicitly requests evidence research and the result is verified.
3. Preserve every original reference exactly. Do not silently normalize, shorten, translate, or replace citations.
4. Keep all audience-facing titles, Chinese text, numbers, arrows, labels, and references as native editable PowerPoint objects.
5. Use text-free visuals. Never solve layout problems by placing editable text over a screenshot that already contains the same text.
6. Give each important image a deliberate frame or visual zone. Do not hide anatomy, charts, axes, labels, or evidence with text boxes.
7. Label unverified mechanisms and doctoral research as research exploration, not current treatment or clinical conclusion.
8. Remove only exact duplication or presentation-level redundancy. Never delete unique medical meaning to satisfy a word-count target.

Read [references/medical-safety.md](references/medical-safety.md) for the full content-preservation policy.

## Select the operating mode

- **Audit only**: inspect the source and exported slide images; produce a slide-by-slide visual audit; make no source changes.
- **Rebuild after audit**: apply the approved audit while preserving the source file and exporting a new PPTX.
- **Create from content**: build a new deck from verified content and supplied assets.
- **QA only**: render, inspect, extract text, and report delivery blockers without modifying the file.

If the user says “先不要修改”, remain in audit-only mode. Do not prepare a modified deck in the background.

## Workflow

### 1. Establish the content freeze

- Extract all slide text, speaker notes, references, numbers, units, and qualifiers.
- Record the original slide order and the argumentative function of each slide.
- Inventory original images and identify whether labels are baked into pixels.
- Store working notes under a temporary build directory, not beside final deliverables.

Run the bundled diagnostic when a PPTX exists:

```bash
python3 scripts/audit_editability.py input.pptx --output audit.md
```

### 2. Audit before redesign

Render every slide and inspect each at full size. Report per slide:

- structure and narrative job;
- title location and hierarchy;
- font consistency and minimum readable size;
- image independence, crop, aspect ratio, and resolution;
- text density and repeated content;
- overlap, clipping, masking, or baked-text risk;
- citation placement and legibility;
- recommended correction without changing medical meaning.

Use [references/acceptance-checklist.md](references/acceptance-checklist.md) as the audit rubric.

### 3. Define one visual system

Default to the medical-conference system in [references/design-system.md](references/design-system.md) and `assets/design-tokens.json` unless the user supplies an institutional template.

- 16:9 canvas.
- White or pale-blue content background.
- Deep navy titles, cyan support, orange-red risk emphasis.
- One sans-serif family.
- Fixed title line, content grid, citation footer, and page marker.
- One primary claim and three to five core information units per slide.

### 4. Plan the rebuild

- Preserve the original scientific sequence unless the user authorizes a structural change.
- Assign one narrative job to each slide.
- Choose a layout pattern from [references/slide-patterns.md](references/slide-patterns.md).
- Reserve image space before generating or placing text.
- Shorten repeated wording before reducing font size.

### 5. Prepare visuals

- Reuse original standalone medical images whenever their resolution and rights allow.
- When source visuals contain baked text, use the source only as a composition reference and create a text-free equivalent; reconstruct the labels as editable PowerPoint text.
- Do not alter diagnostic findings, laterality, anatomy, chart values, or image meaning.
- Do not generate realistic patient-identifying imagery from clinical photographs.
- Treat animated GIFs as independent media. Do not place an animated image over a duplicate full-slide still unless the layering is intentional, documented, and visually verified in slideshow mode.
- Record visual provenance in speaker notes and the temporary source ledger.

### 6. Build editable slides

- Use native PowerPoint objects for all visible text, arrows, citations, tables, and simple connectors.
- Place images as separate image objects with stable aspect ratios.
- Keep captions outside important image content or in a clearly reserved caption band.
- Create connectors before nodes in simple mechanisms so arrows remain behind labels.
- Add a `[Sources]` block to speaker notes for non-trivial claims and external assets.
- Preserve the source deck; export a new file unless the user explicitly requests in-place editing.
- Use fonts available in the delivery environment. If Chinese glyphs render as boxes, replace the font with a compatible editable font; never rasterize the text as a workaround.

### 7. Apply the editability gate

Reject a slide as unfinished when any condition is true:

- a full-slide screenshot carries most visible text;
- editable text duplicates text baked into an image;
- a text box covers a medically meaningful part of an image;
- labels, arrows, or citations collide or are partially hidden;
- the title wraps unexpectedly;
- a reference is missing, changed, or unreadable;
- a research mechanism is presented as established treatment.
- an animated image unintentionally duplicates or hides a background visual;
- Chinese or scientific glyphs render as missing-character boxes.

### 8. Validate before delivery

1. Render every slide.
2. Inspect every slide individually at full size.
3. Inspect a montage for deck-level consistency.
4. Run `slides_test.py` from the presentations skill.
5. Extract text with MarkItDown and compare key numbers and references with the source.
6. Run `scripts/audit_editability.py` and investigate every high-severity warning.
7. Repeat the fix-and-render loop until a full pass finds no new defect.

Deliver only the final PPTX and a concise summary unless the user asks for audit files or previews.

## Reference routing

- Always read [references/medical-safety.md](references/medical-safety.md).
- Read [references/design-system.md](references/design-system.md) when defining or changing visual style.
- Read [references/slide-patterns.md](references/slide-patterns.md) when selecting layouts.
- Read [references/acceptance-checklist.md](references/acceptance-checklist.md) before audit reporting and final delivery.
- Use `assets/medical-conference-starter.pptx` only when no institutional or user-provided template exists.

## Trigger examples

- “审查这份骨质疏松年会PPT，先不要修改。”
- “保留医学内容和文献，把所有文字做成可编辑对象。”
- “统一成 Nature Medicine 风格，并修复图片遮挡和文字重叠。”
- “把这份不同主题的医学科普PPT重做成医生护士会议版。”
- “检查最终PPT是否存在整页截图、不可编辑文字或越界。”
