"use client";

import type { Locale } from "@/lib/i18n";

interface LanguageSwitcherProps {
  locale: Locale;
  onChange: (next: Locale) => void;
}

const LANGUAGES: { code: Locale; label: string }[] = [
  { code: "pt", label: "PT" },
  { code: "fr", label: "FR" },
  { code: "en", label: "EN" },
];

export function LanguageSwitcher({ locale, onChange }: LanguageSwitcherProps) {
  return (
    <div
      role="group"
      aria-label="Language selector"
      className="inline-flex items-center rounded-lg border border-slate-800 bg-slate-950 p-1 text-xs"
    >
      {LANGUAGES.map((lang) => {
        const active = locale === lang.code;
        return (
          <button
            key={lang.code}
            type="button"
            onClick={() => onChange(lang.code)}
            className={`px-2.5 py-1 rounded-md font-semibold transition ${
              active
                ? "bg-emerald-500 text-slate-950"
                : "text-slate-300 hover:text-white"
            }`}
          >
            {lang.label}
          </button>
        );
      })}
    </div>
  );
}
