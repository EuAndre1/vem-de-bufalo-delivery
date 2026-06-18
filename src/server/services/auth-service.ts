import { cookies } from "next/headers";
import { getPrisma } from "@/lib/db/prisma";
import { verifyPassword } from "@/lib/auth/password";
import {
  createSessionToken,
  getSessionExpiry,
  hashSessionToken,
  sessionCookieName,
} from "@/lib/auth/tokens";
import { DomainError } from "@/lib/domain-error";

export async function loginWithEmailAndPassword(input: { email: string; password: string }) {
  const prisma = getPrisma();
  const user = await prisma.user.findUnique({
    where: { email: input.email.toLowerCase().trim() },
  });

  if (!user?.passwordHash || !user.isActive) {
    throw new DomainError("UNAUTHORIZED", "Credenciais inválidas.");
  }

  const valid = await verifyPassword(input.password, user.passwordHash);

  if (!valid) {
    throw new DomainError("UNAUTHORIZED", "Credenciais inválidas.");
  }

  const token = createSessionToken();
  const expiresAt = getSessionExpiry();

  await prisma.session.create({
    data: {
      tokenHash: hashSessionToken(token),
      userId: user.id,
      expiresAt,
    },
  });

  const cookieStore = await cookies();
  cookieStore.set(sessionCookieName, token, {
    httpOnly: true,
    sameSite: "lax",
    secure: process.env.NODE_ENV === "production",
    path: "/",
    expires: expiresAt,
  });

  return user;
}

export async function logoutCurrentSession() {
  const cookieStore = await cookies();
  const token = cookieStore.get(sessionCookieName)?.value;

  if (token) {
    await getPrisma().session.deleteMany({
      where: { tokenHash: hashSessionToken(token) },
    });
  }

  cookieStore.delete(sessionCookieName);
}
