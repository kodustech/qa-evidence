# #2624 retest 3 (PR #2818) measurements

qa.web.kodus.io, logged out, Playwright Chromium (mobile emulation, dsf 2) and WebKit (iPhone 13 profile). Build served: Web: QA Deploy run 46307494924 (sha e433599cf).

## S1/S2: layout-model keyboard (viewport shrinks by kb px), field tapped and typed

Visible = px of the 48 px input inside (scroll column rect ∩ viewport). Margin = px between the input bottom and the column/viewport band bottom. Previous QA (before #2818): 40/48 visible, margin -8.

| browser | size | kb | field | scrollTop delta | visible | margin bottom | focus | value kept |
|---|---|---|---|---|---|---|---|---|
| chromium | 375x812 | 260 | confirmPassword | 151 | 48/48 | 16 | confirmPassword | True |
| chromium | 375x812 | 300 | confirmPassword | 191 | 48/48 | 16 | confirmPassword | True |
| chromium | 375x812 | 330 | confirmPassword | 221 | 48/48 | 16 | confirmPassword | True |
| chromium | 375x812 | 330 | password | 50 | 48/48 | 16 | password | True |
| chromium | 390x844 | 260 | confirmPassword | 119 | 48/48 | 16 | confirmPassword | True |
| chromium | 390x844 | 300 | confirmPassword | 159 | 48/48 | 16 | confirmPassword | True |
| chromium | 390x844 | 330 | confirmPassword | 189 | 48/48 | 16 | confirmPassword | True |
| chromium | 390x844 | 330 | password | 18 | 48/48 | 16 | password | True |
| chromium | 414x896 | 260 | confirmPassword | 67 | 48/48 | 16 | confirmPassword | True |
| chromium | 414x896 | 300 | confirmPassword | 107 | 48/48 | 16 | confirmPassword | True |
| chromium | 414x896 | 330 | confirmPassword | 137 | 48/48 | 16 | confirmPassword | True |
| chromium | 414x896 | 330 | password | 0 | 48/48 | 50 | password | True |
| webkit | 390x664 | 260 | confirmPassword | 299 | 48/48 | 16 | confirmPassword | True |
| webkit | 390x664 | 300 | confirmPassword | 339 | 48/48 | 16 | confirmPassword | True |
| webkit | 390x664 | 330 | confirmPassword | 369 | 48/48 | 16 | confirmPassword | True |
| webkit | 390x664 | 330 | password | 198 | 48/48 | 16 | password | True |

Step 1 Email 320x568 → 320x250 (Chromium): visible 48/48, margin bottom 16.5.
S4 Name above the band, 320x568 → 320x350 (Chromium): top before -42 (column top 24), after 40, margin top 16, visible 48/48.

## Mutant (S1 can fail)

After each kb330 Confirm case, scrollTop -= 24 (the old result: 16 px margin from the window, column ends 24 px before it) → visible 40/48, the S1 check reports the field clipped (all 4 cases).

## S6: keyboard closes and reopens (kb330 Confirm)

| case | after shrink st/range | after grow st/range | after reshrink visible |
|---|---|---|---|
| chromium 375x812 kb330 confirmPassword | 221/449 | 119/119 (clamped to new max) | 48/48 |
| chromium 390x844 kb330 confirmPassword | 189/417 | 87/87 (clamped to new max) | 48/48 |
| chromium 414x896 kb330 confirmPassword | 137/365 | 35/35 (clamped to new max) | 48/48 |
| webkit 390x664 kb330 confirmPassword | 369/596 | 266/266 (clamped to new max) | 48/48 |

## S5: no scroll when not needed (375x812 → 375x552)

- Name focused (visible): scrollTop 0 → 0
- Link focused (Terms of Service, via Tab): scrollTop 0 → 0

## S3: visual-only keyboard model (iOS), Confirm focused, covered px

| browser | size | kb | covered now | covered previous QA |
|---|---|---|---|---|
| chromium | 375x812 | 300 | 32 | 32 |
| chromium | 390x844 | 330 | 62 | 62 |
| chromium | 414x896 | 330 | 62 | 62 |
| chromium | 320x568 | 260 | 0 | 0 |
| webkit | 390x664 | 260 | 0 | 33 / 63 (kb300 / kb330) |
| webkit | 390x664 | 300 | 33 | 33 / 63 (kb300 / kb330) |
| webkit | 390x664 | 330 | 63 | 33 / 63 (kb300 / kb330) |

## S7/S8/S9: viewport meta

| browser | load | path | tags |
|---|---|---|---|
| chromium | hard | /sign-up (asked /sign-up) | width=device-width, initial-scale=1, interactive-widget=resizes-content |
| chromium | hard | /sign-in (asked /sign-in) | width=device-width, initial-scale=1 |
| chromium | hard | /forgot-password (asked /forgot-password) | width=device-width, initial-scale=1 |
| chromium | hard | /sign-in (asked /) | width=device-width, initial-scale=1 |
| webkit | hard | /sign-up (asked /sign-up) | width=device-width, initial-scale=1, interactive-widget=resizes-content |
| webkit | hard | /sign-in (asked /sign-in) | width=device-width, initial-scale=1 |
| webkit | hard | /forgot-password (asked /forgot-password) | width=device-width, initial-scale=1 |
| webkit | hard | /sign-in (asked /) | width=device-width, initial-scale=1 |
| chromium | hard | /sign-in | width=device-width, initial-scale=1 (navigation entries 1) |
| chromium | soft #1 | /sign-up | width=device-width, initial-scale=1, interactive-widget=resizes-content (navigation entries 1) |
| chromium | soft #2 | /sign-in | width=device-width, initial-scale=1 (navigation entries 1) |
| chromium | soft #3 | /sign-up | width=device-width, initial-scale=1, interactive-widget=resizes-content (navigation entries 1) |
| webkit | hard | /sign-in | width=device-width, initial-scale=1 (navigation entries 1) |
| webkit | soft #1 | /sign-up | width=device-width, initial-scale=1, interactive-widget=resizes-content (navigation entries 1) |
| webkit | soft #2 | /sign-in | width=device-width, initial-scale=1 (navigation entries 1) |
| webkit | soft #3 | /sign-up | width=device-width, initial-scale=1, interactive-widget=resizes-content (navigation entries 1) |

## S10: horizontal overflow

| browser | size | step1 doc sw/cw | step2 doc sw/cw | overflowing elements |
|---|---|---|---|---|
| chromium | 320x568 | 320/320 | 320/320 | 0 |
| chromium | 375x812 | 375/375 | 375/375 | 0 |
| chromium | 390x844 | 390/390 | 390/390 | 0 |
| chromium | 414x896 | 414/414 | 414/414 | 0 |
| webkit | 390x664 | 390/390 | 390/390 | 0 |

## S11: desktop boxes vs previous QA

| size | step1 diffs | step2 diffs | scrollTop on load |
|---|---|---|---|
| 1024x768 | 0 | 0 | 0 |
| 1280x800 | 0 | 0 | 0 |
| 1440x900 | 0 | 0 | 0 |
| 1920x1080 | 0 | 0 | 0 |

## S13: console

Page errors: 0 (Chromium and WebKit, every load above). Only console error: WebKit logs `Viewport argument key "interactive-widget" not recognized and ignored.` on /sign-up.
