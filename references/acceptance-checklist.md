# Acceptance checklist

## Content integrity

- [ ] Slide order and scientific logic match the approved source.
- [ ] Every unique medical fact remains present.
- [ ] Numbers, units, populations, directions, and qualifiers are unchanged.
- [ ] No unverified data or recommendations were added.
- [ ] References are present and textually unchanged.
- [ ] Exploratory mechanisms are clearly labelled as research.

## Editability

- [ ] Titles, body text, numbers, arrows, labels, and citations are native PowerPoint objects.
- [ ] No full-slide screenshot is carrying the audience-facing text.
- [ ] No editable text duplicates baked text inside an image.
- [ ] Images are independent objects or deliberately composed text-free visuals.
- [ ] Speaker notes retain source provenance.

## Visual quality

- [ ] 16:9 canvas and consistent safe margins.
- [ ] Titles share one position, font family, size range, and color.
- [ ] Each slide has one primary claim.
- [ ] Each slide has no more than three to five core information units unless scientifically necessary.
- [ ] Images preserve aspect ratio and meaningful content.
- [ ] No text, shape, or footer hides anatomy, pathology, axes, labels, or references.
- [ ] No unintended overlap, clipping, truncation, or title wrapping.
- [ ] Body text remains readable in a conference room.
- [ ] Page markers and citation footers are consistent.
- [ ] Icon and illustration styles are coherent.
- [ ] Animated GIFs do not duplicate, hide, or conflict with a background image.
- [ ] Chinese characters, Greek letters, superscripts, and scientific symbols render without missing-glyph boxes.

## Delivery QA

- [ ] Every slide was rendered and inspected individually at full size.
- [ ] A montage was inspected for visual consistency.
- [ ] `slides_test.py` passed without overflow.
- [ ] MarkItDown extraction was compared with source facts and references.
- [ ] `scripts/audit_editability.py` warnings were reviewed.
- [ ] The final file opens successfully and contains the expected slide count.
- [ ] Slides containing animation were checked in slideshow mode, not only as static renders.
