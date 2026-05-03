"use client";

import { useMemo, useState } from "react";

import { MarkdownBody } from "@/components/markdown-body";
import type { Dictionary } from "@/lib/i18n";
import type { Post } from "@/lib/posts";
import { slugify } from "@/lib/posts";

type PostFormProps = {
  action: (formData: FormData) => Promise<void>;
  labels: Dictionary["admin"];
  post?: Post;
  publishedAtValue: string;
};

export function PostForm({
  action,
  labels,
  post,
  publishedAtValue,
}: PostFormProps) {
  const [title, setTitle] = useState(post?.title ?? "");
  const [slug, setSlug] = useState(post?.slug ?? "");
  const [slugEdited, setSlugEdited] = useState(Boolean(post?.slug));
  const [body, setBody] = useState(post?.body ?? "");
  const defaultTags = useMemo(() => post?.tags.join(", ") ?? "", [post]);

  return (
    <form action={action} className="form-grid">
      <div className="form-columns">
        <div className="panel form-grid">
          <label className="form-row">
            <span className="label">{labels.titleLabel}</span>
            <input
              className="input"
              name="title"
              onChange={(event) => {
                const value = event.target.value;
                setTitle(value);
                if (!slugEdited) {
                  setSlug(slugify(value));
                }
              }}
              required
              type="text"
              value={title}
            />
          </label>

          <label className="form-row">
            <span className="label">{labels.slugLabel}</span>
            <input
              className="input"
              name="slug"
              onChange={(event) => {
                setSlugEdited(true);
                setSlug(slugify(event.target.value));
              }}
              pattern="[a-z0-9]+(-[a-z0-9]+)*"
              required
              type="text"
              value={slug}
            />
          </label>

          <label className="form-row">
            <span className="label">{labels.excerptLabel}</span>
            <textarea
              className="textarea"
              name="excerpt"
              required
              style={{ minHeight: 110 }}
              defaultValue={post?.excerpt ?? ""}
            />
          </label>

          <label className="form-row">
            <span className="label">{labels.bodyLabel}</span>
            <textarea
              className="textarea"
              name="body"
              onChange={(event) => setBody(event.target.value)}
              required
              value={body}
            />
          </label>
        </div>

        <aside className="panel form-grid">
          <label className="form-row">
            <span className="label">{labels.statusLabel}</span>
            <select
              className="select"
              defaultValue={post?.status ?? "draft"}
              name="status"
            >
              <option value="draft">{labels.draft}</option>
              <option value="published">{labels.published}</option>
            </select>
          </label>

          <label className="form-row">
            <span className="label">{labels.publishedAtLabel}</span>
            <input
              className="input"
              defaultValue={publishedAtValue}
              name="publishedAt"
              type="datetime-local"
            />
          </label>

          <label className="form-row">
            <span className="label">{labels.tagsLabel}</span>
            <input
              className="input"
              defaultValue={defaultTags}
              name="tags"
              type="text"
            />
            <span className="help">{labels.tagsHelp}</span>
          </label>

          <button className="button" type="submit">
            {post ? labels.save : labels.create}
          </button>
        </aside>
      </div>

      <section className="panel">
        <div className="page-kicker">{labels.preview}</div>
        {body ? <MarkdownBody body={body} /> : <p className="muted">Markdown</p>}
      </section>
    </form>
  );
}
