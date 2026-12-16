import { AnimalItem, GeneratorConfig, HistoryEntry } from '../types';
import { DEFAULT_EXCLUDED_CODES } from './codeGenerator';

const KEYS = {
  HISTORY: 'ym_zverki_history_v1',
  EXCLUDED: 'ym_zverki_excluded_v1',
  CONFIG: 'ym_zverki_config_v1',
  CURRENT_CODE: 'ym_zverki_current_v1',
  ANIMALS: 'ym_zverki_animals_v1',
  SEEDED: 'ym_zverki_seeded_v1',
};

export const DEFAULT_CONFIG: GeneratorConfig = {
  prefix: 'B',
  totalLength: 6,
  useUpper: true,
  useLower: true,
  useDigits: true,
  excludeAmbiguous: false,
  autoAdvanceOnVisit: true,
};

export const DEFAULT_ANIMALS: AnimalItem[] = [
  { id: 'iriska', name: 'Ириска', collected: false },
  { id: 'plombir', name: 'Пломбир', collected: false },
  { id: 'zherar', name: 'Жерар', collected: false },
  { id: 'dzenni', name: 'Дзенни', collected: false },
  { id: 'goshan', name: 'Гошан', collected: true },
  { id: 'ari', name: 'Ари', collected: true },
  { id: 'zefirka', name: 'Зефирка', collected: true },
  { id: 'lomtik', name: 'Ломтик', collected: true },
  { id: 'piksel', name: 'Пиксель', collected: true },
  { id: 'gennadiy', name: 'Геннадий', collected: true },
  { id: 'semechka', name: 'Семечка', collected: true },
  { id: 'aristarh', name: 'Аристарх', collected: true },
];

export function loadConfig(): GeneratorConfig {
  try {
    const raw = localStorage.getItem(KEYS.CONFIG);
    if (!raw) return DEFAULT_CONFIG;
    return { ...DEFAULT_CONFIG, ...JSON.parse(raw) };
  } catch {
    return DEFAULT_CONFIG;
  }
}

export function saveConfig(config: GeneratorConfig): void {
  try {
    localStorage.setItem(KEYS.CONFIG, JSON.stringify(config));
  } catch {
    // Ignore storage quota errors
  }
}

export function loadHistory(): HistoryEntry[] {
  try {
    const raw = localStorage.getItem(KEYS.HISTORY);
    if (!raw) return [];
    const parsed = JSON.parse(raw);
    return Array.isArray(parsed) ? parsed : [];
  } catch {
    return [];
  }
}

export function saveHistory(history: HistoryEntry[]): void {
  try {
    localStorage.setItem(KEYS.HISTORY, JSON.stringify(history));
  } catch {
    // Ignore storage quota errors
  }
}

export function loadExcludedCodes(): string[] {
  try {
    const wasSeeded = localStorage.getItem(KEYS.SEEDED);
    const raw = localStorage.getItem(KEYS.EXCLUDED);

    if (!wasSeeded) {
      localStorage.setItem(KEYS.SEEDED, '1');
      if (!raw) {
        localStorage.setItem(KEYS.EXCLUDED, JSON.stringify(DEFAULT_EXCLUDED_CODES));
        return [...DEFAULT_EXCLUDED_CODES];
      }
    }

    if (!raw) return [];
    const parsed = JSON.parse(raw);
    return Array.isArray(parsed) ? parsed : [];
  } catch {
    return [...DEFAULT_EXCLUDED_CODES];
  }
}

export function saveExcludedCodes(codes: string[]): void {
  try {
    localStorage.setItem(KEYS.EXCLUDED, JSON.stringify(codes));
  } catch {
    // Ignore storage quota errors
  }
}

export function loadCurrentCode(): string | null {
  try {
    return localStorage.getItem(KEYS.CURRENT_CODE);
  } catch {
    return null;
  }
}

export function saveCurrentCode(code: string | null): void {
  try {
    if (code) {
      localStorage.setItem(KEYS.CURRENT_CODE, code);
    } else {
      localStorage.removeItem(KEYS.CURRENT_CODE);
    }
  } catch {
    // Ignore storage quota errors
  }
}

export function loadAnimals(): AnimalItem[] {
  try {
    const raw = localStorage.getItem(KEYS.ANIMALS);
    if (!raw) return DEFAULT_ANIMALS;
    const parsed = JSON.parse(raw);
    return Array.isArray(parsed) && parsed.length > 0 ? parsed : DEFAULT_ANIMALS;
  } catch {
    return DEFAULT_ANIMALS;
  }
}

export function saveAnimals(animals: AnimalItem[]): void {
  try {
    localStorage.setItem(KEYS.ANIMALS, JSON.stringify(animals));
  } catch {
    // Ignore storage quota errors
  }
}
