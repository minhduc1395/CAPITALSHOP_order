import React, { useState } from 'react';
import { ShoppingCart, History, Package, LogOut, User, X } from 'lucide-react';
import { motion } from 'motion/react';

interface SidebarProps {
  isOpen: boolean;
  onClose: () => void;
  activeTab: 'create' | 'history' | 'inventory' | 'login';
  onSelectTab: (tab: 'create' | 'history' | 'inventory' | 'login') => void;
  onOpenConfig: () => void;
  userEmail?: string | null;
  onLogout: () => void;
  onOpenAuth: () => void;
}

type TabType = 'create' | 'history' | 'inventory' | 'login';

interface TabItem {
  id: TabType;
  label: string;
  icon: React.ComponentType<{ className?: string }>;
}

const navTabs: TabItem[] = [
  { id: 'create', label: 'Tạo Đơn Mới', icon: ShoppingCart },
  { id: 'history', label: 'Danh Sách Đơn', icon: History },
  { id: 'inventory', label: 'Kho Hàng & Menu', icon: Package },
];

export const Sidebar: React.FC<SidebarProps> = ({
  isOpen,
  onClose,
  activeTab,
  onSelectTab,
  onOpenConfig,
  userEmail,
  onLogout,
  onOpenAuth
}) => {
  const [hoveredTab, setHoveredTab] = useState<TabType | null>(null);
  const displayedTab = hoveredTab ?? activeTab;

  if (!isOpen) return null;

  return (
    <>
      {/* Overlay */}
      <div
        className="fixed inset-0 bg-[#1c1c2e]/20 backdrop-blur-md z-50 transition-opacity"
        onClick={onClose}
      />

      {/* Drawer */}
      <aside className="fixed top-0 left-0 h-full w-72 z-50 liquid-glass-sidebar flex flex-col p-5">
        <div className="flex items-center justify-between pb-4 border-b border-white/60">
          <div>
            <h2 className="font-bold text-lg text-[#1c1c2e] uppercase tracking-wider">CAPITAL SHOP</h2>
            <p className="text-xs text-[#1c1c2e]/50 font-semibold">Quản Lý Bán Hàng & Tồn Kho</p>
          </div>
          <button
            onClick={onClose}
            className="p-1.5 rounded-full hover:bg-white/60 text-[#1c1c2e]/60 transition-colors cursor-pointer"
          >
            <X className="w-5 h-5" />
          </button>
        </div>

        {/* Navigation links with iOS Grouped Liquid Glass style */}
        <nav
          onMouseLeave={() => setHoveredTab(null)}
          className="bg-white/80 backdrop-blur-2xl border border-white/95 shadow-[0_2px_12px_rgba(0,0,0,0.04)] rounded-2xl p-1.5 flex flex-col gap-1 select-none my-4"
        >
          {navTabs.map((tab) => {
            const Icon = tab.icon;
            const isHighlighted = displayedTab === tab.id;

            return (
              <button
                key={tab.id}
                onClick={() => {
                  onSelectTab(tab.id);
                  onClose();
                }}
                onMouseEnter={() => setHoveredTab(tab.id)}
                className="relative z-10 w-full flex items-center gap-3 px-3.5 py-2.5 rounded-xl tracking-tight text-[11px] sm:text-xs font-bold transition-colors duration-200 cursor-pointer text-left"
              >
                {isHighlighted && (
                  <motion.div
                    layoutId="sidebar-sliding-light-nav-pill"
                    transition={{ type: 'spring', stiffness: 450, damping: 32 }}
                    className="absolute inset-0 rounded-xl bg-white border border-white/60 shadow-[0_2px_8px_rgba(0,0,0,0.06)] -z-10"
                  />
                )}

                <div className={`transition-colors flex items-center justify-center ${isHighlighted ? 'text-[#0a84ff]' : 'text-[#1c1c2e]/50'}`}>
                  <Icon className="w-4.5 h-4.5" />
                </div>
                <span className={`tracking-tight font-bold transition-colors ${isHighlighted ? 'text-[#0a84ff]' : 'text-[#1c1c2e]/70'}`}>
                  {tab.label}
                </span>
              </button>
            );
          })}
        </nav>

        {/* Bottom Section: User Card & Version */}
        <div className="mt-auto pt-4 border-t border-white/60 space-y-3">
          {/* User Card */}
          <div className="p-3 bg-white/70 backdrop-blur-md border border-white/90 rounded-2xl flex items-center justify-between shadow-2xs">
            <div className="flex items-center gap-2.5 overflow-hidden">
              <div className="w-9 h-9 rounded-full bg-white border border-white/60 text-[#1c1c2e]/80 flex items-center justify-center font-semibold text-sm shadow-2xs">
                <User className="w-5 h-5 text-[#1c1c2e]/70" />
              </div>
              <div className="overflow-hidden">
                <p className="tracking-tight text-[11px] sm:text-xs font-bold text-[#1c1c2e]/80 truncate">
                  {userEmail || 'Chưa đăng nhập'}
                </p>
                <p className="text-[10px] text-[#1c1c2e]/50 font-semibold uppercase tracking-wider">Quầy 01</p>
              </div>
            </div>
            {userEmail ? (
              <button
                onClick={onLogout}
                className="p-1.5 text-[#1c1c2e]/40 hover:text-rose-600 hover:bg-rose-50/80 rounded-full transition-colors cursor-pointer"
                title="Đăng xuất"
              >
                <LogOut className="w-4 h-4" />
              </button>
            ) : (
              <button
                onClick={() => {
                  onClose();
                  onOpenAuth();
                }}
                className="text-xs text-[#1c1c2e] font-semibold underline cursor-pointer"
              >
                Đăng nhập
              </button>
            )}
          </div>

          <div className="text-[11px] text-[#1c1c2e]/40 text-left px-2 font-mono">
            v2.4.0 • Crystal Clear Liquid
          </div>
        </div>
      </aside>
    </>
  );
};
