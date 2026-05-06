import { MessageCircle, ShoppingBag, Trophy, BarChart3, Map as MapIcon } from 'lucide-react';
import { Page } from '../../App';
import { cn } from '../../lib/utils';

interface BottomNavProps {
  currentPage: Page;
  onNavigate: (page: Page) => void;
}

export function BottomNav({ currentPage, onNavigate }: BottomNavProps) {
  const navItems = [
    { id: 'dashboard' as Page, label: 'Adventure', icon: <MapIcon size={20} /> },
    { id: 'shop' as Page, label: 'Shop', icon: <ShoppingBag size={20} /> },
    { id: 'profile' as Page, label: 'Stats', icon: <BarChart3 size={20} /> },
  ];

  return (
    <nav className="fixed bottom-0 left-0 right-0 h-20 bg-white/40 backdrop-blur-xl border-t border-white/50 flex items-center justify-center gap-8 lg:gap-16 px-6 z-50">
      {navItems.map((item) => (
        <button
          key={item.id}
          onClick={() => onNavigate(item.id)}
          className={cn(
            "flex items-center gap-2 font-black py-2 px-6 rounded-2xl transition-all uppercase tracking-tighter text-sm",
            currentPage === item.id 
              ? "bg-emerald-100 text-[#2D4F32] shadow-sm" 
              : "text-[#5A6D5C] hover:text-[#2D4F32] hover:bg-white/20"
          )}
        >
          <span className="shrink-0">{item.icon}</span>
          <span className="hidden sm:inline">{item.label}</span>
        </button>
      ))}
    </nav>
  );
}
