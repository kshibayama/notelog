import Link from "next/link";
import { notFound } from "next/navigation";

import { formatDate } from "@/lib/dates";
import { getDictionary, isLocale, type Locale } from "@/lib/i18n";
import {
  listPublishedPosts,
  listPublishedTags,
} from "@/lib/posts-repository";

export const runtime = "nodejs";
export const dynamic = "force-dynamic";

type PageProps = {
  params: Promise<{
    locale: string;
  }>;
  searchParams: Promise<Record<string, string | string[] | undefined>>;
};

export default async function HomePage({ params, searchParams }: PageProps) {
  const { locale: localeParam } = await params;
  if (!isLocale(localeParam)) {
    notFound();
  }

  const locale: Locale = localeParam;
  const dictionary = getDictionary(locale);
  const resolvedSearchParams = await searchParams;
  const query = firstParam(resolvedSearchParams.q);
  const activeTag = firstParam(resolvedSearchParams.tag);
  const posts = listPublishedPosts({ query, tag: activeTag });
  const tags = listPublishedTags();

  return (
    <>
      <section>
        <div className="page-kicker">{dictionary.public.latestPosts}</div>
        <h1 className="page-title">{dictionary.site.title}</h1>
        <p className="page-copy">{dictionary.site.tagline}</p>
      </section>

      <div className="toolbar">
        <form className="search-form">
          <input
            className="input"
            defaultValue={query}
            name="q"
            placeholder={dictionary.public.searchPlaceholder}
            style={{ width: 260 }}
            type="search"
          />
          {activeTag ? <input name="tag" type="hidden" value={activeTag} /> : null}
          <button className="button" type="submit">
            {dictionary.public.search}
          </button>
          {query || activeTag ? (
            <Link className="button-secondary" href={`/${locale}`}>
              {dictionary.public.clear}
            </Link>
          ) : null}
        </form>

        {tags.length > 0 ? (
          <div className="tag-row" aria-label={dictionary.public.tagged}>
            <Link
              className={
                activeTag ? "tag tag-link" : "tag tag-link tag-link-active"
              }
              href={`/${locale}${query ? `?q=${encodeURIComponent(query)}` : ""}`}
            >
              {dictionary.public.allTags}
            </Link>
            {tags.map((tag) => (
              <Link
                className={
                  activeTag === tag
                    ? "tag tag-link tag-link-active"
                    : "tag tag-link"
                }
                href={`/${locale}?tag=${encodeURIComponent(tag)}${
                  query ? `&q=${encodeURIComponent(query)}` : ""
                }`}
                key={tag}
              >
                {tag}
              </Link>
            ))}
          </div>
        ) : null}
      </div>

      {posts.length === 0 ? (
        <div className="panel">
          <p className="muted">
            {query || activeTag
              ? dictionary.public.noResults
              : dictionary.public.noPosts}
          </p>
        </div>
      ) : (
        <div className="post-grid">
          {posts.map((post) => (
            <article className="post-card" key={post.id}>
              <div>
                <p className="muted">
                  {dictionary.public.publishedOn}{" "}
                  {formatDate(locale, post.publishedAt)}
                </p>
                <h2>
                  <Link href={`/${locale}/posts/${post.slug}`}>
                    {post.title}
                  </Link>
                </h2>
                <p className="muted">{post.excerpt}</p>
              </div>

              <div className="form-grid">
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
                <Link
                  className="button-secondary"
                  href={`/${locale}/posts/${post.slug}`}
                >
                  {dictionary.public.readMore}
                </Link>
              </div>
            </article>
          ))}
        </div>
      )}
    </>
  );
}

function firstParam(value: string | string[] | undefined) {
  return Array.isArray(value) ? value[0] : value;
}
