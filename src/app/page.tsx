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

interface SpeechRecognitionLike {
  lang: string;
  interimResults: boolean;
  continuous: boolean;
  onresult: ((event: SpeechRecognitionEventLike) => void) | null;
  onerror: (() => void) | null;
  onend: (() => void) | null;
  start: () => void;
  stop: () => void;
}

export default function HomePage() {
  const [locale, setLocale] = useState<Locale>("pt");
  const [year, setYear] = useState<number>(2026);
  const [apiHealthy, setApiHealthy] = useState<boolean | null>(null);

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

  // Criação rápida de cliente
  const [showNewClient, setShowNewClient] = useState<boolean>(false);
  const [newClientNome, setNewClientNome] = useState<string>("");
  const [newClientEmpresa, setNewClientEmpresa] = useState<string>("");
  const [newClientEmail, setNewClientEmail] = useState<string>("");
  const [newClientTelefone, setNewClientTelefone] = useState<string>("");
  const [savingClient, setSavingClient] = useState<boolean>(false);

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
  const [voiceUnsupported, setVoiceUnsupported] = useState<boolean>(false);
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

  const computedTotal = useMemo(() => {
    return items.reduce((acc, item) => {
      const q = parseFloat(item.quantidade) || 0;
      const p = parseFloat(item.preco_unitario) || 0;
      return acc + q * p;
    }, 0);
  }, [items]);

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
      if (!clienteId && cli.length > 0) {
        setClienteId(String(cli[0].id));
      }
    } catch (err) {
      setErrorMsg(err instanceof Error ? err.message : String(err));
    } finally {
      setLoadingData(false);
    }
  }

  useEffect(() => {
    setYear(new Date().getFullYear());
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

  const handleChangeLocale = (next: Locale) => {
    const prevCopy = COPY[locale];
    const nextCopy = COPY[next];
    setLocale(next);
    window.localStorage.setItem(LOCALE_STORAGE_KEY, next);
    document.documentElement.lang = next;
    document.title = nextCopy.pageTitle;

    // Atualiza marcos padrão caso ainda não tenham sido personalizados pelo utilizador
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
      setVoiceUnsupported(true);
      return;
    }

    setVoiceUnsupported(false);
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

    rec.onerror = () => {
      setListening(false);
    };

    rec.onend = () => {
      setListening(false);
    };

    recognitionRef.current = rec;
    rec.start();
    setListening(true);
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

    setSubmittingQuote(true);
    try {
      const validItems = items
        .filter((it) => it.descricao.trim())
        .map((it) => ({
          descricao: it.descricao.trim(),
          quantidade: String(parseFloat(it.quantidade) || 1),
          preco_unitario: String((parseFloat(it.preco_unitario) || 0).toFixed(2)),
        }));

      const validMilestones = milestones
        .filter((m) => m.titulo.trim() && (parseFloat(m.valor) || 0) > 0)
        .map((m, idx) => ({
          ordem: idx + 1,
          titulo: m.titulo.trim(),
          condicao_gatilho: m.condicao_gatilho.trim(),
          valor: String((parseFloat(m.valor) || 0).toFixed(2)),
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
    try {
      await updateOrcamentoEstado(orcId, nextEstado);
      await refreshAllData();
    } catch (err) {
      setErrorMsg(err instanceof Error ? err.message : String(err));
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
              onClick={() => setShowNewClient((v) => !v)}
              className="text-xs px-3 py-1.5 rounded-lg border border-emerald-500/40 text-emerald-300 hover:bg-emerald-500/10"
            >
              {t.newClientQuick}
            </button>
          </div>

          {showNewClient && (
            <form
              onSubmit={handleCreateQuickClient}
              className="border border-slate-800 bg-slate-950/80 rounded-xl p-4 grid grid-cols-1 md:grid-cols-5 gap-3"
            >
              <input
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
                className="bg-emerald-500 hover:bg-emerald-400 text-slate-950 font-semibold rounded-lg px-4 py-2 text-sm"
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
              {voiceUnsupported && (
                <p className="text-xs text-amber-300">{t.voiceUnsupported}</p>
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
                const sub = ((parseFloat(item.quantidade) || 0) * (parseFloat(item.preco_unitario) || 0)).toFixed(2);
                return (
                  <div key={idx} className="grid grid-cols-1 md:grid-cols-12 gap-2 items-center">
                    <input
                      type="text"
                      placeholder={t.itemDesc}
                      value={item.descricao}
                      onChange={(e) => {
                        const copy = [...items];
                        copy[idx].descricao = e.target.value;
                        setItems(copy);
                      }}
                      className="md:col-span-6 bg-slate-950 border border-slate-800 rounded-lg px-3 py-2 text-sm"
                    />
                    <input
                      type="number"
                      step="0.01"
                      min="0"
                      placeholder={t.itemQty}
                      value={item.quantidade}
                      onChange={(e) => {
                        const copy = [...items];
                        copy[idx].quantidade = e.target.value;
                        setItems(copy);
                      }}
                      className="md:col-span-2 bg-slate-950 border border-slate-800 rounded-lg px-3 py-2 text-sm"
                    />
                    <input
                      type="number"
                      step="0.01"
                      min="0"
                      placeholder={t.itemPrice}
                      value={item.preco_unitario}
                      onChange={(e) => {
                        const copy = [...items];
                        copy[idx].preco_unitario = e.target.value;
                        setItems(copy);
                      }}
                      className="md:col-span-2 bg-slate-950 border border-slate-800 rounded-lg px-3 py-2 text-sm"
                    />
                    <div className="md:col-span-2 text-right text-xs text-slate-300 font-mono">
                      {t.subtotalLabel}: {sub} {moeda}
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
                <div className="flex items-center gap-4">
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
                <div key={idx} className="grid grid-cols-1 md:grid-cols-12 gap-2">
                  <input
                    type="text"
                    placeholder={t.milestoneTitle}
                    value={m.titulo}
                    onChange={(e) => {
                      const copy = [...milestones];
                      copy[idx].titulo = e.target.value;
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
                      copy[idx].condicao_gatilho = e.target.value;
                      setMilestones(copy);
                    }}
                    className="md:col-span-4 bg-slate-950 border border-slate-800 rounded-lg px-3 py-2 text-sm"
                  />
                  <input
                    type="number"
                    step="0.01"
                    min="0"
                    placeholder={t.milestoneValue}
                    value={m.valor}
                    onChange={(e) => {
                      const copy = [...milestones];
                      copy[idx].valor = e.target.value;
                      setMilestones(copy);
                    }}
                    className="md:col-span-2 bg-slate-950 border border-slate-800 rounded-lg px-3 py-2 text-sm"
                  />
                  <input
                    type="date"
                    value={m.data_vencimento}
                    onChange={(e) => {
                      const copy = [...milestones];
                      copy[idx].data_vencimento = e.target.value;
                      setMilestones(copy);
                    }}
                    className="md:col-span-2 bg-slate-950 border border-slate-800 rounded-lg px-2.5 py-2 text-sm"
                  />
                </div>
              ))}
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
                return (
                  <div
                    key={orc.id}
                    className="border border-slate-800 bg-slate-950/80 rounded-xl p-4 flex flex-col lg:flex-row lg:items-center lg:justify-between gap-4"
                  >
                    <div className="space-y-1">
                      <div className="flex flex-wrap items-center gap-2">
                        <span className="font-mono text-xs text-emerald-400">{orc.codigo}</span>
                        <span className="font-semibold text-base">{orc.titulo}</span>
                        <span className="text-xs px-2 py-0.5 rounded bg-slate-800 text-slate-200">
                          {orc.estado}
                        </span>
                      </div>
                      <div className="flex flex-wrap gap-4 text-xs text-slate-400">
                        <span>
                          {t.totalAmount}: <strong className="text-slate-200">{orc.valor_total} {orc.moeda || "EUR"}</strong>
                        </span>
                        {orc.total_pago !== undefined && (
                          <span>
                            {t.totalPaid}: <strong className="text-emerald-300">{orc.total_pago} {orc.moeda || "EUR"}</strong>
                          </span>
                        )}
                        {orc.saldo_restante !== undefined && (
                          <span>
                            {t.balanceDue}: <strong className="text-amber-300">{orc.saldo_restante} {orc.moeda || "EUR"}</strong>
                          </span>
                        )}
                      </div>
                    </div>

                    <div className="flex flex-wrap items-center gap-2">
                      <button
                        type="button"
                        onClick={() => handleStatusChange(orc.id, "ENVIADO")}
                        className="px-3 py-1.5 rounded-lg border border-slate-700 hover:bg-slate-800 text-xs"
                      >
                        {t.sendBtn}
                      </button>
                      <button
                        type="button"
                        onClick={() => handleStatusChange(orc.id, "APROVADO")}
                        className="px-3 py-1.5 rounded-lg bg-emerald-500/20 border border-emerald-500/50 text-emerald-300 hover:bg-emerald-500/30 text-xs font-semibold"
                      >
                        {t.approveBtn}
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
                  <span className="font-mono text-emerald-300">{log.evento}</span>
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
