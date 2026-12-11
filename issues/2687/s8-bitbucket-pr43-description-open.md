<!-- kody-pr-summary:start -->
## Summary

Adds a `guardians` module scoped under `/students/:studentId/guardians` with create, list, and delete endpoints. The controller passes the `studentId` path parameter into the DTO on creation; listing is scoped by `studentId`, while deletion uses only the guardian `id`.

## Implementation details

- `Guardian` entity maps to the `guardians` table with UUID `id`, UUID `studentId`, `fullName`, `email`, nullable `phone`, and `relationship`.
- `CreateGuardianDto` validates `studentId` as a UUID, requires non-empty `fullName`, validates `email`, applies an optional phone pattern, and declares `relationship` as a four-value union.
- `GuardiansService` reads existing guardians for a student, enforces `MAX_GUARDIANS_PER_STUDENT = 3`, checks for an existing guardian email per student, lists results ordered by `fullName ASC`, and throws `NotFoundException` when delete affects no rows.
- `POST /students/:studentId/guardians` links a guardian using the path `studentId` plus the request body.
- No migration is included; the table is created by TypeORM sync in dev, with a migration planned as follow-up.

## API entry point

```ts
@Post()
create(@Param('studentId') studentId: string, @Body() dto: CreateGuardianDto) {
    return this.service.create({ ...dto, studentId });
}
```

## Automated review findings

The review reports high-severity issues in the service: the guardian cap check uses `>` so a fourth guardian is allowed, deletion by `id` alone is not scoped to the student and enables cross-student deletion/IDOR, and the create flow uses a non-atomic check-then-insert. Medium findings report that `relationship` accepts any string despite the union type, `studentId` lacks an index despite being used in every guardian query, the `studentId` path parameter is not validated as a UUID before querying, and the duplicate-email check is case-sensitive so case variants bypass uniqueness.
<!-- kody-pr-summary:end -->