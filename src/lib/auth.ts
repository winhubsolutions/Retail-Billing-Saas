// This is a placeholder for authentication logic
// You can use libraries like NextAuth.js or Iron Session

export const getSession = async () => {
  // Mock session
  return {
    user: {
      id: "user_1",
      name: "Store Manager",
      email: "admin@store.com",
      role: "ADMIN",
      businessId: "biz_1",
    }
  };
};

export const getServerSession = getSession;

export const checkPermission = (role: string, requiredRole: string) => {
  if (requiredRole === "ADMIN") {
    return role === "ADMIN";
  }
  return true;
};
