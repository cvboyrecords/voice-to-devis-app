import Link from "next/link";

export default function PrivacidadePage() {
  return (
    <main className="min-h-screen bg-slate-950 text-slate-100 p-6 md:p-10">
      <div className="max-w-3xl mx-auto space-y-6">
        <div className="flex items-center justify-between border-b border-slate-800 pb-4">
          <h1 className="text-2xl font-bold">Política de Privacidade</h1>
          <Link href="/" className="text-sm text-emerald-400 hover:underline">
            ← Voltar ao painel
          </Link>
        </div>

        <p className="text-xs text-slate-400">
          Última atualização: dezembro de 2026 • Responsável / Marca: CV Boy Records Productions
        </p>

        <section className="space-y-2 text-sm text-slate-300 leading-relaxed">
          <h2 className="text-base font-semibold text-white">1. Enquadramento Legal</h2>
          <p>
            O tratamento de dados pessoais nesta plataforma segue os princípios do Regulamento Geral
            sobre a Proteção de Dados (RGPD — Regulamento (UE) 2016/679), da{" "}
            <em>Loi Informatique et Libertés</em> (França), da legislação aplicável em Portugal e
            demais jurisdições onde o serviço seja disponibilizado (incluindo enquadramento de
            proteção de dados em Cabo Verde quando aplicável), bem como normas de comércio
            eletrónico e segurança de pagamentos.
          </p>
        </section>

        <section className="space-y-2 text-sm text-slate-300 leading-relaxed">
          <h2 className="text-base font-semibold text-white">2. Dados Tratados e Finalidades</h2>
          <p>
            Tratamos dados necessários à criação, consulta, aprovação e pagamento de orçamentos
            (como dados de identificação/contacto fornecidos, conteúdos submetidos para orçamento —
            incluindo áudio/voz ou texto quando utilizado — registos técnicos de segurança e dados de
            transação). Os pagamentos são processados através da Stripe, sem armazenamento de dados
            completos de cartão na nossa aplicação.
          </p>
        </section>

        <section className="space-y-2 text-sm text-slate-300 leading-relaxed">
          <h2 className="text-base font-semibold text-white">3. Direitos dos Titulares e Contacto</h2>
          <p>
            Nos termos da lei aplicável, o titular dos dados pode solicitar acesso, retificação,
            apagamento, limitação do tratamento, portabilidade ou oposição, bem como apresentar
            reclamação junto da autoridade de controlo competente (como a CNIL em França ou a CNPD
            em Cabo Verde). Para pedidos relacionados com privacidade, utiliza os canais oficiais
            da CV Boy Records Productions.
          </p>
        </section>
      </div>
    </main>
  );
}
