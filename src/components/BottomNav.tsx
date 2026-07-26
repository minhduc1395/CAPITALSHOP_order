import React, { useState } from 'react';
import { ShoppingCart, History, Package } from 'lucide-react';
import { motion } from 'motion/react';

interface BottomNavProps {
  activeTab: 'create' | 'history' | 'inventory' | 'login';
  onSelectTab: (tab: 'create' | 'history' | 'inventory' | 'login') => void;
}

type TabType = 'create' | 'history' | 'inventory' | 'login';

interface TabItem {
  id: TabType;
  label: string;
  icon: React.ComponentType<{ className?: string }>;
}

const tabs: TabItem[] = [
  { id: 'create', label: 'Tạo đơn', icon: ShoppingCart },
  { id: 'history', label: 'Sửa / Lịch sử', icon: History },
  { id: 'inventory', label: 'Kho hàng', icon: Package },
];

export const BottomNav: React.FC<BottomNavProps> = ({ activeTab, onSelectTab }) => {
  const [hoveredTab, setHoveredTab] = useState<TabType | null>(null);

  if (activeTab === 'login') return null;

  // The pill slides to whichever tab is hovered, falling back to activeTab
  const displayedTab = hoveredTab ?? activeTab;

  return (
    <div className="fixed bottom-3.5 sm:bottom-5 left-1/2 -translate-x-1/2 z-40 w-auto max-w-[calc(100vw-1.5rem)] px-1">
      {/* Light Glossy Liquid Glass Floating Navigation Bar (iOS 27 Light Mode style) */}
      <nav
        onMouseLeave={() => setHoveredTab(null)}
        className="liquid-light-glass-nav flex items-center justify-center gap-1 sm:gap-1.5 p-1.5 sm:p-2 rounded-full select-none shadow-lg"
      >
        {tabs.map((tab) => {
          const Icon = tab.icon;
          const isActive = activeTab === tab.id;
          const isHighlighted = displayedTab === tab.id;

          return (
            <button
              key={tab.id}
              onClick={() => onSelectTab(tab.id)}
              onMouseEnter={() => setHoveredTab(tab.id)}
              className="relative z-10 flex flex-row items-center justify-center gap-1.5 sm:gap-2 px-3 sm:px-4 py-2 sm:py-2.5 rounded-full text-xs font-bold transition-colors duration-200 cursor-pointer shrink-0"
            >
              {/* White Active Pill Segment Behind Selected Tab */}
              {isHighlighted && (
                <motion.div
                  layoutId="sliding-light-nav-pill"
                  transition={{ type: 'spring', stiffness: 450, damping: 32 }}
                  className="absolute inset-0 rounded-full bg-white/95 border border-white/95 shadow-[0_4px_16px_rgba(0,0,0,0.08),inset_0_1px_1px_rgba(255,255,255,1)] -z-10"
                />
              )}

              <div
                className={`p-0.5 sm:p-1 rounded-full transition-colors flex items-center justify-center shrink-0 ${
                  isHighlighted ? 'text-[#0a84ff]' : 'text-[#1c1c2e]/50'
                }`}
              >
                <Icon className="w-4 h-4 sm:w-4.5 sm:h-4.5" />
              </div>
              <span
                className={`tracking-tight whitespace-nowrap text-xs sm:text-[13px] font-bold transition-colors ${
                  isHighlighted ? 'text-[#0a84ff]' : 'text-[#1c1c2e]/60'
                }`}
              >
                {tab.label}
              </span>
            </button>
          );
        })}
      </nav>
    </div>
  );
};


