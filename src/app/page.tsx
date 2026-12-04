"use client";

import { useEffect, useState } from "react";
import Link from "next/link";
import { API_BASE_URL } from "@/lib/api";
import { COPY, LOCALE_STORAGE_KEY, type Locale } from "@/lib/i18n";
import { LanguageSwitcher } from "@/components/LanguageSwitcher";

export default function HomePage() {
  const [locale, setLocale] = useState<Locale>("pt");
  const [year, setYear] = useState<number>(2026);

  useEffect(() => {
    setYear(new Date().getFullYear());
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
    document.title = COPY[next].pageTitle;
  };

  useEffect(() => {
    document.title = COPY[locale].pageTitle;
  }, [locale]);

  const t = COPY[locale];

  return (
    <main className="min-h-screen bg-slate-950 text-slate-100 p-8 flex flex-col justify-between">
      <div className="max-w-4xl w-full mx-auto space-y-6">
        <div className="flex items-center justify-end">
          <LanguageSwitcher locale={locale} onChange={handleChangeLocale} />
        </div>

        <div className="border border-slate-800 bg-slate-900/80 rounded-2xl p-6">
          <p className="text-xs uppercase tracking-widest text-emerald-400 font-semibold">
            {t.brandTag}
          </p>
          <h1 className="text-3xl font-bold mt-2">{t.title}</h1>
          <p className="text-slate-300 mt-2">{t.subtitle}</p>
          <div className="mt-4 text-xs text-slate-400 bg-slate-950 border border-slate-800 rounded-lg p-3 break-all">
            {t.apiLabel} <span className="text-slate-200 font-mono">{API_BASE_URL}</span>
          </div>
        </div>
      </div>

      <footer className="max-w-4xl w-full mx-auto pt-8 mt-10 border-t border-slate-800/80 flex flex-wrap items-center justify-between gap-4 text-xs text-slate-400">
        <span>© {year} CV Boy Records Productions</span>
        <div className="flex items-center gap-5">
          <Link href="/privacidade" className="hover:text-slate-200 underline-offset-4 hover:underline">
            {t.privacy}
          </Link>
          <Link href="/termos" className="hover:text-slate-200 underline-offset-4 hover:underline">
            {t.terms}
          </Link>
        </div>
      </footer>
    </main>
  );
}
