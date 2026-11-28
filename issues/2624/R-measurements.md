# #2624 retest (PR #2710) measurements, qa.web.kodus.io, 2026-11-28

Chromium mobile emulation (DPR 3) and WebKit iPhone 13. "MUT" = same page with `px-3` removed from the column div (pre-fix CSS).

## Scrollbar vs controls (step 2, column scrolled; step 1 where the column scrolls)

| viewport | scrollbar x | widest control right | gap | probe hits on scrollbar | tap 4 px inside Sign up right edge | MUT gap / hits / tap |
|---|---|---|---|---|---|---|
| 320x568 (both steps) | 286 | 284 | +2 | 0 | button | -10 / every full-width control / scrollbar |
| 375x812 (step 2) | 341 | 339 | +2 | 0 | button | -10 / every full-width control / scrollbar |
| 390x844 (step 2) | 356 | 354 | +2 | 0 | button | -10 / every full-width control / scrollbar |
| 414x896 (step 2) | 380 | 378 | +2 | 0 | button | -10 / every full-width control / scrollbar |
| iPhone 13 WebKit 390x664 (both steps) | 356 | 354 | +2 | 0 | button | -10 / every full-width control / scrollbar |

"Terms of Service" text ends at 153.5 (320), 325.6 (375), 333.1 (390), 367.3 (414), all left of the bar. 320 "Invalid email address": box 36..284, 0 hits (MUT 24..296, 6 hits).

## Focused field when the viewport shrinks (layout viewport resize)

| case | field before | after (no keystroke) | scroll column clip | field px visible | MUT (handler dropped) |
|---|---|---|---|---|---|
| 375x812 -> 400, Confirm | y 615-663 | y 336-384 | 24-376 | 40 of 48 | stays 615-663, 0 visible |
| 390x844 -> 500, Confirm | 615-663 | 436-484 | 24-476 | 40 of 48 | stays, 0 visible |
| 320x568 -> 350, Name above (scrolled to bottom) | -42-6 | 16-64 | 24-326 | 40 of 48 | stays, 0 visible |
| 320x568 -> 250, Email (step 1) | 451.5-499.5 | 185.5-233.5 | 24-226 | 40.5 of 48 | stays, 0 visible |
| 375x812 -> 400, focus on eye button | Confirm 615-663 | unchanged (no scroll) | | | |

The handler aims for a 16 px margin from the window edge; the scroll column ends 24 px before the window edge (page padding), so 8 px of the field stays clipped.

## Visual viewport only (keyboard model; layout viewport unchanged)

| viewport, keyboard | column scrolled (= max range) | Confirm after | visible bottom | covered by keyboard |
|---|---|---|---|---|
| 375x812, 300 | 119 | 496-544 | 512 | 32 px |
| 390x844, 330 | 87 | 528-576 | 514 | 62 px |
| 414x896, 330 | 35 | 580-628 | 566 | 62 px |
| 320x568, 260 | 390 | 252-300 | 308 | 0 |

Clamped by the column's scroll range; with an emulated browser pan of the visual viewport (offsetTop) the field is visible in all four.

## Desktop

1024x768, 1280x800, 1440x900, 1920x1080, both steps: 0 x/y/w/h differences vs pre-fix CSS and vs the previous QA run's boxes (build 637a3cb). 768x1024: form 350 -> 326 px wide (x 394 -> 406), no overflow.

## WebKit 26.4, iPhone 13 profile (audit rerun)

Layout-viewport shrink (S3/S4), handler present vs handler dropped:

| case | handler: field after / visible px | handler dropped: field after / visible px |
|---|---|---|
| 375x812 -> 400, Confirm | 336-384 / 40 of 48 (scrollTop 0 -> 279) | 615-663 / 0 |
| 390x844 -> 500, Confirm | 436-484 / 40 | 615-663 / 0 |
| 320x568 -> 350, Name above | 16-64 / 40 | -41-7 / 0 |
| 320x568 -> 250, Email step 1 | 186.5-234.5 / 39.5 | 451.5-499.5 / 0 |
| focus on eye button, shrink | no scroll | no scroll |

Visual viewport only (keyboard model), Confirm focused:

| viewport, keyboard | handler: scrollTop (= max) / covered px | handler dropped: covered px |
|---|---|---|
| 375x812, 300 | 118 / 33 | 151 |
| 390x844, 330 | 86 / 63 | 149 |
| 414x896, 330 | 34 / 63 | 97 |
| 320x568, 260 | 389 / 0 | 382 |

Focus auto-zoom: WebKit emulation keeps visualViewport.scale 1 and fires no resize when a 14px input is tapped (viewport meta `width=device-width, initial-scale=1`, no maximum-scale); iOS zoom cannot be reproduced here.
