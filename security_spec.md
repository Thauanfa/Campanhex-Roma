# Security Specification — Campanhex Firestore (`npcComments` & `playerNotes` - Public Access)

## 1. Data Invariants
1. Every document in `/npcComments/{npcId}` and `/playerNotes/{noteId}` must use a validated slug ID matching `^[a-zA-Z0-9_-]+$` (`1..128` chars), and the stored ID field (`npcId` / `noteId`) must match the path variable.
2. Public unauthenticated `get`, `list`, `create`, and `update` are enabled on both `/npcComments/{npcId}` and `/playerNotes/{noteId}` while enforcing strict schema validation, allowed key sets, field types, and volumetric size caps (`content <= 8000`, `contentHtml <= 24000`).
3. Both collections enforce immutable IDs and `createdAt`, plus server-assigned timestamps (`request.time`) for `createdAt` and `updatedAt`.
4. Global default-deny (`allow read, write: if false`) protects all undeclared collections, and `allow delete: if false` prevents document deletion on both collections.

## 2. Adversarial ("Dirty Dozen") Payloads Rejected by Rules
1. **Path/field mismatch (`npcComments`)**: doc `/npcComments/caio-valerio` with `npcId: "livia-aurelia"` -> `PERMISSION_DENIED`.
2. **Path/field mismatch (`playerNotes`)**: doc `/playerNotes/ulrich-baltazar` with `noteId: "aurelia-pazzi"` -> `PERMISSION_DENIED`.
3. **Oversized document ID (ID poisoning)**: `doc(db, "playerNotes", "a".repeat(200))` -> `PERMISSION_DENIED`.
4. **Invalid characters in ID**: `doc(db, "playerNotes", "ulrich$baltazar")` -> `PERMISSION_DENIED`.
5. **Shadow field injection on create**: `{ ...valid, isAdmin: true }` -> `PERMISSION_DENIED` (`hasOnly` blocks unknown fields).
6. **Shadow field injection on update**: updating `extraField` alongside `contentHtml` -> `PERMISSION_DENIED` (`affectedKeys().hasOnly(...)`).
7. **Missing required fields**: `{ noteId: "ulrich-baltazar", contentHtml: "<p>hi</p>" }` -> `PERMISSION_DENIED`.
8. **Denial-of-Wallet oversized note**: `contentHtml: "x".repeat(25000)` -> `PERMISSION_DENIED` (`size() <= 24000`).
9. **Wrong field type**: `contentHtml: 12345` or `characterName: ["arr"]` -> `PERMISSION_DENIED` (`is string`).
10. **Client timestamp forgery**: `updatedAt: new Date("2020-01-01")` instead of `serverTimestamp()` (`request.time`) -> `PERMISSION_DENIED`.
11. **Immutable field mutation (`createdAt` or `noteId` changed on update)**: modifying `createdAt` or `noteId` -> `PERMISSION_DENIED`.
12. **Access to undeclared collections or deleting documents**: `getDoc(doc(db, "secrets", "x"))` or `deleteDoc(doc(db, "playerNotes", "ulrich-baltazar"))` -> `PERMISSION_DENIED`.
