import { SignJWT, jwtVerify } from "jose";
import type { UserRole } from "@prisma/client";

export const SESSION_COOKIE_NAME = "seraya_session";

export interface SessionPayload {
  userId: string;
  email: string;
  name: string;
  role: UserRole;
  supplierId: string | null;
}

export const INTERNAL_ROLES: UserRole[] = [
  "DIREKTUR",
  "KEPALA_PRODUKSI",
  "PETUGAS_PRODUKSI",
  "PETUGAS_GUDANG",
  "PEMASARAN",
  "ADMIN_KEUANGAN",
];

function getJwtSecret(): Uint8Array {
  const secret = process.env.JWT_SECRET;
  if (secret && secret.length > 0) {
    return new TextEncoder().encode(secret);
  }
  if (process.env.NODE_ENV !== "production") {
    return new TextEncoder().encode("dev-only-seraya-jangkos-secret-key-change-me");
  }
  throw new Error("JWT_SECRET environment variable is required in production");
}

export async function signSessionToken(payload: SessionPayload): Promise<string> {
  return new SignJWT({
    userId: payload.userId,
    email: payload.email,
    name: payload.name,
    role: payload.role,
    supplierId: payload.supplierId,
  })
    .setProtectedHeader({ alg: "HS256" })
    .setIssuedAt()
    .setExpirationTime("7d")
    .sign(getJwtSecret());
}

export async function verifySessionToken(
  token: string | undefined | null
): Promise<SessionPayload | null> {
  if (!token) return null;
  try {
    const { payload } = await jwtVerify(token, getJwtSecret(), {
      algorithms: ["HS256"],
    });
    if (
      typeof payload.userId !== "string" ||
      typeof payload.email !== "string" ||
      typeof payload.name !== "string" ||
      typeof payload.role !== "string"
    ) {
      return null;
    }
    return {
      userId: payload.userId,
      email: payload.email,
      name: payload.name,
      role: payload.role as UserRole,
      supplierId: typeof payload.supplierId === "string" ? payload.supplierId : null,
    };
  } catch {
    return null;
  }
}

export function getRedirectPathForRole(role: UserRole): string {
  return role === "SUPPLIER" ? "/supplier" : "/dashboard";
}
