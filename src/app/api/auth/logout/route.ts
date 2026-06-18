import { NextResponse } from "next/server";
import { logoutCurrentSession } from "@/server/services/auth-service";

export async function POST(request: Request) {
  await logoutCurrentSession();
  return NextResponse.redirect(new URL("/login", request.url));
}
