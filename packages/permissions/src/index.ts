export const Roles = {
  SUPER_ADMIN: 'SUPER_ADMIN',
  ADMIN: 'ADMIN',
  DEALER: 'DEALER',
  TECHNICIAN: 'TECHNICIAN',
  CUSTOMER: 'CUSTOMER',
} as const;

export type RoleName = (typeof Roles)[keyof typeof Roles];

export const Permissions = {
  USERS_MANAGE: 'users:manage',
  DEALERS_MANAGE: 'dealers:manage',
  TECHNICIANS_MANAGE: 'technicians:manage',
  CUSTOMERS_MANAGE: 'customers:manage',
  BOOKINGS_MANAGE: 'bookings:manage',
  BOOKINGS_CREATE: 'bookings:create',
  JOBS_MANAGE_ASSIGNED: 'jobs:manage_assigned',
  WARRANTIES_VIEW: 'warranties:view',
  WARRANTIES_MANAGE: 'warranties:manage',
  INVENTORY_MANAGE: 'inventory:manage',
  PAYMENTS_MANAGE: 'payments:manage',
  REPORTS_VIEW: 'reports:view',
  DISPUTES_MANAGE: 'disputes:manage',
  NOTIFICATIONS_MANAGE: 'notifications:manage',
  ORDERS_MANAGE: 'orders:manage',
  CATALOG_MANAGE: 'catalog:manage',
} as const;

export type Permission = (typeof Permissions)[keyof typeof Permissions];

export const rolePermissions: Record<string, Permission[]> = {
  [Roles.SUPER_ADMIN]: Object.values(Permissions),
  [Roles.ADMIN]: Object.values(Permissions),
  [Roles.DEALER]: [
    Permissions.CUSTOMERS_MANAGE,
    Permissions.BOOKINGS_CREATE,
    Permissions.BOOKINGS_MANAGE,
    Permissions.WARRANTIES_VIEW,
    Permissions.PAYMENTS_MANAGE,
    Permissions.REPORTS_VIEW,
    Permissions.ORDERS_MANAGE,
  ],
  [Roles.TECHNICIAN]: [Permissions.JOBS_MANAGE_ASSIGNED, Permissions.WARRANTIES_VIEW],
  [Roles.CUSTOMER]: [Permissions.BOOKINGS_CREATE, Permissions.WARRANTIES_VIEW, Permissions.ORDERS_MANAGE],
};

export const can = (role: string, permission: Permission) => rolePermissions[role]?.includes(permission) ?? false;
