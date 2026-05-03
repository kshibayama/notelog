"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";

import { type Locale, locales } from "@/lib/i18n";

type LanguageSwitcherProps = {
  currentLocale: Locale;
  label: string;
};

export function LanguageSwitcher({
  currentLocale,
  label,
}: LanguageSwitcherProps) {
  const pathname = usePathname();

  return (
    <div aria-label={label} className="nav">
      {locales.map((locale) => (
        <Link
          aria-current={locale === currentLocale ? "page" : undefined}
          className={
            locale === currentLocale
              ? "locale-link locale-link-active"
              : "locale-link"
          }
          href={replaceLocale(pathname, locale)}
          key={locale}
        >
          {locale.toUpperCase()}
        </Link>
      ))}
    </div>
  );
}

function replaceLocale(pathname: string, locale: Locale) {
  const segments = pathname.split("/");
  if (locales.includes(segments[1] as Locale)) {
    segments[1] = locale;
    return segments.join("/") || `/${locale}`;
  }

  return `/${locale}${pathname}`;
}
