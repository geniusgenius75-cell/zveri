import { useMemo, useState } from 'react';
import {
  Check,
  Copy,
  Download,
  ExternalLink,
  Plus,
  Search,
  Sparkles,
  Trash2,
  XCircle,
} from 'lucide-react';
import { CodeStatus, HistoryEntry } from '../types';
import { extractCodesFromInput, formatCodeUrl } from '../utils/codeGenerator';

interface HistoryViewProps {
  history: HistoryEntry[];
  onUpdateStatus: (code: string, status: CodeStatus) => void;
  onClearHistory: () => void;
}

export function HistoryView({
  history,
  onUpdateStatus,
  onClearHistory,
}: HistoryViewProps) {
  const [filter, setFilter] = useState<'all' | CodeStatus>('all');
  const [query, setQuery] = useState('');
  const [copiedCode, setCopiedCode] = useState<string | null>(null);
  const [confirmClear, setConfirmClear] = useState(false);

  const filtered = useMemo(() => {
    const q = query.trim().toLowerCase();
    return history.filter((item) => {
      if (filter !== 'all' && item.status !== filter) return false;
      if (q) {
        return (
          item.code.toLowerCase().includes(q) ||
          (item.note && item.note.toLowerCase().includes(q))
        );
      }
      return true;
    });
  }, [history, filter, query]);

  const handleCopy = async (code: string, url: string) => {
    try {
      await navigator.clipboard.writeText(url);
      setCopiedCode(code);
      setTimeout(() => setCopiedCode((prev) => (prev === code ? null : prev)), 1500);
    } catch {
      // Ignore clipboard failure
    }
  };

  const handleExport = () => {
    const lines = history.map(
      (h) =>
        `${h.url}\t${h.status}${h.note ? `\t${h.note}` : ''}\t${new Date(h.timestamp).toLocaleString('ru-RU')}`
    );
    const blob = new Blob([lines.join('\n')], { type: 'text/plain;charset=utf-8' });
    const url = URL.createObjectURL(blob);
    const link = document.createElement('a');
    link.href = url;
    link.download = `zverki-history-${new Date().toISOString().slice(0, 10)}.txt`;
    link.click();
    URL.revokeObjectURL(url);
  };

  return (
    <section
      aria-label="История проверок"
      className="bg-white border border-[#E4E6EB] rounded-2xl p-6 sm:p-8"
    >
      <div className="flex flex-wrap items-center justify-between gap-4 mb-5">
        <div>
          <h2 className="text-xl font-bold tracking-tight text-[#14151A]">
            История проверенных ссылок
          </h2>
          <p className="mt-1 text-sm text-[#5E6472]">
            Все коды из этого списка автоматически исключены из повторной генерации.
          </p>
        </div>

        <div className="flex flex-wrap items-center gap-2">
          {history.length > 0 && (
            <button
              type="button"
              onClick={handleExport}
              className="min-h-[40px] px-3.5 py-2 text-xs font-medium text-[#14151A] bg-[#F2F4F7] hover:bg-[#E6E9EF] rounded-xl transition-colors inline-flex items-center gap-1.5 whitespace-nowrap cursor-pointer"
            >
              <Download className="w-3.5 h-3.5" />
              <span>Экспорт .txt</span>
            </button>
          )}

          {history.length > 0 && !confirmClear && (
            <button
              type="button"
              onClick={() => setConfirmClear(true)}
              className="min-h-[40px] px-3.5 py-2 text-xs font-medium text-[#B91C1C] bg-[#FEF2F2] hover:bg-[#FEE2E2] rounded-xl transition-colors inline-flex items-center gap-1.5 whitespace-nowrap cursor-pointer"
            >
              <Trash2 className="w-3.5 h-3.5" />
              <span>Очистить</span>
            </button>
          )}

          {confirmClear && (
            <div className="flex items-center gap-1.5">
              <button
                type="button"
                onClick={() => {
                  onClearHistory();
                  setConfirmClear(false);
                }}
                className="min-h-[40px] px-3 py-2 text-xs font-semibold text-white bg-[#DC2626] hover:bg-[#B91C1C] rounded-xl transition-colors whitespace-nowrap cursor-pointer"
              >
                Подтвердить сброс
              </button>
              <button
                type="button"
                onClick={() => setConfirmClear(false)}
                className="min-h-[40px] px-3 py-2 text-xs font-medium text-[#14151A] bg-[#F2F4F7] hover:bg-[#E6E9EF] rounded-xl transition-colors whitespace-nowrap cursor-pointer"
              >
                Отмена
              </button>
            </div>
          )}
        </div>
      </div>

      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3 mb-5">
        <div className="flex flex-wrap items-center gap-1 p-1 bg-[#F2F4F7] rounded-xl">
          {(
            [
              { id: 'all', label: 'Все' },
              { id: 'found', label: 'Находки' },
              { id: 'visited', label: 'Открытые' },
              { id: 'failed', label: 'Не сработали' },
            ] as const
          ).map((tab) => (
            <button
              key={tab.id}
              type="button"
              onClick={() => setFilter(tab.id)}
              className={`min-h-[36px] px-3 py-1.5 text-xs font-semibold rounded-lg transition-colors whitespace-nowrap cursor-pointer ${
                filter === tab.id
                  ? 'bg-white text-[#14151A] shadow-xs'
                  : 'text-[#5E6472] hover:text-[#14151A]'
              }`}
            >
              {tab.label}
            </button>
          ))}
        </div>

        <div className="relative sm:w-64">
          <Search className="w-4 h-4 text-[#5E6472] absolute left-3 top-1/2 -translate-y-1/2 pointer-events-none" />
          <input
            type="text"
            value={query}
            onChange={(e) => setQuery(e.target.value)}
            placeholder="Поиск по коду..."
            className="w-full min-h-[40px] pl-9 pr-3 py-2 text-sm bg-[#F6F7F9] border border-[#E4E6EB] rounded-xl focus:outline-none focus:border-[#14151A]"
          />
        </div>
      </div>

      {filtered.length === 0 ? (
        <div className="py-12 text-center bg-[#F6F7F9] border border-[#E4E6EB] rounded-xl px-4">
          <p className="text-sm font-semibold text-[#14151A]">
            {history.length === 0
              ? 'История пока пуста'
              : 'Ничего не найдено по фильтру'}
          </p>
          <p className="mt-1 text-sm text-[#5E6472]">
            {history.length === 0
              ? 'Перейдите по первой ссылке или отметьте комбинацию как нерабочую — она появится здесь.'
              : 'Попробуйте выбрать другой статус или очистить строку поиска.'}
          </p>
        </div>
      ) : (
        <div className="divide-y divide-[#E4E6EB] border-t border-b border-[#E4E6EB] max-h-[540px] overflow-y-auto">
          {filtered.map((entry) => (
            <div
              key={entry.code}
              className="py-3 flex flex-wrap items-center justify-between gap-3"
            >
              <div className="min-w-0">
                <div className="flex flex-wrap items-center gap-2">
                  <span className="font-mono text-sm font-bold text-[#14151A] tabular-nums">
                    {entry.code}
                  </span>
                  <span aria-hidden="true" className="text-[#9CA3AF]">
                    ·
                  </span>
                  <span
                    className={`text-xs font-medium ${
                      entry.status === 'found'
                        ? 'text-[#15803D]'
                        : entry.status === 'failed'
                          ? 'text-[#DC2626]'
                          : 'text-[#5E6472]'
                    }`}
                  >
                    {entry.status === 'found'
                      ? entry.note
                        ? `Находка (${entry.note})`
                        : 'Сработал'
                      : entry.status === 'failed'
                        ? 'Не сработал'
                        : 'Открыт'}
                  </span>
                  <span aria-hidden="true" className="text-[#9CA3AF]">
                    ·
                  </span>
                  <span className="text-xs text-[#5E6472] tabular-nums">
                    {new Date(entry.timestamp).toLocaleTimeString('ru-RU', {
                      hour: '2-digit',
                      minute: '2-digit',
                    })}
                  </span>
                </div>
                <div className="text-xs font-mono text-[#5E6472] truncate">
                  {entry.url}
                </div>
              </div>

              <div className="flex items-center gap-1.5 shrink-0">
                <button
                  type="button"
                  onClick={() => handleCopy(entry.code, entry.url)}
                  className="min-h-[38px] min-w-[38px] px-2 text-[#5E6472] hover:text-[#14151A] hover:bg-[#F2F4F7] rounded-lg transition-colors inline-flex items-center justify-center cursor-pointer"
                  title="Копировать"
                  aria-label={`Копировать ${entry.code}`}
                >
                  {copiedCode === entry.code ? (
                    <Check className="w-4 h-4 text-[#16A34A]" />
                  ) : (
                    <Copy className="w-4 h-4" />
                  )}
                </button>

                {entry.status !== 'found' && (
                  <button
                    type="button"
                    onClick={() => onUpdateStatus(entry.code, 'found')}
                    className="min-h-[38px] px-2.5 text-xs font-medium text-[#15803D] hover:bg-[#F0FDF4] rounded-lg transition-colors inline-flex items-center gap-1 cursor-pointer"
                    title="Отметить как рабочий"
                  >
                    <Sparkles className="w-3.5 h-3.5" />
                    <span className="hidden sm:inline">Сработал</span>
                  </button>
                )}

                {entry.status !== 'failed' && (
                  <button
                    type="button"
                    onClick={() => onUpdateStatus(entry.code, 'failed')}
                    className="min-h-[38px] px-2.5 text-xs font-medium text-[#B91C1C] hover:bg-[#FEF2F2] rounded-lg transition-colors inline-flex items-center gap-1 cursor-pointer"
                    title="Отметить как нерабочий"
                  >
                    <XCircle className="w-3.5 h-3.5" />
                    <span className="hidden sm:inline">Не сработал</span>
                  </button>
                )}

                <a
                  href={entry.url}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="min-h-[38px] px-3 py-1.5 text-xs font-medium text-[#14151A] bg-[#F2F4F7] hover:bg-[#E6E9EF] rounded-lg transition-colors inline-flex items-center gap-1"
                >
                  <span>Открыть</span>
                  <ExternalLink className="w-3 h-3" />
                </a>
              </div>
            </div>
          ))}
        </div>
      )}
    </section>
  );
}

interface ExclusionsViewProps {
  excludedCodes: string[];
  onAddExcluded: (codes: string[]) => number;
  onRemoveExcluded: (code: string) => void;
}

export function ExclusionsView({
  excludedCodes,
  onAddExcluded,
  onRemoveExcluded,
}: ExclusionsViewProps) {
  const [rawInput, setRawInput] = useState('');
  const [feedback, setFeedback] = useState<string | null>(null);

  const handleImport = () => {
    const parsed = extractCodesFromInput(rawInput);
    if (parsed.length === 0) {
      setFeedback('Не удалось распознать коды. Вставьте ссылки или коды длиной от 3 символов.');
      return;
    }
    const addedCount = onAddExcluded(parsed);
    setRawInput('');
    setFeedback(
      addedCount > 0
        ? `Добавлено в исключения: ${addedCount}`
        : 'Все введённые коды уже были в списке исключений.'
    );
  };

  return (
    <section
      aria-label="Исключения"
      className="bg-white border border-[#E4E6EB] rounded-2xl p-6 sm:p-8"
    >
      <div className="mb-5">
        <h2 className="text-xl font-bold tracking-tight text-[#14151A]">
          База исключений (уже использованные коды)
        </h2>
        <p className="mt-1 text-sm text-[#5E6472]">
          Сюда можно вставить любые ссылки или коды, которые вы уже проверяли ранее — генератор никогда не выдаст их снова.
        </p>
      </div>

      <div className="mb-6">
        <label
          htmlFor="bulk-exclude"
          className="block text-xs font-medium text-[#5E6472] mb-2"
        >
          Вставьте ссылки или коды (каждый с новой строки, через пробел или запятую)
        </label>
        <textarea
          id="bulk-exclude"
          rows={4}
          value={rawInput}
          onChange={(e) => setRawInput(e.target.value)}
          placeholder={'https://market.yandex.ru/cc/BpK9DX\nhttps://market.yandex.ru/cc/BmHk6N'}
          className="w-full p-3.5 font-mono text-sm text-[#14151A] bg-[#F6F7F9] border border-[#E4E6EB] rounded-xl focus:outline-none focus:border-[#14151A]"
        />
        <div className="mt-3 flex flex-wrap items-center justify-between gap-3">
          <button
            type="button"
            onClick={handleImport}
            disabled={!rawInput.trim()}
            className="min-h-[44px] px-5 py-2 text-sm font-semibold text-[#14151A] bg-[#FFCC00] hover:bg-[#F2C000] disabled:opacity-50 disabled:cursor-not-allowed rounded-xl transition-colors inline-flex items-center gap-2 cursor-pointer"
          >
            <Plus className="w-4 h-4" />
            <span>Добавить в исключения</span>
          </button>

          {feedback && (
            <span className="text-xs font-medium text-[#14151A]">{feedback}</span>
          )}
        </div>
      </div>

      <div className="pt-5 border-t border-[#E4E6EB]">
        <div className="flex items-center justify-between gap-2 mb-3">
          <h3 className="text-sm font-bold text-[#14151A]">
            Исключённые коды
          </h3>
          <span className="text-xs font-mono text-[#5E6472] tabular-nums">
            Всего: {excludedCodes.length}
          </span>
        </div>

        {excludedCodes.length === 0 ? (
          <p className="text-sm text-[#5E6472]">Список ручных исключений пуст.</p>
        ) : (
          <div className="divide-y divide-[#E4E6EB] border-t border-b border-[#E4E6EB] max-h-[340px] overflow-y-auto">
            {excludedCodes.map((code) => (
              <div
                key={code}
                className="py-2.5 flex items-center justify-between gap-3"
              >
                <div className="min-w-0">
                  <span className="font-mono text-sm font-semibold text-[#14151A] tabular-nums">
                    {code}
                  </span>
                  <span className="ml-2 text-xs font-mono text-[#5E6472] hidden sm:inline">
                    {formatCodeUrl(code)}
                  </span>
                </div>
                <button
                  type="button"
                  onClick={() => onRemoveExcluded(code)}
                  className="min-h-[36px] px-3 text-xs font-medium text-[#5E6472] hover:text-[#DC2626] hover:bg-[#FEF2F2] rounded-lg transition-colors cursor-pointer"
                >
                  Убрать
                </button>
              </div>
            ))}
          </div>
        )}
      </div>
    </section>
  );
}
