import React from 'react';
import { detectDeviceLocale } from '../../i18n/detect';
import { DICTIONARIES } from '../../i18n/context';

interface ErrorBoundaryState {
  hasError: boolean;
  message: string;
}

export class ErrorBoundary extends React.Component<
  { children: React.ReactNode },
  ErrorBoundaryState
> {
  state: ErrorBoundaryState = { hasError: false, message: '' };

  static getDerivedStateFromError(error: Error): ErrorBoundaryState {
    return {
      hasError: true,
      message: error?.message || 'Unexpected error while loading the game.',
    };
  }

  componentDidCatch(error: Error) {
    console.error('Milo and Friends render error:', error);
  }

  private handleReload = () => {
    window.location.reload();
  };

  private handleClearCacheReload = async () => {
    try {
      if ('serviceWorker' in navigator) {
        const regs = await navigator.serviceWorker.getRegistrations();
        await Promise.all(regs.map((r) => r.unregister()));
      }
      if ('caches' in window) {
        const keys = await window.caches.keys();
        await Promise.all(keys.map((k) => window.caches.delete(k)));
      }
    } catch {
      // Ignore cleanup errors
    }
    window.location.reload();
  };

  render() {
    if (!this.state.hasError) {
      return this.props.children;
    }

    const t = DICTIONARIES[detectDeviceLocale()];

    return (
      <div className="flex h-full min-h-screen w-full items-center justify-center bg-[#dff4ff] p-6 text-center text-[#254421]">
        <div className="w-full max-w-md rounded-[28px] border-3 border-[#46c459] bg-white p-6 shadow-[0_8px_0_#216b2d]">
          <h1 className="font-display text-2xl font-bold">{t.portal.title}</h1>
          <p className="mt-2 text-sm font-bold text-[#496346]">
            {t.common.errorSubtitle}
          </p>
          <p className="mt-3 rounded-xl bg-[#f1f5f9] p-3 text-left text-xs font-mono text-[#334155] break-words">
            {this.state.message}
          </p>
          <div className="mt-5 flex flex-col gap-2.5 sm:flex-row">
            <button
              type="button"
              onClick={this.handleReload}
              className="toy-btn flex h-12 flex-1 items-center justify-center rounded-2xl border-2 border-[#257a33] bg-[#46c459] px-4 font-display text-sm font-bold text-white shadow-[0_4px_0_#216b2d]"
            >
              {t.common.reload}
            </button>
            <button
              type="button"
              onClick={() => {
                void this.handleClearCacheReload();
              }}
              className="toy-btn flex h-12 flex-1 items-center justify-center rounded-2xl border-2 border-[#c27803] bg-[#fbbf24] px-4 font-display text-sm font-bold text-[#5c3600] shadow-[0_4px_0_#b46b00]"
            >
              {t.common.clearCacheReload}
            </button>
          </div>
        </div>
      </div>
    );
  }
}
