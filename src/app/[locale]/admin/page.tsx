import Link from "next/link";
import { notFound } from "next/navigation";

import { deletePostAction } from "@/app/[locale]/admin/actions";
import { logoutAction } from "@/app/[locale]/login/actions";
import { DeletePostButton } from "@/components/delete-post-button";
import { formatDate } from "@/lib/dates";
import { requireAdmin } from "@/lib/auth";
import { getDictionary, isLocale, type Locale } from "@/lib/i18n";
import { listAdminPosts } from "@/lib/posts-repository";

export const runtime = "nodejs";
export const dynamic = "force-dynamic";

type AdminPageProps = {
  params: Promise<{
    locale: string;
  }>;
  searchParams: Promise<Record<string, string | string[] | undefined>>;
};

export default async function AdminPage({
  params,
  searchParams,
}: AdminPageProps) {
  const { locale: localeParam } = await params;
  if (!isLocale(localeParam)) {
    notFound();
  }

  const locale: Locale = localeParam;
  await requireAdmin(locale);

  const dictionary = getDictionary(locale);
  const posts = listAdminPosts();
  const notice = firstParam((await searchParams).notice);
  const boundLogoutAction = logoutAction.bind(null, locale);

  return (
    <section className="admin-layout">
      <div className="toolbar">
        <div>
          <div className="page-kicker">{dictionary.site.admin}</div>
          <h1 className="page-title">{dictionary.admin.title}</h1>
        </div>
        <div className="row-actions">
          <Link className="button" href={`/${locale}/admin/posts/new`}>
            {dictionary.admin.newPost}
          </Link>
          <form action={boundLogoutAction}>
            <button className="button-secondary" type="submit">
              {dictionary.site.logout}
            </button>
          </form>
        </div>
      </div>

      {notice ? (
        <p className="notice">
          {notice === "deleted"
            ? dictionary.admin.deleted
            : dictionary.admin.saved}
        </p>
      ) : null}

      {posts.length === 0 ? (
        <div className="panel">
          <p className="muted">{dictionary.admin.empty}</p>
        </div>
      ) : (
        <div className="table-wrap">
          <table className="admin-table">
            <thead>
              <tr>
                <th>{dictionary.admin.titleLabel}</th>
                <th>{dictionary.admin.status}</th>
                <th>{dictionary.admin.updatedAt}</th>
                <th>{dictionary.admin.actions}</th>
              </tr>
            </thead>
            <tbody>
              {posts.map((post) => {
                const boundDeleteAction = deletePostAction.bind(
                  null,
                  locale,
                  post.id,
                );

                return (
                  <tr key={post.id}>
                    <td>
                      <strong>{post.title}</strong>
                      <div className="muted">/{post.slug}</div>
                    </td>
                    <td>
                      <span
                        className={
                          post.status === "published"
                            ? "status-pill status-published"
                            : "status-pill status-draft"
                        }
                      >
                        {post.status === "published"
                          ? dictionary.admin.published
                          : dictionary.admin.draft}
                      </span>
                    </td>
                    <td>{formatDate(locale, post.updatedAt)}</td>
                    <td>
                      <div className="row-actions">
                        <Link
                          className="button-secondary"
                          href={`/${locale}/admin/posts/${post.id}/edit`}
                        >
                          {dictionary.admin.edit}
                        </Link>
                        <DeletePostButton
                          action={boundDeleteAction}
                          confirmMessage={dictionary.admin.confirmDelete}
                        >
                          {dictionary.admin.delete}
                        </DeletePostButton>
                      </div>
                    </td>
                  </tr>
                );
              })}
            </tbody>
          </table>
        </div>
      )}
    </section>
  );
}

function firstParam(value: string | string[] | undefined) {
  return Array.isArray(value) ? value[0] : value;
}
