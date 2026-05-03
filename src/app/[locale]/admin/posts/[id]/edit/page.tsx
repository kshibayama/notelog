import { notFound } from "next/navigation";

import { savePostAction } from "@/app/[locale]/admin/actions";
import { PostForm } from "@/components/post-form";
import { requireAdmin } from "@/lib/auth";
import { toDateTimeLocalValue } from "@/lib/dates";
import { getErrorMessage, getDictionary, isLocale, type Locale } from "@/lib/i18n";
import { getPostById } from "@/lib/posts-repository";

export const runtime = "nodejs";
export const dynamic = "force-dynamic";

type EditPostPageProps = {
  params: Promise<{
    locale: string;
    id: string;
  }>;
  searchParams: Promise<Record<string, string | string[] | undefined>>;
};

export default async function EditPostPage({
  params,
  searchParams,
}: EditPostPageProps) {
  const { locale: localeParam, id } = await params;
  if (!isLocale(localeParam)) {
    notFound();
  }

  const locale: Locale = localeParam;
  await requireAdmin(locale);

  const postId = Number(id);
  if (!Number.isInteger(postId)) {
    notFound();
  }

  const post = getPostById(postId);
  if (!post) {
    notFound();
  }

  const dictionary = getDictionary(locale);
  const error = firstParam((await searchParams).error);
  const boundSaveAction = savePostAction.bind(null, locale, post.id);

  return (
    <section className="admin-layout">
      <div>
        <div className="page-kicker">{dictionary.site.admin}</div>
        <h1 className="page-title">{dictionary.admin.editPost}</h1>
      </div>

      {error ? <p className="alert">{getErrorMessage(dictionary, error)}</p> : null}

      <PostForm
        action={boundSaveAction}
        labels={dictionary.admin}
        post={post}
        publishedAtValue={toDateTimeLocalValue(post.publishedAt)}
      />
    </section>
  );
}

function firstParam(value: string | string[] | undefined) {
  return Array.isArray(value) ? value[0] : value;
}
