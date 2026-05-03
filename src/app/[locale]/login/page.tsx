import { redirect } from "next/navigation";

import { loginAction } from "@/app/[locale]/login/actions";
import { isAdminSessionValid } from "@/lib/auth";
import { getDictionary, isLocale, type Locale } from "@/lib/i18n";

type LoginPageProps = {
  params: Promise<{
    locale: string;
  }>;
  searchParams: Promise<Record<string, string | string[] | undefined>>;
};

export default async function LoginPage({
  params,
  searchParams,
}: LoginPageProps) {
  const { locale: localeParam } = await params;
  const locale: Locale = isLocale(localeParam) ? localeParam : "ja";

  if (await isAdminSessionValid()) {
    redirect(`/${locale}/admin`);
  }

  const dictionary = getDictionary(locale);
  const error = firstParam((await searchParams).error);
  const boundLoginAction = loginAction.bind(null, locale);

  return (
    <section className="article">
      <div className="page-kicker">{dictionary.site.admin}</div>
      <h1 className="page-title">{dictionary.login.title}</h1>

      <form action={boundLoginAction} className="panel form-grid">
        {error ? <p className="alert">{loginError(dictionary, error)}</p> : null}

        <label className="form-row">
          <span className="label">{dictionary.login.password}</span>
          <input
            autoComplete="current-password"
            className="input"
            name="password"
            required
            type="password"
          />
        </label>

        <button className="button" type="submit">
          {dictionary.login.submit}
        </button>
      </form>
    </section>
  );
}

function loginError(dictionary: ReturnType<typeof getDictionary>, code: string) {
  switch (code) {
    case "required":
      return dictionary.login.required;
    case "invalid":
      return dictionary.login.invalid;
    case "missingConfig":
      return dictionary.login.missingConfig;
    default:
      return dictionary.errors.unknown;
  }
}

function firstParam(value: string | string[] | undefined) {
  return Array.isArray(value) ? value[0] : value;
}
