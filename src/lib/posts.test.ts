import { describe, expect, it } from "vitest";

import {
  normalizeTags,
  postMatchesSearch,
  slugify,
  type Post,
  validatePostInput,
} from "@/lib/posts";

describe("slugify", () => {
  it("normalizes headings into URL-safe slugs", () => {
    expect(slugify("Hello, Next.js World!")).toBe("hello-next-js-world");
  });

  it("drops unsupported characters", () => {
    expect(slugify("日本語タイトル")).toBe("");
  });
});

describe("normalizeTags", () => {
  it("trims, splits, and removes duplicate tags case-insensitively", () => {
    expect(normalizeTags("Next.js, SQLite\nnext.js, Markdown")).toEqual([
      "Next.js",
      "SQLite",
      "Markdown",
    ]);
  });
});

describe("validatePostInput", () => {
  it("creates a draft input with a generated slug", () => {
    const result = validatePostInput({
      title: "Hello World",
      slug: "",
      excerpt: "Short intro",
      body: "Body",
      tags: "Next.js",
      status: "draft",
      publishedAt: "",
    });

    expect(result).toEqual({
      ok: true,
      value: {
        title: "Hello World",
        slug: "hello-world",
        excerpt: "Short intro",
        body: "Body",
        tags: ["Next.js"],
        status: "draft",
        publishedAt: null,
      },
    });
  });

  it("defaults publishedAt when publishing without a date", () => {
    const now = new Date("2026-05-03T00:00:00.000Z");
    const result = validatePostInput(
      {
        title: "Hello World",
        slug: "hello-world",
        excerpt: "Short intro",
        body: "Body",
        tags: "",
        status: "published",
        publishedAt: "",
      },
      now,
    );

    expect(result.ok).toBe(true);
    if (result.ok) {
      expect(result.value.publishedAt).toBe("2026-05-03T00:00:00.000Z");
    }
  });

  it("rejects missing body", () => {
    const result = validatePostInput({
      title: "Hello World",
      slug: "hello-world",
      excerpt: "Short intro",
      body: "",
      tags: "",
      status: "draft",
      publishedAt: "",
    });

    expect(result).toEqual({ ok: false, code: "bodyRequired" });
  });
});

describe("postMatchesSearch", () => {
  const post: Post = {
    id: 1,
    title: "SQLite for writers",
    slug: "sqlite-for-writers",
    excerpt: "A local database workflow",
    body: "Markdown editing with search",
    tags: ["CMS", "Next.js"],
    status: "published",
    publishedAt: "2026-05-03T00:00:00.000Z",
    createdAt: "2026-05-03T00:00:00.000Z",
    updatedAt: "2026-05-03T00:00:00.000Z",
  };

  it("matches title, body, excerpt, and tags", () => {
    expect(postMatchesSearch(post, "writers")).toBe(true);
    expect(postMatchesSearch(post, "markdown")).toBe(true);
    expect(postMatchesSearch(post, "database")).toBe(true);
    expect(postMatchesSearch(post, "cms")).toBe(true);
  });

  it("returns false when the query is absent", () => {
    expect(postMatchesSearch(post, "postgres")).toBe(false);
  });
});
