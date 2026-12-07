import "server-only";

import { cookies } from "next/headers";
import { redirect } from "next/navigation";
import type { UserRole } from "@prisma/client";
import {
  SESSION_COOKIE_NAME,
  type SessionPayload,
  verifySessionToken,
  getRedirectPathForRole,
} from "@/lib/auth";

export async function getSession(): Promise<SessionPayload | null> {
  const cookieStore = await cookies();
  const token = cookieStore.get(SESSION_COOKIE_NAME)?.value;
  return verifySessionToken(token);
}

export async function requireAuth(): Promise<SessionPayload> {
  const session = await getSession();
  if (!session) {
    redirect("/#login");
  }
  return session;
}

export async function requireRole(allowedRoles: UserRole[]): Promise<SessionPayload> {
  const session = await requireAuth();
  if (!allowedRoles.includes(session.role)) {
    redirect(getRedirectPathForRole(session.role));
  }
  return session;
}

export function getSupplierScope(session: SessionPayload): string {
  if (session.role !== "SUPPLIER" || !session.supplierId) {
    redirect("/#login");
  }
  return session.supplierId;
}
