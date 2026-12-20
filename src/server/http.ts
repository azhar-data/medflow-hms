import { randomUUID } from "node:crypto";
import { NextResponse } from "next/server";
import { z } from "zod";

export class ApiError extends Error {
  constructor(
    public status: number,
    message: string,
  ) {
    super(message);
  }
}
export async function jsonBody(request: Request) {
  if (!request.headers.get("content-type")?.includes("application/json"))
    throw new ApiError(415, "Use application/json.");
  const reader = request.body?.getReader();
  if (!reader) throw new ApiError(400, "A JSON body is required.");
  const chunks: Uint8Array[] = [];
  let size = 0;
  try {
    while (true) {
      const { done, value } = await reader.read();
      if (done) break;
      size += value.byteLength;
      if (size > 65536) {
        await reader.cancel();
        throw new ApiError(413, "Request is too large.");
      }
      chunks.push(value);
    }
    return JSON.parse(Buffer.concat(chunks).toString("utf8")) as unknown;
  } catch (err) {
    if (err instanceof ApiError) throw err;
    throw new ApiError(400, "Invalid JSON.");
  }
}
export function assertOrigin(request: Request) {
  const expected = process.env.APP_ORIGIN;
  if (!expected && process.env.NODE_ENV === "production")
    throw new ApiError(503, "Application origin is not configured.");
  if (request.headers.get("origin") !== new URL(expected || request.url).origin)
    throw new ApiError(403, "Request origin is not allowed.");
}
export function route(
  fn: (request: Request, requestId: string) => Promise<NextResponse>,
) {
  return async (request: Request) => {
    const requestId = randomUUID();
    try {
      const result = await fn(request, requestId);
      result.headers.set("Cache-Control", "no-store, private");
      result.headers.set("X-Request-Id", requestId);
      return result;
    } catch (err) {
      let status = 500;
      let error = "Something went wrong. Please try again.";
      if (err instanceof ApiError) {
        status = err.status;
        error = err.message;
      } else if (err instanceof z.ZodError) {
        status = 400;
        error = err.issues
          .map((issue) => `${issue.path.join(".")}: ${issue.message}`)
          .join("; ");
      } else {
        const code = (err as { code?: string }).code;
        if (code === "23505") {
          status = 409;
          error =
            "This record or time slot already exists. Refresh and choose another.";
        }
        if (code === "23503") {
          status = 409;
          error = "A linked record is missing or still in use.";
        }
        if (code === "23514") {
          status = 409;
          error = "This change conflicts with the current record state.";
        }
        console.error(
          JSON.stringify({
            event: "request_failed",
            requestId,
            code: code || "INTERNAL",
            status,
          }),
        );
      }
      return NextResponse.json(
        { error, requestId },
        {
          status,
          headers: {
            "Cache-Control": "no-store, private",
            "X-Request-Id": requestId,
            ...(status === 429 ? { "Retry-After": "900" } : {}),
          },
        },
      );
    }
  };
}
