import { useState } from 'react';
import { Check, Copy, ExternalLink, RefreshCw, X } from 'lucide-react';
import { BatchItem } from '../types';

interface BatchQueueProps {
  items: BatchItem[];
  batchSize: number;
  onChangeBatchSize: (size: number) => void;
  onGenerateBatch: () => void;
  onVisitBatchItem: (code: string) => void;
  onMarkBatchFailed: (code: string) => void;
  onMarkBatchFound: (code: string) => void;
  onMarkAllBatchVisited: () => void;
}

export function BatchQueue({
  items,
  batchSize,
  onChangeBatchSize,
  onGenerateBatch,
  onVisitBatchItem,
  onMarkBatchFailed,
  onMarkBatchFound,
  onMarkAllBatchVisited,
}: BatchQueueProps) {
  const [copiedCode, setCopiedCode] = useState<string | null>(null);
  const [copiedAll, setCopiedAll] = useState(false);

  const handleCopy = async (code: string, url: string) => {
    try {
      await navigator.clipboard.writeText(url);
      setCopiedCode(code);
      setTimeout(() => setCopiedCode((prev) => (prev === code ? null : prev)), 1500);
    } catch {
      // Ignore clipboard failure
    }
  };

  const handleCopyAll = async () => {
    if (items.length === 0) return;
    try {
      await navigator.clipboard.writeText(items.map((i) => i.url).join('\n'));
      onMarkAllBatchVisited();
      setCopiedAll(true);
      setTimeout(() => setCopiedAll(false), 1800);
    } catch {
      // Ignore clipboard failure
    }
  };

  return (
    <section
      aria-label="Пачка ссылок"
      className="bg-white border border-[#E4E6EB] rounded-2xl p-6 sm:p-8"
    >
      <div className="flex flex-wrap items-center justify-between gap-4 mb-6">
        <div>
          <h2 className="text-xl font-bold tracking-tight text-[#14151A]">
            Быстрая пачка ссылок
          </h2>
          <p className="mt-1 text-sm text-[#5E6472]">
            Сразу до 50 уникальных комбинаций: можно прокликивать по списку или скопировать все разом.
          </p>
        </div>

        <div className="flex flex-wrap items-center gap-2">
          <div className="flex items-center gap-1 p-1 bg-[#F2F4F7] rounded-xl">
            {[5, 10, 20, 50].map((size) => (
              <button
                key={size}
                type="button"
                onClick={() => onChangeBatchSize(size)}
                className={`min-h-[36px] px-3 py-1 text-xs font-semibold rounded-lg transition-colors tabular-nums cursor-pointer ${
                  batchSize === size
                    ? 'bg-white text-[#14151A] shadow-xs'
                    : 'text-[#5E6472] hover:text-[#14151A]'
                }`}
              >
                {size} шт.
              </button>
            ))}
          </div>

          {items.length > 0 && (
            <button
              type="button"
              onClick={handleCopyAll}
              className="min-h-[44px] px-4 py-2 text-sm font-medium text-[#14151A] bg-[#F2F4F7] hover:bg-[#E6E9EF] rounded-xl transition-colors inline-flex items-center gap-2 whitespace-nowrap shrink-0 cursor-pointer"
              title="Скопировать все ссылки списком и записать в историю без повторов"
            >
              {copiedAll ? (
                <>
                  <Check className="w-4 h-4 text-[#16A34A]" />
                  <span className="text-[#16A34A]">Скопировано ({items.length})</span>
                </>
              ) : (
                <>
                  <Copy className="w-4 h-4" />
                  <span>Копировать все ({items.length})</span>
                </>
              )}
            </button>
          )}

          <button
            type="button"
            onClick={onGenerateBatch}
            className="min-h-[44px] px-4 py-2 text-sm font-semibold text-[#14151A] bg-[#FFCC00] hover:bg-[#F2C000] rounded-xl transition-colors inline-flex items-center gap-2 whitespace-nowrap shrink-0 cursor-pointer"
          >
            <RefreshCw className="w-4 h-4" />
            <span>Новые {batchSize}</span>
          </button>
        </div>
      </div>

      {items.length === 0 ? (
        <div className="py-12 text-center bg-[#F6F7F9] border border-[#E4E6EB] rounded-xl px-4">
          <p className="text-sm font-semibold text-[#14151A]">
            Очередь пока пуста
          </p>
          <p className="mt-1 text-sm text-[#5E6472]">
            Нажмите «Обновить пачку», чтобы сгенерировать {batchSize} новых ссылок без повторов.
          </p>
          <button
            type="button"
            onClick={onGenerateBatch}
            className="mt-4 min-h-[44px] px-5 py-2 text-sm font-semibold text-[#14151A] bg-[#FFCC00] hover:bg-[#F2C000] rounded-xl transition-colors cursor-pointer"
          >
            Сгенерировать {batchSize} ссылок
          </button>
        </div>
      ) : (
        <div className="divide-y divide-[#E4E6EB] border-t border-b border-[#E4E6EB]">
          {items.map((item, idx) => (
            <div
              key={item.code}
              className={`py-3.5 flex flex-wrap items-center justify-between gap-3 transition-colors ${
                item.status === 'failed'
                  ? 'opacity-60'
                  : item.status === 'found'
                    ? 'bg-[#F0FDF4]/60'
                    : ''
              }`}
            >
              <div className="flex items-center gap-3 min-w-0">
                <span className="w-6 text-xs font-mono text-[#5E6472] tabular-nums shrink-0">
                  {String(idx + 1).padStart(2, '0')}
                </span>
                <div className="min-w-0">
                  <div className="font-mono text-sm sm:text-base font-semibold text-[#14151A] truncate tabular-nums">
                    {item.url}
                  </div>
                  <div className="text-xs text-[#5E6472]">
                    {item.status === 'ready' && 'Готова к проверке'}
                    {item.status === 'visited' && 'Открыта · записана в историю'}
                    {item.status === 'failed' && 'Отмечена как нерабочая'}
                    {item.status === 'found' && (
                      <span className="text-[#15803D] font-medium">
                        Находка сохранена
                      </span>
                    )}
                  </div>
                </div>
              </div>

              <div className="flex items-center gap-2 shrink-0">
                <button
                  type="button"
                  onClick={() => handleCopy(item.code, item.url)}
                  className="min-h-[40px] min-w-[40px] px-2.5 text-xs font-medium text-[#5E6472] hover:text-[#14151A] hover:bg-[#F2F4F7] rounded-lg transition-colors inline-flex items-center justify-center cursor-pointer"
                  title="Копировать ссылку"
                  aria-label={`Копировать ${item.code}`}
                >
                  {copiedCode === item.code ? (
                    <Check className="w-4 h-4 text-[#16A34A]" />
                  ) : (
                    <Copy className="w-4 h-4" />
                  )}
                </button>

                {item.status !== 'failed' && item.status !== 'found' && (
                  <button
                    type="button"
                    onClick={() => onMarkBatchFailed(item.code)}
                    className="min-h-[40px] px-3 py-1.5 text-xs font-medium text-[#B91C1C] hover:bg-[#FEF2F2] rounded-lg transition-colors inline-flex items-center gap-1 whitespace-nowrap cursor-pointer"
                    title="Отметить нерабочей"
                  >
                    <X className="w-3.5 h-3.5" />
                    <span className="hidden sm:inline">Не сработала</span>
                  </button>
                )}

                {item.status === 'visited' && (
                  <button
                    type="button"
                    onClick={() => onMarkBatchFound(item.code)}
                    className="min-h-[40px] px-3 py-1.5 text-xs font-medium text-[#15803D] bg-[#F0FDF4] hover:bg-[#DCFCE7] rounded-lg transition-colors whitespace-nowrap cursor-pointer"
                  >
                    Находка
                  </button>
                )}

                <a
                  href={item.url}
                  target="_blank"
                  rel="noopener noreferrer"
                  onClick={() => onVisitBatchItem(item.code)}
                  className={`min-h-[40px] px-4 py-1.5 text-xs font-semibold rounded-lg transition-colors inline-flex items-center gap-1.5 whitespace-nowrap ${
                    item.status === 'ready'
                      ? 'bg-[#FFCC00] hover:bg-[#F2C000] text-[#14151A]'
                      : 'bg-[#F2F4F7] hover:bg-[#E6E9EF] text-[#14151A]'
                  }`}
                >
                  <span>{item.status === 'ready' ? 'Перейти' : 'Ещё раз'}</span>
                  <ExternalLink className="w-3.5 h-3.5" />
                </a>
              </div>
            </div>
          ))}
        </div>
      )}
    </section>
  );
}
