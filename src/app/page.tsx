import Link from "next/link";
import { API_BASE_URL } from "@/lib/api";

export default function HomePage() {
  return (
    <main className="min-h-screen bg-slate-950 text-slate-100 p-8 flex flex-col justify-between">
      <div className="max-w-4xl w-full mx-auto space-y-6">
        <div className="border border-slate-800 bg-slate-900/80 rounded-2xl p-6">
          <p className="text-xs uppercase tracking-widest text-emerald-400 font-semibold">
            CV Boy Records Productions • SaaS
          </p>
          <h1 className="text-3xl font-bold mt-2">Voice to Devis</h1>
          <p className="text-slate-300 mt-2">
            Painel e fluxo de aprovação/pagamento ligado ao backend em produção.
          </p>
          <div className="mt-4 text-xs text-slate-400 bg-slate-950 border border-slate-800 rounded-lg p-3 break-all">
            API configurada: <span className="text-slate-200 font-mono">{API_BASE_URL}</span>
          </div>
        </div>
      </div>

      <footer className="max-w-4xl w-full mx-auto pt-8 mt-10 border-t border-slate-800/80 flex flex-wrap items-center justify-between gap-4 text-xs text-slate-400">
        <span>© {new Date().getFullYear()} CV Boy Records Productions</span>
        <div className="flex items-center gap-5">
          <Link href="/privacidade" className="hover:text-slate-200 underline-offset-4 hover:underline">
            Política de Privacidade
          </Link>
          <Link href="/termos" className="hover:text-slate-200 underline-offset-4 hover:underline">
            Termos e Condições
          </Link>
        </div>
      </footer>
    </main>
  );
}
