import type { Metadata } from "next";
import Link from "next/link";
import { notFound } from "next/navigation";

import { MarkdownBody } from "@/components/markdown-body";
import { formatDate } from "@/lib/dates";
import { getDictionary, isLocale, type Locale } from "@/lib/i18n";
import { getPublishedPostBySlug } from "@/lib/posts-repository";

export const runtime = "nodejs";
export const dynamic = "force-dynamic";

type PostPageProps = {
  params: Promise<{
    locale: string;
    slug: string;
  }>;
};

export async function generateMetadata({
  params,
}: PostPageProps): Promise<Metadata> {
  const { locale: localeParam, slug } = await params;
  if (!isLocale(localeParam)) {
    return {};
  }

  const post = getPublishedPostBySlug(slug);
  if (!post) {
    return {};
  }

  return {
    title: post.title,
    description: post.excerpt,
  };
}

export default async function PostPage({ params }: PostPageProps) {
  const { locale: localeParam, slug } = await params;
  if (!isLocale(localeParam)) {
    notFound();
  }

  const locale: Locale = localeParam;
  const dictionary = getDictionary(locale);
  const post = getPublishedPostBySlug(slug);

  if (!post) {
    notFound();
  }

  return (
    <article className="article">
      <Link className="button-secondary" href={`/${locale}`}>
        {dictionary.public.backToPosts}
      </Link>

      <header className="article-header">
        <p className="page-kicker">
          {dictionary.public.publishedOn} {formatDate(locale, post.publishedAt)}
        </p>
        <h1 className="page-title">{post.title}</h1>
        <p className="page-copy">{post.excerpt}</p>
        {post.tags.length > 0 ? (
          <div className="tag-row">
            {post.tags.map((tag) => (
              <Link
                className="tag tag-link"
                href={`/${locale}?tag=${encodeURIComponent(tag)}`}
                key={tag}
              >
                {tag}
              </Link>
            ))}
          </div>
        ) : null}
      </header>

      <MarkdownBody body={post.body} />
    </article>
  );
}
