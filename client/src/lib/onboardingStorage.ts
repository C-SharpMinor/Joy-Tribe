const SPLASH_SESSION_KEY = 'joy_tribe_splash_seen';
const TOUR_STORAGE_KEY = 'joy_tribe_tour_v1';

export type TourCompletionStatus = 'completed' | 'dismissed';

export function hasSeenSplashThisSession(): boolean {
  try {
    return window.sessionStorage.getItem(SPLASH_SESSION_KEY) === '1';
  } catch {
    return false;
  }
}

export function markSplashSeenThisSession(): void {
  try {
    window.sessionStorage.setItem(SPLASH_SESSION_KEY, '1');
  } catch {
    // Ignore storage access errors in restricted/private contexts
  }
}

export function shouldAutoShowTour(): boolean {
  try {
    return window.localStorage.getItem(TOUR_STORAGE_KEY) === null;
  } catch {
    return false;
  }
}

export function markTourFinished(status: TourCompletionStatus): void {
  try {
    window.localStorage.setItem(TOUR_STORAGE_KEY, status);
  } catch {
    // Ignore storage quota or private browsing errors
  }
}
