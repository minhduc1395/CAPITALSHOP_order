import React, { useState, useRef, useEffect, useLayoutEffect } from 'react';
import { createPortal } from 'react-dom';
import { motion, AnimatePresence } from 'motion/react';
import { ChevronDown, Check } from 'lucide-react';

export interface Option {
  value: string;
  label: string;
  sku?: string;
  name?: string;
}

interface LiquidGlassSelectProps {
  value: string;
  onChange: (val: string) => void;
  options: Option[];
  placeholder?: string;
  className?: string;
  allowInput?: boolean;
}

export const LiquidGlassSelect: React.FC<LiquidGlassSelectProps> = ({
  value,
  onChange,
  options,
  placeholder = "Chọn...",
  className = "",
  allowInput = true
}) => {
  const [isOpen, setIsOpen] = useState(false);
  const [searchQuery, setSearchQuery] = useState('');
  const [isFocused, setIsFocused] = useState(false);
  const containerRef = useRef<HTMLDivElement>(null);
  const portalRef = useRef<HTMLDivElement>(null);
  const inputRef = useRef<HTMLInputElement>(null);
  const [menuStyle, setMenuStyle] = useState<React.CSSProperties>({});

  const selectedOption = options.find(o => o.value === value);

  // Sync searchQuery when value or selectedOption changes and input is not focused
  useEffect(() => {
    if (!isFocused) {
      if (selectedOption) {
        setSearchQuery(selectedOption.label);
      } else {
        setSearchQuery(value || '');
      }
    }
  }, [value, selectedOption, isFocused]);

  const updatePosition = () => {
    if (containerRef.current) {
      const rect = containerRef.current.getBoundingClientRect();
      const viewportHeight = window.innerHeight;
      const spaceBelow = viewportHeight - rect.bottom;
      const spaceAbove = rect.top;

      const openUpwards = spaceBelow < 220 && spaceAbove > spaceBelow;
      const maxHeight = openUpwards
        ? Math.min(260, spaceAbove - 16)
        : Math.min(260, spaceBelow - 16);

      setMenuStyle({
        position: 'fixed',
        left: `${rect.left}px`,
        width: `${rect.width}px`,
        top: openUpwards ? 'auto' : `${rect.bottom + 6}px`,
        bottom: openUpwards ? `${viewportHeight - rect.top + 6}px` : 'auto',
        maxHeight: `${maxHeight}px`,
        zIndex: 999999,
      });
    }
  };

  useLayoutEffect(() => {
    if (isOpen) {
      updatePosition();
    }
  }, [isOpen]);

  useEffect(() => {
    if (!isOpen) return;

    const handleScrollOrResize = () => {
      updatePosition();
    };

    window.addEventListener('scroll', handleScrollOrResize, true);
    window.addEventListener('resize', handleScrollOrResize);

    const handleClickOutside = (event: MouseEvent) => {
      const targetNode = event.target as Node;
      if (
        containerRef.current &&
        !containerRef.current.contains(targetNode) &&
        portalRef.current &&
        !portalRef.current.contains(targetNode)
      ) {
        setIsOpen(false);
        setIsFocused(false);
      }
    };

    document.addEventListener('mousedown', handleClickOutside);

    return () => {
      window.removeEventListener('scroll', handleScrollOrResize, true);
      window.removeEventListener('resize', handleScrollOrResize);
      document.removeEventListener('mousedown', handleClickOutside);
    };
  }, [isOpen]);

  // Filter and prioritize options (SKU match first, then Name match)
  const getFilteredOptions = () => {
    if (!searchQuery.trim() || !isFocused) return options;

    const q = searchQuery.trim().toLowerCase();

    // If searchQuery matches current selected option label exactly, show all options on focus
    if (selectedOption && q === selectedOption.label.trim().toLowerCase()) {
      return options;
    }

    const scored = options.map((opt, index) => {
      const skuStr = (opt.sku || opt.value || '').toLowerCase();
      const nameStr = (opt.name || opt.label || '').toLowerCase();
      const labelStr = (opt.label || '').toLowerCase();

      let score = 0;
      if (skuStr.startsWith(q)) {
        score = 1000 - skuStr.indexOf(q);
      } else if (skuStr.includes(q)) {
        score = 800 - skuStr.indexOf(q);
      } else if (nameStr.startsWith(q)) {
        score = 500 - nameStr.indexOf(q);
      } else if (nameStr.includes(q)) {
        score = 300 - nameStr.indexOf(q);
      } else if (labelStr.includes(q)) {
        score = 100 - labelStr.indexOf(q);
      }

      return { opt, score, index };
    });

    const filtered = scored.filter(item => item.score > 0);
    filtered.sort((a, b) => b.score - a.score || a.index - b.index);
    return filtered.map(item => item.opt);
  };

  const filteredOptions = getFilteredOptions();

  const handleInputFocus = (e: React.FocusEvent<HTMLInputElement>) => {
    setIsFocused(true);
    setIsOpen(true);
    e.target.select();
  };

  const handleInputChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const val = e.target.value;
    setSearchQuery(val);
    setIsOpen(true);
    onChange(val);
  };

  const handleOptionSelect = (opt: Option) => {
    onChange(opt.value);
    setSearchQuery(opt.label);
    setIsOpen(false);
    setIsFocused(false);
  };

  const handleKeyDown = (e: React.KeyboardEvent<HTMLInputElement>) => {
    if (e.key === 'Enter') {
      e.preventDefault();
      if (filteredOptions.length > 0) {
        handleOptionSelect(filteredOptions[0]);
      } else {
        onChange(searchQuery);
        setIsOpen(false);
        setIsFocused(false);
      }
    } else if (e.key === 'Escape') {
      setIsOpen(false);
      setIsFocused(false);
    }
  };

  return (
    <div className={`relative ${className}`} ref={containerRef}>
      {/* Select Trigger */}
      <div className="w-full liquid-glass-input px-2.5 sm:px-3.5 py-2 sm:py-2.5 text-xs sm:text-sm md:text-[14.5px] font-medium text-[#1c1c2e] rounded-xl sm:rounded-[16px] flex items-center justify-between transition-colors hover:bg-white/40">
        {allowInput ? (
          <input
            ref={inputRef}
            type="text"
            value={searchQuery}
            onChange={handleInputChange}
            onFocus={handleInputFocus}
            onKeyDown={handleKeyDown}
            placeholder={placeholder}
            className="w-full bg-transparent border-none outline-none text-xs sm:text-sm md:text-[14.5px] font-medium text-[#1c1c2e] placeholder-[#1c1c2e]/40 pr-2 truncate"
          />
        ) : (
          <span
            className="truncate pr-2 cursor-pointer w-full text-xs sm:text-sm md:text-[14.5px]"
            onClick={() => setIsOpen(!isOpen)}
          >
            {selectedOption ? selectedOption.label : placeholder}
          </span>
        )}
        <ChevronDown
          className={`w-3.5 h-3.5 sm:w-4 sm:h-4 text-[#1c1c2e]/45 transition-transform duration-200 flex-shrink-0 cursor-pointer ${isOpen ? 'rotate-180' : ''}`}
          onClick={() => {
            setIsOpen(!isOpen);
            if (!isOpen && inputRef.current) {
              inputRef.current.focus();
            }
          }}
        />
      </div>

      {/* Dropdown List Portal */}
      {typeof document !== 'undefined' && createPortal(
        <AnimatePresence>
          {isOpen && (
            <motion.div
              ref={portalRef}
              initial={{ opacity: 0, y: -4, scale: 0.98 }}
              animate={{ opacity: 1, y: 0, scale: 1 }}
              exit={{ opacity: 0, y: -4, scale: 0.98 }}
              transition={{ duration: 0.15, ease: "easeOut" }}
              style={menuStyle}
              className="bg-white/95 backdrop-blur-2xl border border-white/80 shadow-[0_12px_40px_rgba(0,0,0,0.22)] rounded-[24px] overflow-hidden p-2 flex flex-col"
            >
              <div className="overflow-y-auto max-h-[inherit] rounded-[16px]">
                {filteredOptions.length === 0 ? (
                  <div className="px-4 py-3 text-[13px] text-[#1c1c2e]/50 italic text-center">
                    Không tìm thấy sản phẩm. Bấm Enter để chọn "{searchQuery}"
                  </div>
                ) : (
                  filteredOptions.map((option) => {
                    const isSelected = option.value === value;
                    return (
                      <div
                        key={option.value}
                        onClick={() => handleOptionSelect(option)}
                        className={`flex items-center justify-between px-3 sm:px-4 py-2 sm:py-2.5 cursor-pointer rounded-xl sm:rounded-[14px] text-xs sm:text-[14px] transition-colors mb-1 last:mb-0 ${
                          isSelected
                            ? 'bg-[#0a84ff]/15 text-[#1c1c2e] font-bold border border-[#0a84ff]/30'
                            : 'text-[#1c1c2e]/80 hover:bg-[#1c1c2e]/5 hover:text-[#1c1c2e] font-medium border border-transparent'
                        }`}
                      >
                        <span className="truncate pr-2">{option.label}</span>
                        {isSelected && <Check className="w-3.5 h-3.5 sm:w-4 sm:h-4 text-[#0a84ff] flex-shrink-0" />}
                      </div>
                    );
                  })
                )}
              </div>
            </motion.div>
          )}
        </AnimatePresence>,
        document.body
      )}
    </div>
  );
};
