import { useState } from 'react';
import { Check, Copy, Download, ExternalLink, WifiOff } from 'lucide-react';
import { useOnlineStatus } from '../hooks/useOnlineStatus';
import { usePWAInstall } from '../hooks/usePWAInstall';

export function PWAInstallButton() {
  const { isInstallable, isInstalled, isIOS, install } = usePWAInstall();
  const [showIOSGuide, setShowIOSGuide] = useState(false);

  if (isInstalled) {
    return null;
  }

  if (isInstallable) {
    return (
      <button
        type="button"
        onClick={install}
        className="w-full min-h-[44px] px-4 py-2.5 text-sm font-semibold text-[#14151A] bg-[#FFCC00] hover:bg-[#F2C000] rounded-xl transition-colors inline-flex items-center justify-center gap-2 whitespace-nowrap cursor-pointer"
      >
        <Download className="w-4 h-4 shrink-0" />
        <span>Установить на телефон</span>
      </button>
    );
  }

  if (isIOS) {
    return (
      <>
        <button
          type="button"
          onClick={() => setShowIOSGuide(true)}
          className="w-full min-h-[44px] px-4 py-2.5 text-sm font-semibold text-[#14151A] bg-[#FFCC00] hover:bg-[#F2C000] rounded-xl transition-colors inline-flex items-center justify-center gap-2 whitespace-nowrap cursor-pointer"
        >
          <Download className="w-4 h-4 shrink-0" />
          <span>Установить на iPhone</span>
        </button>

        {showIOSGuide && (
          <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/50 p-4">
            <div className="w-full max-w-sm rounded-2xl bg-white border border-[#E4E6EB] p-6">
              <h3 className="text-base font-bold text-[#14151A]">
                Установка на iPhone / iPad
              </h3>
              <ol className="mt-3 space-y-2 text-sm text-[#5E6472] list-decimal list-inside">
                <li>
                  Нажмите кнопку <strong className="text-[#14151A]">«Поделиться»</strong> внизу экрана Safari.
                </li>
                <li>
                  Выберите пункт <strong className="text-[#14151A]">«На экран „Домой“»</strong>.
                </li>
              </ol>
              <button
                type="button"
                onClick={() => setShowIOSGuide(false)}
                className="mt-5 w-full min-h-[44px] rounded-xl bg-[#14151A] hover:bg-[#262832] text-sm font-semibold text-white transition-colors cursor-pointer"
              >
                Понятно
              </button>
            </div>
          </div>
        )}
      </>
    );
  }

  return null;
}

export function PWAInstallCard() {
  const { isInstalled } = usePWAInstall();
  const [copiedUrl, setCopiedUrl] = useState(false);

  const appUrl =
    typeof window !== 'undefined' ? window.location.origin : '';

  const handleCopyUrl = async () => {
    if (!appUrl) return;
    try {
      await navigator.clipboard.writeText(appUrl);
      setCopiedUrl(true);
      setTimeout(() => setCopiedUrl(false), 1800);
    } catch {
      // Ignore clipboard failure
    }
  };

  if (isInstalled) {
    return null;
  }

  return (
    <div className="bg-white border border-[#E4E6EB] rounded-2xl p-6">
      <h2 className="text-base font-bold text-[#14151A]">
        Приложение и сборка APK
      </h2>
      <p className="mt-1.5 text-xs text-[#5E6472] leading-relaxed">
        Приложение настроено как PWA с манифестом, иконками и офлайн-режимом. Установите напрямую или соберите APK в PWABuilder.
      </p>

      <div className="mt-4 space-y-2.5">
        <PWAInstallButton />

        <div className="grid grid-cols-2 gap-2">
          <button
            type="button"
            onClick={handleCopyUrl}
            className="min-h-[42px] px-3 py-2 text-xs font-medium text-[#14151A] bg-[#F2F4F7] hover:bg-[#E6E9EF] rounded-xl transition-colors inline-flex items-center justify-center gap-1.5 whitespace-nowrap cursor-pointer"
          >
            {copiedUrl ? (
              <>
                <Check className="w-3.5 h-3.5 text-[#16A34A] shrink-0" />
                <span className="text-[#16A34A]">Скопировано</span>
              </>
            ) : (
              <>
                <Copy className="w-3.5 h-3.5 shrink-0" />
                <span>Адрес PWA</span>
              </>
            )}
          </button>

          <a
            href="https://www.pwabuilder.com/"
            target="_blank"
            rel="noopener noreferrer"
            className="min-h-[42px] px-3 py-2 text-xs font-semibold text-white bg-[#14151A] hover:bg-[#262832] rounded-xl transition-colors inline-flex items-center justify-center gap-1.5 whitespace-nowrap"
          >
            <span>PWABuilder</span>
            <ExternalLink className="w-3.5 h-3.5 shrink-0" />
          </a>
        </div>
      </div>
    </div>
  );
}

export function OfflineIndicator() {
  const isOnline = useOnlineStatus();

  if (isOnline) {
    return null;
  }

  return (
    <div
      role="status"
      className="fixed bottom-4 left-4 right-4 sm:right-auto z-50 flex items-center gap-2.5 rounded-xl bg-[#14151A] px-4 py-2.5 text-xs font-medium text-white shadow-lg"
    >
      <WifiOff className="w-4 h-4 text-[#FFCC00] shrink-0" />
      <span>Нет сети — генерация кодов и история доступны офлайн</span>
    </div>
  );
}
