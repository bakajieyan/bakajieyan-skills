# Tenant isolation and ownership

Method: Alloy ([model](TenantIsolation.als)).

| Item | Content |
| ---- | ------- |
| Models | Tenants, users with a role, resources owned by one tenant, explicit sharing grants; access = admin of the owning tenant or a grant |
| Assertions | `NoCrossTenantAccess`, `DeleteStaysInTenant` (checked for scope 4) |
| Non-vacuity | `MemberAccessViaGrant` and `AdminAccessWithoutGrant` must be `SAT` with two tenants, proving both access paths exist |
| Assumptions | A user belongs to exactly one tenant; grant creation enforces the tenant fact at the server boundary |
| Seeded mutant | Replace the `GrantsStayInTenant` body with `g = g` -> `NoCrossTenantAccess` finds a counterexample (`SAT`) |
| Known limits | Bounded scope (no proof beyond 4 atoms per signature); no multi-tenant users, impersonation or group grants |

Reading results: a `check` reporting `UNSAT` holds within scope; `SAT` is a
counterexample. A `run` must be `SAT`, otherwise the model is vacuous. The Alloy
CLI exits 0 either way, so read the result lines.

The model states where isolation really comes from: the access check trusts grants,
so the grant-creation rule is the isolation boundary. Implementation tests: creating
a cross-tenant grant is rejected; tenant A credentials never read tenant B resources.

Last checked: Alloy 6.2.0: both checks `UNSAT`, both runs `SAT`; mutant detected.
