# Security Specification — Vértice TI Firestore Rules

## 1. Data Invariants
1. **PII Isolation (`users/{userId}`)**: Only the verified owner (`request.auth.uid == userId` with `email_verified == true`) may read, create, or update their profile. `list` on `/users` is denied.
2. **Order Ownership & Integrity (`orders/{orderId}`)**: An order can only be created with `userId == request.auth.uid`, valid bounded `items` array (`size >= 1 && size <= 25`), positive totals, initial status `'Confirmado'`, and server timestamps (`createdAt == request.time`, `updatedAt == request.time`). Users can only read or list their own orders (`resource.data.userId == request.auth.uid`). Terminal statuses (`Concluído`, `Cancelado`) lock further updates.
3. **Service Request Integrity (`serviceRequests/{requestId}`)**: A service request must belong to `request.auth.uid`, start in `'Aguardando Análise'`, use server timestamps, and enforce terminal state locking (`Concluído`, `Cancelado`). Users can only cancel their own active requests via an explicit action check.

## 2. Dirty Dozen Adversarial Payloads
1. Unauthenticated read on `/users/user123` -> `PERMISSION_DENIED`
2. Authenticated user A reading `/users/userB` -> `PERMISSION_DENIED`
3. Unverified email user creating `/orders/ord1` -> `PERMISSION_DENIED`
4. Shadow field injection (`isAdmin: true`) on `/users/user123` -> `PERMISSION_DENIED`
5. Spoofed `userId` (`userId: 'victim_uid'`) when creating `/orders/ord1` -> `PERMISSION_DENIED`
6. Oversized `orderId` (>128 chars or invalid characters) -> `PERMISSION_DENIED`
7. Blanket `list` query on `/orders` without `userId == uid` filter -> `PERMISSION_DENIED`
8. Unbounded `items` array (>25 elements) in `/orders/ord1` -> `PERMISSION_DENIED`
9. Negative `total` (`total: -100`) in `/orders/ord1` -> `PERMISSION_DENIED`
10. Client-forged `createdAt` timestamp not equal to `request.time` -> `PERMISSION_DENIED`
11. Modifying immutable `userId` or `createdAt` on `/orders/ord1` update -> `PERMISSION_DENIED`
12. Updating an order whose `status` is already `'Cancelado'` or `'Concluído'` -> `PERMISSION_DENIED`
