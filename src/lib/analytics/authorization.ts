export function classifyAdmin(configured: boolean, userId: string | null, adminId: string | undefined) {
  if (!configured || !adminId) return "setup" as const;
  if (!userId) return "unauthenticated" as const;
  return userId === adminId ? "authorized" as const : "forbidden" as const;
}
