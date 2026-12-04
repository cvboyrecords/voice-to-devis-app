"use client";

import { useEffect, useMemo, useRef, useState } from "react";
import Link from "next/link";
import {
  checkApiHealth,
  createCliente,
  createOrcamento,
  fetchCurrentUser,
  listAuditoria,
  listClientes,
  listOrcamentos,
  loginAccount,
  logoutAccount,
  registerAccount,
  setStoredToken,
  updateOrcamentoEstado,
  type AuthUserDTO,
  type ClienteDTO,
  type LogAuditoriaDTO,
  type MarcoPagamentoDTO,
  type OrcamentoDTO,
} from "@/lib/api";
import { COPY, LOCALE_STORAGE_KEY, type Locale } from "@/lib/i18n";
import { LanguageSwitcher } from "@/components/LanguageSwitcher";

interface DraftItem {
  descricao: string;
  quantidade: string;
  preco_unitario: string;
}

interface DraftMilestone {
  titulo: string;
  condicao_gatilho: string;
  valor: string;
  data_vencimento: string;
}

interface SpeechRecognitionAlternativeLike {
  transcript: string;
}

interface SpeechRecognitionResultLike {
  0: SpeechRecognitionAlternativeLike;
}

interface SpeechRecognitionEventLike {
  resultIndex: number;
  results: ArrayLike<SpeechRecognitionResultLike>;
}

interface SpeechRecognitionErrorEventLike {
  error?: string;
}

interface SpeechRecognitionLike {
  lang: string;
  interimResults: boolean;
  continuous: boolean;
  onresult: ((event: SpeechRecognitionEventLike) => void) | null;
  onerror: ((event: SpeechRecognitionErrorEventLike) => void) | null;
  onend: (() => void) | null;
  start: () => void;
  stop: () => void;
}

function parseDecimal(raw: string): number {
  const normalized = raw.replace(/\s+/g, "").replace(",", ".");
  const value = parseFloat(normalized);
  return Number.isFinite(value) ? value : 0;
}

const EXTRA_UI: Record<
  Locale,
  {
    emptyClientsHint: string;
    emptyClientsAction: string;
    clientCreatedMsg: string;
    zeroTotalWarning: string;
    split5050: string;
    split5050Title1: string;
    split5050Trigger1: string;
    split5050Title2: string;
    split5050Trigger2: string;
    milestonesSumLabel: string;
    milestonesBalanced: string;
    milestonesDiff: string;
    removeRow: string;
    voiceDenied: string;
    voiceNoMic: string;
    voiceNoSpeech: string;
    voiceGenericError: string;
    sharedBadge: string;
    updatingBtn: string;
    milestonesSectionTitle: string;
    paidProgressLabel: string;
    milestonePaid: string;
    milestonePending: string;
    milestonePayBtn: string;
    milestoneNoLink: string;
    auditLabels: Record<string, string>;
  }
> = {
  pt: {
    emptyClientsHint: "Ainda não tens clientes nesta conta. Cria o primeiro em 10 segundos para selecionar aqui.",
    emptyClientsAction: "Criar primeiro cliente",
    clientCreatedMsg: "Cliente guardado e selecionado:",
    zeroTotalWarning: "O montante total está a 0.00. Adiciona pelo menos um item com preço antes de criar o orçamento.",
    split5050: "Aplicar 50% / 50%",
    split5050Title1: "Adjudicação (50%)",
    split5050Trigger1: "Aprovação do orçamento",
    split5050Title2: "Entrega final (50%)",
    split5050Trigger2: "Validação da entrega",
    milestonesSumLabel: "Soma dos marcos",
    milestonesBalanced: "Alinhado com o total",
    milestonesDiff: "Diferença face ao total",
    removeRow: "Remover",
    voiceDenied: "Permissão do microfone bloqueada no navegador ou sistema. Podes escrever diretamente abaixo sem qualquer limite.",
    voiceNoMic: "Nenhum microfone ativo foi detetado. Escreve ou cola o pedido diretamente na caixa abaixo.",
    voiceNoSpeech: "Não foi detetada voz. Tenta falar mais perto do microfone ou escreve diretamente abaixo.",
    voiceGenericError: "O ditado por voz não pôde iniciar neste navegador. Escreve diretamente na caixa abaixo.",
    sharedBadge: "Aberto via link partilhado",
    updatingBtn: "A atualizar...",
    milestonesSectionTitle: "Marcos do orçamento",
    paidProgressLabel: "Progresso pago",
    milestonePaid: "Pago",
    milestonePending: "Pendente",
    milestonePayBtn: "Pagar marco",
    milestoneNoLink: "Link de pagamento disponível após gerar sessão Stripe na API.",
    auditLabels: {
      CONTA_CRIADA: "Conta criada",
      LOGIN_EFETUADO: "Sessão iniciada",
      CLIENTE_CRIADO: "Cliente registado",
      ORCAMENTO_CRIADO: "Orçamento criado",
      ORCAMENTO_ENVIADO: "Orçamento marcado como enviado",
      ORCAMENTO_APROVADO: "Orçamento aprovado",
      PAGAMENTO_CONFIRMADO: "Pagamento confirmado",
    },
  },
  fr: {
    emptyClientsHint: "Aucun client enregistré sur ce compte. Créez votre premier client en 10 secondes pour le sélectionner.",
    emptyClientsAction: "Créer mon premier client",
    clientCreatedMsg: "Client enregistré et sélectionné :",
    zeroTotalWarning: "Le montant total est à 0.00. Ajoutez au moins une ligne chiffrée avant de créer le devis.",
    split5050: "Appliquer 50% / 50%",
    split5050Title1: "Acompte signature (50%)",
    split5050Trigger1: "Validation du devis",
    split5050Title2: "Solde livraison (50%)",
    split5050Trigger2: "Livraison finale",
    milestonesSumLabel: "Total des jalons",
    milestonesBalanced: "Aligné avec le montant total",
    milestonesDiff: "Écart par rapport au total",
    removeRow: "Supprimer",
    voiceDenied: "Autorisation du microphone bloquée par le navigateur ou le système. Vous pouvez saisir le texte directement ci-dessous.",
    voiceNoMic: "Aucun microphone actif détecté. Saisissez ou collez la demande directement ci-dessous.",
    voiceNoSpeech: "Aucune voix détectée. Rapprochez-vous du micro ou saisissez le texte directement ci-dessous.",
    voiceGenericError: "La dictée vocale n'a pas pu démarrer sur ce navigateur. Saisissez le texte directement ci-dessous.",
    sharedBadge: "Ouvert via lien partagé",
    updatingBtn: "Mise à jour...",
    milestonesSectionTitle: "Jalons du devis",
    paidProgressLabel: "Progression payée",
    milestonePaid: "Payé",
    milestonePending: "En attente",
    milestonePayBtn: "Payer ce jalon",
    milestoneNoLink: "Lien de paiement disponible dès génération de la session Stripe côté API.",
    auditLabels: {
      CONTA_CRIADA: "Compte créé",
      LOGIN_EFETUADO: "Connexion effectuée",
      CLIENTE_CRIADO: "Client enregistré",
      ORCAMENTO_CRIADO: "Devis créé",
      ORCAMENTO_ENVIADO: "Devis marqué comme envoyé",
      ORCAMENTO_APROVADO: "Devis approuvé",
      PAGAMENTO_CONFIRMADO: "Paiement confirmé",
    },
  },
  en: {
    emptyClientsHint: "No clients in this account yet. Create your first client in 10 seconds to select it here.",
    emptyClientsAction: "Create first client",
    clientCreatedMsg: "Client saved and selected:",
    zeroTotalWarning: "Total amount is 0.00. Add at least one priced line item before creating the quote.",
    split5050: "Apply 50% / 50%",
    split5050Title1: "Upfront deposit (50%)",
    split5050Trigger1: "Quote approval",
    split5050Title2: "Final delivery (50%)",
    split5050Trigger2: "Final sign-off",
    milestonesSumLabel: "Milestones total",
    milestonesBalanced: "Matches quote total",
    milestonesDiff: "Difference vs. total",
    removeRow: "Remove",
    voiceDenied: "Microphone access is blocked by your browser or OS. You can type or paste the brief directly below.",
    voiceNoMic: "No active microphone detected. Type or paste the client request directly below.",
    voiceNoSpeech: "No speech detected. Try speaking closer to the mic or type directly below.",
    voiceGenericError: "Voice dictation could not start in this browser. Type directly in the box below.",
    sharedBadge: "Opened via shared link",
    updatingBtn: "Updating...",
    milestonesSectionTitle: "Quote milestones",
    paidProgressLabel: "Paid progress",
    milestonePaid: "Paid",
    milestonePending: "Pending",
    milestonePayBtn: "Pay milestone",
    milestoneNoLink: "Payment link available once a Stripe session is generated by the API.",
    auditLabels: {
      CONTA_CRIADA: "Account created",
      LOGIN_EFETUADO: "Signed in",
      CLIENTE_CRIADO: "Client created",
      ORCAMENTO_CRIADO: "Quote created",
      ORCAMENTO_ENVIADO: "Quote marked as sent",
      ORCAMENTO_APROVADO: "Quote approved",
      PAGAMENTO_CONFIRMADO: "Payment confirmed",
    },
  },
};

export default function HomePage() {
  const [locale, setLocale] = useState<Locale>("pt");
  const [year, setYear] = useState<number>(2026);
  const [apiHealthy, setApiHealthy] = useState<boolean | null>(null);
  const [highlightedCode, setHighlightedCode] = useState<string>("");

  // Conta / Autenticação
  const [currentUser, setCurrentUser] = useState<AuthUserDTO | null>(null);
  const [showAuthBox, setShowAuthBox] = useState<boolean>(false);
  const [authMode, setAuthMode] = useState<"register" | "login">("register");
  const [authNome, setAuthNome] = useState<string>("");
  const [authEmail, setAuthEmail] = useState<string>("");
  const [authPassword, setAuthPassword] = useState<string>("");
  const [authRgpd, setAuthRgpd] = useState<boolean>(false);
  const [authLoading, setAuthLoading] = useState<boolean>(false);

  const [clientes, setClientes] = useState<ClienteDTO[]>([]);
  const [orcamentos, setOrcamentos] = useState<OrcamentoDTO[]>([]);
  const [auditoria, setAuditoria] = useState<LogAuditoriaDTO[]>([]);
  const [loadingData, setLoadingData] = useState<boolean>(true);
  const [errorMsg, setErrorMsg] = useState<string>("");
  const [successMsg, setSuccessMsg] = useState<string>("");
  const [copiedId, setCopiedId] = useState<string>("");
  const [busyQuoteId, setBusyQuoteId] = useState<number | null>(null);

  // Criação rápida de cliente
  const [showNewClient, setShowNewClient] = useState<boolean>(false);
  const [newClientNome, setNewClientNome] = useState<string>("");
  const [newClientEmpresa, setNewClientEmpresa] = useState<string>("");
  const [newClientEmail, setNewClientEmail] = useState<string>("");
  const [newClientTelefone, setNewClientTelefone] = useState<string>("");
  const [savingClient, setSavingClient] = useState<boolean>(false);
  const newClientInputRef = useRef<HTMLInputElement | null>(null);

  // Formulário de orçamento
  const [clienteId, setClienteId] = useState<string>("");
  const [codigo, setCodigo] = useState<string>("");
  const [titulo, setTitulo] = useState<string>("");
  const [moeda, setMoeda] = useState<string>("EUR");
  const [validoAte, setValidoAte] = useState<string>("");
  const [transcricao, setTranscricao] = useState<string>("");
  const [rgpdAccepted, setRgpdAccepted] = useState<boolean>(false);
  const [submittingQuote, setSubmittingQuote] = useState<boolean>(false);

  // Ditado por voz
  const [listening, setListening] = useState<boolean>(false);
  const [voiceFeedback, setVoiceFeedback] = useState<string>("");
  const recognitionRef = useRef<SpeechRecognitionLike | null>(null);

  // Itens e marcos
  const [items, setItems] = useState<DraftItem[]>([
    { descricao: "", quantidade: "1", preco_unitario: "0.00" },
  ]);
  const [milestones, setMilestones] = useState<DraftMilestone[]>([
    {
      titulo: COPY.pt.defaultMilestoneTitle,
      condicao_gatilho: COPY.pt.defaultMilestoneTrigger,
      valor: "0.00",
      data_vencimento: "",
    },
  ]);

  const t = COPY[locale];
  const ux = EXTRA_UI[locale];

  const computedTotal = useMemo(() => {
    return items.reduce((acc, item) => {
      const q = parseDecimal(item.quantidade);
      const p = parseDecimal(item.preco_unitario);
      return acc + q * p;
    }, 0);
  }, [items]);

  const milestonesTotal = useMemo(() => {
    return milestones.reduce((acc, m) => acc + parseDecimal(m.valor), 0);
  }, [milestones]);

  const milestonesDelta = useMemo(() => {
    return Number((computedTotal - milestonesTotal).toFixed(2));
  }, [computedTotal, milestonesTotal]);

  async function refreshAllData() {
    setLoadingData(true);
    setErrorMsg("");
    try {
      const [healthy, user, cli, orc, aud] = await Promise.all([
        checkApiHealth(),
        fetchCurrentUser(),
        listClientes().catch(() => []),
        listOrcamentos().catch(() => []),
        listAuditoria().catch(() => []),
      ]);
      setApiHealthy(healthy);
      setCurrentUser(user);
      setClientes(cli);
      setOrcamentos(orc);
      setAuditoria(aud);
      setClienteId((prev) => {
        if (prev && cli.some((c) => String(c.id) === prev)) return prev;
        return cli.length > 0 ? String(cli[0].id) : "";
      });
    } catch (err) {
      setErrorMsg(err instanceof Error ? err.message : String(err));
    } finally {
      setLoadingData(false);
    }
  }

  useEffect(() => {
    setYear(new Date().getFullYear());
    const params = new URLSearchParams(window.location.search);
    const sharedDevis = params.get("devis");
    if (sharedDevis) {
      setHighlightedCode(sharedDevis.trim());
    }

    const saved = window.localStorage.getItem(LOCALE_STORAGE_KEY) as Locale | null;
    if (saved && saved in COPY) {
      setLocale(saved);
      document.documentElement.lang = saved;
      setMilestones([
        {
          titulo: COPY[saved].defaultMilestoneTitle,
          condicao_gatilho: COPY[saved].defaultMilestoneTrigger,
          valor: "0.00",
          data_vencimento: "",
        },
      ]);
    }
    refreshAllData();
  }, []);

  useEffect(() => {
    document.title = COPY[locale].pageTitle;
  }, [locale]);

  useEffect(() => {
    if (!highlightedCode || orcamentos.length === 0) return;
    const match = orcamentos.find(
      (o) => o.codigo.toLowerCase() === highlightedCode.toLowerCase()
    );
    if (match) {
      const el = document.getElementById(`quote-card-${match.id}`);
      el?.scrollIntoView({ behavior: "smooth", block: "center" });
    }
  }, [highlightedCode, orcamentos]);

  const openQuickClientForm = () => {
    setShowNewClient(true);
    setTimeout(() => {
      newClientInputRef.current?.focus();
    }, 50);
  };

  const handleChangeLocale = (next: Locale) => {
    const prevCopy = COPY[locale];
    const nextCopy = COPY[next];
    setLocale(next);
    window.localStorage.setItem(LOCALE_STORAGE_KEY, next);
    document.documentElement.lang = next;
    document.title = nextCopy.pageTitle;
    setVoiceFeedback("");

    setMilestones((prev) =>
      prev.map((m) => ({
        ...m,
        titulo: m.titulo === prevCopy.defaultMilestoneTitle ? nextCopy.defaultMilestoneTitle : m.titulo,
        condicao_gatilho:
          m.condicao_gatilho === prevCopy.defaultMilestoneTrigger
            ? nextCopy.defaultMilestoneTrigger
            : m.condicao_gatilho,
      }))
    );
  };

  const handleAuthSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setErrorMsg("");
    setSuccessMsg("");
    setAuthLoading(true);
    try {
      if (authMode === "register") {
        const res = await registerAccount({
          nome: authNome.trim(),
          email: authEmail.trim(),
          password: authPassword,
          rgpd_aceite: authRgpd,
        });
        setStoredToken(res.token);
        setCurrentUser(res.user);
        setSuccessMsg(t.accountSuccessRegister);
      } else {
        const res = await loginAccount({
          email: authEmail.trim(),
          password: authPassword,
        });
        setStoredToken(res.token);
        setCurrentUser(res.user);
        setSuccessMsg(t.accountSuccessLogin);
      }
      setAuthPassword("");
      setShowAuthBox(false);
      await refreshAllData();
    } catch (err) {
      setErrorMsg(err instanceof Error ? err.message : String(err));
    } finally {
      setAuthLoading(false);
    }
  };

  const handleLogout = async () => {
    await logoutAccount();
    setCurrentUser(null);
    await refreshAllData();
  };

  const toggleVoiceDictation = () => {
    if (listening && recognitionRef.current) {
      recognitionRef.current.stop();
      setListening(false);
      return;
    }

    const w = window as unknown as {
      SpeechRecognition?: new () => SpeechRecognitionLike;
      webkitSpeechRecognition?: new () => SpeechRecognitionLike;
    };
    const RecognitionCtor = w.SpeechRecognition || w.webkitSpeechRecognition;
    if (!RecognitionCtor) {
      setVoiceFeedback(t.voiceUnsupported);
      return;
    }

    setVoiceFeedback("");
    try {
      const rec = new RecognitionCtor();
      rec.lang = locale === "fr" ? "fr-FR" : locale === "en" ? "en-US" : "pt-PT";
      rec.interimResults = true;
      rec.continuous = true;

      rec.onresult = (event: SpeechRecognitionEventLike) => {
        let transcriptChunk = "";
        for (let i = event.resultIndex; i < event.results.length; i++) {
          transcriptChunk += event.results[i][0].transcript;
        }
        if (transcriptChunk.trim()) {
          setTranscricao((prev) => (prev ? `${prev} ${transcriptChunk.trim()}` : transcriptChunk.trim()));
        }
      };

      rec.onerror = (event: SpeechRecognitionErrorEventLike) => {
        setListening(false);
        const code = event?.error || "";
        if (code === "not-allowed" || code === "service-not-allowed") {
          setVoiceFeedback(ux.voiceDenied);
        } else if (code === "audio-capture") {
          setVoiceFeedback(ux.voiceNoMic);
        } else if (code === "no-speech") {
          setVoiceFeedback(ux.voiceNoSpeech);
        } else {
          setVoiceFeedback(ux.voiceGenericError);
        }
      };

      rec.onend = () => {
        setListening(false);
      };

      recognitionRef.current = rec;
      rec.start();
      setListening(true);
    } catch {
      setListening(false);
      setVoiceFeedback(ux.voiceGenericError);
    }
  };

  const handleCreateQuickClient = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!newClientNome.trim()) return;
    setSavingClient(true);
    setErrorMsg("");
    try {
      const created = await createCliente({
        nome: newClientNome.trim(),
        empresa: newClientEmpresa.trim(),
        email: newClientEmail.trim(),
        telefone: newClientTelefone.trim(),
        idioma_preferido: locale.toUpperCase() as "FR" | "PT" | "EN",
      });
      setClientes((prev) => [created, ...prev]);
      setClienteId(String(created.id));
      setSuccessMsg(`${ux.clientCreatedMsg} ${created.nome}`);
      setNewClientNome("");
      setNewClientEmpresa("");
      setNewClientEmail("");
      setNewClientTelefone("");
      setShowNewClient(false);
    } catch (err) {
      setErrorMsg(err instanceof Error ? err.message : String(err));
    } finally {
      setSavingClient(false);
    }
  };

  const applySplit304030 = () => {
    const total = computedTotal > 0 ? computedTotal : 0;
    const m1 = (total * 0.3).toFixed(2);
    const m2 = (total * 0.4).toFixed(2);
    const m3 = Math.max(0, total - parseFloat(m1) - parseFloat(m2)).toFixed(2);
    setMilestones([
      { titulo: t.split1Title, condicao_gatilho: t.split1Trigger, valor: m1, data_vencimento: "" },
      { titulo: t.split2Title, condicao_gatilho: t.split2Trigger, valor: m2, data_vencimento: "" },
      { titulo: t.split3Title, condicao_gatilho: t.split3Trigger, valor: m3, data_vencimento: "" },
    ]);
  };

  const applySplit5050 = () => {
    const total = computedTotal > 0 ? computedTotal : 0;
    const m1 = (total * 0.5).toFixed(2);
    const m2 = Math.max(0, total - parseFloat(m1)).toFixed(2);
    setMilestones([
      { titulo: ux.split5050Title1, condicao_gatilho: ux.split5050Trigger1, valor: m1, data_vencimento: "" },
      { titulo: ux.split5050Title2, condicao_gatilho: ux.split5050Trigger2, valor: m2, data_vencimento: "" },
    ]);
  };

  const handleCreateQuote = async (e: React.FormEvent) => {
    e.preventDefault();
    setErrorMsg("");
    setSuccessMsg("");

    if (!rgpdAccepted) {
      setErrorMsg(t.rgpdRequired);
      return;
    }
    if (!clienteId || !codigo.trim() || !titulo.trim()) {
      setErrorMsg(`${t.selectClient}, ${t.quoteCode} e ${t.quoteTitle}`);
      return;
    }
    if (computedTotal <= 0) {
      setErrorMsg(ux.zeroTotalWarning);
      return;
    }

    setSubmittingQuote(true);
    try {
      const validItems = items
        .filter((it) => it.descricao.trim())
        .map((it) => ({
          descricao: it.descricao.trim(),
          quantidade: String(parseDecimal(it.quantidade) || 1),
          preco_unitario: String(parseDecimal(it.preco_unitario).toFixed(2)),
        }));

      const validMilestones = milestones
        .filter((m) => m.titulo.trim() && parseDecimal(m.valor) > 0)
        .map((m, idx) => ({
          ordem: idx + 1,
          titulo: m.titulo.trim(),
          condicao_gatilho: m.condicao_gatilho.trim(),
          valor: String(parseDecimal(m.valor).toFixed(2)),
          data_vencimento: m.data_vencimento || null,
        }));

      const payload: Record<string, unknown> = {
        cliente: Number(clienteId),
        codigo: codigo.trim(),
        titulo: titulo.trim(),
        idioma: locale.toUpperCase(),
        moeda,
        valor_total: computedTotal.toFixed(2),
        valido_ate: validoAte || null,
        transcricao_origem: transcricao.trim(),
        itens: validItems,
        marcos: validMilestones,
      };

      const created = await createOrcamento(payload);
      setSuccessMsg(`${t.quoteCreatedMsg} ${created.codigo}`);
      setCodigo("");
      setTitulo("");
      setTranscricao("");
      setItems([{ descricao: "", quantidade: "1", preco_unitario: "0.00" }]);
      setMilestones([
        {
          titulo: t.defaultMilestoneTitle,
          condicao_gatilho: t.defaultMilestoneTrigger,
          valor: "0.00",
          data_vencimento: "",
        },
      ]);
      await refreshAllData();
    } catch (err) {
      setErrorMsg(err instanceof Error ? err.message : String(err));
    } finally {
      setSubmittingQuote(false);
    }
  };

  const handleStatusChange = async (orcId: number, nextEstado: string) => {
    setErrorMsg("");
    setBusyQuoteId(orcId);
    try {
      await updateOrcamentoEstado(orcId, nextEstado);
      await refreshAllData();
    } catch (err) {
      setErrorMsg(err instanceof Error ? err.message : String(err));
    } finally {
      setBusyQuoteId(null);
    }
  };

  const handleCopyShareLink = async (orc: OrcamentoDTO) => {
    const shareUrl = `${window.location.origin}/?devis=${encodeURIComponent(orc.codigo)}`;
    await navigator.clipboard.writeText(shareUrl);
    setCopiedId(String(orc.id));
    setTimeout(() => setCopiedId(""), 2000);
  };

  const getStripeUrl = (orc: OrcamentoDTO): string | undefined => {
    const found = orc.marcos?.find((m: MarcoPagamentoDTO) => Boolean(m.stripe_checkout_url));
    return found?.stripe_checkout_url;
  };

  return (
    <main className="min-h-screen bg-slate-950 text-slate-100 p-4 md:p-8 flex flex-col justify-between">
      <div className="max-w-6xl w-full mx-auto space-y-8">
        {/* Cabeçalho */}
        <header className="border border-slate-800 bg-slate-900/80 rounded-2xl p-6 flex flex-col md:flex-row md:items-center md:justify-between gap-4">
          <div>
            <div className="flex flex-wrap items-center gap-3">
              <span className="text-xs uppercase tracking-widest text-emerald-400 font-semibold">
                {t.brandTag}
              </span>
              <span
                className={`inline-flex items-center gap-1.5 text-xs px-2.5 py-0.5 rounded-full border ${
                  apiHealthy === true
                    ? "border-emerald-500/40 bg-emerald-500/10 text-emerald-300"
                    : apiHealthy === false
                    ? "border-rose-500/40 bg-rose-500/10 text-rose-300"
                    : "border-slate-700 bg-slate-800/60 text-slate-300"
                }`}
              >
                <span
                  className={`h-2 w-2 rounded-full ${
                    apiHealthy === true
                      ? "bg-emerald-400"
                      : apiHealthy === false
                      ? "bg-rose-400"
                      : "bg-slate-400"
                  }`}
                />
                {apiHealthy === true ? t.apiOnline : apiHealthy === false ? t.apiOffline : t.loading}
              </span>
            </div>
            <h1 className="text-3xl font-bold mt-2">{t.title}</h1>
            <p className="text-slate-300 mt-1.5 max-w-2xl text-sm">{t.subtitle}</p>
          </div>

          <div className="flex flex-wrap items-center gap-3">
            <LanguageSwitcher locale={locale} onChange={handleChangeLocale} />
            {currentUser ? (
              <div className="flex items-center gap-2 border border-emerald-500/40 bg-emerald-500/10 rounded-lg px-3 py-1.5 text-xs">
                <span className="text-emerald-300">
                  {t.accountConnectedAs} <strong>{currentUser.first_name || currentUser.email}</strong>
                </span>
                <button
                  type="button"
                  onClick={handleLogout}
                  className="ml-2 text-slate-300 hover:text-white underline"
                >
                  {t.accountLogoutBtn}
                </button>
              </div>
            ) : (
              <button
                type="button"
                onClick={() => setShowAuthBox((v) => !v)}
                className="px-3.5 py-1.5 rounded-lg bg-emerald-500 hover:bg-emerald-400 text-slate-950 text-xs font-semibold transition"
              >
                {showAuthBox ? t.accountHideBtn : t.accountOpenBtn}
              </button>
            )}
            <button
              type="button"
              onClick={refreshAllData}
              className="px-3 py-1.5 rounded-lg border border-slate-700 bg-slate-900 hover:bg-slate-800 text-xs font-medium"
            >
              {t.refreshBtn}
            </button>
          </div>
        </header>

        {/* Painel de Criação de Conta / Login */}
        {showAuthBox && !currentUser && (
          <section className="border border-emerald-500/40 bg-slate-900/90 rounded-2xl p-6 space-y-4">
            <div className="flex items-center gap-2 border-b border-slate-800 pb-3">
              <button
                type="button"
                onClick={() => setAuthMode("register")}
                className={`px-3 py-1.5 rounded-lg text-xs font-semibold ${
                  authMode === "register"
                    ? "bg-emerald-500 text-slate-950"
                    : "bg-slate-950 text-slate-300 border border-slate-800"
                }`}
              >
                {t.accountTabRegister}
              </button>
              <button
                type="button"
                onClick={() => setAuthMode("login")}
                className={`px-3 py-1.5 rounded-lg text-xs font-semibold ${
                  authMode === "login"
                    ? "bg-emerald-500 text-slate-950"
                    : "bg-slate-950 text-slate-300 border border-slate-800"
                }`}
              >
                {t.accountTabLogin}
              </button>
            </div>

            <form onSubmit={handleAuthSubmit} className="space-y-4">
              <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
                {authMode === "register" && (
                  <div>
                    <label className="block text-xs text-slate-400 mb-1">{t.accountNameLabel}</label>
                    <input
                      type="text"
                      required
                      value={authNome}
                      onChange={(e) => setAuthNome(e.target.value)}
                      className="w-full bg-slate-950 border border-slate-800 rounded-lg px-3 py-2 text-sm"
                    />
                  </div>
                )}
                <div>
                  <label className="block text-xs text-slate-400 mb-1">{t.accountEmailLabel}</label>
                  <input
                    type="email"
                    required
                    value={authEmail}
                    onChange={(e) => setAuthEmail(e.target.value)}
                    className="w-full bg-slate-950 border border-slate-800 rounded-lg px-3 py-2 text-sm"
                  />
                </div>
                <div>
                  <label className="block text-xs text-slate-400 mb-1">{t.accountPasswordLabel}</label>
                  <input
                    type="password"
                    required
                    minLength={8}
                    value={authPassword}
                    onChange={(e) => setAuthPassword(e.target.value)}
                    className="w-full bg-slate-950 border border-slate-800 rounded-lg px-3 py-2 text-sm"
                  />
                </div>
              </div>

              {authMode === "register" && (
                <label className="flex items-start gap-3 text-xs text-slate-300 bg-slate-950/70 border border-slate-800 rounded-xl p-3 cursor-pointer">
                  <input
                    type="checkbox"
                    required
                    checked={authRgpd}
                    onChange={(e) => setAuthRgpd(e.target.checked)}
                    className="mt-0.5 h-4 w-4 rounded border-slate-600 accent-emerald-500"
                  />
                  <span>{t.accountRgpdConsent}</span>
                </label>
              )}

              <button
                type="submit"
                disabled={authLoading}
                className="bg-emerald-500 hover:bg-emerald-400 disabled:opacity-50 text-slate-950 font-semibold px-5 py-2 rounded-xl text-sm transition"
              >
                {authLoading
                  ? t.accountWorking
                  : authMode === "register"
                  ? t.accountSubmitRegister
                  : t.accountSubmitLogin}
              </button>
            </form>
          </section>
        )}

        {errorMsg && (
          <div className="border border-rose-500/50 bg-rose-950/50 text-rose-200 rounded-xl p-4 text-sm">
            <strong>{t.errorPrefix}</strong> {errorMsg}
          </div>
        )}

        {successMsg && (
          <div className="border border-emerald-500/50 bg-emerald-950/50 text-emerald-200 rounded-xl p-4 text-sm">
            {successMsg}
          </div>
        )}

        {/* Formulário de criação */}
        <section className="border border-slate-800 bg-slate-900/70 rounded-2xl p-6 space-y-6">
          <div className="flex flex-wrap items-center justify-between gap-3">
            <h2 className="text-xl font-semibold">{t.newQuoteTitle}</h2>
            <button
              type="button"
              onClick={() => (showNewClient ? setShowNewClient(false) : openQuickClientForm())}
              className="text-xs px-3 py-1.5 rounded-lg border border-emerald-500/40 text-emerald-300 hover:bg-emerald-500/10"
            >
              {t.newClientQuick}
            </button>
          </div>

          {!loadingData && clientes.length === 0 && (
            <div className="border border-amber-500/40 bg-amber-500/10 rounded-xl p-3.5 flex flex-wrap items-center justify-between gap-3 text-xs text-amber-200">
              <span>{ux.emptyClientsHint}</span>
              <button
                type="button"
                onClick={openQuickClientForm}
                className="px-3 py-1.5 rounded-lg bg-amber-400 text-slate-950 font-semibold hover:bg-amber-300 transition"
              >
                {ux.emptyClientsAction}
              </button>
            </div>
          )}

          {showNewClient && (
            <form
              onSubmit={handleCreateQuickClient}
              className="border border-emerald-500/40 bg-slate-950/90 rounded-xl p-4 grid grid-cols-1 md:grid-cols-5 gap-3"
            >
              <input
                ref={newClientInputRef}
                type="text"
                required
                placeholder={t.clientName}
                value={newClientNome}
                onChange={(e) => setNewClientNome(e.target.value)}
                className="bg-slate-900 border border-slate-700 rounded-lg px-3 py-2 text-sm"
              />
              <input
                type="text"
                placeholder={t.clientCompany}
                value={newClientEmpresa}
                onChange={(e) => setNewClientEmpresa(e.target.value)}
                className="bg-slate-900 border border-slate-700 rounded-lg px-3 py-2 text-sm"
              />
              <input
                type="email"
                placeholder={t.clientEmail}
                value={newClientEmail}
                onChange={(e) => setNewClientEmail(e.target.value)}
                className="bg-slate-900 border border-slate-700 rounded-lg px-3 py-2 text-sm"
              />
              <input
                type="text"
                placeholder={t.clientPhone}
                value={newClientTelefone}
                onChange={(e) => setNewClientTelefone(e.target.value)}
                className="bg-slate-900 border border-slate-700 rounded-lg px-3 py-2 text-sm"
              />
              <button
                type="submit"
                disabled={savingClient}
                className="bg-emerald-500 hover:bg-emerald-400 disabled:opacity-50 text-slate-950 font-semibold rounded-lg px-4 py-2 text-sm"
              >
                {t.saveClient}
              </button>
            </form>
          )}

          <form onSubmit={handleCreateQuote} className="space-y-6">
            <div className="grid grid-cols-1 md:grid-cols-4 gap-4">
              <div>
                <label className="block text-xs text-slate-400 mb-1">{t.selectClient}</label>
                <select
                  value={clienteId}
                  onChange={(e) => setClienteId(e.target.value)}
                  className="w-full bg-slate-950 border border-slate-800 rounded-lg px-3 py-2 text-sm"
                >
                  <option value="">{t.chooseClientPlaceholder}</option>
                  {clientes.map((c) => (
                    <option key={c.id} value={String(c.id)}>
                      {c.nome} {c.empresa ? `(${c.empresa})` : ""}
                    </option>
                  ))}
                </select>
              </div>
              <div>
                <label className="block text-xs text-slate-400 mb-1">{t.quoteCode}</label>
                <input
                  type="text"
                  required
                  placeholder="DEV-2026-001"
                  value={codigo}
                  onChange={(e) => setCodigo(e.target.value)}
                  className="w-full bg-slate-950 border border-slate-800 rounded-lg px-3 py-2 text-sm"
                />
              </div>
              <div>
                <label className="block text-xs text-slate-400 mb-1">{t.quoteTitle}</label>
                <input
                  type="text"
                  required
                  placeholder="Devis production / site / service"
                  value={titulo}
                  onChange={(e) => setTitulo(e.target.value)}
                  className="w-full bg-slate-950 border border-slate-800 rounded-lg px-3 py-2 text-sm"
                />
              </div>
              <div className="grid grid-cols-2 gap-2">
                <div>
                  <label className="block text-xs text-slate-400 mb-1">{t.currency}</label>
                  <select
                    value={moeda}
                    onChange={(e) => setMoeda(e.target.value)}
                    className="w-full bg-slate-950 border border-slate-800 rounded-lg px-2.5 py-2 text-sm"
                  >
                    <option value="EUR">EUR</option>
                    <option value="USD">USD</option>
                    <option value="CVE">CVE</option>
                  </select>
                </div>
                <div>
                  <label className="block text-xs text-slate-400 mb-1">{t.validUntil}</label>
                  <input
                    type="date"
                    value={validoAte}
                    onChange={(e) => setValidoAte(e.target.value)}
                    className="w-full bg-slate-950 border border-slate-800 rounded-lg px-2.5 py-2 text-sm"
                  />
                </div>
              </div>
            </div>

            {/* Voz + transcrição */}
            <div className="space-y-2">
              <div className="flex flex-wrap items-center justify-between gap-2">
                <label className="text-xs text-slate-400">{t.transcriptLabel}</label>
                <button
                  type="button"
                  onClick={toggleVoiceDictation}
                  className={`px-3 py-1.5 rounded-lg text-xs font-semibold border transition ${
                    listening
                      ? "bg-rose-500/20 border-rose-500 text-rose-200"
                      : "bg-slate-950 border-slate-700 text-emerald-300 hover:bg-slate-800"
                  }`}
                >
                  {listening ? `● ${t.voiceStop}` : `🎤 ${t.voiceStart}`}
                </button>
              </div>
              {voiceFeedback && (
                <div className="text-xs text-amber-200 bg-amber-500/10 border border-amber-500/30 rounded-lg px-3 py-2">
                  {voiceFeedback}
                </div>
              )}
              <textarea
                rows={3}
                value={transcricao}
                onChange={(e) => setTranscricao(e.target.value)}
                placeholder={t.transcriptPlaceholder}
                className="w-full bg-slate-950 border border-slate-800 rounded-lg p-3 text-sm"
              />
            </div>

            {/* Itens */}
            <div className="space-y-3">
              <div className="flex items-center justify-between">
                <h3 className="text-sm font-semibold text-slate-200">{t.itemsTitle}</h3>
                <button
                  type="button"
                  onClick={() =>
                    setItems((prev) => [...prev, { descricao: "", quantidade: "1", preco_unitario: "0.00" }])
                  }
                  className="text-xs text-emerald-400 hover:underline"
                >
                  {t.addItem}
                </button>
              </div>
              {items.map((item, idx) => {
                const sub = (parseDecimal(item.quantidade) * parseDecimal(item.preco_unitario)).toFixed(2);
                return (
                  <div key={idx} className="grid grid-cols-1 md:grid-cols-12 gap-2 items-center">
                    <input
                      type="text"
                      placeholder={t.itemDesc}
                      value={item.descricao}
                      onChange={(e) => {
                        const copy = [...items];
                        copy[idx] = { ...copy[idx], descricao: e.target.value };
                        setItems(copy);
                      }}
                      className="md:col-span-5 bg-slate-950 border border-slate-800 rounded-lg px-3 py-2 text-sm"
                    />
                    <input
                      type="text"
                      inputMode="decimal"
                      placeholder={t.itemQty}
                      value={item.quantidade}
                      onChange={(e) => {
                        const copy = [...items];
                        copy[idx] = { ...copy[idx], quantidade: e.target.value };
                        setItems(copy);
                      }}
                      className="md:col-span-2 bg-slate-950 border border-slate-800 rounded-lg px-3 py-2 text-sm"
                    />
                    <input
                      type="text"
                      inputMode="decimal"
                      placeholder={t.itemPrice}
                      value={item.preco_unitario}
                      onChange={(e) => {
                        const copy = [...items];
                        copy[idx] = { ...copy[idx], preco_unitario: e.target.value };
                        setItems(copy);
                      }}
                      className="md:col-span-2 bg-slate-950 border border-slate-800 rounded-lg px-3 py-2 text-sm"
                    />
                    <div className="md:col-span-2 text-right text-xs text-slate-300 font-mono">
                      {t.subtotalLabel}: {sub} {moeda}
                    </div>
                    <div className="md:col-span-1 text-right">
                      {items.length > 1 && (
                        <button
                          type="button"
                          onClick={() => setItems((prev) => prev.filter((_, i) => i !== idx))}
                          title={ux.removeRow}
                          className="text-xs text-slate-400 hover:text-rose-400 px-2 py-1"
                        >
                          ✕
                        </button>
                      )}
                    </div>
                  </div>
                );
              })}
              <div className="text-right text-sm font-bold text-emerald-400">
                {t.totalAmount}: {computedTotal.toFixed(2)} {moeda}
              </div>
            </div>

            {/* Marcos de pagamento */}
            <div className="space-y-3">
              <div className="flex flex-wrap items-center justify-between gap-2">
                <h3 className="text-sm font-semibold text-slate-200">{t.milestonesTitle}</h3>
                <div className="flex flex-wrap items-center gap-3">
                  <button
                    type="button"
                    onClick={applySplit5050}
                    className="text-xs px-2.5 py-1 rounded border border-slate-700 text-slate-200 hover:bg-slate-800"
                  >
                    {ux.split5050}
                  </button>
                  <button
                    type="button"
                    onClick={applySplit304030}
                    className="text-xs px-2.5 py-1 rounded border border-slate-700 text-slate-200 hover:bg-slate-800"
                  >
                    {t.split304030}
                  </button>
                  <button
                    type="button"
                    onClick={() =>
                      setMilestones((prev) => [
                        ...prev,
                        { titulo: "", condicao_gatilho: "", valor: "0.00", data_vencimento: "" },
                      ])
                    }
                    className="text-xs text-emerald-400 hover:underline"
                  >
                    {t.addMilestone}
                  </button>
                </div>
              </div>
              {milestones.map((m, idx) => (
                <div key={idx} className="grid grid-cols-1 md:grid-cols-12 gap-2 items-center">
                  <input
                    type="text"
                    placeholder={t.milestoneTitle}
                    value={m.titulo}
                    onChange={(e) => {
                      const copy = [...milestones];
                      copy[idx] = { ...copy[idx], titulo: e.target.value };
                      setMilestones(copy);
                    }}
                    className="md:col-span-4 bg-slate-950 border border-slate-800 rounded-lg px-3 py-2 text-sm"
                  />
                  <input
                    type="text"
                    placeholder={t.milestoneTrigger}
                    value={m.condicao_gatilho}
                    onChange={(e) => {
                      const copy = [...milestones];
                      copy[idx] = { ...copy[idx], condicao_gatilho: e.target.value };
                      setMilestones(copy);
                    }}
                    className="md:col-span-3 bg-slate-950 border border-slate-800 rounded-lg px-3 py-2 text-sm"
                  />
                  <input
                    type="text"
                    inputMode="decimal"
                    placeholder={t.milestoneValue}
                    value={m.valor}
                    onChange={(e) => {
                      const copy = [...milestones];
                      copy[idx] = { ...copy[idx], valor: e.target.value };
                      setMilestones(copy);
                    }}
                    className="md:col-span-2 bg-slate-950 border border-slate-800 rounded-lg px-3 py-2 text-sm"
                  />
                  <input
                    type="date"
                    value={m.data_vencimento}
                    onChange={(e) => {
                      const copy = [...milestones];
                      copy[idx] = { ...copy[idx], data_vencimento: e.target.value };
                      setMilestones(copy);
                    }}
                    className="md:col-span-2 bg-slate-950 border border-slate-800 rounded-lg px-2.5 py-2 text-sm"
                  />
                  <div className="md:col-span-1 text-right">
                    {milestones.length > 1 && (
                      <button
                        type="button"
                        onClick={() => setMilestones((prev) => prev.filter((_, i) => i !== idx))}
                        title={ux.removeRow}
                        className="text-xs text-slate-400 hover:text-rose-400 px-2 py-1"
                      >
                        ✕
                      </button>
                    )}
                  </div>
                </div>
              ))}
              {computedTotal > 0 && (
                <div className="flex flex-wrap items-center justify-end gap-3 text-xs">
                  <span className="text-slate-400">
                    {ux.milestonesSumLabel}:{" "}
                    <strong className="text-slate-200">
                      {milestonesTotal.toFixed(2)} {moeda}
                    </strong>
                  </span>
                  {Math.abs(milestonesDelta) < 0.01 ? (
                    <span className="text-emerald-400 font-medium">✓ {ux.milestonesBalanced}</span>
                  ) : (
                    <span className="text-amber-300">
                      {ux.milestonesDiff}: {milestonesDelta > 0 ? `+${milestonesDelta.toFixed(2)}` : milestonesDelta.toFixed(2)} {moeda}
                    </span>
                  )}
                </div>
              )}
            </div>

            {/* Consentimento RGPD / Lei Europeia */}
            <label className="flex items-start gap-3 text-xs text-slate-300 bg-slate-950/70 border border-slate-800 rounded-xl p-3.5 cursor-pointer">
              <input
                type="checkbox"
                checked={rgpdAccepted}
                onChange={(e) => setRgpdAccepted(e.target.checked)}
                className="mt-0.5 h-4 w-4 rounded border-slate-600 accent-emerald-500"
              />
              <span>{t.rgpdConsent}</span>
            </label>

            <button
              type="submit"
              disabled={submittingQuote}
              className="bg-emerald-500 hover:bg-emerald-400 disabled:opacity-50 text-slate-950 font-semibold px-6 py-2.5 rounded-xl text-sm transition"
            >
              {submittingQuote ? t.creatingQuote : t.createQuoteBtn}
            </button>
          </form>
        </section>

        {/* Lista de orçamentos */}
        <section className="border border-slate-800 bg-slate-900/70 rounded-2xl p-6 space-y-4">
          <h2 className="text-xl font-semibold">{t.quotesListTitle}</h2>
          {loadingData ? (
            <p className="text-sm text-slate-400">{t.loading}</p>
          ) : orcamentos.length === 0 ? (
            <p className="text-sm text-slate-400">{t.noQuotes}</p>
          ) : (
            <div className="space-y-3">
              {orcamentos.map((orc) => {
                const stripeUrl = getStripeUrl(orc);
                const isHighlighted =
                  Boolean(highlightedCode) &&
                  orc.codigo.toLowerCase() === highlightedCode.toLowerCase();
                const isBusy = busyQuoteId === orc.id;
                return (
                  <div
                    id={`quote-card-${orc.id}`}
                    key={orc.id}
                    className={`rounded-xl p-4 flex flex-col lg:flex-row lg:items-center lg:justify-between gap-4 border transition ${
                      isHighlighted
                        ? "border-emerald-500/70 bg-emerald-950/20"
                        : "border-slate-800 bg-slate-950/80"
                    }`}
                  >
                    <div className="space-y-1">
                      <div className="flex flex-wrap items-center gap-2">
                        <span className="font-mono text-xs text-emerald-400">{orc.codigo}</span>
                        <span className="font-semibold text-base">{orc.titulo}</span>
                        <span className="text-xs px-2 py-0.5 rounded bg-slate-800 text-slate-200">
                          {orc.estado}
                        </span>
                        {isHighlighted && (
                          <span className="text-xs px-2 py-0.5 rounded-full bg-emerald-500/20 border border-emerald-500/40 text-emerald-300">
                            {ux.sharedBadge}
                          </span>
                        )}
                      </div>
                      <div className="flex flex-wrap gap-4 text-xs text-slate-400">
                        <span>
                          {t.totalAmount}:{" "}
                          <strong className="text-slate-200">
                            {orc.valor_total} {orc.moeda || "EUR"}
                          </strong>
                        </span>
                        {orc.total_pago !== undefined && (
                          <span>
                            {t.totalPaid}:{" "}
                            <strong className="text-emerald-300">
                              {orc.total_pago} {orc.moeda || "EUR"}
                            </strong>
                          </span>
                        )}
                        {orc.saldo_restante !== undefined && (
                          <span>
                            {t.balanceDue}:{" "}
                            <strong className="text-amber-300">
                              {orc.saldo_restante} {orc.moeda || "EUR"}
                            </strong>
                          </span>
                        )}
                      </div>
                      {(() => {
                        const totalVal = parseDecimal(String(orc.valor_total ?? "0"));
                        const paidVal = parseDecimal(String(orc.total_pago ?? "0"));
                        const pct = totalVal > 0 ? Math.min(100, Math.round((paidVal / totalVal) * 100)) : 0;
                        return (
                          <div className="mt-2 max-w-md space-y-1">
                            <div className="flex justify-between text-[11px] text-slate-400">
                              <span>{ux.paidProgressLabel}</span>
                              <span className="font-mono text-slate-300">{pct}%</span>
                            </div>
                            <div className="h-1.5 w-full rounded-full bg-slate-800 overflow-hidden">
                              <div
                                className="h-full bg-emerald-500 transition-all duration-300"
                                style={{ width: `${pct}%` }}
                              />
                            </div>
                          </div>
                        );
                      })()}
                      {Array.isArray(orc.marcos) && orc.marcos.length > 0 && (
                        <div className="mt-3 pt-3 border-t border-slate-800/80 space-y-1.5">
                          <p className="text-[11px] uppercase tracking-wider text-slate-400 font-semibold">
                            {ux.milestonesSectionTitle} ({orc.marcos.length})
                          </p>
                          <div className="grid grid-cols-1 md:grid-cols-2 gap-2">
                            {orc.marcos.map((m, mIdx) => {
                              const anyM = m as MarcoPagamentoDTO & {
                                pago?: boolean;
                                estado?: string;
                                titulo?: string;
                                valor?: string | number;
                                condicao_gatilho?: string;
                              };
                              const isPaid =
                                Boolean(anyM.pago) ||
                                String(anyM.estado || "").toUpperCase() === "PAGO" ||
                                String(anyM.estado || "").toUpperCase() === "PAID";
                              return (
                                <div
                                  key={anyM.id ?? mIdx}
                                  className="flex items-center justify-between gap-2 text-xs bg-slate-900/90 border border-slate-800 rounded-lg px-3 py-2"
                                >
                                  <div className="min-w-0">
                                    <div className="font-medium text-slate-200 truncate">
                                      {anyM.titulo || `#${mIdx + 1}`}
                                    </div>
                                    {anyM.condicao_gatilho && (
                                      <div className="text-[11px] text-slate-400 truncate">
                                        {anyM.condicao_gatilho}
                                      </div>
                                    )}
                                  </div>
                                  <div className="flex items-center gap-2 shrink-0">
                                    <span className="font-mono text-slate-200">
                                      {anyM.valor ?? "0.00"} {orc.moeda || "EUR"}
                                    </span>
                                    <span
                                      className={`text-[11px] px-2 py-0.5 rounded ${
                                        isPaid
                                          ? "bg-emerald-500/20 text-emerald-300"
                                          : "bg-amber-500/15 text-amber-200"
                                      }`}
                                    >
                                      {isPaid ? ux.milestonePaid : ux.milestonePending}
                                    </span>
                                    {!isPaid && anyM.stripe_checkout_url && (
                                      <a
                                        href={anyM.stripe_checkout_url}
                                        target="_blank"
                                        rel="noopener noreferrer"
                                        className="px-2 py-0.5 rounded bg-emerald-500 text-slate-950 font-semibold text-[11px]"
                                      >
                                        {ux.milestonePayBtn}
                                      </a>
                                    )}
                                  </div>
                                </div>
                              );
                            })}
                          </div>
                        </div>
                      )}
                      {Array.isArray(orc.marcos) && orc.marcos.length > 0 && (
                        <div className="mt-3 pt-3 border-t border-slate-800/80 space-y-1.5">
                          <p className="text-[11px] uppercase tracking-wider text-slate-400 font-semibold">
                            {ux.milestonesSectionTitle} ({orc.marcos.length})
                          </p>
                          <div className="grid grid-cols-1 md:grid-cols-2 gap-2">
                            {orc.marcos.map((m, mIdx) => {
                              const anyM = m as MarcoPagamentoDTO & {
                                pago?: boolean;
                                estado?: string;
                                titulo?: string;
                                valor?: string | number;
                                condicao_gatilho?: string;
                              };
                              const isPaid =
                                Boolean(anyM.pago) ||
                                String(anyM.estado || "").toUpperCase() === "PAGO" ||
                                String(anyM.estado || "").toUpperCase() === "PAID";
                              return (
                                <div
                                  key={anyM.id ?? mIdx}
                                  className="flex items-center justify-between gap-2 text-xs bg-slate-900/90 border border-slate-800 rounded-lg px-3 py-2"
                                >
                                  <div className="min-w-0">
                                    <div className="font-medium text-slate-200 truncate">
                                      {anyM.titulo || `#${mIdx + 1}`}
                                    </div>
                                    {anyM.condicao_gatilho && (
                                      <div className="text-[11px] text-slate-400 truncate">
                                        {anyM.condicao_gatilho}
                                      </div>
                                    )}
                                  </div>
                                  <div className="flex items-center gap-2 shrink-0">
                                    <span className="font-mono text-slate-200">
                                      {anyM.valor ?? "0.00"} {orc.moeda || "EUR"}
                                    </span>
                                    <span
                                      className={`text-[11px] px-2 py-0.5 rounded ${
                                        isPaid
                                          ? "bg-emerald-500/20 text-emerald-300"
                                          : "bg-amber-500/15 text-amber-200"
                                      }`}
                                    >
                                      {isPaid ? ux.milestonePaid : ux.milestonePending}
                                    </span>
                                    {!isPaid && anyM.stripe_checkout_url && (
                                      <a
                                        href={anyM.stripe_checkout_url}
                                        target="_blank"
                                        rel="noopener noreferrer"
                                        className="px-2 py-0.5 rounded bg-emerald-500 text-slate-950 font-semibold text-[11px]"
                                      >
                                        {ux.milestonePayBtn}
                                      </a>
                                    )}
                                  </div>
                                </div>
                              );
                            })}
                          </div>
                        </div>
                      )}
                    </div>

                    <div className="flex flex-wrap items-center gap-2">
                      <button
                        type="button"
                        disabled={isBusy}
                        onClick={() => handleStatusChange(orc.id, "ENVIADO")}
                        className="px-3 py-1.5 rounded-lg border border-slate-700 hover:bg-slate-800 disabled:opacity-50 text-xs"
                      >
                        {isBusy ? ux.updatingBtn : t.sendBtn}
                      </button>
                      <button
                        type="button"
                        disabled={isBusy}
                        onClick={() => handleStatusChange(orc.id, "APROVADO")}
                        className="px-3 py-1.5 rounded-lg bg-emerald-500/20 border border-emerald-500/50 text-emerald-300 hover:bg-emerald-500/30 disabled:opacity-50 text-xs font-semibold"
                      >
                        {isBusy ? ux.updatingBtn : t.approveBtn}
                      </button>
                      {stripeUrl && (
                        <a
                          href={stripeUrl}
                          target="_blank"
                          rel="noopener noreferrer"
                          className="px-3 py-1.5 rounded-lg bg-emerald-500 text-slate-950 font-semibold text-xs"
                        >
                          {t.openStripeBtn}
                        </a>
                      )}
                      <button
                        type="button"
                        onClick={() => handleCopyShareLink(orc)}
                        className="px-3 py-1.5 rounded-lg border border-slate-700 hover:bg-slate-800 text-xs"
                      >
                        {copiedId === String(orc.id) ? t.copiedMsg : t.copyLinkBtn}
                      </button>
                    </div>
                  </div>
                );
              })}
            </div>
          )}
        </section>

        {/* Auditoria */}
        <section className="border border-slate-800 bg-slate-900/70 rounded-2xl p-6 space-y-3">
          <h2 className="text-lg font-semibold">{t.auditTitle}</h2>
          {auditoria.length === 0 ? (
            <p className="text-xs text-slate-400">{t.noAudit}</p>
          ) : (
            <div className="space-y-2 max-h-64 overflow-y-auto">
              {auditoria.slice(0, 15).map((log) => (
                <div
                  key={log.id}
                  className="text-xs border border-slate-800/80 bg-slate-950/70 rounded-lg px-3 py-2 flex flex-wrap items-center justify-between gap-2"
                >
                  <div className="flex items-center gap-2">
                    <span className="text-emerald-300 font-medium">
                      {ux.auditLabels[log.evento] || log.evento}
                    </span>
                    {ux.auditLabels[log.evento] && (
                      <span className="font-mono text-[11px] text-slate-500">({log.evento})</span>
                    )}
                  </div>
                  <span className="text-slate-400">{log.criado_em}</span>
                </div>
              ))}
            </div>
          )}
        </section>
      </div>

      <footer className="max-w-6xl w-full mx-auto pt-8 mt-10 border-t border-slate-800/80 flex flex-wrap items-center justify-between gap-4 text-xs text-slate-400">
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
