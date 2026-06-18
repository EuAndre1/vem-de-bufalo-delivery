import { NextResponse } from "next/server";
import { loginWithEmailAndPassword } from "@/server/services/auth-service";

function getRequestOrigin(request: Request) {
  const origin = request.headers.get("origin");

  if (origin) {
    return origin;
  }

  const host = request.headers.get("host");
  const protocol = request.headers.get("x-forwarded-proto") ?? "http";

  return host ? `${protocol}://${host}` : request.url;
}

function getSafeRedirectPath(next: string, fallback: string) {
  const trimmedNext = next.trim();

  if (!trimmedNext || !trimmedNext.startsWith("/") || trimmedNext.startsWith("//")) {
    return fallback;
  }

  return trimmedNext;
}

export async function POST(request: Request) {
  const formData = await request.formData();
  const email = String(formData.get("email") ?? "");
  const password = String(formData.get("password") ?? "");
  const next = String(formData.get("next") ?? "/delivery");

  try {
    const user = await loginWithEmailAndPassword({ email, password });
    const fallback =
      user.role === "ADMIN"
        ? "/admin"
        : user.role === "MERCHANT_OWNER" || user.role === "MERCHANT_STAFF"
          ? "/lojista"
          : user.role === "COURIER"
            ? "/entregador"
            : "/delivery";

    return NextResponse.redirect(
      new URL(getSafeRedirectPath(next, fallback), getRequestOrigin(request)),
    );
  } catch {
    return NextResponse.redirect(new URL("/login?error=invalid", request.url));
  }
}
