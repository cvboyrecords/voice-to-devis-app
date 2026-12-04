import Link from "next/link";

export default function TermosPage() {
  return (
    <main className="min-h-screen bg-slate-950 text-slate-100 p-6 md:p-10">
      <div className="max-w-3xl mx-auto space-y-6">
        <div className="flex items-center justify-between border-b border-slate-800 pb-4">
          <h1 className="text-2xl font-bold">Termos e Condições de Utilização</h1>
          <Link href="/" className="text-sm text-emerald-400 hover:underline">
            ← Voltar ao painel
          </Link>
        </div>

        <p className="text-xs text-slate-400">
          Última atualização: dezembro de 2026 • CV Boy Records Productions
        </p>

        <section className="space-y-2 text-sm text-slate-300 leading-relaxed">
          <h2 className="text-base font-semibold text-white">1. Objeto e Utilização</h2>
          <p>
            A aplicação Voice to Devis disponibiliza ferramentas de gestão, revisão, aprovação e
            pagamento de orçamentos. O utilizador compromete-se a fornecer informações verdadeiras e
            a não utilizar a plataforma para fins ilícitos ou abusivos.
          </p>
        </section>

        <section className="space-y-2 text-sm text-slate-300 leading-relaxed">
          <h2 className="text-base font-semibold text-white">2. Pagamentos, Orçamentos e Responsabilidade</h2>
          <p>
            A aprovação de um orçamento e a conclusão de pagamentos (incluindo integrações com
            Stripe e webhooks associados) regem-se pelas condições acordadas em cada proposta ou
            fatura. O serviço é fornecido com esforços razoáveis de disponibilidade e segurança,
            sem prejuízo de manutenções técnicas ou falhas de terceiros fora do controlo direto.
          </p>
        </section>
      </div>
    </main>
  );
}
