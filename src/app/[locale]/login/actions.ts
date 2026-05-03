"use server";

import { redirect } from "next/navigation";

import { loginAdmin, logoutAdmin } from "@/lib/auth";
import type { Locale } from "@/lib/i18n";

export async function loginAction(locale: Locale, formData: FormData) {
  const password = String(formData.get("password") ?? "");
  const result = await loginAdmin(password);

  if (!result.ok) {
    redirect(`/${locale}/login?error=${result.code}`);
  }

  redirect(`/${locale}/admin`);
}

export async function logoutAction(locale: Locale) {
  await logoutAdmin();
  redirect(`/${locale}/login`);
}
