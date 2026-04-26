# security_spec.md

## 1. Data Invariants
-   **Identity Equality**: No user can create a document with a `userId` field that doesn't match their `request.auth.uid`.
-   **Private Isolation**: Reminders and Calendar Events are stored under `/users/{userId}/...` paths to ensure strict data silos.
-   **Immutability**: Once a `Reminder` or `CalendarEvent` is created, its owner (`userId`) must not be changed.
-   **State Transition**: Status fields (e.g., `status`, `taken`) must only follow allowed values.
-   **Resource Exhaustion**: String fields (titles, names, dosages) must have size limits.
-   **Authenticated Writes**: Only verified users (if required) can modify data.

## 2. The "Dirty Dozen" Payloads

1.  **Identity Theft**: Create a reminder in Alice's subcollection with `userId: "bob"`.
2.  **Shadow Field Injection**: Create an event with `isSystemEvent: true`.
3.  **State Hijacking**: Update another user's reminder as `taken: true`.
4.  **Schema Bypass**: Create a reminder without a `dosage` field.
5.  **Ghost Record**: Create a user profile with `role: "admin"`.
6.  **ID Poisoning**: Use a 1.5KB string as a document ID for an event.
7.  **Resource Bloat**: Use a 500KB string for a reminder name.
8.  **Time Spoofing**: Provide a future `createdAt` timestamp from the client.
9.  **Relational Break**: Delete a public `doctor` profile (should be read-only).
10. **Listing Leak**: Query `/users/bob/reminders` as Alice.
11. **Path Traversal**: Try to access `orders` collection if it existed but was not explicitly secured for the user.
12. **Status Lock-bypass**: Modify a completed event's title.

## 3. The Test Runner (firestore.rules.test.ts)

(Placeholder for testing logic)
