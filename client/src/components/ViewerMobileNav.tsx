import { useNavigate } from 'react-router';
import {
  LiquidGlassBottomNav,
  type LiquidNavItem,
} from './LiquidGlassBottomNav';

type ViewerMobileSection = 'home' | 'live-show' | 'browns-couch';

interface ViewerMobileNavProps {
  activeSection: ViewerMobileSection;
  activePollCount?: number;
  onSelectPollsOnHome?: () => void;
}

export function ViewerMobileNav({
  activeSection,
  activePollCount = 0,
  onSelectPollsOnHome,
}: ViewerMobileNavProps) {
  const navigate = useNavigate();

  const items: LiquidNavItem[] = [
    {
      id: 'home',
      label: 'Live Polls',
      badge: activePollCount > 0 ? activePollCount : undefined,
      icon: (
        <svg
          width="19"
          height="19"
          viewBox="0 0 24 24"
          fill="none"
          stroke="currentColor"
          strokeWidth="1.9"
          strokeLinecap="round"
          strokeLinejoin="round"
        >
          <path d="M4 19h16" />
          <rect x="6" y="10" width="3" height="6" rx="1" />
          <rect x="10.5" y="5" width="3" height="11" rx="1" />
          <rect x="15" y="12" width="3" height="4" rx="1" />
        </svg>
      ),
      activeIcon: (
        <svg
          width="19"
          height="19"
          viewBox="0 0 24 24"
          fill="currentColor"
          stroke="currentColor"
          strokeWidth="1.4"
          strokeLinecap="round"
          strokeLinejoin="round"
        >
          <path d="M4 19h16" fill="none" strokeWidth="2.1" />
          <rect x="6" y="10" width="3" height="6" rx="1" />
          <rect x="10.5" y="5" width="3" height="11" rx="1" />
          <rect x="15" y="12" width="3" height="4" rx="1" />
        </svg>
      ),
    },
    {
      id: 'live-show',
      label: 'Live Show',
      icon: (
        <svg
          width="19"
          height="19"
          viewBox="0 0 24 24"
          fill="none"
          stroke="currentColor"
          strokeWidth="1.9"
          strokeLinecap="round"
          strokeLinejoin="round"
        >
          <rect x="9" y="3" width="6" height="11" rx="3" />
          <path d="M5 11a7 7 0 0 0 14 0" />
          <path d="M12 18v3" />
          <path d="M8.5 21h7" />
        </svg>
      ),
      activeIcon: (
        <svg
          width="19"
          height="19"
          viewBox="0 0 24 24"
          fill="currentColor"
          stroke="currentColor"
          strokeWidth="1.8"
          strokeLinecap="round"
          strokeLinejoin="round"
        >
          <rect x="9" y="3" width="6" height="11" rx="3" />
          <path d="M5 11a7 7 0 0 0 14 0" fill="none" />
          <path d="M12 18v3" fill="none" />
          <path d="M8.5 21h7" fill="none" />
        </svg>
      ),
    },
    {
      id: 'browns-couch',
      label: 'Request A Topic',
      icon: (
        <svg
          width="19"
          height="19"
          viewBox="0 0 24 24"
          fill="none"
          stroke="currentColor"
          strokeWidth="1.9"
          strokeLinecap="round"
          strokeLinejoin="round"
        >
          <path d="M20 12c0 4-3.6 7-8 7a9 9 0 0 1-3.5-.7L4 20l1.3-3.6A6.8 6.8 0 0 1 4 12c0-4 3.6-7 8-7s8 3 8 7Z" />
        </svg>
      ),
      activeIcon: (
        <svg
          width="19"
          height="19"
          viewBox="0 0 24 24"
          fill="currentColor"
          stroke="currentColor"
          strokeWidth="1.4"
          strokeLinecap="round"
          strokeLinejoin="round"
        >
          <path d="M20 12c0 4-3.6 7-8 7a9 9 0 0 1-3.5-.7L4 20l1.3-3.6A6.8 6.8 0 0 1 4 12c0-4 3.6-7 8-7s8 3 8 7Z" />
        </svg>
      ),
    },
  ];

  const handleSelect = (id: string) => {
    if (id === 'home') {
      if (activeSection === 'home' && onSelectPollsOnHome) {
        onSelectPollsOnHome();
      } else {
        navigate('/');
      }
      return;
    }

    if (id === 'live-show') {
      navigate('/live-show');
      return;
    }

    if (id === 'browns-couch') {
      navigate('/browns-couch');
    }
  };

  return (
    <LiquidGlassBottomNav
      items={items}
      activeId={activeSection}
      onSelect={handleSelect}
      ariaLabel="Viewer mobile navigation"
    />
  );
}
