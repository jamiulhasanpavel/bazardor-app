import { connection, NextResponse } from "next/server";
import { isAuthConfigured } from "@/lib/auth";

export async function GET() {
  await connection();
  const authConfigured = isAuthConfigured();
  return NextResponse.json({
    emailPassword: authConfigured,
    google: authConfigured && Boolean(process.env.GOOGLE_CLIENT_ID && process.env.GOOGLE_CLIENT_SECRET),
    github: authConfigured && Boolean(process.env.GITHUB_CLIENT_ID && process.env.GITHUB_CLIENT_SECRET),
  });
}
