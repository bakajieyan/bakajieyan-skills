-- Tenant isolation with admin access and explicit sharing grants.
-- Access trusts grants, so isolation rests on the GrantsStayInTenant fact.

sig Tenant {}

abstract sig Role {}
one sig Member, Admin extends Role {}

sig User {
  tenant: one Tenant,
  role: one Role
}

sig Resource {
  owner: one Tenant
}

sig Grant {
  user: one User,
  resource: one Resource
}

fact GrantsStayInTenant {
  all g: Grant | g.user.tenant = g.resource.owner
}

pred canAccess[u: User, r: Resource] {
  (u.role = Admin and r.owner = u.tenant)
  or (some g: Grant | g.user = u and g.resource = r)
}

pred canDelete[u: User, r: Resource] {
  u.role = Admin and r.owner = u.tenant
}

assert NoCrossTenantAccess {
  all u: User, r: Resource | canAccess[u, r] implies r.owner = u.tenant
}

assert DeleteStaysInTenant {
  all u: User, r: Resource | canDelete[u, r] implies canAccess[u, r]
}

check NoCrossTenantAccess for 4
check DeleteStaysInTenant for 4

-- Non-vacuity: both access paths are reachable with two tenants present.
run MemberAccessViaGrant {
  some u: User, r: Resource | u.role = Member and canAccess[u, r]
} for 3 but exactly 2 Tenant

run AdminAccessWithoutGrant {
  some u: User, r: Resource | u.role = Admin and canAccess[u, r] and no Grant
} for 3 but exactly 2 Tenant
