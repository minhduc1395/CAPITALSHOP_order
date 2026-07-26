import React, { useState, useEffect } from 'react';
import { Package, Search, Coffee, Shirt, AlertTriangle, CheckCircle, RefreshCw, Layers } from 'lucide-react';
import { motion } from 'motion/react';
import { ProductStock, CoffeeMenuItem } from '../types';
import { fetchProductStock, fetchCoffeeMenu } from '../lib/supabase';
import { formatVND } from '../utils/formatters';

export const InventoryScreen: React.FC = () => {
  const [activeTab, setActiveTab] = useState<'merch' | 'coffee'>('merch');
  const [hoveredTab, setHoveredTab] = useState<'merch' | 'coffee' | null>(null);
  const [stockList, setStockList] = useState<ProductStock[]>([]);

  const displayedTab = hoveredTab ?? activeTab;
  const [coffeeList, setCoffeeList] = useState<CoffeeMenuItem[]>([]);
  const [searchQuery, setSearchQuery] = useState<string>('');
  const [loading, setLoading] = useState<boolean>(true);

  const loadData = async () => {
    setLoading(true);
    const [stocks, coffee] = await Promise.all([
      fetchProductStock(),
      fetchCoffeeMenu()
    ]);
    setStockList(stocks);
    setCoffeeList(coffee);
    setLoading(false);
  };

  useEffect(() => {
    loadData();
  }, []);

  // Filter merch items
  const filteredStock = stockList.filter(item => {
    const q = searchQuery.toLowerCase().trim();
    if (!q) return true;
    return (
      item.sku.toLowerCase().includes(q) ||
      item.name.toLowerCase().includes(q) ||
      (item.variant && item.variant.toLowerCase().includes(q))
    );
  });

  // Filter coffee items
  const filteredCoffee = coffeeList.filter(c => {
    const q = searchQuery.toLowerCase().trim();
    if (!q) return true;
    return c.name.toLowerCase().includes(q);
  });

  // Read-only metric counts
  const totalProductsCount = stockList.length;
  const lowStockCount = stockList.filter(s => s.current_stock <= 5).length;
  const totalSoldItems = stockList.reduce((acc, s) => acc + Number(s.sold || 0), 0);

  return (
    <div className="max-w-6xl mx-auto pb-28">
      {/* Page Header */}
      <div className="mb-6 flex flex-col sm:flex-row sm:items-center justify-between gap-3 liquid-glass-card px-[20px] pt-[20px] pb-[18px]">
        <div>
          <div className="flex items-center gap-2.5">
            <h1 className="text-xl md:text-2xl font-bold tracking-wider uppercase text-[#1c1c2e]">
              Inventory
            </h1>
            <span className="liquid-glass-badge text-[#1c1c2e]/70 text-[10px] font-bold px-2.5 py-0.5 font-mono uppercase">
              Chỉ xem (Read-only)
            </span>
          </div>
          <p className="text-[11px] sm:text-xs text-[#1c1c2e]/50 font-medium mt-1">
            Theo dõi số lượng hàng tồn SKU Merch và danh mục đồ uống quầy
          </p>
        </div>

        <button
          onClick={loadData}
          className="self-start sm:self-auto px-4 py-2 liquid-glass-button text-[11px] sm:text-xs font-bold text-[#1c1c2e]/80 flex items-center gap-2 active:scale-95 transition-all"
        >
          <RefreshCw className="w-3.5 h-3.5" />
          <span>Làm mới số liệu</span>
        </button>
      </div>

      {/* Dashboard Summary Stat Cards */}
      <div className="grid grid-cols-1 sm:grid-cols-3 gap-4 mb-6">
        <div className="liquid-glass-card px-[20px] pt-[20px] pb-[18px] flex items-center gap-3.5">
          <div className="w-11 h-11 rounded-2xl bg-white/80 border border-white/95 text-[#1c1c2e]/80 flex items-center justify-center font-bold shadow-xs">
            <Package className="w-5.5 h-5.5 text-[#1c1c2e]/80" />
          </div>
          <div>
            <p className="text-[10px] font-semibold text-[#1c1c2e]/50 uppercase tracking-widest">Mặt hàng Merch</p>
            <p className="text-xl font-bold font-mono text-[#1c1c2e]">{totalProductsCount} mã SKU</p>
          </div>
        </div>

        <div className="liquid-glass-card px-[20px] pt-[20px] pb-[18px] flex items-center gap-3.5 border-l-4 border-l-[#1c1c2e]/80">
          <div className="w-11 h-11 rounded-2xl bg-white/80 border border-white/95 text-[#1c1c2e]/80 flex items-center justify-center font-bold shadow-xs">
            <AlertTriangle className="w-5.5 h-5.5 text-[#1c1c2e]/80" />
          </div>
          <div>
            <p className="text-[10px] font-semibold text-[#1c1c2e]/50 uppercase tracking-widest">Sắp hết hàng (≤ 5)</p>
            <p className="text-xl font-bold font-mono text-[#1c1c2e]">{lowStockCount} sản phẩm</p>
          </div>
        </div>

        <div className="liquid-glass-card px-[20px] pt-[20px] pb-[18px] flex items-center gap-3.5">
          <div className="w-11 h-11 rounded-2xl bg-white/80 border border-white/95 text-[#1c1c2e]/80 flex items-center justify-center font-bold shadow-xs">
            <Layers className="w-5.5 h-5.5 text-[#1c1c2e]/80" />
          </div>
          <div>
            <p className="text-[10px] font-semibold text-[#1c1c2e]/50 uppercase tracking-widest">Đã bán tích lũy</p>
            <p className="text-xl font-bold font-mono text-[#1c1c2e]">{totalSoldItems} cái</p>
          </div>
        </div>
      </div>

      {/* Toolbar & Tab Controls */}
      <div className="liquid-glass-card px-[20px] pt-[20px] pb-[18px] mb-5">
        <div className="flex flex-col md:flex-row md:items-center justify-between gap-4">
          {/* Tabs */}
          <div
            onMouseLeave={() => setHoveredTab(null)}
            className="relative flex p-1 bg-white/40 backdrop-blur-md rounded-2xl w-fit border border-white/80 shadow-2xs"
          >
            {[
              { id: 'merch' as const, label: `Hàng Merch (${stockList.length})`, icon: Shirt },
              { id: 'coffee' as const, label: `Menu Cà phê (${coffeeList.length})`, icon: Coffee },
            ].map((tab) => {
              const Icon = tab.icon;
              const isHighlighted = displayedTab === tab.id;
              const isActive = activeTab === tab.id;

              return (
                <button
                  key={tab.id}
                  onClick={() => setActiveTab(tab.id)}
                  onMouseEnter={() => setHoveredTab(tab.id)}
                  className={`relative z-10 px-4 py-2 rounded-xl text-[11px] sm:text-xs font-bold transition-colors duration-200 flex items-center gap-2 cursor-pointer select-none ${
                    isHighlighted ? 'text-[#0a84ff] font-bold' : 'text-[#1c1c2e]/60 hover:text-[#1c1c2e]'
                  }`}
                >
                  {isHighlighted && (
                    <motion.div
                      layoutId="inventory-tab-pill"
                      transition={{ type: 'spring', stiffness: 450, damping: 32 }}
                      className="absolute inset-0 rounded-xl bg-white/95 border border-white/95 shadow-[0_4px_16px_rgba(0,0,0,0.08),inset_0_1px_1px_rgba(255,255,255,1)] -z-10"
                    />
                  )}
                  <Icon className={`w-4 h-4 ${isHighlighted ? 'text-[#0a84ff]' : 'text-[#1c1c2e]/70'}`} />
                  <span className="tracking-tight whitespace-nowrap">{tab.label}</span>
                </button>
              );
            })}
          </div>

          {/* Right Actions: Search Bar */}
          <div className="flex flex-wrap items-center gap-3">
            {/* Search Bar */}
            <div className="relative max-w-xs w-full">
              <Search className="w-4 h-4 text-[#1c1c2e]/40 absolute left-3.5 top-3 z-10" />
              <input
                type="text"
                value={searchQuery}
                onChange={(e) => setSearchQuery(e.target.value)}
                placeholder="Tìm tên, SKU, phân loại..."
                className="w-full pl-10 pr-3.5 py-2.5 liquid-glass-input text-[11px] sm:text-xs text-[#1c1c2e] font-medium"
              />
            </div>
          </div>
        </div>
      </div>

      {/* TAB 1: Merch Stock Table */}
      {activeTab === 'merch' && (
        <div className="liquid-glass-card overflow-hidden">
          <div className="overflow-x-auto">
            <table className="w-full text-left border-collapse text-[11px] sm:text-xs">
              <thead>
                <tr className="border-b border-white/60 bg-white/30 backdrop-blur-md text-[#1c1c2e]/70 font-bold uppercase tracking-wider text-[10px]">
                  <th className="p-4">Mã SKU</th>
                  <th className="p-4">Tên sản phẩm Merch</th>
                  <th className="p-4">Phân loại / Size</th>
                  <th className="p-4 text-right">Giá niêm yết</th>
                  <th className="p-4 text-center">Tồn đầu</th>
                  <th className="p-4 text-center">Đã bán</th>
                  <th className="p-4 text-center">Tồn hiện tại</th>
                  <th className="p-4 text-center">Trạng thái</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-white/60">
                {loading ? (
                  <tr>
                    <td colSpan={8} className="p-12 text-center text-[#1c1c2e]/50 font-medium">
                      Đang tải số liệu tồn kho...
                    </td>
                  </tr>
                ) : filteredStock.length === 0 ? (
                  <tr>
                    <td colSpan={8} className="p-12 text-center text-[#1c1c2e]/50 font-medium">
                      Không tìm thấy sản phẩm phù hợp
                    </td>
                  </tr>
                ) : (
                  filteredStock.map((item) => {
                    const isOutOfStock = item.current_stock <= 0;
                    const isLowStock = !isOutOfStock && item.current_stock <= 5;

                    return (
                      <tr
                        key={item.sku}
                        className={`transition-colors ${
                          isOutOfStock
                            ? 'bg-white/30 hover:bg-white/50 text-[#1c1c2e] font-medium'
                            : isLowStock
                            ? 'bg-white/40 hover:bg-white/60 text-[#1c1c2e] font-medium'
                            : 'hover:bg-white/60 text-[#1c1c2e]/80'
                        }`}
                      >
                        <td className="p-4">
                          <span className="px-2.5 py-0.5 bg-white/80 border border-white/95 text-[#1c1c2e] rounded-full text-[10px] font-mono font-bold shadow-2xs">
                            {item.sku}
                          </span>
                        </td>
                        <td className="p-4 font-bold text-[#1c1c2e]">{item.name}</td>
                        <td className="p-4 text-[#1c1c2e]/60 font-medium">{item.variant || '—'}</td>
                        <td className="p-4 text-right font-mono font-bold text-[#1c1c2e]">{formatVND(item.price)}</td>
                        <td className="p-4 text-center font-mono text-[#1c1c2e]/50">{item.opening_stock}</td>
                        <td className="p-4 text-center font-mono text-[#1c1c2e]/70 font-bold">{item.sold}</td>
                        <td className="p-4 text-center">
                          <span
                            className={`px-2.5 py-0.5 rounded-full font-mono font-bold text-[11px] sm:text-xs inline-block ${
                              isOutOfStock
                                ? 'bg-rose-500/20 text-rose-900 border border-rose-300'
                                : isLowStock
                                ? 'bg-amber-500/20 text-amber-900 border border-amber-300'
                                : 'bg-emerald-500/20 text-emerald-950 border border-emerald-300'
                            }`}
                          >
                            {item.current_stock}
                          </span>
                        </td>
                        <td className="p-4 text-center">
                          {isOutOfStock ? (
                            <span className="inline-flex items-center gap-1 text-[10px] font-bold text-rose-700 uppercase">
                              <AlertTriangle className="w-3.5 h-3.5" />
                              <span>Hết hàng</span>
                            </span>
                          ) : isLowStock ? (
                            <span className="inline-flex items-center gap-1 text-[10px] font-bold text-amber-800 uppercase">
                              <AlertTriangle className="w-3.5 h-3.5" />
                              <span>Sắp hết</span>
                            </span>
                          ) : (
                            <span className="inline-flex items-center gap-1 text-[10px] font-bold text-emerald-800 uppercase">
                              <CheckCircle className="w-3.5 h-3.5" />
                              <span>Sẵn hàng</span>
                            </span>
                          )}
                        </td>
                      </tr>
                    );
                  })
                )}
              </tbody>
            </table>
          </div>
        </div>
      )}

      {/* TAB 2: Coffee Menu Table */}
      {activeTab === 'coffee' && (
        <div className="liquid-glass-card overflow-hidden">
          <div className="p-4 bg-white/40 backdrop-blur-md border-b border-white/60 text-[11px] sm:text-xs text-[#1c1c2e]/70 font-bold flex items-center gap-2">
            <span>ℹ️ Menu đồ uống pha chế trực tiếp tại quầy. Không tính định lượng tồn kho cứng.</span>
          </div>
          <div className="overflow-x-auto">
            <table className="w-full text-left border-collapse text-[11px] sm:text-xs">
              <thead>
                <tr className="border-b border-white/60 bg-white/30 backdrop-blur-md text-[#1c1c2e]/70 font-bold uppercase tracking-wider text-[10px]">
                  <th className="p-4">STT</th>
                  <th className="p-4">Tên món đồ uống / Cà phê</th>
                  <th className="p-4 text-right">Giá niêm yết</th>
                  <th className="p-4 text-center">Trạng thái</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-white/60">
                {loading ? (
                  <tr>
                    <td colSpan={4} className="p-12 text-center text-[#1c1c2e]/50 font-medium">
                      Đang tải menu cà phê...
                    </td>
                  </tr>
                ) : filteredCoffee.length === 0 ? (
                  <tr>
                    <td colSpan={4} className="p-12 text-center text-[#1c1c2e]/50 font-medium">
                      Không tìm thấy món cà phê phù hợp
                    </td>
                  </tr>
                ) : (
                  filteredCoffee.map((coffee, idx) => (
                    <tr key={coffee.id || idx} className="hover:bg-white/60 text-[#1c1c2e]/80 transition-colors">
                      <td className="p-4 font-mono text-[#1c1c2e]/40 font-bold">{idx + 1}</td>
                      <td className="p-4 font-semibold text-[#1c1c2e] text-[11px] sm:text-xs flex items-center gap-2.5">
                        <Coffee className="w-4 h-4 text-amber-700" />
                        <span>{coffee.name}</span>
                      </td>
                      <td className="p-4 text-right font-mono font-bold text-[#1c1c2e] text-[11px] sm:text-xs">
                        {formatVND(coffee.price)}
                      </td>
                      <td className="p-4 text-center">
                        <span className="bg-emerald-500/20 text-emerald-950 text-[10px] font-bold uppercase px-2.5 py-0.5 rounded-full border border-emerald-300">
                          Đang bán
                        </span>
                      </td>
                    </tr>
                  ))
                )}
              </tbody>
            </table>
          </div>
        </div>
      )}
    </div>
  );
};
