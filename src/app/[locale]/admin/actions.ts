"use server";

import { redirect } from "next/navigation";

import { requireAdmin } from "@/lib/auth";
import type { Locale } from "@/lib/i18n";
import {
  createPost,
  deletePost,
  isSlugAvailable,
  updatePost,
} from "@/lib/posts-repository";
import { validatePostInput } from "@/lib/posts";

export async function savePostAction(
  locale: Locale,
  postId: number | null,
  formData: FormData,
) {
  await requireAdmin(locale);

  const validation = validatePostInput({
    title: formValue(formData, "title"),
    slug: formValue(formData, "slug"),
    excerpt: formValue(formData, "excerpt"),
    body: formValue(formData, "body"),
    tags: formValue(formData, "tags"),
    status: formValue(formData, "status"),
    publishedAt: formValue(formData, "publishedAt"),
  });

  const formPath =
    postId === null
      ? `/${locale}/admin/posts/new`
      : `/${locale}/admin/posts/${postId}/edit`;

  if (!validation.ok) {
    redirect(`${formPath}?error=${validation.code}`);
  }

  if (!isSlugAvailable(validation.value.slug, postId ?? undefined)) {
    redirect(`${formPath}?error=slugTaken`);
  }

  if (postId === null) {
    createPost(validation.value);
  } else {
    updatePost(postId, validation.value);
  }

  redirect(`/${locale}/admin?notice=saved`);
}

export async function deletePostAction(locale: Locale, postId: number) {
  await requireAdmin(locale);
  deletePost(postId);
  redirect(`/${locale}/admin?notice=deleted`);
}

function formValue(formData: FormData, key: string) {
  return String(formData.get(key) ?? "");
}
