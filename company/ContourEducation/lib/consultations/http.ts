import { NextResponse } from "next/server";
import type { ApiError } from "./types";

export function jsonError(error: ApiError, status: number) {
  return NextResponse.json({ error }, { status });
}
