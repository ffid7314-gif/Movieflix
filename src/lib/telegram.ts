interface TelegramWebApp {
  initDataUnsafe?: {
    user?: {
      id: number;
      first_name: string;
      last_name?: string;
      username?: string;
    };
  };
  ready: () => void;
  expand: () => void;
  setHeaderColor?: (color: string) => void;
  setBackgroundColor?: (color: string) => void;
  openLink?: (url: string, options?: { try_instant_view?: boolean }) => void;
  HapticFeedback?: {
    impactOccurred: (style: 'light' | 'medium' | 'heavy' | 'rigid' | 'soft') => void;
    selectionChanged: () => void;
    notificationOccurred: (type: 'error' | 'success' | 'warning') => void;
  };
  BackButton?: {
    show: () => void;
    hide: () => void;
    onClick: (cb: () => void) => void;
    offClick: (cb: () => void) => void;
  };
  platform?: string;
  version?: string;
  isVersionAtLeast?: (version: string) => boolean;
  isFullscreen?: boolean;
  isOrientationLocked?: boolean;
  requestFullscreen?: () => void;
  exitFullscreen?: () => void;
  lockOrientation?: () => void;
  unlockOrientation?: () => void;
}

declare global {
  interface Window {
    Telegram?: {
      WebApp?: TelegramWebApp;
    };
  }
}

export function getTelegramWebApp(): TelegramWebApp | null {
  if (typeof window === 'undefined') return null;
  const tg = window.Telegram?.WebApp;
  return tg ?? null;
}

export function isTelegramEnvironment(): boolean {
  const tg = getTelegramWebApp();
  return Boolean(tg && tg.platform && tg.platform !== 'unknown');
}

export function unlockTelegramOrientation(): void {
  const tg = getTelegramWebApp();
  if (!tg) return;
  try {
    const supported = tg.isVersionAtLeast ? tg.isVersionAtLeast('8.0') : true;
    if (supported) {
      tg.unlockOrientation?.();
    }
  } catch {
    // Ignore on older Telegram clients
  }
}

export function initTelegramApp(): void {
  const tg = getTelegramWebApp();
  if (!tg) return;
  try {
    tg.ready();
    tg.expand();
    tg.setHeaderColor?.('#09090b');
    tg.setBackgroundColor?.('#09090b');
    unlockTelegramOrientation();
  } catch {
    // Ignore unsupported Mini App methods on older clients
  }
}

export function hapticImpact(style: 'light' | 'medium' | 'soft' = 'light'): void {
  try {
    getTelegramWebApp()?.HapticFeedback?.impactOccurred(style);
  } catch {
    // Ignore outside Telegram
  }
}

export function hapticSelect(): void {
  try {
    getTelegramWebApp()?.HapticFeedback?.selectionChanged();
  } catch {
    // Ignore outside Telegram
  }
}

export function openExternalUrl(url: string): void {
  const tg = getTelegramWebApp();
  try {
    if (tg?.openLink && isTelegramEnvironment()) {
      tg.openLink(url, { try_instant_view: false });
      return;
    }
  } catch {
    // Fallback below
  }
  const link = document.createElement('a');
  link.href = url;
  link.target = '_blank';
  link.rel = 'noopener noreferrer';
  link.click();
}

export function bindTelegramBackButton(
  visible: boolean,
  onBack: () => void
): () => void {
  const tg = getTelegramWebApp();
  if (!tg?.BackButton) return () => {};

  try {
    if (visible) {
      tg.BackButton.show();
      tg.BackButton.onClick(onBack);
    } else {
      tg.BackButton.hide();
    }
  } catch {
    // Ignore unsupported versions
  }

  return () => {
    try {
      tg.BackButton?.offClick(onBack);
      tg.BackButton?.hide();
    } catch {
      // Ignore cleanup errors
    }
  };
}

export function getTelegramFirstName(): string | null {
  const user = getTelegramWebApp()?.initDataUnsafe?.user;
  return user?.first_name ?? null;
}

export function requestTelegramFullscreen(): void {
  const tg = getTelegramWebApp();
  if (!tg) return;
  try {
    tg.expand();
    tg.requestFullscreen?.();
  } catch {
    // Ignore on older Telegram clients that do not support Bot API 8.0 fullscreen
  }
}

export function exitTelegramFullscreen(): void {
  const tg = getTelegramWebApp();
  if (!tg) return;
  try {
    if (tg.isFullscreen) {
      tg.exitFullscreen?.();
    }
  } catch {
    // Ignore on older clients
  }
}
