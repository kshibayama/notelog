export const locales = ["ja", "en"] as const;
export type Locale = (typeof locales)[number];

export const defaultLocale: Locale = "ja";

export function isLocale(value: string | undefined): value is Locale {
  return locales.includes(value as Locale);
}

export function getLocale(value: string | undefined): Locale {
  return isLocale(value) ? value : defaultLocale;
}

export const dictionaries = {
  ja: {
    site: {
      title: "Notelog",
      tagline: "書くことに集中できる個人ブログCMS",
      posts: "記事",
      admin: "管理",
      login: "ログイン",
      logout: "ログアウト",
      language: "言語",
      footer: "SQLite と Markdown で動く小さなブログCMS",
    },
    public: {
      searchPlaceholder: "記事を検索",
      search: "検索",
      clear: "クリア",
      allTags: "すべて",
      latestPosts: "最新記事",
      noPosts: "公開中の記事はまだありません。",
      noResults: "条件に一致する記事はありません。",
      readMore: "続きを読む",
      tagged: "タグ",
      backToPosts: "記事一覧へ戻る",
      publishedOn: "公開日",
    },
    admin: {
      title: "管理画面",
      newPost: "新規記事",
      editPost: "記事を編集",
      posts: "記事一覧",
      empty: "まだ記事がありません。",
      titleLabel: "タイトル",
      slugLabel: "スラッグ",
      excerptLabel: "概要",
      bodyLabel: "本文",
      tagsLabel: "タグ",
      tagsHelp: "カンマ区切りで入力",
      statusLabel: "状態",
      publishedAtLabel: "公開日時",
      draft: "下書き",
      published: "公開",
      preview: "プレビュー",
      save: "保存",
      create: "作成",
      delete: "削除",
      edit: "編集",
      createdAt: "作成日",
      updatedAt: "更新日",
      status: "状態",
      actions: "操作",
      saved: "保存しました。",
      deleted: "削除しました。",
      confirmDelete: "この記事を削除しますか？",
    },
    login: {
      title: "管理画面にログイン",
      password: "パスワード",
      submit: "ログイン",
      invalid: "パスワードが違います。",
      missingConfig: "ADMIN_PASSWORD と SESSION_SECRET を設定してください。",
      required: "パスワードを入力してください。",
    },
    errors: {
      titleRequired: "タイトルを入力してください。",
      slugRequired: "スラッグを入力してください。",
      slugInvalid: "スラッグは英小文字、数字、ハイフンのみで入力してください。",
      slugTaken: "このスラッグはすでに使われています。",
      excerptRequired: "概要を入力してください。",
      bodyRequired: "本文を入力してください。",
      invalidStatus: "状態が不正です。",
      invalidPublishedAt: "公開日時が不正です。",
      unknown: "エラーが発生しました。",
    },
  },
  en: {
    site: {
      title: "Notelog",
      tagline: "A personal blog CMS built for focused writing",
      posts: "Posts",
      admin: "Admin",
      login: "Login",
      logout: "Logout",
      language: "Language",
      footer: "A small blog CMS powered by SQLite and Markdown",
    },
    public: {
      searchPlaceholder: "Search posts",
      search: "Search",
      clear: "Clear",
      allTags: "All",
      latestPosts: "Latest posts",
      noPosts: "No published posts yet.",
      noResults: "No posts matched those filters.",
      readMore: "Read more",
      tagged: "Tags",
      backToPosts: "Back to posts",
      publishedOn: "Published",
    },
    admin: {
      title: "Admin",
      newPost: "New post",
      editPost: "Edit post",
      posts: "Posts",
      empty: "No posts yet.",
      titleLabel: "Title",
      slugLabel: "Slug",
      excerptLabel: "Excerpt",
      bodyLabel: "Body",
      tagsLabel: "Tags",
      tagsHelp: "Separate tags with commas",
      statusLabel: "Status",
      publishedAtLabel: "Published at",
      draft: "Draft",
      published: "Published",
      preview: "Preview",
      save: "Save",
      create: "Create",
      delete: "Delete",
      edit: "Edit",
      createdAt: "Created",
      updatedAt: "Updated",
      status: "Status",
      actions: "Actions",
      saved: "Saved.",
      deleted: "Deleted.",
      confirmDelete: "Delete this post?",
    },
    login: {
      title: "Log in to admin",
      password: "Password",
      submit: "Login",
      invalid: "The password is incorrect.",
      missingConfig: "Set ADMIN_PASSWORD and SESSION_SECRET.",
      required: "Enter the password.",
    },
    errors: {
      titleRequired: "Enter a title.",
      slugRequired: "Enter a slug.",
      slugInvalid: "Use lowercase letters, numbers, and hyphens for the slug.",
      slugTaken: "This slug is already in use.",
      excerptRequired: "Enter an excerpt.",
      bodyRequired: "Enter the body.",
      invalidStatus: "The status is invalid.",
      invalidPublishedAt: "The published date is invalid.",
      unknown: "Something went wrong.",
    },
  },
} as const;

export type Dictionary = (typeof dictionaries)[Locale];

export function getDictionary(locale: Locale): Dictionary {
  return dictionaries[locale];
}

export type ErrorCode = keyof Dictionary["errors"];

export function getErrorMessage(dictionary: Dictionary, code: string | undefined) {
  if (!code) {
    return undefined;
  }

  return dictionary.errors[code as ErrorCode] ?? dictionary.errors.unknown;
}
