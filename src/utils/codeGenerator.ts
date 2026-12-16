import { GeneratorConfig } from '../types';

export const BASE_URL = 'https://market.yandex.ru/cc/';

export const DEFAULT_EXCLUDED_CODES = ['BpK9DX', 'BmHk6N'];

const UPPER = 'ABCDEFGHIJKLMNOPQRSTUVWXYZ';
const LOWER = 'abcdefghijklmnopqrstuvwxyz';
const DIGITS = '0123456789';
const AMBIGUOUS_CHARS = new Set(['0', 'O', 'I', 'l']);

export function buildCharset(config: GeneratorConfig): string {
  let pool = '';
  if (config.useUpper) pool += UPPER;
  if (config.useLower) pool += LOWER;
  if (config.useDigits) pool += DIGITS;

  if (!pool) {
    pool = UPPER + LOWER + DIGITS;
  }

  if (config.excludeAmbiguous) {
    pool = [...pool].filter((ch) => !AMBIGUOUS_CHARS.has(ch)).join('');
  }

  return pool || 'ABCDEFGHJKLMNPQRSTUVWXYZabcdefghijkmnopqrstuvwxyz123456789';
}

export function formatCodeUrl(code: string): string {
  return `${BASE_URL}${code}`;
}

export function calculateTotalCombinations(config: GeneratorConfig): bigint {
  const charset = buildCharset(config);
  const safePrefix = sanitizePrefix(config.prefix);
  const suffixLen = Math.max(1, config.totalLength - safePrefix.length);
  return BigInt(charset.length) ** BigInt(suffixLen);
}

export function formatBigNumber(value: bigint): string {
  const str = value.toString();
  return str.replace(/\B(?=(\d{3})+(?!\d))/g, ' ');
}

export function sanitizePrefix(raw: string): string {
  const cleaned = raw.replace(/[^A-Za-z0-9]/g, '');
  return cleaned.length > 0 ? cleaned.slice(0, 4) : 'B';
}

function getRandomChar(charset: string): string {
  const len = charset.length;
  const maxValid = Math.floor(256 / len) * len;
  const buf = new Uint8Array(1);

  while (true) {
    crypto.getRandomValues(buf);
    if (buf[0] < maxValid) {
      return charset[buf[0] % len];
    }
  }
}

export function generateUniqueCode(
  config: GeneratorConfig,
  usedSet: Set<string>,
  extraExclude?: Set<string>
): string | null {
  const charset = buildCharset(config);
  const prefix = sanitizePrefix(config.prefix);
  const suffixLength = Math.max(1, config.totalLength - prefix.length);

  const maxAttempts = 8000;
  for (let attempt = 0; attempt < maxAttempts; attempt++) {
    let suffix = '';
    for (let i = 0; i < suffixLength; i++) {
      suffix += getRandomChar(charset);
    }
    const candidate = `${prefix}${suffix}`;
    if (!usedSet.has(candidate) && (!extraExclude || !extraExclude.has(candidate))) {
      return candidate;
    }
  }

  return null;
}

export function extractCodesFromInput(rawText: string): string[] {
  const tokens = rawText
    .split(/[\s,;]+/)
    .map((t) => t.trim())
    .filter(Boolean);

  const extracted: string[] = [];
  const seen = new Set<string>();

  for (const token of tokens) {
    let code = token;
    const match = token.match(/market\.yandex\.ru\/cc\/([A-Za-z0-9]+)/i);
    if (match && match[1]) {
      code = match[1];
    } else {
      code = token.replace(/[^A-Za-z0-9]/g, '');
    }

    if (code.length >= 3 && code.length <= 16 && !seen.has(code)) {
      seen.add(code);
      extracted.push(code);
    }
  }

  return extracted;
}
