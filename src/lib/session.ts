import { getSession } from "@/lib/auth";

export const getCurrentUser = async () => {
  const session = await getSession();
  return session?.user;
};
