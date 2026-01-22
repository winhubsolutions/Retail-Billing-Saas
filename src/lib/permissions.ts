// Role-Based Access Control (RBAC) Permissions System

export type Role = "SAAS_ADMIN" | "OWNER" | "ADMIN" | "MANAGER" | "STAFF" | "CASHIER";

export type Permission =
  // Dashboard & Overview
  | "view:dashboard"
  | "view:analytics"
  
  // POS & Billing
  | "access:pos"
  | "create:invoice"
  | "view:invoices"
  | "edit:invoice"
  | "delete:invoice"
  
  // Products
  | "view:products"
  | "create:product"
  | "edit:product"
  | "delete:product"
  
  // Inventory
  | "view:inventory"
  | "manage:inventory"
  | "view:stock-logs"
  | "create:stock-log"
  
  // Customers
  | "view:customers"
  | "create:customer"
  | "edit:customer"
  | "delete:customer"
  
  // Suppliers
  | "view:suppliers"
  | "create:supplier"
  | "edit:supplier"
  | "delete:supplier"
  
  // Purchases
  | "view:purchases"
  | "create:purchase"
  | "edit:purchase"
  | "delete:purchase"
  
  // Team & Users
  | "view:team"
  | "create:user"
  | "edit:user"
  | "delete:user"
  
  // Reports & Analytics
  | "view:reports"
  | "view:advanced-analytics"
  | "export:reports"
  
  // Stores/Branches
  | "view:stores"
  | "create:store"
  | "edit:store"
  | "delete:store"
  | "switch:store"
  
  // Settings
  | "view:settings"
  | "edit:business-settings"
  | "edit:tax-config"
  | "edit:payment-gateway"
  
  // Subscription & Billing
  | "view:subscription"
  | "manage:subscription"
  | "view:billing";

// Role Permissions Matrix
export const ROLE_PERMISSIONS: Record<Role, Permission[]> = {
  SAAS_ADMIN: [
    // Full system access
    "view:dashboard", "view:analytics", "access:pos", "create:invoice", "view:invoices", "edit:invoice", "delete:invoice",
    "view:products", "create:product", "edit:product", "delete:product", "view:inventory", "manage:inventory", "view:stock-logs",
    "create:stock-log", "view:customers", "create:customer", "edit:customer", "delete:customer", "view:suppliers", "create:supplier",
    "edit:supplier", "delete:supplier", "view:purchases", "create:purchase", "edit:purchase", "delete:purchase", "view:team",
    "create:user", "edit:user", "delete:user", "view:reports", "view:advanced-analytics", "export:reports", "view:stores",
    "create:store", "edit:store", "delete:store", "switch:store", "view:settings", "edit:business-settings", "edit:tax-config",
    "edit:payment-gateway", "view:subscription", "manage:subscription", "view:billing"
  ],
  OWNER: [
    // Full access to everything
    "view:dashboard",
    "view:analytics",
    "access:pos",
    "create:invoice",
    "view:invoices",
    "edit:invoice",
    "delete:invoice",
    "view:products",
    "create:product",
    "edit:product",
    "delete:product",
    "view:inventory",
    "manage:inventory",
    "view:stock-logs",
    "create:stock-log",
    "view:customers",
    "create:customer",
    "edit:customer",
    "delete:customer",
    "view:suppliers",
    "create:supplier",
    "edit:supplier",
    "delete:supplier",
    "view:purchases",
    "create:purchase",
    "edit:purchase",
    "delete:purchase",
    "view:team",
    "create:user",
    "edit:user",
    "delete:user",
    "view:reports",
    "view:advanced-analytics",
    "export:reports",
    "view:stores",
    "create:store",
    "edit:store",
    "delete:store",
    "switch:store",
    "view:settings",
    "edit:business-settings",
    "edit:tax-config",
    "edit:payment-gateway",
    "view:subscription",
    "manage:subscription",
    "view:billing",
  ],

  ADMIN: [
    // Business management - no subscription/billing
    "view:dashboard",
    "view:analytics",
    "access:pos",
    "create:invoice",
    "view:invoices",
    "edit:invoice",
    "delete:invoice",
    "view:products",
    "create:product",
    "edit:product",
    "delete:product",
    "view:inventory",
    "manage:inventory",
    "view:stock-logs",
    "create:stock-log",
    "view:customers",
    "create:customer",
    "edit:customer",
    "delete:customer",
    "view:suppliers",
    "create:supplier",
    "edit:supplier",
    "delete:supplier",
    "view:team",
    "create:user",
    "edit:user",
    "view:reports",
    "view:advanced-analytics",
    "export:reports",
    "view:stores",
    "create:store",
    "edit:store",
    "switch:store",
    "view:settings",
    "edit:business-settings",
    "edit:tax-config",
    "edit:payment-gateway",
  ],

  MANAGER: [
    // Store operations - inventory, customers, reports
    "view:dashboard",
    "access:pos",
    "create:invoice",
    "view:invoices",
    "edit:invoice",
    "view:products",
    "create:product",
    "edit:product",
    "view:inventory",
    "manage:inventory",
    "view:stock-logs",
    "create:stock-log",
    "view:customers",
    "create:customer",
    "edit:customer",
    "view:suppliers",
    "view:purchases",
    "create:purchase",
    "view:reports",
    "export:reports",
    "switch:store",
    "view:settings",
  ],

  STAFF: [
    // Limited operations - sales, basic inventory
    "view:dashboard",
    "access:pos",
    "create:invoice",
    "view:invoices",
    "view:products",
    "view:inventory",
    "view:stock-logs",
    "view:customers",
    "create:customer",
    "view:stores",
    "switch:store",
  ],

  CASHIER: [
    // POS only - billing and invoices
    "view:dashboard",
    "access:pos",
    "create:invoice",
    "view:invoices",
    "view:products",
    "view:customers",
    "create:customer",
    "view:stores",
    "switch:store",
  ],
};

// Check if a role has a specific permission
export function hasPermission(role: Role, permission: Permission): boolean {
  return ROLE_PERMISSIONS[role]?.includes(permission) || false;
}

// Check if a role has any of the specified permissions
export function hasAnyPermission(role: Role, permissions: Permission[]): boolean {
  return permissions.some((permission) => hasPermission(role, permission));
}

// Check if a role has all of the specified permissions
export function hasAllPermissions(role: Role, permissions: Permission[]): boolean {
  return permissions.every((permission) => hasPermission(role, permission));
}

// Get all permissions for a role
export function getRolePermissions(role: Role): Permission[] {
  return ROLE_PERMISSIONS[role] || [];
}

// Middleware helper to check permissions
export function requirePermission(permission: Permission) {
  return (role: Role) => {
    if (!hasPermission(role, permission)) {
      throw new Error(`Insufficient permissions. Required: ${permission}`);
    }
    return true;
  };
}

// Get user-friendly role name
export function getRoleName(role: Role): string {
  const roleNames: Record<Role, string> = {
    SAAS_ADMIN: "SaaS Administrator",
    OWNER: "Owner",
    ADMIN: "Administrator",
    MANAGER: "Manager",
    STAFF: "Staff",
    CASHIER: "Cashier",
  };
  return roleNames[role] || role;
}

// Get role description
export function getRoleDescription(role: Role): string {
  const descriptions: Record<Role, string> = {
    SAAS_ADMIN: "Super Admin with full system control",
    OWNER: "Full access to all features including subscription and billing",
    ADMIN: "Business management access - settings, analytics, and team management",
    MANAGER: "Store operations - inventory, customers, and reports",
    STAFF: "Limited access - sales and basic operations",
    CASHIER: "POS access only - billing and invoices",
  };
  return descriptions[role] || "";
}

// Route access control
export const ROUTE_PERMISSIONS: Record<string, Permission[]> = {
  "/dashboard": ["view:dashboard"],
  "/dashboard/pos": ["access:pos"],
  "/dashboard/catalog/products": ["view:products"],
  "/dashboard/inventory": ["view:inventory"],
  "/dashboard/purchases/suppliers": ["view:suppliers"],
  "/dashboard/customers": ["view:customers"],
  "/dashboard/settings/users": ["view:team"],
  "/dashboard/sales/invoices": ["view:invoices"],
  "/dashboard/analytics": ["view:analytics"],
  "/dashboard/reports": ["view:reports"],
  "/dashboard/settings/stores": ["view:stores"],
  "/dashboard/settings/tax": ["edit:tax-config"],
  "/dashboard/settings/business": ["view:settings"],
  "/dashboard/finance/expenses": ["view:dashboard"],
  "/dashboard/finance/day-close": ["view:dashboard"],
  "/saas-admin": ["view:analytics"], // Placeholder permission
};

// Check if user can access a route
export function canAccessRoute(role: Role, route: string): boolean {
  const requiredPermissions = ROUTE_PERMISSIONS[route];
  if (!requiredPermissions) return true; // No specific permissions required
  return hasAnyPermission(role, requiredPermissions);
}
