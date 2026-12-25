import { NextResponse } from "next/server";
import { ZodError } from "zod";

/** An error whose message is safe to show to the user. */
export class AppError extends Error {
  constructor(public status: number, message: string) {
    super(message);
  }
}

/** Turns any thrown value into a JSON response without leaking internal details. */
export function errorResponse(error: unknown, tag: string) {
  if (error instanceof AppError) {
    return NextResponse.json({ error: error.message }, { status: error.status });
  }
  if (error instanceof ZodError) {
    return NextResponse.json({ error: error.issues[0]?.message ?? "Invalid request" }, { status: 400 });
  }
  if (error instanceof SyntaxError) {
    return NextResponse.json({ error: "Request body must be valid JSON" }, { status: 400 });
  }
  console.error(`[${tag}]`, error);
  return NextResponse.json({ error: "Something went wrong. Please try again." }, { status: 500 });
}
