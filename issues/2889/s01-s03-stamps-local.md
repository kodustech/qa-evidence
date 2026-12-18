## S01/S03 local: recordRuleActivity on real Mongo

R1 at 2026-12-18T10:00:00.000Z evaluated r1,r2 fired r1:
- r1: tracked=2026-12-18T10:00:00.000Z eval=2026-12-18T10:00:00.000Z fired=2026-12-18T10:00:00.000Z
- r2: tracked=2026-12-18T10:00:00.000Z eval=2026-12-18T10:00:00.000Z fired=-
- r3: tracked=- eval=- fired=-

R2 at +5 h evaluated r1,r2 fired r2:
- r1: tracked=2026-12-18T10:00:00.000Z eval=2026-12-18T10:00:00.000Z fired=2026-12-18T10:00:00.000Z
- r2: tracked=2026-12-18T10:00:00.000Z eval=2026-12-18T10:00:00.000Z fired=2026-12-18T15:00:00.000Z
- r3: tracked=- eval=- fired=-

R3 at +24.5 h evaluated r1,r2 fired r1:
- r1: tracked=2026-12-18T10:00:00.000Z eval=2026-12-19T10:30:00.000Z fired=2026-12-19T10:30:00.000Z
- r2: tracked=2026-12-18T10:00:00.000Z eval=2026-12-19T10:30:00.000Z fired=2026-12-18T15:00:00.000Z
- r3: tracked=- eval=- fired=-

Other org (same rule uuid r1):
- r1: tracked=- eval=- fired=-
