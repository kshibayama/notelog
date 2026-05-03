import type { Metadata } from "next";
import Link from "next/link";
import { notFound } from "next/navigation";

import "../globals.css";

import { LanguageSwitcher } from "@/components/language-switcher";
import { getDictionary, isLocale, type Locale } from "@/lib/i18n";

type LocaleLayoutProps = {
  children: React.ReactNode;
  params: Promise<{
    locale: string;
  }>;
};

export async function generateMetadata({
  params,
}: Pick<LocaleLayoutProps, "params">): Promise<Metadata> {
  const { locale: localeParam } = await params;
  const locale = isLocale(localeParam) ? localeParam : "ja";
  const dictionary = getDictionary(locale);

  return {
    title: dictionary.site.title,
    description: dictionary.site.tagline,
  };
}

export default async function LocaleLayout({
  children,
  params,
}: LocaleLayoutProps) {
  const { locale: localeParam } = await params;
  if (!isLocale(localeParam)) {
    notFound();
  }

  const locale: Locale = localeParam;
  const dictionary = getDictionary(locale);

  return (
    <html lang={locale}>
      <body>
        <header className="site-header">
          <div className="shell site-header-inner">
            <Link className="brand" href={`/${locale}`}>
              <span className="brand-title">{dictionary.site.title}</span>
              <span className="brand-tagline">{dictionary.site.tagline}</span>
            </Link>

            <nav className="nav" aria-label="Primary">
              <Link className="nav-link" href={`/${locale}`}>
                {dictionary.site.posts}
              </Link>
              <Link className="nav-link" href={`/${locale}/admin`}>
                {dictionary.site.admin}
              </Link>
              <LanguageSwitcher
                currentLocale={locale}
                label={dictionary.site.language}
              />
            </nav>
          </div>
        </header>

        <main className="main">
          <div className="shell">{children}</div>
        </main>

        <footer className="site-footer">
          <div className="shell">{dictionary.site.footer}</div>
        </footer>
      </body>
    </html>
  );
}
