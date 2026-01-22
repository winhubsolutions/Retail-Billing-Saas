import { SignJWT, jwtVerify } from "jose";

const secret = new TextEncoder().encode(
  process.env.JWT_SECRET || "super-secret-key-that-should-be-in-env-variables-and-is-long"
);

// eslint-disable-next-line @typescript-eslint/no-explicit-any
export async function signJWT(payload: Record<string, any>) {
  return await new SignJWT(payload)
    .setProtectedHeader({ alg: "HS256" })
    .setIssuedAt()
    .setExpirationTime("24h")
    .sign(secret);
}

export interface JWTPayload {
  id: string;
  email: string;
  role: string;
  businessId: string;
  sub: string;
  [key: string]: any;
}

export async function verifyJWT(token: string): Promise<JWTPayload | null> {
  try {
    const { payload } = await jwtVerify(token, secret);
    return payload as unknown as JWTPayload;
  } catch {
    return null;
  }
}
