export const API_BASE_URL = (
  process.env.NEXT_PUBLIC_API_URL || "https://api-devis.cvboyrecords.com"
).replace(/\/+$/, "");

export const AUTH_TOKEN_KEY = "voice_to_devis_auth_token";

export function getStoredToken(): string {
  if (typeof window === "undefined") return "";
  return window.localStorage.getItem(AUTH_TOKEN_KEY) || "";
}

export function setStoredToken(token: string): void {
  if (typeof window === "undefined") return;
  if (token) {
    window.localStorage.setItem(AUTH_TOKEN_KEY, token);
  } else {
    window.localStorage.removeItem(AUTH_TOKEN_KEY);
  }
}

export async function apiFetch<T>(path: string, init?: RequestInit): Promise<T> {
  const cleanPath = path.startsWith("/") ? path : `/${path}`;
  const token = getStoredToken();
  const response = await fetch(`${API_BASE_URL}${cleanPath}`, {
    ...init,
    headers: {
      "Content-Type": "application/json",
      ...(token ? { Authorization: `Token ${token}` } : {}),
      ...(init?.headers || {}),
    },
    cache: "no-store",
  });

  if (!response.ok) {
    const text = await response.text().catch(() => "");
    let detail = text || response.statusText;
    try {
      const parsed = JSON.parse(text);
      detail = parsed.detail || parsed.error || text || response.statusText;
    } catch {
      // mantém texto bruto
    }
    throw new Error(`API ${response.status}: ${detail}`);
  }

  if (response.status === 204) {
    return undefined as T;
  }

  return response.json() as Promise<T>;
}

export interface AuthUserDTO {
  id: number;
  username: string;
  email: string;
  first_name?: string;
  last_name?: string;
}

export interface AuthResponseDTO {
  token: string;
  user: AuthUserDTO;
}

export async function registerAccount(payload: {
  nome: string;
  email: string;
  password: string;
  rgpd_aceite: boolean;
}): Promise<AuthResponseDTO> {
  return apiFetch<AuthResponseDTO>("/api/auth/register/", {
    method: "POST",
    body: JSON.stringify(payload),
  });
}

export async function loginAccount(payload: {
  email: string;
  password: string;
}): Promise<AuthResponseDTO> {
  return apiFetch<AuthResponseDTO>("/api/auth/login/", {
    method: "POST",
    body: JSON.stringify(payload),
  });
}

export async function fetchCurrentUser(): Promise<AuthUserDTO | null> {
  if (!getStoredToken()) return null;
  try {
    const res = await apiFetch<{ user: AuthUserDTO }>("/api/auth/me/");
    return res.user;
  } catch {
    setStoredToken("");
    return null;
  }
}

export async function logoutAccount(): Promise<void> {
  try {
    if (getStoredToken()) {
      await apiFetch("/api/auth/logout/", { method: "POST" });
    }
  } finally {
    setStoredToken("");
  }
}

export interface ClienteDTO {
  id: number;
  nome: string;
  empresa?: string;
  telefone?: string;
  email?: string;
  idioma_preferido?: "FR" | "PT" | "EN";
  notas?: string;
  criado_em?: string;
}

export interface ItemOrcamentoInput {
  descricao: string;
  quantidade: string;
  preco_unitario: string;
  subtotal?: string;
}

export interface MarcoPagamentoDTO {
  id?: number;
  ordem?: number;
  titulo: string;
  condicao_gatilho?: string;
  valor: string;
  data_vencimento?: string | null;
  estado?: string;
  stripe_checkout_url?: string;
  stripe_session_id?: string;
  pago_em?: string | null;
}

export interface OrcamentoDTO {
  id: number;
  cliente: number;
  codigo: string;
  titulo: string;
  idioma?: "FR" | "PT" | "EN";
  moeda?: string;
  valor_total: string;
  total_pago?: string;
  saldo_restante?: string;
  valido_ate?: string | null;
  estado: string;
  motivo_fecho?: string;
  transcricao_origem?: string;
  itens?: ItemOrcamentoInput[];
  marcos?: MarcoPagamentoDTO[];
  criado_em?: string;
}

export interface LogAuditoriaDTO {
  id: number;
  orcamento?: number | null;
  evento: string;
  chave_idempotencia?: string;
  detalhes?: Record<string, unknown>;
  criado_em: string;
}

function unwrapList<T>(data: unknown): T[] {
  if (Array.isArray(data)) return data as T[];
  if (data && typeof data === "object" && "results" in data) {
    const results = (data as { results?: unknown }).results;
    if (Array.isArray(results)) return results as T[];
  }
  return [];
}

export async function checkApiHealth(): Promise<boolean> {
  try {
    const res = await fetch(`${API_BASE_URL}/api/health/`, { cache: "no-store" });
    return res.ok;
  } catch {
    return false;
  }
}

export async function listClientes(): Promise<ClienteDTO[]> {
  const data = await apiFetch<unknown>("/api/clientes/");
  return unwrapList<ClienteDTO>(data);
}

export async function createCliente(payload: Partial<ClienteDTO>): Promise<ClienteDTO> {
  return apiFetch<ClienteDTO>("/api/clientes/", {
    method: "POST",
    body: JSON.stringify(payload),
  });
}

export async function listOrcamentos(): Promise<OrcamentoDTO[]> {
  const data = await apiFetch<unknown>("/api/orcamentos/");
  return unwrapList<OrcamentoDTO>(data);
}

export async function createOrcamento(payload: Record<string, unknown>): Promise<OrcamentoDTO> {
  return apiFetch<OrcamentoDTO>("/api/orcamentos/", {
    method: "POST",
    body: JSON.stringify(payload),
  });
}

export async function updateOrcamentoEstado(
  id: number,
  estado: string,
  motivo_fecho?: string
): Promise<OrcamentoDTO> {
  return apiFetch<OrcamentoDTO>(`/api/orcamentos/${id}/`, {
    method: "PATCH",
    body: JSON.stringify({
      estado,
      ...(motivo_fecho !== undefined ? { motivo_fecho } : {}),
    }),
  });
}

export async function listAuditoria(): Promise<LogAuditoriaDTO[]> {
  const data = await apiFetch<unknown>("/api/auditoria/");
  return unwrapList<LogAuditoriaDTO>(data);
}
