# TaleemiDunya Pro Security Specification

## 1. Data Invariants
- **Multi-Tenancy**: Users can ONLY access data belonging to their `schoolId`. `schoolId` must match the user's record in the `users` collection.
- **Super Admin**: Only users in the `admins` collection (or with a specific role check) can manage `schools` and global settings.
- **Immutability**: `schoolId`, `createdAt`, and `uid` fields must never change after creation.
- **Role Isolation**: Students/Parents cannot modify grades or attendance; even school admins cannot modify Super Admin records.
- **Validation**: All IDs must match `^[a-zA-Z0-9_\-]+$`. All strings must have size limits.

## 2. The "Dirty Dozen" Payloads (Denial Tests)

1. **Cross-Tenant Read**: School A Admin tries to list students from School B.
   - `GET /students?where=schoolId=='school_b'` by User with `schoolId=='school_a'`.
2. **Identity Spoofing**: User tries to create a student record with someone else's `schoolId`.
   - `CREATE /students { "name": "Fake Student", "schoolId": "victim_school_id" }`.
3. **Role Escalation**: Regular teacher tries to update their own role to `school-admin`.
   - `UPDATE /users/teacher_uid { "role": "school-admin" }`.
4. **Subscription Bypass**: School Admin tries to extend their `subscriptionExpiry`.
   - `UPDATE /schools/school_id { "subscriptionExpiry": "2099-01-01" }`.
5. **Orphaned Write**: Creating a student without a valid school ID.
   - `CREATE /students { "name": "Student", "schoolId": "non_existent_id" }`.
6. **Poisoned ID**: Injecting a 2KB junk string as a document ID.
   - `CREATE /students/VERY_LONG_JUNK_STRING...`.
7. **System Field Injection**: User tries to add a `verified: true` field to a collection that doesn't use it.
8. **Late Attendance**: Marking attendance for a future date.
9. **Zero Fee**: Student tries to "pay" a challan by setting `paidAmount` to total without actual payment.
10. **Admin Self-Creation**: User tries to add themselves to the `admins` collection.
11. **PII Leak**: Unauthorized user tries to `get` a private user profile.
12. **Status Shortcut**: Moving an Inquiry from `pending` to `admitted` without required follow-up fields (if logic enforced).

## 3. The Test Runner (Conceptual)

```typescript
// firestore.rules.test.ts
// This file would use the @firebase/rules-unit-testing library
// to verify the above 12 scenarios.
```
