import { useCallback, useEffect, useMemo, useState } from 'react';
import { BatchQueue } from './components/BatchQueue';
import { GeneratorWorkspace } from './components/GeneratorWorkspace';
import { ExclusionsView, HistoryView } from './components/HistoryAndExclusions';
import { OfflineIndicator } from './components/PWAInstallButton';
import { SettingsPanel } from './components/SettingsPanel';
import {
  ActiveTab,
  AnimalItem,
  BatchItem,
  CodeStatus,
  GeneratorConfig,
  HistoryEntry,
} from './types';
import {
  formatCodeUrl,
  generateUniqueCode,
  sanitizePrefix,
} from './utils/codeGenerator';
import {
  loadAnimals,
  loadConfig,
  loadCurrentCode,
  loadExcludedCodes,
  loadHistory,
  saveAnimals,
  saveConfig,
  saveCurrentCode,
  saveExcludedCodes,
  saveHistory,
} from './utils/storage';

export default function App() {
  const [config, setConfig] = useState<GeneratorConfig>(() => loadConfig());
  const [history, setHistory] = useState<HistoryEntry[]>(() => loadHistory());
  const [excludedCodes, setExcludedCodes] = useState<string[]>(() =>
    loadExcludedCodes()
  );
  const [animals, setAnimals] = useState<AnimalItem[]>(() => loadAnimals());
  const [activeTab, setActiveTab] = useState<ActiveTab>('generator');
  const [batchSize, setBatchSize] = useState<number>(10);
  const [batchItems, setBatchItems] = useState<BatchItem[]>([]);
  const [lastVisitedCode, setLastVisitedCode] = useState<string | null>(null);

  const usedSet = useMemo(() => {
    const set = new Set<string>(excludedCodes);
    for (const entry of history) {
      set.add(entry.code);
    }
    return set;
  }, [history, excludedCodes]);

  const [currentCode, setCurrentCode] = useState<string | null>(() => {
    const saved = loadCurrentCode();
    const initialHistory = loadHistory();
    const initialExcluded = loadExcludedCodes();
    const initialUsed = new Set<string>(initialExcluded);
    for (const h of initialHistory) initialUsed.add(h.code);

    const initialConfig = loadConfig();
    const prefix = sanitizePrefix(initialConfig.prefix);

    if (
      saved &&
      !initialUsed.has(saved) &&
      saved.startsWith(prefix) &&
      saved.length === initialConfig.totalLength
    ) {
      return saved;
    }
    return generateUniqueCode(initialConfig, initialUsed);
  });

  useEffect(() => {
    saveConfig(config);
  }, [config]);

  useEffect(() => {
    saveHistory(history);
  }, [history]);

  useEffect(() => {
    saveExcludedCodes(excludedCodes);
  }, [excludedCodes]);

  useEffect(() => {
    saveCurrentCode(currentCode);
  }, [currentCode]);

  useEffect(() => {
    saveAnimals(animals);
  }, [animals]);

  const upsertHistory = useCallback(
    (code: string, status: CodeStatus, note?: string) => {
      setHistory((prev) => {
        const existingIdx = prev.findIndex((item) => item.code === code);
        if (existingIdx >= 0) {
          const updated = [...prev];
          updated[existingIdx] = {
            ...updated[existingIdx],
            status,
            note: note !== undefined ? note : updated[existingIdx].note,
            timestamp: Date.now(),
          };
          return updated;
        }
        return [
          {
            code,
            url: formatCodeUrl(code),
            status,
            timestamp: Date.now(),
            note,
          },
          ...prev,
        ];
      });
    },
    []
  );

  const generateNext = useCallback(
    (additionalExclude?: string[]) => {
      const extra = new Set<string>(additionalExclude ?? []);
      for (const item of batchItems) {
        if (item.status === 'ready') extra.add(item.code);
      }
      return generateUniqueCode(config, usedSet, extra);
    },
    [config, usedSet, batchItems]
  );

  const handleConfigChange = (nextConfig: GeneratorConfig) => {
    setConfig(nextConfig);
    const prefix = sanitizePrefix(nextConfig.prefix);
    const needsRegen =
      !currentCode ||
      !currentCode.startsWith(prefix) ||
      currentCode.length !== nextConfig.totalLength;
    if (needsRegen) {
      setCurrentCode(generateUniqueCode(nextConfig, usedSet));
    }
  };

  const handleVisitCurrent = () => {
    if (!currentCode) return;
    const visited = currentCode;
    upsertHistory(visited, 'visited');
    setLastVisitedCode(visited);

    if (config.autoAdvanceOnVisit) {
      const next = generateNext([visited]);
      setCurrentCode(next);
    }
  };

  const handleMarkFailedAndNext = () => {
    if (!currentCode) {
      setCurrentCode(generateNext());
      return;
    }
    const failed = currentCode;
    upsertHistory(failed, 'failed');
    setLastVisitedCode(failed);
    setCurrentCode(generateNext([failed]));
  };

  const handleSkipAndNext = () => {
    const next = generateNext(currentCode ? [currentCode] : undefined);
    setCurrentCode(next);
  };

  const handleMarkCodeFound = (code: string, animalName?: string) => {
    upsertHistory(code, 'found', animalName);

    if (animalName) {
      setAnimals((prev) =>
        prev.map((a) =>
          a.name.toLowerCase() === animalName.toLowerCase()
            ? { ...a, collected: true }
            : a
        )
      );
    }

    if (code === currentCode) {
      setCurrentCode(generateNext([code]));
    }
  };

  const handleMarkCodeFailed = (code: string) => {
    upsertHistory(code, 'failed');
  };

  const generateBatch = useCallback(
    (targetSize: number) => {
      const extra = new Set<string>();
      if (currentCode) extra.add(currentCode);

      const generated: BatchItem[] = [];
      for (let i = 0; i < targetSize; i++) {
        const nextCode = generateUniqueCode(config, usedSet, extra);
        if (!nextCode) break;
        extra.add(nextCode);
        generated.push({
          code: nextCode,
          url: formatCodeUrl(nextCode),
          status: 'ready',
        });
      }
      setBatchItems(generated);
    },
    [config, usedSet, currentCode]
  );

  const handleSwitchTab = (tab: ActiveTab) => {
    setActiveTab(tab);
    if (tab === 'batch' && batchItems.length === 0) {
      generateBatch(batchSize);
    }
  };

  const handleVisitBatchItem = (code: string) => {
    upsertHistory(code, 'visited');
    setLastVisitedCode(code);
    setBatchItems((prev) =>
      prev.map((item) =>
        item.code === code ? { ...item, status: 'visited' } : item
      )
    );
  };

  const handleMarkBatchFailed = (code: string) => {
    upsertHistory(code, 'failed');
    setBatchItems((prev) =>
      prev.map((item) =>
        item.code === code ? { ...item, status: 'failed' } : item
      )
    );
  };

  const handleMarkBatchFound = (code: string) => {
    upsertHistory(code, 'found');
    setBatchItems((prev) =>
      prev.map((item) =>
        item.code === code ? { ...item, status: 'found' } : item
      )
    );
  };

  const handleMarkAllBatchVisited = () => {
    const readyCodes = batchItems
      .filter((item) => item.status === 'ready')
      .map((item) => item.code);

    if (readyCodes.length === 0) return;

    const now = Date.now();
    setHistory((prev) => {
      const existing = new Set(prev.map((h) => h.code));
      const newEntries: HistoryEntry[] = readyCodes
        .filter((code) => !existing.has(code))
        .map((code) => ({
          code,
          url: formatCodeUrl(code),
          status: 'visited',
          timestamp: now,
        }));
      return [...newEntries, ...prev];
    });

    setBatchItems((prev) =>
      prev.map((item) =>
        item.status === 'ready' ? { ...item, status: 'visited' } : item
      )
    );
  };

  const handleAddExcluded = (codes: string[]) => {
    const currentSet = new Set(excludedCodes);
    const toAdd: string[] = [];
    for (const c of codes) {
      if (!currentSet.has(c)) {
        currentSet.add(c);
        toAdd.push(c);
      }
    }
    if (toAdd.length > 0) {
      const updated = [...toAdd, ...excludedCodes];
      setExcludedCodes(updated);
      if (currentCode && currentSet.has(currentCode)) {
        const mergedUsed = new Set<string>([...usedSet, ...toAdd]);
        setCurrentCode(generateUniqueCode(config, mergedUsed));
      }
    }
    return toAdd.length;
  };

  const handleRemoveExcluded = (code: string) => {
    setExcludedCodes((prev) => prev.filter((c) => c !== code));
  };

  const handleClearHistory = () => {
    setHistory([]);
    setLastVisitedCode(null);
  };

  const handleToggleAnimal = (id: string) => {
    setAnimals((prev) =>
      prev.map((a) => (a.id === id ? { ...a, collected: !a.collected } : a))
    );
  };

  const lastVisitedEntry = useMemo(() => {
    if (!lastVisitedCode) return null;
    return history.find((h) => h.code === lastVisitedCode) ?? null;
  }, [lastVisitedCode, history]);

  const foundCount = useMemo(
    () => history.filter((h) => h.status === 'found').length,
    [history]
  );

  const navItems: { id: ActiveTab; label: string }[] = [
    { id: 'generator', label: 'Генератор' },
    { id: 'batch', label: 'Пачка ссылок' },
    { id: 'history', label: 'История' },
    { id: 'exclusions', label: 'Исключения' },
  ];

  return (
    <div id="top" className="min-h-screen bg-[#F6F7F9] text-[#14151A]">
      <header className="sticky top-0 z-30 bg-white/95 backdrop-blur-md border-b border-[#E4E6EB]">
        <div className="max-w-6xl mx-auto px-4 sm:px-6 h-16 flex items-center justify-between gap-8">
          <button
            type="button"
            onClick={() => handleSwitchTab('generator')}
            className="text-lg font-extrabold tracking-tight text-[#14151A] whitespace-nowrap shrink-0 cursor-pointer"
          >
            Зверьки · Подбор
          </button>

          <nav
            aria-label="Основная навигация"
            className="hidden md:flex items-center gap-6"
          >
            {navItems.map((item) => {
              const isActive = activeTab === item.id;
              return (
                <button
                  key={item.id}
                  type="button"
                  onClick={() => handleSwitchTab(item.id)}
                  className={`py-1 text-sm font-medium transition-colors whitespace-nowrap shrink-0 border-b-2 cursor-pointer ${
                    isActive
                      ? 'text-[#14151A] border-[#14151A] font-semibold'
                      : 'text-[#5E6472] border-transparent hover:text-[#14151A]'
                  }`}
                >
                  {item.label}
                </button>
              );
            })}
          </nav>

          <button
            type="button"
            onClick={() => {
              handleSwitchTab('generator');
              handleSkipAndNext();
            }}
            className="min-h-[40px] px-4 py-2 text-xs sm:text-sm font-semibold text-[#14151A] bg-[#FFCC00] hover:bg-[#F2C000] rounded-xl transition-colors whitespace-nowrap shrink-0 cursor-pointer"
          >
            Новая ссылка
          </button>
        </div>

        {/* Mobile sub-navigation */}
        <nav
          aria-label="Разделы"
          className="md:hidden border-t border-[#E4E6EB] bg-white px-4 overflow-x-auto"
        >
          <div className="flex items-center gap-5">
            {navItems.map((item) => {
              const isActive = activeTab === item.id;
              return (
                <button
                  key={item.id}
                  type="button"
                  onClick={() => handleSwitchTab(item.id)}
                  className={`min-h-[42px] py-2 text-xs font-medium whitespace-nowrap shrink-0 border-b-2 transition-colors cursor-pointer ${
                    isActive
                      ? 'text-[#14151A] border-[#14151A] font-semibold'
                      : 'text-[#5E6472] border-transparent'
                  }`}
                >
                  {item.label}
                </button>
              );
            })}
          </div>
        </nav>
      </header>

      <main className="max-w-6xl mx-auto px-4 sm:px-6 py-6 sm:py-8">
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 items-start">
          <div className="lg:col-span-8 space-y-6">
            {activeTab === 'generator' && (
              <GeneratorWorkspace
                currentCode={currentCode}
                lastVisited={lastVisitedEntry}
                config={config}
                animals={animals}
                onVisitCurrent={handleVisitCurrent}
                onMarkFailedAndNext={handleMarkFailedAndNext}
                onSkipAndNext={handleSkipAndNext}
                onMarkCodeFound={handleMarkCodeFound}
                onMarkCodeFailed={handleMarkCodeFailed}
              />
            )}

            {activeTab === 'batch' && (
              <BatchQueue
                items={batchItems}
                batchSize={batchSize}
                onChangeBatchSize={(size) => {
                  setBatchSize(size);
                  generateBatch(size);
                }}
                onGenerateBatch={() => generateBatch(batchSize)}
                onVisitBatchItem={handleVisitBatchItem}
                onMarkBatchFailed={handleMarkBatchFailed}
                onMarkBatchFound={handleMarkBatchFound}
                onMarkAllBatchVisited={handleMarkAllBatchVisited}
              />
            )}

            {activeTab === 'history' && (
              <HistoryView
                history={history}
                onUpdateStatus={(code, status) => upsertHistory(code, status)}
                onClearHistory={handleClearHistory}
              />
            )}

            {activeTab === 'exclusions' && (
              <ExclusionsView
                excludedCodes={excludedCodes}
                onAddExcluded={handleAddExcluded}
                onRemoveExcluded={handleRemoveExcluded}
              />
            )}
          </div>

          <div className="lg:col-span-4">
            <SettingsPanel
              config={config}
              onChangeConfig={handleConfigChange}
              totalChecked={history.length}
              totalFound={foundCount}
              totalExcluded={excludedCodes.length}
              animals={animals}
              onToggleAnimal={handleToggleAnimal}
            />
          </div>
        </div>
      </main>
      <OfflineIndicator />
    </div>
  );
}
