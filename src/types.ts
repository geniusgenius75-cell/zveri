export type CodeStatus = 'visited' | 'failed' | 'found';

export interface HistoryEntry {
  code: string;
  url: string;
  status: CodeStatus;
  timestamp: number;
  note?: string;
}

export interface GeneratorConfig {
  prefix: string;
  totalLength: number;
  useUpper: boolean;
  useLower: boolean;
  useDigits: boolean;
  excludeAmbiguous: boolean;
  autoAdvanceOnVisit: boolean;
}

export interface BatchItem {
  code: string;
  url: string;
  status: 'ready' | CodeStatus;
}

export interface AnimalItem {
  id: string;
  name: string;
  collected: boolean;
}

export type ActiveTab = 'generator' | 'batch' | 'history' | 'exclusions';
