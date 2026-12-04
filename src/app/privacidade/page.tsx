"use client";

import { useEffect, useState } from "react";
import Link from "next/link";
import { COPY, LOCALE_STORAGE_KEY, type Locale } from "@/lib/i18n";
import { LanguageSwitcher } from "@/components/LanguageSwitcher";

export default function PrivacidadePage() {
  const [locale, setLocale] = useState<Locale>("pt");

  useEffect(() => {
    const saved = window.localStorage.getItem(LOCALE_STORAGE_KEY) as Locale | null;
    if (saved && saved in COPY) {
      setLocale(saved);
      document.documentElement.lang = saved;
    }
  }, []);

  const handleChangeLocale = (next: Locale) => {
    setLocale(next);
    window.localStorage.setItem(LOCALE_STORAGE_KEY, next);
    document.documentElement.lang = next;
  };

  const t = COPY[locale];

  return (
    <main className="min-h-screen bg-slate-950 text-slate-100 p-6 md:p-10">
      <div className="max-w-3xl mx-auto space-y-6">
        <div className="flex flex-wrap items-center justify-between gap-4 border-b border-slate-800 pb-4">
          <h1 className="text-2xl font-bold">{t.privacyTitle}</h1>
          <div className="flex items-center gap-4">
            <LanguageSwitcher locale={locale} onChange={handleChangeLocale} />
            <Link href="/" className="text-sm text-emerald-400 hover:underline">
              {t.backHome}
            </Link>
          </div>
        </div>

        <p className="text-xs text-slate-400">{t.updatedAt}</p>

        <section className="space-y-2 text-sm text-slate-300 leading-relaxed">
          <h2 className="text-base font-semibold text-white">{t.privacyLegalHeading}</h2>
          <p>{t.privacyLegalBody}</p>
        </section>

        <section className="space-y-2 text-sm text-slate-300 leading-relaxed">
          <h2 className="text-base font-semibold text-white">{t.privacyDataHeading}</h2>
          <p>{t.privacyDataBody}</p>
        </section>

        <section className="space-y-2 text-sm text-slate-300 leading-relaxed">
          <h2 className="text-base font-semibold text-white">{t.privacyRightsHeading}</h2>
          <p>{t.privacyRightsBody}</p>
        </section>
      </div>
    </main>
  );
}
