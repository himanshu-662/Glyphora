import type { SubscriptionTier, UserRole } from "./tokens";

export type Permission =
  | "project:read"
  | "project:write"
  | "project:delete"
  | "share:create"
  | "share:revoke"
  | "gallery:publish"
  | "gallery:moderate"
  | "billing:manage"
  | "admin:users"
  | "admin:audit";

const ROLE_PERMISSIONS: Record<UserRole, readonly Permission[]> = {
  user: [
    "project:read",
    "project:write",
    "project:delete",
    "share:create",
    "share:revoke",
    "gallery:publish",
    "billing:manage"
  ],
  creator: [
    "project:read",
    "project:write",
    "project:delete",
    "share:create",
    "share:revoke",
    "gallery:publish",
    "billing:manage"
  ],
  moderator: [
    "project:read",
    "project:write",
    "project:delete",
    "share:create",
    "share:revoke",
    "gallery:publish",
    "gallery:moderate",
    "billing:manage"
  ],
  admin: [
    "project:read",
    "project:write",
    "project:delete",
    "share:create",
    "share:revoke",
    "gallery:publish",
    "gallery:moderate",
    "billing:manage",
    "admin:users",
    "admin:audit"
  ]
};

export interface AuthActor {
  userId: string;
  role: UserRole;
  tier: SubscriptionTier;
}

export interface TierEntitlements {
  localStudio: boolean;
  highResExports: boolean;
  customEmbeds: boolean;
  cloudProjects: boolean;
  commercialRights: boolean;
  maxCloudProjects: number;
}

export function getEntitlements(tier: SubscriptionTier): TierEntitlements {
  return {
    localStudio: true,
    highResExports: tier !== "free",
    customEmbeds: tier !== "free",
    cloudProjects: tier !== "free",
    commercialRights: tier === "studio",
    maxCloudProjects: tier === "studio" ? 500 : tier === "pro" ? 50 : 3
  };
}

export function hasPermission(actor: AuthActor | null | undefined, permission: Permission): boolean {
  if (!actor) return false;
  const perms = ROLE_PERMISSIONS[actor.role];
  return perms ? perms.includes(permission) : false;
}

export function hasRole(actor: AuthActor | null | undefined, roles: UserRole | UserRole[]): boolean {
  if (!actor) return false;
  const list = Array.isArray(roles) ? roles : [roles];
  return list.includes(actor.role);
}

export function canAccessProject(
  actor: AuthActor | null | undefined,
  project: { userId: string; visibility: "private" | "public" }
): boolean {
  if (project.visibility === "public") return true;
  if (!actor) return false;
  return project.userId === actor.userId || actor.role === "admin";
}

export function canMutateProject(
  actor: AuthActor | null | undefined,
  project: { userId: string }
): boolean {
  if (!actor || !hasPermission(actor, "project:write")) return false;
  return project.userId === actor.userId || actor.role === "admin";
}

export function canRevokeShare(
  actor: AuthActor | null | undefined,
  share: { ownerUserId?: string }
): boolean {
  if (!actor || !hasPermission(actor, "share:revoke")) return false;
  if (actor.role === "admin" || actor.role === "moderator") return true;
  return Boolean(share.ownerUserId && share.ownerUserId === actor.userId);
}

export function canDeleteGalleryItem(
  actor: AuthActor | null | undefined,
  item: { userId?: string }
): boolean {
  if (!actor) return false;
  if (hasPermission(actor, "gallery:moderate")) return true;
  return Boolean(item.userId && item.userId === actor.userId);
}
