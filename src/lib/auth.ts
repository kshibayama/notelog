import "server-only";

import { createHmac, timingSafeEqual } from "node:crypto";
import { cookies } from "next/headers";
import { redirect } from "next/navigation";

import type { Locale } from "@/lib/i18n";

const cookieName = "notelog_admin";
const sessionMaxAgeSeconds = 60 * 60 * 24 * 7;

type SessionPayload = {
  exp: number;
};

export type LoginResult =
  | { ok: true }
  | { ok: false; code: "required" | "invalid" | "missingConfig" };

export async function requireAdmin(locale: Locale) {
  if (!(await isAdminSessionValid())) {
    redirect(`/${locale}/login`);
  }
}

export async function isAdminSessionValid() {
  const value = (await cookies()).get(cookieName)?.value;
  if (!value) {
    return false;
  }

  return verifySessionValue(value);
}

export async function loginAdmin(password: string): Promise<LoginResult> {
  const expectedPassword = process.env.ADMIN_PASSWORD;
  const sessionSecret = process.env.SESSION_SECRET;

  if (!expectedPassword || !sessionSecret || sessionSecret.length < 32) {
    return { ok: false, code: "missingConfig" };
  }

  if (!password) {
    return { ok: false, code: "required" };
  }

  if (!safeEqual(password, expectedPassword)) {
    return { ok: false, code: "invalid" };
  }

  const expiresAt = Math.floor(Date.now() / 1000) + sessionMaxAgeSeconds;
  const sessionValue = signSessionValue({ exp: expiresAt }, sessionSecret);

  (await cookies()).set({
    name: cookieName,
    value: sessionValue,
    httpOnly: true,
    sameSite: "lax",
    secure: process.env.NODE_ENV === "production",
    maxAge: sessionMaxAgeSeconds,
    path: "/",
  });

  return { ok: true };
}

export async function logoutAdmin() {
  (await cookies()).delete(cookieName);
}

function signSessionValue(payload: SessionPayload, secret: string) {
  const encodedPayload = Buffer.from(JSON.stringify(payload)).toString(
    "base64url",
  );
  const signature = createHmac("sha256", secret)
    .update(encodedPayload)
    .digest("base64url");

  return `${encodedPayload}.${signature}`;
}

function verifySessionValue(value: string) {
  const sessionSecret = process.env.SESSION_SECRET;
  if (!sessionSecret || sessionSecret.length < 32) {
    return false;
  }

  const [encodedPayload, signature] = value.split(".");
  if (!encodedPayload || !signature) {
    return false;
  }

  const expectedSignature = createHmac("sha256", sessionSecret)
    .update(encodedPayload)
    .digest("base64url");

  if (!safeEqual(signature, expectedSignature)) {
    return false;
  }

  try {
    const payload = JSON.parse(
      Buffer.from(encodedPayload, "base64url").toString("utf8"),
    ) as SessionPayload;

    return payload.exp > Math.floor(Date.now() / 1000);
  } catch {
    return false;
  }
}

function safeEqual(value: string, expected: string) {
  const valueBuffer = Buffer.from(value);
  const expectedBuffer = Buffer.from(expected);

  if (valueBuffer.byteLength !== expectedBuffer.byteLength) {
    return false;
  }

  return timingSafeEqual(valueBuffer, expectedBuffer);
}
