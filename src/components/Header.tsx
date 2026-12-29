import { Bell, ShoppingBag, SlidersHorizontal } from 'lucide-react';
import type { Screen } from '../types';

interface HeaderProps {
  activeScreen: Screen;
  wishlistCount: number;
  bagCount: number;
  unreadNotifications: number;
  onNavigate: (screen: Screen) => void;
}

export function Header({
  activeScreen,
  wishlistCount,
  bagCount,
  unreadNotifications,
  onNavigate,
}: HeaderProps) {
  const navItems: Array<{ screen: Screen; label: string }> = [
    { screen: 'home', label: 'Home' },
    { screen: 'listing', label: 'Collection' },
    { screen: 'wishlist', label: wishlistCount > 0 ? `Wishlist (${wishlistCount})` : 'Wishlist' },
    { screen: 'insights', label: 'Insights' },
  ];

  return (
    <header className="sticky top-0 z-30 border-b border-[#E5DFD3] bg-[#FAF8F4]">
      <div className="mx-auto flex h-[52px] max-w-6xl items-center justify-between gap-4 px-4 sm:h-16 sm:gap-8 sm:px-6 lg:px-8">
        <button
          type="button"
          onClick={() => onNavigate('home')}
          className="font-display shrink-0 cursor-pointer text-[26px] leading-none font-semibold tracking-tight whitespace-nowrap text-[#1E1C1A] focus-visible:outline-2 focus-visible:outline-offset-4 focus-visible:outline-[#8C6D3F] sm:text-[28px]"
        >
          Zariyah
        </button>

        <nav
          aria-label="Primary navigation"
          className="hidden items-center gap-7 md:flex lg:gap-8"
        >
          {navItems.map((item) => {
            const isActive = activeScreen === item.screen;
            return (
              <button
                key={item.screen}
                type="button"
                onClick={() => onNavigate(item.screen)}
                aria-current={isActive ? 'page' : undefined}
                className={`relative shrink-0 cursor-pointer py-1 text-[14px] whitespace-nowrap transition-colors duration-150 focus-visible:outline-2 focus-visible:outline-offset-4 focus-visible:outline-[#8C6D3F] ${
                  isActive
                    ? 'font-medium text-[#1E1C1A] after:absolute after:right-0 after:bottom-0 after:left-0 after:h-[1.5px] after:bg-[#8C6D3F]'
                    : 'text-[#5F5952] hover:text-[#1E1C1A]'
                }`}
              >
                {item.label}
              </button>
            );
          })}
        </nav>

        <div className="flex shrink-0 items-center gap-0.5 sm:gap-1.5">
          <button
            type="button"
            onClick={() => onNavigate('notifications')}
            aria-label={`Notifications${unreadNotifications > 0 ? `, ${unreadNotifications} unread` : ''}`}
            title="Notifications"
            className={`relative flex h-11 w-11 cursor-pointer items-center justify-center transition-colors duration-150 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#8C6D3F] ${
              activeScreen === 'notifications'
                ? 'text-[#8C6D3F]'
                : 'text-[#1E1C1A] hover:text-[#8C6D3F]'
            }`}
          >
            <Bell className="h-[18px] w-[18px]" strokeWidth={1.6} />
            {unreadNotifications > 0 && (
              <span
                data-testid="header-notification-count"
                className="absolute top-1.5 right-1.5 flex h-4 min-w-[16px] items-center justify-center rounded-full bg-[#9A3D28] px-1 text-[10px] leading-none font-medium text-[#FAF8F4] tabular-nums"
              >
                {unreadNotifications}
              </span>
            )}
          </button>

          <button
            type="button"
            onClick={() => onNavigate('preferences')}
            aria-label="Shopping preferences"
            title="Preferences"
            className={`flex h-11 w-11 cursor-pointer items-center justify-center transition-colors duration-150 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#8C6D3F] ${
              activeScreen === 'preferences'
                ? 'text-[#8C6D3F]'
                : 'text-[#1E1C1A] hover:text-[#8C6D3F]'
            }`}
          >
            <SlidersHorizontal className="h-[18px] w-[18px]" strokeWidth={1.6} />
          </button>

          <button
            type="button"
            onClick={() => onNavigate('bag')}
            aria-label={`Shopping bag, ${bagCount} ${bagCount === 1 ? 'item' : 'items'}`}
            className="flex h-11 min-w-[44px] cursor-pointer items-center justify-center gap-1.5 px-2 text-[#1E1C1A] transition-colors duration-150 hover:text-[#8C6D3F] focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#8C6D3F] md:ml-1 md:border md:border-[#1E1C1A] md:bg-[#1E1C1A] md:px-4 md:text-[13px] md:font-medium md:whitespace-nowrap md:text-[#FAF8F4] md:hover:bg-[#332F2B] md:hover:text-[#FAF8F4]"
          >
            <ShoppingBag className="h-[18px] w-[18px] md:h-4 md:w-4" strokeWidth={1.6} />
            <span className="hidden md:inline">Bag</span>
            <span
              className="text-[12px] font-medium tabular-nums md:hidden"
              data-testid="mobile-header-bag-count"
            >
              {bagCount}
            </span>
            <span
              className="hidden text-[13px] font-medium tabular-nums md:inline"
              data-testid="header-bag-count"
            >
              ({bagCount})
            </span>
          </button>
        </div>
      </div>
    </header>
  );
}
