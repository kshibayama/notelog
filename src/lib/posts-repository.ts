import "server-only";

import { getDatabase } from "@/lib/db";
import {
  type Post,
  type PostInput,
  postMatchesSearch,
} from "@/lib/posts";

type PostRow = {
  id: number;
  title: string;
  slug: string;
  excerpt: string;
  body: string;
  tags: string;
  status: "draft" | "published";
  published_at: string | null;
  created_at: string;
  updated_at: string;
};

type ListPublishedPostsOptions = {
  query?: string;
  tag?: string;
};

export function listPublishedPosts(options: ListPublishedPostsOptions = {}) {
  const rows = getDatabase()
    .prepare(
      `
      SELECT *
      FROM posts
      WHERE status = 'published'
      ORDER BY COALESCE(published_at, created_at) DESC, id DESC
    `,
    )
    .all() as PostRow[];

  return rows
    .map(mapPost)
    .filter((post) => !options.tag || post.tags.includes(options.tag))
    .filter((post) => !options.query || postMatchesSearch(post, options.query));
}

export function listPublishedTags() {
  const tags = new Set<string>();
  for (const post of listPublishedPosts()) {
    for (const tag of post.tags) {
      tags.add(tag);
    }
  }

  return [...tags].sort((a, b) => a.localeCompare(b));
}

export function listAdminPosts() {
  const rows = getDatabase()
    .prepare(
      `
      SELECT *
      FROM posts
      ORDER BY updated_at DESC, id DESC
    `,
    )
    .all() as PostRow[];

  return rows.map(mapPost);
}

export function getPublishedPostBySlug(slug: string) {
  const row = getDatabase()
    .prepare(
      `
      SELECT *
      FROM posts
      WHERE slug = ? AND status = 'published'
      LIMIT 1
    `,
    )
    .get(slug) as PostRow | undefined;

  return row ? mapPost(row) : null;
}

export function getPostById(id: number) {
  const row = getDatabase()
    .prepare("SELECT * FROM posts WHERE id = ? LIMIT 1")
    .get(id) as PostRow | undefined;

  return row ? mapPost(row) : null;
}

export function isSlugAvailable(slug: string, currentPostId?: number) {
  const row = getDatabase()
    .prepare("SELECT id FROM posts WHERE slug = ? LIMIT 1")
    .get(slug) as { id: number } | undefined;

  return !row || row.id === currentPostId;
}

export function createPost(input: PostInput) {
  const now = new Date().toISOString();

  const result = getDatabase()
    .prepare(
      `
      INSERT INTO posts (
        title, slug, excerpt, body, tags, status, published_at, created_at, updated_at
      ) VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?)
    `,
    )
    .run(
      input.title,
      input.slug,
      input.excerpt,
      input.body,
      JSON.stringify(input.tags),
      input.status,
      input.publishedAt,
      now,
      now,
    );

  return getPostById(Number(result.lastInsertRowid));
}

export function updatePost(id: number, input: PostInput) {
  const now = new Date().toISOString();

  getDatabase()
    .prepare(
      `
      UPDATE posts
      SET
        title = ?,
        slug = ?,
        excerpt = ?,
        body = ?,
        tags = ?,
        status = ?,
        published_at = ?,
        updated_at = ?
      WHERE id = ?
    `,
    )
    .run(
      input.title,
      input.slug,
      input.excerpt,
      input.body,
      JSON.stringify(input.tags),
      input.status,
      input.publishedAt,
      now,
      id,
    );

  return getPostById(id);
}

export function deletePost(id: number) {
  getDatabase().prepare("DELETE FROM posts WHERE id = ?").run(id);
}

function mapPost(row: PostRow): Post {
  return {
    id: row.id,
    title: row.title,
    slug: row.slug,
    excerpt: row.excerpt,
    body: row.body,
    tags: parseTags(row.tags),
    status: row.status,
    publishedAt: row.published_at,
    createdAt: row.created_at,
    updatedAt: row.updated_at,
  };
}

function parseTags(value: string) {
  try {
    const parsed = JSON.parse(value);
    return Array.isArray(parsed)
      ? parsed.filter((tag): tag is string => typeof tag === "string")
      : [];
  } catch {
    return [];
  }
}
