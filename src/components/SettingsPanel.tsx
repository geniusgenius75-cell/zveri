import { AnimalItem, GeneratorConfig } from '../types';
import {
  calculateTotalCombinations,
  formatBigNumber,
  sanitizePrefix,
} from '../utils/codeGenerator';
import { PWAInstallCard } from './PWAInstallButton';

interface SettingsPanelProps {
  config: GeneratorConfig;
  onChangeConfig: (next: GeneratorConfig) => void;
  totalChecked: number;
  totalFound: number;
  totalExcluded: number;
  animals: AnimalItem[];
  onToggleAnimal: (id: string) => void;
}

export function SettingsPanel({
  config,
  onChangeConfig,
  totalChecked,
  totalFound,
  totalExcluded,
  animals,
  onToggleAnimal,
}: SettingsPanelProps) {
  const totalPossible = calculateTotalCombinations(config);
  const usedCount = BigInt(totalChecked + totalExcluded);
  const remaining = totalPossible > usedCount ? totalPossible - usedCount : 0n;
  const collectedCount = animals.filter((a) => a.collected).length;

  const handlePrefixChange = (raw: string) => {
    const cleaned = raw.replace(/[^A-Za-z0-9]/g, '').slice(0, 4);
    const nextPrefix = cleaned;
    const minLength = Math.max(4, (nextPrefix || 'B').length + 1);
    onChangeConfig({
      ...config,
      prefix: nextPrefix,
      totalLength: Math.max(config.totalLength, minLength),
    });
  };

  const handlePrefixBlur = () => {
    const safe = sanitizePrefix(config.prefix);
    if (safe !== config.prefix) {
      onChangeConfig({ ...config, prefix: safe });
    }
  };

  const toggleCharset = (
    field: 'useUpper' | 'useLower' | 'useDigits'
  ) => {
    const next = { ...config, [field]: !config[field] };
    if (!next.useUpper && !next.useLower && !next.useDigits) {
      return;
    }
    onChangeConfig(next);
  };

  return (
    <aside className="space-y-6">
      {/* Summary metrics */}
      <div className="bg-white border border-[#E4E6EB] rounded-2xl p-6">
        <h2 className="text-base font-bold text-[#14151A] mb-4">
          Сводка подбора
        </h2>
        <div className="grid grid-cols-2 gap-x-4 gap-y-4">
          <div>
            <div className="text-xs text-[#5E6472]">Проверено</div>
            <div className="mt-0.5 text-2xl font-bold font-mono text-[#14151A] tabular-nums">
              {totalChecked}
            </div>
          </div>
          <div>
            <div className="text-xs text-[#5E6472]">Найдено</div>
            <div className="mt-0.5 text-2xl font-bold font-mono text-[#16A34A] tabular-nums">
              {totalFound}
            </div>
          </div>
          <div>
            <div className="text-xs text-[#5E6472]">Исключено вручную</div>
            <div className="mt-0.5 text-lg font-semibold font-mono text-[#14151A] tabular-nums">
              {totalExcluded}
            </div>
          </div>
          <div>
            <div className="text-xs text-[#5E6472]">Вариантов в запасе</div>
            <div className="mt-0.5 text-sm font-semibold font-mono text-[#14151A] tabular-nums break-all">
              {formatBigNumber(remaining)}
            </div>
          </div>
        </div>
      </div>

      {/* Generator rules */}
      <div className="bg-white border border-[#E4E6EB] rounded-2xl p-6">
        <h2 className="text-base font-bold text-[#14151A] mb-4">
          Параметры кода
        </h2>

        <div className="space-y-4">
          <div className="grid grid-cols-2 gap-3">
            <div>
              <label
                htmlFor="prefix-input"
                className="block text-xs font-medium text-[#5E6472] mb-1.5"
              >
                Начало кода
              </label>
              <input
                id="prefix-input"
                type="text"
                value={config.prefix}
                onChange={(e) => handlePrefixChange(e.target.value)}
                onBlur={handlePrefixBlur}
                placeholder="B"
                className="w-full min-h-[42px] px-3 py-2 font-mono text-sm font-semibold text-[#14151A] bg-[#F6F7F9] border border-[#E4E6EB] rounded-xl focus:outline-none focus:border-[#14151A]"
              />
            </div>

            <div>
              <span className="block text-xs font-medium text-[#5E6472] mb-1.5">
                Длина кода
              </span>
              <div className="grid grid-cols-4 gap-1 p-1 bg-[#F2F4F7] rounded-xl">
                {[5, 6, 7, 8].map((len) => {
                  const minRequired = sanitizePrefix(config.prefix).length + 1;
                  const disabled = len < minRequired;
                  return (
                    <button
                      key={len}
                      type="button"
                      disabled={disabled}
                      onClick={() =>
                        onChangeConfig({ ...config, totalLength: len })
                      }
                      className={`min-h-[34px] text-xs font-mono font-semibold rounded-lg transition-colors tabular-nums ${
                        disabled
                          ? 'opacity-40 cursor-not-allowed text-[#5E6472]'
                          : config.totalLength === len
                            ? 'bg-white text-[#14151A] shadow-xs cursor-pointer'
                            : 'text-[#5E6472] hover:text-[#14151A] cursor-pointer'
                      }`}
                    >
                      {len}
                    </button>
                  );
                })}
              </div>
            </div>
          </div>

          <div>
            <div className="text-xs font-medium text-[#5E6472] mb-2">
              Символы после префикса
            </div>
            <div className="space-y-2">
              <label className="flex items-center justify-between gap-3 py-1 cursor-pointer">
                <span className="text-sm text-[#14151A]">Заглавные (A–Z)</span>
                <input
                  type="checkbox"
                  checked={config.useUpper}
                  onChange={() => toggleCharset('useUpper')}
                  className="w-4 h-4 accent-[#14151A] cursor-pointer"
                />
              </label>
              <label className="flex items-center justify-between gap-3 py-1 cursor-pointer">
                <span className="text-sm text-[#14151A]">Строчные (a–z)</span>
                <input
                  type="checkbox"
                  checked={config.useLower}
                  onChange={() => toggleCharset('useLower')}
                  className="w-4 h-4 accent-[#14151A] cursor-pointer"
                />
              </label>
              <label className="flex items-center justify-between gap-3 py-1 cursor-pointer">
                <span className="text-sm text-[#14151A]">Цифры (0–9)</span>
                <input
                  type="checkbox"
                  checked={config.useDigits}
                  onChange={() => toggleCharset('useDigits')}
                  className="w-4 h-4 accent-[#14151A] cursor-pointer"
                />
              </label>
              <label className="flex items-center justify-between gap-3 py-1 cursor-pointer">
                <span className="text-sm text-[#14151A]">
                  Без похожих (0, O, I, l)
                </span>
                <input
                  type="checkbox"
                  checked={config.excludeAmbiguous}
                  onChange={() =>
                    onChangeConfig({
                      ...config,
                      excludeAmbiguous: !config.excludeAmbiguous,
                    })
                  }
                  className="w-4 h-4 accent-[#14151A] cursor-pointer"
                />
              </label>
            </div>
          </div>

          <div className="pt-3 border-t border-[#E4E6EB]">
            <label className="flex items-start justify-between gap-3 cursor-pointer">
              <div>
                <div className="text-sm font-medium text-[#14151A]">
                  Автосмена при переходе
                </div>
                <div className="text-xs text-[#5E6472]">
                  Сразу готовит следующую ссылку, когда вы нажимаете «Перейти»
                </div>
              </div>
              <input
                type="checkbox"
                checked={config.autoAdvanceOnVisit}
                onChange={() =>
                  onChangeConfig({
                    ...config,
                    autoAdvanceOnVisit: !config.autoAdvanceOnVisit,
                  })
                }
                className="mt-1 w-4 h-4 accent-[#14151A] shrink-0 cursor-pointer"
              />
            </label>
          </div>
        </div>
      </div>

      {/* Personal animal collection tracker */}
      <div className="bg-white border border-[#E4E6EB] rounded-2xl p-6">
        <div className="flex items-center justify-between gap-2 mb-3">
          <h2 className="text-base font-bold text-[#14151A]">
            Коллекция зверьков
          </h2>
          <span className="text-xs font-mono font-semibold text-[#5E6472] tabular-nums">
            {collectedCount} / {animals.length}
          </span>
        </div>
        <p className="text-xs text-[#5E6472] mb-3">
          Отмечайте пойманных, чтобы видеть, кто ещё нужен.
        </p>

        <div className="grid grid-cols-2 gap-1.5">
          {animals.map((animal) => (
            <button
              key={animal.id}
              type="button"
              onClick={() => onToggleAnimal(animal.id)}
              className={`min-h-[38px] px-2.5 py-1.5 text-left text-xs font-medium rounded-lg border transition-colors flex items-center justify-between gap-1.5 cursor-pointer ${
                animal.collected
                  ? 'bg-[#F6F7F9] border-[#E4E6EB] text-[#5E6472]'
                  : 'bg-[#FFFBEB] border-[#FDE68A] text-[#14151A] font-semibold'
              }`}
            >
              <span className="truncate">{animal.name}</span>
              <span className="shrink-0 text-[11px]">
                {animal.collected ? 'Есть' : 'Нужен'}
              </span>
            </button>
          ))}
        </div>
      </div>

      <PWAInstallCard />
    </aside>
  );
}
