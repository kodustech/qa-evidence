<!-- kody-pr-summary:start -->
## Summary

Adds guardian management linked to students under `/students/:studentId/guardians`. The change introduces a `Guardian` entity, a validated create DTO, and a service/controller pair to create, list, and remove guardians for a student.

## Functional changes

- Guardians are stored with `studentId`, `fullName`, `email`, optional `phone`, and `relationship`.
- Creating a guardian enforces a maximum of **3 guardians per student**.
- Creating a guardian rejects a duplicate email already linked to the same student.
- Guardians can be listed for a student, ordered by `fullName` ascending.
- Guardians can be deleted only within the given student context; missing records return `404 Not Found`.
- DTO validation requires `studentId` as UUID, non-empty `fullName`, valid `email`, and `relationship`; `phone` is optional and must match the allowed phone pattern.

## Main logic

```ts
const MAX_GUARDIANS_PER_STUDENT = 3;

if (existing.length >= MAX_GUARDIANS_PER_STUDENT) {
  throw new ConflictException('A student can have at most 3 guardians');
}
if (existing.some((g) => g.email === dto.email)) {
  throw new ConflictException('Guardian already linked to this student');
}
```

## API

- `POST /students/:studentId/guardians`
- `GET /students/:studentId/guardians`
- `DELETE /students/:studentId/guardians/:id`

The code review completed with no issues in the reviewed changes.
<!-- kody-pr-summary:end -->