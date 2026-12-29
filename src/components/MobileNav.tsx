import { BarChart3, Grid2X2, Heart, Home, ShoppingBag } from 'lucide-react';
import type { Screen } from '../types';

interface MobileNavProps {
  activeScreen: Screen;
  wishlistCount: number;
  bagCount: number;
  onNavigate: (screen: Screen) => void;
}

export function MobileNav({
  activeScreen,
  wishlistCount,
  bagCount,
  onNavigate,
}: MobileNavProps) {
  const items: Array<{
    screen: Screen;
    label: string;
    icon: typeof Home;
    count?: number;
  }> = [
    { screen: 'home', label: 'Home', icon: Home },
    { screen: 'listing', label: 'Collection', icon: Grid2X2 },
    { screen: 'wishlist', label: 'Wishlist', icon: Heart, count: wishlistCount },
    { screen: 'insights', label: 'Insights', icon: BarChart3 },
    { screen: 'bag', label: 'Bag', icon: ShoppingBag, count: bagCount },
  ];

  return (
    <nav
      aria-label="Mobile navigation"
      className="fixed right-0 bottom-0 left-0 z-40 border-t border-[#E5DFD3] bg-[#FAF8F4] md:hidden"
    >
      <div className="grid h-[60px] grid-cols-5 items-center">
        {items.map(({ screen, label, icon: Icon, count }) => {
          const isActive = activeScreen === screen;
          return (
            <button
              key={screen}
              type="button"
              onClick={() => onNavigate(screen)}
              aria-current={isActive ? 'page' : undefined}
              aria-label={
                count !== undefined
                  ? `${label}, ${count} ${count === 1 ? 'item' : 'items'}`
                  : label
              }
              className={`relative flex h-full min-h-[44px] cursor-pointer flex-col items-center justify-center gap-1 text-[10px] transition-colors duration-150 focus-visible:outline-2 focus-visible:-outline-offset-2 focus-visible:outline-[#8C6D3F] ${
                isActive ? 'font-medium text-[#1E1C1A]' : 'text-[#5F5952]'
              }`}
            >
              <span className="relative flex items-center justify-center">
                <Icon
                  className="h-[19px] w-[19px]"
                  strokeWidth={isActive ? 1.9 : 1.5}
                  fill={screen === 'wishlist' && isActive ? '#8C6D3F' : 'none'}
                  stroke={isActive ? '#8C6D3F' : 'currentColor'}
                />
                {count !== undefined && count > 0 && (
                  <span className="absolute -top-1.5 -right-2.5 flex h-4 min-w-[16px] items-center justify-center rounded-full bg-[#1E1C1A] px-1 text-[10px] leading-none font-medium text-[#FAF8F4] tabular-nums">
                    {count}
                  </span>
                )}
              </span>
              <span className="whitespace-nowrap">{label}</span>
            </button>
          );
        })}
      </div>
    </nav>
  );
}
