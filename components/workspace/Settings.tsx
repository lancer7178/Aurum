import { cookies } from "next/headers";
import { redirect } from "next/navigation";
import { isLocale, LOCALE_COOKIE, sectionPath, type Copy, type Locale } from "@/lib/workspace";
import { PageHeading, Panel, SelectField } from "./Primitives";

async function saveSettings(form: FormData) {
  "use server";
  const lang = form.get("language");
  const locale = isLocale(lang) ? lang : "ar";
  const store = await cookies();
  const options = { path: "/", sameSite: "lax" as const, maxAge: 31_536_000 };
  store.set(LOCALE_COOKIE, locale, options);
  store.set("aurum-numbers", form.get("numbers") === "latin" ? "latin" : "locale", options);
  store.set("aurum-currency", form.get("currency") === "code" ? "code" : "symbol", options);
  redirect(sectionPath(locale, "settings") + "?saved=1");
}

export default async function Settings({ lang, copy, saved }: {lang: Locale; copy: Copy; saved: boolean}) {
  const store = await cookies();
  return <div className="aurum-frame">
    <PageHeading title={copy.settings} description={copy.settingsIntro} />
    <div className="aurum-split">
      <Panel>
        <form className="aurum-form" action={saveSettings}>
          <SelectField label={copy.language} name="language" defaultValue={lang}>
            <option value="ar" lang="ar">العربية</option><option value="en" lang="en">English</option>
          </SelectField>
          <SelectField label={copy.numbers} name="numbers" defaultValue={store.get("aurum-numbers")?.value ?? "locale"}>
            <option value="locale">{copy.defaultNumbers}</option><option value="latin">{copy.western}</option>
          </SelectField>
          <SelectField label={copy.currency} name="currency" defaultValue={store.get("aurum-currency")?.value ?? "symbol"}>
            <option value="symbol">{copy.symbol}</option><option value="code">{copy.code}</option>
          </SelectField>
          <div><button type="submit" className="aurum-button" data-primary="true">{copy.save}</button></div>
          {saved && <p role="status" style={{ color: "var(--aurum-positive)" }}>{copy.settingsSaved}</p>}
        </form>
      </Panel>
      <Panel title={copy.about} className="aurum-form">
        <p>{copy.tagline}</p><p className="aurum-muted">{copy.intro}</p><p className="aurum-disclaimer">{copy.disclaimer}</p>
      </Panel>
    </div>
  </div>;
}
