import { NextResponse } from "next/server";
import { route, assertOrigin, jsonBody } from "@/server/http";
import { signIn, setSessionCookie, sessionToken } from "@/server/auth";
import { loginSchema } from "@/server/validation";
export const runtime = "nodejs";
export const POST = route(async (request, requestId) => {
  assertOrigin(request);
  const { email, password } = loginSchema.parse(await jsonBody(request));
  const result = await signIn(
    email,
    password,
    requestId,
    sessionToken(request),
  );
  return setSessionCookie(
    NextResponse.json({ user: result.user }),
    result.token,
  );
});
