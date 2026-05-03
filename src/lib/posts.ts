export const postStatuses = ["draft", "published"] as const;
export type PostStatus = (typeof postStatuses)[number];

export type Post = {
  id: number;
  title: string;
  slug: string;
  excerpt: string;
  body: string;
  tags: string[];
  status: PostStatus;
  publishedAt: string | null;
  createdAt: string;
  updatedAt: string;
};

export type PostInput = {
  title: string;
  slug: string;
  excerpt: string;
  body: string;
  tags: string[];
  status: PostStatus;
  publishedAt: string | null;
};

export type RawPostInput = {
  title: string;
  slug: string;
  excerpt: string;
  body: string;
  tags: string;
  status: string;
  publishedAt: string;
};

export type PostValidationCode =
  | "titleRequired"
  | "slugRequired"
  | "slugInvalid"
  | "excerptRequired"
  | "bodyRequired"
  | "invalidStatus"
  | "invalidPublishedAt";

export type PostValidationResult =
  | { ok: true; value: PostInput }
  | { ok: false; code: PostValidationCode };

const slugPattern = /^[a-z0-9]+(?:-[a-z0-9]+)*$/;

export function slugify(value: string) {
  return value
    .trim()
    .toLowerCase()
    .normalize("NFKD")
    .replace(/[\u0300-\u036f]/g, "")
    .replace(/[^a-z0-9]+/g, "-")
    .replace(/^-+|-+$/g, "")
    .replace(/-{2,}/g, "-");
}

export function normalizeTags(value: string) {
  const seen = new Set<string>();

  return value
    .split(/[,\n]/)
    .map((tag) => tag.trim())
    .filter(Boolean)
    .filter((tag) => {
      const key = tag.toLocaleLowerCase();
      if (seen.has(key)) {
        return false;
      }

      seen.add(key);
      return true;
    });
}

export function isPostStatus(value: string): value is PostStatus {
  return postStatuses.includes(value as PostStatus);
}

export function validatePostInput(
  raw: RawPostInput,
  now: Date = new Date(),
): PostValidationResult {
  const title = raw.title.trim();
  const slug = slugify(raw.slug || raw.title);
  const excerpt = raw.excerpt.trim();
  const body = raw.body.trim();
  const tags = normalizeTags(raw.tags);

  if (!title) {
    return { ok: false, code: "titleRequired" };
  }

  if (!slug) {
    return { ok: false, code: "slugRequired" };
  }

  if (!slugPattern.test(slug)) {
    return { ok: false, code: "slugInvalid" };
  }

  if (!excerpt) {
    return { ok: false, code: "excerptRequired" };
  }

  if (!body) {
    return { ok: false, code: "bodyRequired" };
  }

  if (!isPostStatus(raw.status)) {
    return { ok: false, code: "invalidStatus" };
  }

  let publishedAt: string | null = null;

  if (raw.status === "published") {
    if (raw.publishedAt.trim()) {
      const parsed = new Date(raw.publishedAt);
      if (Number.isNaN(parsed.getTime())) {
        return { ok: false, code: "invalidPublishedAt" };
      }

      publishedAt = parsed.toISOString();
    } else {
      publishedAt = now.toISOString();
    }
  }

  return {
    ok: true,
    value: {
      title,
      slug,
      excerpt,
      body,
      tags,
      status: raw.status,
      publishedAt,
    },
  };
}

export function postMatchesSearch(post: Post, query: string) {
  const normalizedQuery = query.trim().toLocaleLowerCase();
  if (!normalizedQuery) {
    return true;
  }

  const haystack = [
    post.title,
    post.excerpt,
    post.body,
    ...post.tags,
  ]
    .join(" ")
    .toLocaleLowerCase();

  return haystack.includes(normalizedQuery);
}
