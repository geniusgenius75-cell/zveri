import { useState } from 'react';
import {
  Check,
  Copy,
  ExternalLink,
  RotateCw,
  Sparkles,
  XCircle,
} from 'lucide-react';
import { AnimalItem, GeneratorConfig, HistoryEntry } from '../types';
import { formatCodeUrl, sanitizePrefix } from '../utils/codeGenerator';

interface GeneratorWorkspaceProps {
  currentCode: string | null;
  lastVisited: HistoryEntry | null;
  config: GeneratorConfig;
  animals: AnimalItem[];
  onVisitCurrent: () => void;
  onMarkFailedAndNext: () => void;
  onSkipAndNext: () => void;
  onMarkCodeFound: (code: string, animalName?: string) => void;
  onMarkCodeFailed: (code: string) => void;
}

export function GeneratorWorkspace({
  currentCode,
  lastVisited,
  config,
  animals,
  onVisitCurrent,
  onMarkFailedAndNext,
  onSkipAndNext,
  onMarkCodeFound,
  onMarkCodeFailed,
}: GeneratorWorkspaceProps) {
  const [copiedCode, setCopiedCode] = useState<string | null>(null);
  const [taggingCode, setTaggingCode] = useState<string | null>(null);
  const [customNote, setCustomNote] = useState('');

  const prefix = sanitizePrefix(config.prefix);
  const currentUrl = currentCode ? formatCodeUrl(currentCode) : '';
  const suffixPart = currentCode ? currentCode.slice(prefix.length) : '';
  const missingAnimals = animals.filter((a) => !a.collected);

  const handleCopy = async (code: string) => {
    try {
      await navigator.clipboard.writeText(formatCodeUrl(code));
      setCopiedCode(code);
      setTimeout(() => setCopiedCode((prev) => (prev === code ? null : prev)), 1500);
    } catch {
      // Fallback ignored if clipboard blocked
    }
  };

  const handleConfirmFound = (code: string, animalName?: string) => {
    onMarkCodeFound(code, animalName);
    setTaggingCode(null);
    setCustomNote('');
  };

  return (
    <section
      aria-label="Генератор ссылки"
      className="bg-white border border-[#E4E6EB] rounded-2xl p-6 sm:p-8"
    >
      <div className="flex flex-wrap items-center justify-between gap-3 mb-6">
        <div>
          <h1 className="text-xl sm:text-2xl font-bold tracking-tight text-[#14151A]">
            Подбор ссылки Яндекс Маркет
          </h1>
          <div className="mt-1.5 flex flex-wrap items-center gap-2 text-xs sm:text-sm text-[#5E6472]">
            <span>Префикс {prefix}</span>
            <span aria-hidden="true">·</span>
            <span className="tabular-nums">Длина {config.totalLength} симв.</span>
            <span aria-hidden="true">·</span>
            <span>
              {config.autoAdvanceOnVisit
                ? 'Автосмена после перехода'
                : 'Ручная смена ссылки'}
            </span>
          </div>
        </div>

        <button
          type="button"
          onClick={onSkipAndNext}
          className="min-h-[44px] px-4 py-2 text-sm font-medium text-[#14151A] bg-[#F2F4F7] hover:bg-[#E6E9EF] rounded-xl transition-colors inline-flex items-center gap-2 whitespace-nowrap shrink-0 cursor-pointer"
          title="Сгенерировать новую комбинацию"
        >
          <RotateCw className="w-4 h-4" />
          <span>Другой код</span>
        </button>
      </div>

      {currentCode ? (
        <div>
          <div className="bg-[#F6F7F9] border border-[#E4E6EB] rounded-xl px-4 py-5 sm:px-6 sm:py-6">
            <div className="flex items-center justify-between gap-4 mb-2">
              <span className="text-xs font-medium text-[#5E6472]">
                Текущая уникальная ссылка
              </span>
              <button
                type="button"
                onClick={() => handleCopy(currentCode)}
                className="min-h-[36px] px-2.5 py-1 text-xs font-medium text-[#343842] hover:text-[#14151A] hover:bg-white rounded-lg transition-colors inline-flex items-center gap-1.5 whitespace-nowrap shrink-0 cursor-pointer"
              >
                {copiedCode === currentCode ? (
                  <>
                    <Check className="w-3.5 h-3.5 text-[#16A34A]" />
                    <span className="text-[#16A34A]">Скопировано</span>
                  </>
                ) : (
                  <>
                    <Copy className="w-3.5 h-3.5" />
                    <span>Копировать</span>
                  </>
                )}
              </button>
            </div>

            <div className="font-mono text-lg sm:text-2xl md:text-[28px] font-bold tracking-tight break-all leading-snug select-all tabular-nums">
              <span className="text-[#6B7280] font-medium">
                https://market.yandex.ru/cc/
              </span>
              <span className="text-[#14151A] bg-[#FFCC00]/45 px-1 rounded">
                {prefix}
              </span>
              <span className="text-[#14151A]">{suffixPart}</span>
            </div>
          </div>

          <div className="mt-5 grid grid-cols-1 sm:grid-cols-2 gap-3">
            <a
              href={currentUrl}
              target="_blank"
              rel="noopener noreferrer"
              onClick={onVisitCurrent}
              className="min-h-[52px] px-6 py-3 bg-[#FFCC00] hover:bg-[#F2C000] active:scale-[0.99] text-[#14151A] font-semibold text-base rounded-xl transition-all inline-flex items-center justify-center gap-2.5 whitespace-nowrap focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#14151A]"
            >
              <span>Перейти по ссылке</span>
              <ExternalLink className="w-4 h-4 shrink-0" />
            </a>

            <button
              type="button"
              onClick={onMarkFailedAndNext}
              className="min-h-[52px] px-6 py-3 bg-[#14151A] hover:bg-[#262832] active:scale-[0.99] text-white font-semibold text-base rounded-xl transition-all inline-flex items-center justify-center gap-2.5 whitespace-nowrap cursor-pointer focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#14151A]"
            >
              <XCircle className="w-4 h-4 shrink-0 text-[#FCA5A5]" />
              <span>Не сработало → Следующая</span>
            </button>
          </div>

          <div className="mt-3 flex flex-wrap items-center justify-between gap-3">
            <p className="text-xs text-[#5E6472]">
              После нажатия «Перейти по ссылке» код фиксируется в истории и больше не повторится.
            </p>
            <button
              type="button"
              onClick={() =>
                setTaggingCode((prev) => (prev === currentCode ? null : currentCode))
              }
              className="min-h-[40px] px-3.5 py-2 text-xs font-semibold text-[#15803D] bg-[#F0FDF4] hover:bg-[#DCFCE7] border border-[#BBF7D0] rounded-lg transition-colors inline-flex items-center gap-1.5 whitespace-nowrap shrink-0 cursor-pointer"
            >
              <Sparkles className="w-3.5 h-3.5" />
              <span>Этот код сработал!</span>
            </button>
          </div>

          {taggingCode === currentCode && (
            <div className="mt-4 pt-4 border-t border-[#E4E6EB]">
              <div className="text-xs font-semibold text-[#14151A] mb-2.5">
                Отметить находку для {currentCode} (необязательно выбрать зверька):
              </div>
              <div className="flex flex-wrap gap-2 mb-3">
                {missingAnimals.map((animal) => (
                  <button
                    key={animal.id}
                    type="button"
                    onClick={() => handleConfirmFound(currentCode, animal.name)}
                    className="min-h-[38px] px-3 py-1.5 text-xs font-medium text-[#14151A] bg-[#F6F7F9] hover:bg-[#FFCC00] border border-[#E4E6EB] rounded-lg transition-colors cursor-pointer"
                  >
                    {animal.name}
                  </button>
                ))}
                <button
                  type="button"
                  onClick={() => handleConfirmFound(currentCode, customNote.trim() || undefined)}
                  className="min-h-[38px] px-3 py-1.5 text-xs font-semibold text-white bg-[#16A34A] hover:bg-[#15803D] rounded-lg transition-colors cursor-pointer"
                >
                  Сохранить без названия
                </button>
              </div>
              <div className="flex gap-2">
                <input
                  type="text"
                  value={customNote}
                  onChange={(e) => setCustomNote(e.target.value)}
                  placeholder="Или впишите имя зверька / комментарий..."
                  className="flex-1 min-h-[40px] px-3 py-2 text-sm bg-[#F6F7F9] border border-[#E4E6EB] rounded-lg focus:outline-none focus:border-[#14151A]"
                />
                <button
                  type="button"
                  onClick={() => handleConfirmFound(currentCode, customNote.trim() || undefined)}
                  className="min-h-[40px] px-4 py-2 text-xs font-semibold text-white bg-[#14151A] hover:bg-[#262832] rounded-lg whitespace-nowrap cursor-pointer"
                >
                  Сохранить
                </button>
              </div>
            </div>
          )}
        </div>
      ) : (
        <div className="py-10 text-center bg-[#F6F7F9] border border-[#E4E6EB] rounded-xl px-4">
          <p className="text-base font-semibold text-[#14151A]">
            Не удалось подобрать новую уникальную комбинацию
          </p>
          <p className="mt-1 text-sm text-[#5E6472]">
            Увеличьте длину кода или измените префикс в параметрах справа.
          </p>
        </div>
      )}

      {lastVisited && (
        <div className="mt-6 pt-5 border-t border-[#E4E6EB]">
          <div className="flex flex-wrap items-center justify-between gap-3">
            <div className="min-w-0">
              <div className="flex flex-wrap items-center gap-2 text-xs text-[#5E6472]">
                <span>Только что открыта:</span>
                <span className="font-mono font-semibold text-[#14151A] tabular-nums">
                  {lastVisited.code}
                </span>
                <span aria-hidden="true">·</span>
                <span
                  className={
                    lastVisited.status === 'found'
                      ? 'text-[#15803D] font-medium'
                      : lastVisited.status === 'failed'
                        ? 'text-[#DC2626] font-medium'
                        : 'text-[#5E6472]'
                  }
                >
                  {lastVisited.status === 'found'
                    ? lastVisited.note
                      ? `Находка (${lastVisited.note})`
                      : 'Находка сохранена'
                    : lastVisited.status === 'failed'
                      ? 'Не сработала'
                      : 'Переход выполнен'}
                </span>
              </div>
            </div>

            <div className="flex flex-wrap items-center gap-2">
              {lastVisited.status !== 'failed' && (
                <button
                  type="button"
                  onClick={() => onMarkCodeFailed(lastVisited.code)}
                  className="min-h-[38px] px-3 py-1.5 text-xs font-medium text-[#B91C1C] bg-[#FEF2F2] hover:bg-[#FEE2E2] rounded-lg transition-colors whitespace-nowrap cursor-pointer"
                >
                  Не сработало
                </button>
              )}

              {lastVisited.status !== 'found' && (
                <button
                  type="button"
                  onClick={() =>
                    setTaggingCode((prev) =>
                      prev === lastVisited.code ? null : lastVisited.code
                    )
                  }
                  className="min-h-[38px] px-3 py-1.5 text-xs font-medium text-[#15803D] bg-[#F0FDF4] hover:bg-[#DCFCE7] rounded-lg transition-colors whitespace-nowrap cursor-pointer"
                >
                  Поймал зверька!
                </button>
              )}

              <a
                href={lastVisited.url}
                target="_blank"
                rel="noopener noreferrer"
                className="min-h-[38px] px-3 py-1.5 text-xs font-medium text-[#14151A] bg-[#F2F4F7] hover:bg-[#E6E9EF] rounded-lg transition-colors inline-flex items-center gap-1 whitespace-nowrap"
              >
                <span>Открыть снова</span>
                <ExternalLink className="w-3 h-3" />
              </a>
            </div>
          </div>

          {taggingCode === lastVisited.code && (
            <div className="mt-4 pt-3 border-t border-[#E4E6EB]">
              <div className="text-xs font-semibold text-[#14151A] mb-2">
                Какой зверёк выпал по коду {lastVisited.code}?
              </div>
              <div className="flex flex-wrap gap-2">
                {missingAnimals.map((animal) => (
                  <button
                    key={animal.id}
                    type="button"
                    onClick={() => handleConfirmFound(lastVisited.code, animal.name)}
                    className="min-h-[36px] px-3 py-1.5 text-xs font-medium text-[#14151A] bg-[#F6F7F9] hover:bg-[#FFCC00] border border-[#E4E6EB] rounded-lg transition-colors cursor-pointer"
                  >
                    {animal.name}
                  </button>
                ))}
                <button
                  type="button"
                  onClick={() => handleConfirmFound(lastVisited.code)}
                  className="min-h-[36px] px-3 py-1.5 text-xs font-semibold text-white bg-[#16A34A] hover:bg-[#15803D] rounded-lg transition-colors cursor-pointer"
                >
                  Просто сохранить
                </button>
              </div>
            </div>
          )}
        </div>
      )}
    </section>
  );
}
