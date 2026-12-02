export type Role = "admin" | "editor";

export type Actor = { id: string; name: string; email: string; role: Role };

/** The single source of truth for who may do what. */
const permissions = {
  "listing:write": ["admin", "editor"],
  "listing:publish": ["admin", "editor"],
  "listing:delete": ["admin"],
  "enquiry:manage": ["admin", "editor"],
  "agreement:manage": ["admin"],
  "taxonomy:manage": ["admin"],
  "user:manage": ["admin"],
  "news:manage": ["admin", "editor"],
  "assistant:docs": ["admin", "editor"],
  "assistant:budget": ["admin"],
  "broadcast:send": ["admin"],
} as const satisfies Record<string, readonly Role[]>;

export type Permission = keyof typeof permissions;

export function can(actor: Pick<Actor, "role">, permission: Permission): boolean {
  return (permissions[permission] as readonly Role[]).includes(actor.role);
}
