import React from 'react';
import { Menu, User, LogOut } from 'lucide-react';
import { SupabaseConfig } from '../types';

interface HeaderProps {
  onToggleSidebar: () => void;
  onOpenConfig?: () => void;
  onOpenAuth: () => void;
  userEmail?: string | null;
  onLogout: () => void;
  config?: SupabaseConfig;
  activeTab?: 'create' | 'history' | 'inventory' | 'login';
  onSelectTab?: (tab: 'create' | 'history' | 'inventory' | 'login') => void;
}

export const Header: React.FC<HeaderProps> = ({
  onToggleSidebar,
  onOpenAuth,
  userEmail,
  onLogout,
  activeTab,
  onSelectTab
}) => {

  return (
    <header className="fixed top-0 w-full z-40 liquid-glass-header px-4 md:px-6 h-16 flex justify-between items-center">
      <div className="flex items-center gap-3">
        {activeTab !== 'login' && (
          <button
            onClick={onToggleSidebar}
            className="w-9 h-9 rounded-full bg-white hover:bg-white/80 border border-white/60 text-[#1c1c2e]/80 transition-all active:scale-95 shadow-2xs flex items-center justify-center cursor-pointer"
            title="Mở menu"
          >
            <Menu className="w-4.5 h-4.5" />
          </button>
        )}
        <div className="flex items-center gap-2.5">
          <h1 className="text-base font-bold tracking-tight text-[#1c1c2e]">
            CAPITAL SHOP
          </h1>
        </div>
      </div>

      {/* Top Header removed bento nav pills */}

      <div className="flex items-center gap-2 md:gap-3">
        {/* User Account / Auth */}
        {userEmail ? (
          <div className="flex items-center gap-2.5 liquid-glass-badge px-3 py-1.5 text-xs">
            <div className="text-right hidden sm:block">
              <p className="text-xs font-bold text-[#1c1c2e]/80 truncate max-w-[130px]">{userEmail}</p>
              <p className="text-[9px] text-[#1c1c2e]/50 uppercase tracking-wider font-semibold">Nhân viên quầy</p>
            </div>
            <User className="w-4 h-4 text-[#1c1c2e]/70 sm:hidden" />
            <button
              onClick={onLogout}
              className="text-[#1c1c2e]/40 hover:text-rose-600 ml-1 p-1 rounded-full hover:bg-rose-50/80 transition-colors"
              title="Đăng xuất"
            >
              <LogOut className="w-3.5 h-3.5" />
            </button>
          </div>
        ) : activeTab !== 'login' ? (
          <button
            onClick={onOpenAuth}
            className="flex items-center gap-1.5 px-4 py-2 liquid-glass-button-primary text-xs font-bold active:scale-95"
          >
            <User className="w-3.5 h-3.5" />
            <span>Đăng nhập</span>
          </button>
        ) : null}
      </div>
    </header>
  );
};

