import { notFound } from "next/navigation";

import { savePostAction } from "@/app/[locale]/admin/actions";
import { PostForm } from "@/components/post-form";
import { requireAdmin } from "@/lib/auth";
import { getErrorMessage, getDictionary, isLocale, type Locale } from "@/lib/i18n";

export const runtime = "nodejs";
export const dynamic = "force-dynamic";

type NewPostPageProps = {
  params: Promise<{
    locale: string;
  }>;
  searchParams: Promise<Record<string, string | string[] | undefined>>;
};

export default async function NewPostPage({
  params,
  searchParams,
}: NewPostPageProps) {
  const { locale: localeParam } = await params;
  if (!isLocale(localeParam)) {
    notFound();
  }

  const locale: Locale = localeParam;
  await requireAdmin(locale);

  const dictionary = getDictionary(locale);
  const error = firstParam((await searchParams).error);
  const boundSaveAction = savePostAction.bind(null, locale, null);

  return (
    <section className="admin-layout">
      <div>
        <div className="page-kicker">{dictionary.site.admin}</div>
        <h1 className="page-title">{dictionary.admin.newPost}</h1>
      </div>

      {error ? <p className="alert">{getErrorMessage(dictionary, error)}</p> : null}

      <PostForm
        action={boundSaveAction}
        labels={dictionary.admin}
        publishedAtValue=""
      />
    </section>
  );
}

function firstParam(value: string | string[] | undefined) {
  return Array.isArray(value) ? value[0] : value;
}
