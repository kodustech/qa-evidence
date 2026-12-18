## S07 / S05 / S06: merge helper, now = 2027-01-20T06:00:00.000Z

| id | case | expected | actual |
|---|---|---|---|
| S07 | fired 29 d ago | skip:fired_recently | skip:fired_recently |
| S07 | fired exactly 30 d ago | skip:fired_recently | skip:fired_recently |
| S07 | fired 30 d + 23 h ago | skip:fired_recently | skip:fired_recently |
| S07 | fired 30 d + 25 h ago | pause:unused since 2026-12-20T05:00:00.000Z | pause:unused since 2026-12-20T05:00:00.000Z |
| S07 | never fired, tracked 40 d | pause:unused since 2026-12-11T06:00:00.000Z | pause:unused since 2026-12-11T06:00:00.000Z |
| S07 | age exactly 30 d (created = tracked = now-30d) | pause:unused since 2026-12-21T06:00:00.000Z | pause:unused since 2026-12-21T06:00:00.000Z |
| S07 | age 30 d minus 1 s | skip:too_new | skip:too_new |
| S07 | warehouse trigger (2, low data), no lastFiredAt stamp | skip:fired_recently | skip:fired_recently |
| S07 | warehouse row with 0 triggers | pause:unused since 2026-12-11T06:00:00.000Z | pause:unused since 2026-12-11T06:00:00.000Z |
| S07 | dates stored as ISO strings | pause:unused since 2026-12-11T06:00:00.000Z | pause:unused since 2026-12-11T06:00:00.000Z |
| S05 | created 29 d ago | skip:too_new | skip:too_new |
| S05 | created 60 d ago, tracked 5 d | skip:too_new | skip:too_new |
| S05 | resumed 10 d ago | skip:too_new | skip:too_new |
| S05 | resumed 31 d ago | pause:unused since 2026-12-20T06:00:00.000Z | pause:unused since 2026-12-20T06:00:00.000Z |
| S06 | manual rule, all else eligible | skip:origin_excluded | skip:origin_excluded |
| S06 | library rule | skip:origin_excluded | skip:origin_excluded |
| S06 | repo_file_sync rule | skip:origin_excluded | skip:origin_excluded |
| S06 | origin missing | skip:origin_excluded | skip:origin_excluded |
| S06 | memory rule (origin past_reviews) | skip:memory | skip:memory |
| S06 | onboarding_repo_analysis rule | pause:unused since 2026-12-11T06:00:00.000Z | pause:unused since 2026-12-11T06:00:00.000Z |
| S06 | never evaluated (no stamps) | skip:not_evaluated | skip:not_evaluated |
| S06 | last evaluated 31 d ago | skip:not_evaluated | skip:not_evaluated |
| S06 | paused rule | skip:not_active | skip:not_active |
| S08 | setting off, eligible rule | skip:setting_off | skip:setting_off |
| S06 | centralized rule | skip:centralized_config | skip:centralized_config |

## S26: parent 3fe3689b8 vs merge, same input

| rule | usage | parent | merge | same? |
|---|---|---|---|---|
| manual | ignored | pause:ignored | pause:ignored | yes |
| manual (setting off) | ignored | skip:setting_off | skip:setting_off | yes |
| manual | noisy | pause:noisy | pause:noisy | yes |
| manual (setting off) | noisy | skip:setting_off | skip:setting_off | yes |
| manual | healthy | skip:healthy | skip:origin_excluded | skip reason only |
| manual (setting off) | healthy | skip:setting_off | skip:setting_off | yes |
| manual | low data | skip:healthy | skip:origin_excluded | skip reason only |
| manual (setting off) | low data | skip:setting_off | skip:setting_off | yes |
| manual | no row | skip:healthy | skip:origin_excluded | skip reason only |
| manual (setting off) | no row | skip:setting_off | skip:setting_off | yes |
| past_reviews | ignored | pause:ignored | pause:ignored | yes |
| past_reviews (setting off) | ignored | skip:setting_off | skip:setting_off | yes |
| past_reviews | noisy | pause:noisy | pause:noisy | yes |
| past_reviews (setting off) | noisy | skip:setting_off | skip:setting_off | yes |
| past_reviews | healthy | skip:healthy | skip:fired_recently | skip reason only |
| past_reviews (setting off) | healthy | skip:setting_off | skip:setting_off | yes |
| past_reviews | low data | skip:healthy | skip:fired_recently | skip reason only |
| past_reviews (setting off) | low data | skip:setting_off | skip:setting_off | yes |
| past_reviews | no row | skip:healthy | pause:unused since 2026-12-11T06:00:00.000Z | changed: the new unused pause (allowed) |
| past_reviews (setting off) | no row | skip:setting_off | skip:setting_off | yes |
| memory | ignored | pause:ignored | pause:ignored | yes |
| memory (setting off) | ignored | skip:setting_off | skip:setting_off | yes |
| memory | noisy | pause:noisy | pause:noisy | yes |
| memory (setting off) | noisy | skip:setting_off | skip:setting_off | yes |
| memory | healthy | skip:healthy | skip:memory | skip reason only |
| memory (setting off) | healthy | skip:setting_off | skip:setting_off | yes |
| memory | low data | skip:healthy | skip:memory | skip reason only |
| memory (setting off) | low data | skip:setting_off | skip:setting_off | yes |
| memory | no row | skip:healthy | skip:memory | skip reason only |
| memory (setting off) | no row | skip:setting_off | skip:setting_off | yes |
| young learned | ignored | pause:ignored | pause:ignored | yes |
| young learned (setting off) | ignored | skip:setting_off | skip:setting_off | yes |
| young learned | noisy | pause:noisy | pause:noisy | yes |
| young learned (setting off) | noisy | skip:setting_off | skip:setting_off | yes |
| young learned | healthy | skip:healthy | skip:too_new | skip reason only |
| young learned (setting off) | healthy | skip:setting_off | skip:setting_off | yes |
| young learned | low data | skip:healthy | skip:too_new | skip reason only |
| young learned (setting off) | low data | skip:setting_off | skip:setting_off | yes |
| young learned | no row | skip:healthy | skip:too_new | skip reason only |
| young learned (setting off) | no row | skip:setting_off | skip:setting_off | yes |
| learned never evaluated | ignored | pause:ignored | pause:ignored | yes |
| learned never evaluated (setting off) | ignored | skip:setting_off | skip:setting_off | yes |
| learned never evaluated | noisy | pause:noisy | pause:noisy | yes |
| learned never evaluated (setting off) | noisy | skip:setting_off | skip:setting_off | yes |
| learned never evaluated | healthy | skip:healthy | skip:not_evaluated | skip reason only |
| learned never evaluated (setting off) | healthy | skip:setting_off | skip:setting_off | yes |
| learned never evaluated | low data | skip:healthy | skip:not_evaluated | skip reason only |
| learned never evaluated (setting off) | low data | skip:setting_off | skip:setting_off | yes |
| learned never evaluated | no row | skip:healthy | skip:not_evaluated | skip reason only |
| learned never evaluated (setting off) | no row | skip:setting_off | skip:setting_off | yes |
| paused | ignored | skip:not_active | skip:not_active | yes |
| paused (setting off) | ignored | skip:not_active | skip:not_active | yes |
| paused | noisy | skip:not_active | skip:not_active | yes |
| paused (setting off) | noisy | skip:not_active | skip:not_active | yes |
| paused | healthy | skip:not_active | skip:not_active | yes |
| paused (setting off) | healthy | skip:not_active | skip:not_active | yes |
| paused | low data | skip:not_active | skip:not_active | yes |
| paused (setting off) | low data | skip:not_active | skip:not_active | yes |
| paused | no row | skip:not_active | skip:not_active | yes |
| paused (setting off) | no row | skip:not_active | skip:not_active | yes |

## S27: mutants

| case | mutant | real helper | mutant |
|---|---|---|---|
| created 29 d ago | too-new gate removed | skip:too_new | pause:unused since 2026-12-22T06:00:00.000Z |
| tracked 5 d | too-new gate removed | skip:too_new | pause:unused since 2027-01-15T06:00:00.000Z |
| resumed 10 d ago | too-new gate removed | skip:too_new | pause:unused since 2027-01-10T06:00:00.000Z |
| never evaluated | not-evaluated gate removed | skip:not_evaluated | pause:unused since 2026-11-21T06:00:00.000Z |
| last evaluated 31 d ago | not-evaluated gate removed | skip:not_evaluated | pause:unused since 2026-12-11T06:00:00.000Z |
| manual rule | origin gate removed | skip:origin_excluded | pause:unused since 2026-12-11T06:00:00.000Z |
