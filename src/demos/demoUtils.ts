export interface DemoClientDefaults {
  nome: string;
  bairro: string;
  cidade?: string;
  nota: string;
  aval: string;
  tel: string;
  endereco: string;
}

export interface DemoClientInfo {
  nome: string;
  bairro: string;
  cidade: string;
  nota: string;
  aval: string;
  telDigits: string;
  telFormatted: string;
  endereco: string;
  isProspectMode: boolean;
}

export function sanitizeDigits(raw: string): string {
  return raw.replace(/\D/g, '');
}

export function formatBrPhone(raw: string): string {
  const d = sanitizeDigits(raw).replace(/^55/, '');
  if (d.length === 11) {
    return `(${d.slice(0, 2)}) ${d.slice(2, 7)}-${d.slice(7)}`;
  }
  if (d.length === 10) {
    return `(${d.slice(0, 2)}) ${d.slice(2, 6)}-${d.slice(6)}`;
  }
  return raw;
}

export function buildWhatsAppUrl(phoneDigits: string, message: string): string {
  const clean = sanitizeDigits(phoneDigits);
  const withCountry = clean.startsWith('55') ? clean : `55${clean}`;
  return `https://wa.me/${withCountry}?text=${encodeURIComponent(message)}`;
}

export function getDemoClient(
  params: URLSearchParams,
  defaults: DemoClientDefaults,
): DemoClientInfo {
  const customNome = params.get('nome')?.trim();
  const customBairro = params.get('bairro')?.trim();
  const customCidade = params.get('cidade')?.trim();
  const customNota = params.get('nota')?.trim();
  const customAval = params.get('aval')?.trim();
  const customTel = params.get('tel')?.trim();

  const nome = customNome || defaults.nome;
  const bairro = customBairro || defaults.bairro;
  const cidade = customCidade || defaults.cidade || 'Campina Grande - PB';
  const nota = customNota || defaults.nota;
  const aval = customAval || defaults.aval;
  const telDigits = sanitizeDigits(customTel || defaults.tel) || '83999957453';
  const telFormatted = formatBrPhone(telDigits);
  const endereco = customBairro
    ? `${customBairro}, ${cidade}`
    : defaults.endereco;

  return {
    nome,
    bairro,
    cidade,
    nota,
    aval,
    telDigits,
    telFormatted,
    endereco,
    isProspectMode: Boolean(customNome),
  };
}

export const DEVELOPER_WHATSAPP = '5583999957453';

export function scrollToSection(sectionId: string): void {
  const el = document.getElementById(sectionId);
  if (el) {
    el.scrollIntoView({ behavior: 'smooth', block: 'start' });
  }
}
