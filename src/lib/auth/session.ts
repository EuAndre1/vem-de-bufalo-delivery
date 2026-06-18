import { cookies } from "next/headers";
import { redirect } from "next/navigation";
import { getPrisma } from "@/lib/db/prisma";
import { DomainError } from "@/lib/domain-error";
import { hashSessionToken, sessionCookieName } from "@/lib/auth/tokens";
import type { DomainUser } from "@/types/domain";

export type SessionContext = {
  user: DomainUser | null;
};

export function getCurrentUser(context: SessionContext) {
  return context.user;
}

export function requireUser(context: SessionContext) {
  const user = getCurrentUser(context);

  if (!user) {
    throw new DomainError("UNAUTHORIZED", "Faça login para continuar.");
  }

  return user;
}

export async function getCurrentSessionUser(): Promise<DomainUser | null> {
  const cookieStore = await cookies();
  const token = cookieStore.get(sessionCookieName)?.value;

  if (!token) {
    return null;
  }

  const prisma = getPrisma();
  const session = await prisma.session.findUnique({
    where: { tokenHash: hashSessionToken(token) },
    include: {
      user: {
        include: {
          storeMembership: true,
          courier: true,
        },
      },
    },
  });

  if (!session || session.expiresAt <= new Date() || !session.user.isActive) {
    return null;
  }

  return {
    id: session.user.id,
    role: session.user.role,
    storeIds: session.user.storeMembership.map((member) => member.storeId),
    courierId: session.user.courier?.id,
  };
}

export async function requireCurrentUser() {
  const user = await getCurrentSessionUser();

  if (!user) {
    redirect("/login");
  }

  return user;
}

export async function requireCurrentAdmin() {
  const user = await requireCurrentUser();

  if (user.role !== "ADMIN") {
    redirect("/delivery");
  }

  return user;
}

export async function requireCurrentMerchant() {
  const user = await requireCurrentUser();

  if (user.role !== "ADMIN" && user.role !== "MERCHANT_OWNER" && user.role !== "MERCHANT_STAFF") {
    redirect("/delivery");
  }

  return user;
}

export async function requireCurrentCourier() {
  const user = await requireCurrentUser();

  if (user.role !== "ADMIN" && user.role !== "COURIER") {
    redirect("/delivery");
  }

  return user;
}
