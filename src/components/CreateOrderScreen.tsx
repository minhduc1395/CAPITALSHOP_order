import React, { useState, useEffect } from 'react';
import { ShoppingBag, Plus, Trash2, CheckCircle2, User, Phone, Mail, Receipt, CreditCard, ArrowRight, RefreshCw, AlertCircle, ArrowLeft } from 'lucide-react';
import { motion } from 'motion/react';
import { Product, CoffeeMenuItem, OrderItemForm, PaymentMethod, ItemType } from '../types';
import { fetchProducts, fetchCoffeeMenu, checkOrderIdExists, createOrder } from '../lib/supabase';
import { generateOrderId, formatVND, formatDateVN } from '../utils/formatters';
import { LiquidGlassToggle } from './LiquidGlassToggle';
import { LiquidGlassSelect } from './LiquidGlassSelect';

interface CreateOrderScreenProps {
  userId: string | null;
  onOpenAuth: () => void;
}

export const CreateOrderScreen: React.FC<CreateOrderScreenProps> = ({ userId, onOpenAuth }) => {
  // Products and menu loaded from Supabase / Mock
  const [products, setProducts] = useState<Product[]>([]);
  const [coffeeMenu, setCoffeeMenu] = useState<CoffeeMenuItem[]>([]);
  const [loadingCatalog, setLoadingCatalog] = useState<boolean>(true);

  // Toggle between initial launcher and detailed order form
  const [isFormOpen, setIsFormOpen] = useState<boolean>(false);

  // Form states
  const [orderId, setOrderId] = useState<string>('');
  const [customerName, setCustomerName] = useState<string>('');
  const [customerPhone, setCustomerPhone] = useState<string>('');
  const [customerEmail, setCustomerEmail] = useState<string>('');
  const [paymentMethod, setPaymentMethod] = useState<PaymentMethod>('Cash');
  const [hoveredPm, setHoveredPm] = useState<PaymentMethod | null>(null);
  const [needInvoice, setNeedInvoice] = useState<boolean>(false);

  const displayedPm = hoveredPm ?? paymentMethod;

  // Cart items
  const [items, setItems] = useState<OrderItemForm[]>([]);

  // UI state
  const [isSubmitting, setIsSubmitting] = useState<boolean>(false);
  const [errorMessage, setErrorMessage] = useState<string>('');
  const [savedSuccessOrder, setSavedSuccessOrder] = useState<any | null>(null);

  // Initialize new order form
  const initNewOrder = () => {
    const newId = generateOrderId();
    setOrderId(newId);
    setCustomerName('');
    setCustomerPhone('');
    setCustomerEmail('');
    setPaymentMethod('Cash');
    setNeedInvoice(false);
    setErrorMessage('');
    setSavedSuccessOrder(null);

    // Initial empty item row
    setItems([
      {
        id: '1',
        item_type: 'cafe',
        item_code: '',
        name: '',
        qty: 1,
        unit_price: 0,
        discount_percent: 0
      }
    ]);
  };

  // Load products and menu on mount
  useEffect(() => {
    let isMounted = true;
    async function loadCatalog() {
      setLoadingCatalog(true);
      const [prods, menu] = await Promise.all([fetchProducts(), fetchCoffeeMenu()]);
      if (isMounted) {
        setProducts(prods);
        setCoffeeMenu(menu);
        setLoadingCatalog(false);
      }
    }
    loadCatalog();
  }, []);

  // Set initial Order ID once catalog loaded
  useEffect(() => {
    if (!orderId) {
      initNewOrder();
    }
  }, [products, coffeeMenu]);

  // Handle adding a new line item
  const handleAddItem = () => {
    const newRowId = String(Date.now() + Math.random());
    setItems(prev => [
      ...prev,
      {
        id: newRowId,
        item_type: 'cafe',
        item_code: '',
        name: '',
        qty: 1,
        unit_price: 0,
        discount_percent: 0
      }
    ]);
  };

  // Handle removing a line item
  const handleRemoveItem = (id: string) => {
    if (items.length <= 1) {
      setErrorMessage('Giỏ hàng cần có ít nhất 1 dòng sản phẩm');
      setTimeout(() => setErrorMessage(''), 3000);
      return;
    }
    setItems(prev => prev.filter(item => item.id !== id));
  };

  // Handle item type change (Merch <-> Cà phê)
  const handleItemTypeChange = (id: string, newType: ItemType) => {
    setItems(prev =>
      prev.map(item => {
        if (item.id !== id) return item;
        return {
          ...item,
          item_type: newType,
          item_code: '',
          name: '',
          variant: undefined,
          unit_price: 0
        };
      })
    );
  };

  // Handle specific product item selection change
  const handleItemCodeChange = (id: string, newCode: string, itemType: ItemType) => {
    setItems(prev =>
      prev.map(item => {
        if (item.id !== id) return item;

        if (itemType === 'cafe') {
          const selected = coffeeMenu.find(
            c => c.name.toLowerCase() === newCode.toLowerCase() || c.name === newCode
          );
          return {
            ...item,
            item_code: selected ? selected.name : newCode,
            name: selected ? selected.name : newCode,
            variant: undefined,
            unit_price: selected ? selected.price : item.unit_price
          };
        } else {
          const selected = products.find(
            p => p.sku.toLowerCase() === newCode.toLowerCase() ||
                 p.name.toLowerCase() === newCode.toLowerCase() ||
                 p.sku === newCode ||
                 p.name === newCode
          );
          return {
            ...item,
            item_code: selected ? selected.sku : newCode,
            name: selected ? selected.name : newCode,
            variant: selected ? selected.variant || undefined : undefined,
            unit_price: selected ? selected.price : item.unit_price
          };
        }
      })
    );
  };

  // Handle quantity or discount change
  const handleQuantityChange = (id: string, qty: number) => {
    const validQty = Math.max(1, qty);
    setItems(prev => prev.map(it => (it.id === id ? { ...it, qty: validQty } : it)));
  };

  const handleDiscountChange = (id: string, discount: number) => {
    const validDiscount = Math.min(100, Math.max(0, discount));
    setItems(prev => prev.map(it => (it.id === id ? { ...it, discount_percent: validDiscount } : it)));
  };

  // Totals calculations
  const subtotal = items.reduce((acc, item) => acc + item.qty * item.unit_price, 0);
  const totalDiscount = items.reduce(
    (acc, item) => acc + item.qty * item.unit_price * (item.discount_percent / 100),
    0
  );
  const grandTotal = subtotal - totalDiscount;

  // Save order handler
  const handleSubmitOrder = async (e: React.FormEvent) => {
    e.preventDefault();
    setErrorMessage('');

    if (!customerName.trim()) {
      setErrorMessage('Vui lòng nhập Tên khách hàng');
      return;
    }

    if (items.length === 0) {
      setErrorMessage('Giỏ hàng trống, vui lòng thêm sản phẩm');
      return;
    }

    const hasEmptyItem = items.some(it => !it.item_code.trim() || !it.name.trim());
    if (hasEmptyItem) {
      setErrorMessage('Vui lòng chọn hoặc nhập tên sản phẩm cho tất cả các dòng hàng');
      return;
    }

    setIsSubmitting(true);

    try {
      // Step 1: Ensure Order ID is unique (Append "X" if collision)
      let finalOrderId = orderId || generateOrderId();
      let isDuplicate = await checkOrderIdExists(finalOrderId);
      while (isDuplicate) {
        finalOrderId += 'X';
        isDuplicate = await checkOrderIdExists(finalOrderId);
      }

      // Step 2: Prepare db records
      const orderData = {
        order_id: finalOrderId,
        customer_name: customerName.trim(),
        customer_phone: customerPhone.trim() || null,
        customer_email: customerEmail.trim() || null,
        payment_method: paymentMethod,
        need_invoice: needInvoice,
        status: 'Active' as const,
        created_by: userId || null
      };

      const orderItemsData = items.map(it => ({
        order_id: finalOrderId,
        item_type: it.item_type,
        item_code: it.item_code,
        qty: it.qty,
        unit_price: it.unit_price,
        discount_percent: it.discount_percent
      }));

      // Step 3: Call Supabase create order API
      const res = await createOrder(orderData, orderItemsData);

      if (!res.success) {
        setErrorMessage(res.message || 'Lưu đơn thất bại');
        setIsSubmitting(false);
        return;
      }

      // Success summary popup
      setSavedSuccessOrder({
        order_id: finalOrderId,
        customer_name: customerName.trim(),
        customer_phone: customerPhone.trim(),
        customer_email: customerEmail.trim(),
        payment_method: paymentMethod,
        need_invoice: needInvoice,
        grandTotal,
        subtotal,
        totalDiscount,
        itemsCount: items.reduce((acc, i) => acc + i.qty, 0),
        itemsList: [...items]
      });
    } catch (err: any) {
      console.error('Submit order error:', err);
      setErrorMessage(err?.message || 'Có lỗi khi lưu đơn hàng');
    } finally {
      setIsSubmitting(false);
    }
  };

  return (
    <div className="max-w-6xl mx-auto pb-28">
      {!isFormOpen ? (
        <div className="max-w-2xl mx-auto py-8 sm:py-12 px-3 sm:px-4 flex flex-col items-center justify-center min-h-[50vh] sm:min-h-[55vh]">
          <motion.div
            initial={{ opacity: 0, y: 15 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.3 }}
            onClick={() => {
              initNewOrder();
              setIsFormOpen(true);
            }}
            className="liquid-glass-card w-full p-6 sm:p-8 md:p-12 rounded-2xl sm:rounded-3xl md:rounded-[32px] text-center flex flex-col items-center shadow-lg relative overflow-hidden cursor-pointer hover:bg-white/40 transition-all hover:scale-[1.01] active:scale-[0.99] group"
          >
            <h2 className="text-xl sm:text-2xl md:text-3xl font-bold uppercase tracking-wide text-[#1c1c2e] mb-2 sm:mb-3 drop-shadow-[0_1px_2px_rgba(255,255,255,0.8)]">
              Tạo Đơn Hàng Mới
            </h2>
            <p className="text-xs sm:text-sm md:text-base text-[#1c1c2e]/65 font-medium max-w-md mb-6 sm:mb-8">
              nhanh cái tay lên !~ 🚀☕✨
            </p>

            <div
              className="w-16 h-16 sm:w-20 sm:h-20 rounded-full bg-white/80 group-hover:bg-white backdrop-blur-xl border border-white/95 shadow-md group-hover:shadow-xl flex items-center justify-center text-[#0a84ff] transition-all group-hover:scale-110 active:scale-95"
              title="Tạo đơn hàng mới"
            >
              <Plus className="w-8 h-8 sm:w-10 sm:h-10 group-hover:scale-110 transition-transform" strokeWidth={2.5} />
            </div>
          </motion.div>
        </div>
      ) : (
        <>
          {/* Page Header */}
          <div className="mb-4 sm:mb-6 flex flex-col sm:flex-row sm:items-center justify-between gap-3 liquid-glass-card p-4 sm:p-5 md:p-6">
            <div className="flex flex-wrap items-center gap-2 sm:gap-3">
              <button
                onClick={() => setIsFormOpen(false)}
                type="button"
                className="px-2.5 sm:px-3 py-1.5 rounded-full bg-white/60 hover:bg-white/90 border border-white/80 text-xs sm:text-[13px] font-bold text-[#1c1c2e] flex items-center gap-1.5 cursor-pointer transition-colors shadow-xs mr-0.5"
                title="Quay lại"
              >
                <ArrowLeft className="w-3.5 h-3.5 sm:w-4 sm:h-4" />
                <span>Quay lại</span>
              </button>
              <h1 className="text-lg sm:text-xl md:text-2xl font-bold tracking-tight uppercase text-[#1c1c2e]">
                Tạo Đơn Hàng Mới
              </h1>
              <div className="flex items-center gap-2 px-3 py-1 sm:px-3.5 sm:py-1.5 bg-white/80 backdrop-blur-xl border border-white/95 text-[#1c1c2e] rounded-xl sm:rounded-2xl shadow-xs">
                <span className="text-[9px] sm:text-[10px] uppercase font-semibold text-[#1c1c2e]/50 tracking-wider">MÃ ĐƠN:</span>
                <span className="font-mono text-xs sm:text-sm md:text-base font-bold tracking-wide text-[#1c1c2e]">
                  {orderId || 'DH240520153012'}
                </span>
              </div>
            </div>

            <div className="flex items-center gap-2">
              <div className="liquid-glass-badge px-3 py-1 sm:px-3.5 sm:py-1.5 text-[11px] sm:text-xs font-bold text-[#1c1c2e]/70 flex items-center gap-2">
                <span className="w-2 h-2 rounded-full bg-[#1c1c2e]/80 shadow-xs"></span>
                <span>{formatDateVN(new Date())}</span>
              </div>
              <button
                onClick={initNewOrder}
                type="button"
                className="p-1.5 sm:p-2 text-[#1c1c2e]/70 hover:text-[#1c1c2e] liquid-glass-button transition-all"
                title="Tạo mới mã đơn"
              >
                <RefreshCw className="w-3.5 h-3.5 sm:w-4 sm:h-4" />
              </button>
            </div>
          </div>

      {errorMessage && (
        <div className="mb-4 sm:mb-6 p-3.5 sm:p-4 bg-rose-500/10 backdrop-blur-md border border-rose-300/60 rounded-2xl sm:rounded-3xl text-rose-900 text-xs sm:text-sm flex items-center gap-2.5 shadow-xs">
          <AlertCircle className="w-4 h-4 sm:w-5 sm:h-5 text-rose-600 shrink-0" />
          <span className="font-bold">{errorMessage}</span>
        </div>
      )}

      <form onSubmit={handleSubmitOrder} className="grid grid-cols-1 lg:grid-cols-12 gap-4 sm:gap-5">
        {/* Left Column: Customer info & Items cart */}
        <div className="lg:col-span-7 space-y-4 sm:space-y-6">
          {/* Customer Information Card */}
          <section className="liquid-glass-card p-4 sm:p-5 md:p-6">
            <div className="flex justify-between items-center mb-3 sm:mb-4">
              <h2 className="text-base sm:text-lg md:text-[20px] font-bold tracking-[0.04em] uppercase text-[#1c1c2e] drop-shadow-[0_1px_2px_rgba(255,255,255,0.5)] m-0">THÔNG TIN KHÁCH HÀNG</h2>
            </div>

            <div className="space-y-3 sm:space-y-4">
              <div>
                <label className="block text-[10.5px] sm:text-[11.5px] font-semibold tracking-[0.06em] uppercase text-[#1c1c2e]/45 mb-1 sm:mb-1.5">
                  Tên khách hàng <span className="text-[#ff3b30]">*</span>
                </label>
                <div className="relative">
                  <User className="w-4 h-4 text-[#1c1c2e]/45 absolute left-3.5 top-3 z-10" />
                  <input
                    type="text"
                    required
                    value={customerName}
                    onChange={(e) => setCustomerName(e.target.value)}
                    placeholder="Nguyễn Văn An"
                    className="w-full pl-9 sm:pl-10 pr-3 sm:pr-3.5 py-2.5 sm:py-3 liquid-glass-input text-xs sm:text-sm md:text-[14.5px] text-[#1c1c2e] font-medium"
                  />
                </div>
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-2 gap-3 sm:gap-4">
                <div>
                  <label className="block text-[10.5px] sm:text-[11.5px] font-semibold tracking-[0.06em] uppercase text-[#1c1c2e]/45 mb-1 sm:mb-1.5">
                    Số điện thoại
                  </label>
                  <div className="relative">
                    <Phone className="w-4 h-4 text-[#1c1c2e]/45 absolute left-3.5 top-3 z-10" />
                    <input
                      type="tel"
                      value={customerPhone}
                      onChange={(e) => setCustomerPhone(e.target.value)}
                      placeholder="0901..."
                      className="w-full pl-9 sm:pl-10 pr-3 sm:pr-3.5 py-2.5 sm:py-3 liquid-glass-input text-xs sm:text-sm md:text-[14.5px] text-[#1c1c2e] font-medium"
                    />
                  </div>
                </div>

                <div>
                  <label className="block text-[10.5px] sm:text-[11.5px] font-semibold tracking-[0.06em] uppercase text-[#1c1c2e]/45 mb-1 sm:mb-1.5">
                    Email
                  </label>
                  <div className="relative">
                    <Mail className="w-4 h-4 text-[#1c1c2e]/45 absolute left-3.5 top-3 z-10" />
                    <input
                      type="email"
                      value={customerEmail}
                      onChange={(e) => setCustomerEmail(e.target.value)}
                      placeholder="an.nguyen@gmail.com"
                      className="w-full pl-9 sm:pl-10 pr-3 sm:pr-3.5 py-2.5 sm:py-3 liquid-glass-input text-xs sm:text-sm md:text-[14.5px] text-[#1c1c2e] font-medium"
                    />
                  </div>
                </div>
              </div>
            </div>
          </section>

          {/* Cart Products List */}
          <section className="flex flex-col">
            <div className="flex items-center justify-between mb-3.5 sm:mb-5 gap-3">
              <h1 className="text-base sm:text-lg md:text-[20px] font-bold tracking-[0.04em] uppercase text-[#1c1c2e] drop-shadow-[0_1px_2px_rgba(255,255,255,0.5)] m-0">
                Sản phẩm trong đơn
              </h1>
              <button
                type="button"
                onClick={handleAddItem}
                className="px-2.5 sm:px-3.5 py-1 sm:py-1.5 rounded-full bg-white/60 backdrop-blur-md border border-white/80 text-[11px] sm:text-xs font-bold flex items-center gap-1 cursor-pointer text-[#1c1c2e] hover:text-[#0a84ff] hover:bg-white/80 transition-colors shadow-xs shrink-0 whitespace-nowrap"
              >
                <Plus className="w-3.5 h-3.5 sm:w-4 sm:h-4" />
                <span>Thêm dòng</span>
              </button>
            </div>

            {loadingCatalog ? (
              <div className="py-8 sm:py-12 text-center text-xs sm:text-sm text-[#1c1c2e]/70 font-medium liquid-glass-card rounded-2xl sm:rounded-[24px]">Đang tải danh mục sản phẩm & menu...</div>
            ) : items.length === 0 ? (
              <div className="py-8 sm:py-12 text-center text-xs sm:text-sm text-[#1c1c2e]/70 font-medium liquid-glass-card rounded-2xl sm:rounded-[24px]">Chưa có dòng hàng nào. Hãy bấm "Thêm dòng".</div>
            ) : (
              <div className="flex flex-col gap-3.5 sm:gap-4.5">
                {items.map((item, index) => {
                  const lineTotal = item.qty * item.unit_price * (1 - item.discount_percent / 100);

                  return (
                    <div
                      key={item.id}
                      className="liquid-glass-card p-4 sm:p-5 relative"
                      style={{ zIndex: items.length - index }}
                    >
                      {/* Row 1: Item Selection */}
                      <div className="flex flex-col sm:flex-row gap-2.5 sm:gap-3 mb-3 sm:mb-4">
                        <div className="relative shrink-0 sm:w-[130px]">
                          <LiquidGlassSelect
                            value={item.item_type}
                            onChange={(val) => handleItemTypeChange(item.id!, val as ItemType)}
                            allowInput={false}
                            options={[
                              { value: 'cafe', label: 'Cà phê' },
                              { value: 'merch', label: 'Merch' }
                            ]}
                          />
                        </div>

                        <div className="relative flex-1">
                          {item.item_type === 'merch' ? (
                            <LiquidGlassSelect
                              value={item.item_code}
                              onChange={(val) => handleItemCodeChange(item.id!, val, 'merch')}
                              options={products.map(p => ({
                                value: p.sku,
                                label: `[${p.sku}] ${p.name} ${p.variant ? `(${p.variant})` : ''} - ${formatVND(p.price)}`,
                                sku: p.sku,
                                name: p.name
                              }))}
                              placeholder="Nhập mã SKU hoặc tên sản phẩm..."
                              allowInput={true}
                            />
                          ) : (
                            <LiquidGlassSelect
                              value={item.item_code}
                              onChange={(val) => handleItemCodeChange(item.id!, val, 'cafe')}
                              options={coffeeMenu.map(c => ({
                                value: c.name,
                                label: `${c.name} - ${formatVND(c.price)}`,
                                sku: c.name,
                                name: c.name
                              }))}
                              placeholder="Nhập tên đồ uống..."
                              allowInput={true}
                            />
                          )}
                        </div>
                      </div>

                      {/* Row 2: Quantity, Discount %, Unit price, Line total & Delete */}
                      <div className="flex flex-wrap sm:flex-nowrap items-end justify-between gap-3 sm:gap-4 pt-2 border-t border-white/40">
                        {/* Left Controls: SL & GIẢM % */}
                        <div className="flex items-end gap-2.5 sm:gap-3">
                          <div>
                            <label className="block text-[10.5px] sm:text-[11.5px] font-semibold tracking-[0.06em] uppercase text-[#1c1c2e]/45 mb-1 h-4 flex items-center">
                              SL
                            </label>
                            <div className="h-9 flex items-center gap-1.5 sm:gap-2 bg-white/32 border border-white/55 rounded-full px-2">
                              <button
                                type="button"
                                onClick={() => handleQuantityChange(item.id!, item.qty - 1)}
                                className="w-6 h-6 sm:w-6.5 sm:h-6.5 rounded-full border border-white/60 bg-white/55 flex items-center justify-center cursor-pointer text-sm font-semibold text-[#1c1c2e]/70 hover:bg-white/85 active:scale-90 transition-all"
                              >
                                −
                              </button>
                              <span className="min-w-[18px] text-center text-xs sm:text-sm font-bold font-mono">{item.qty}</span>
                              <button
                                type="button"
                                onClick={() => handleQuantityChange(item.id!, item.qty + 1)}
                                className="w-6 h-6 sm:w-6.5 sm:h-6.5 rounded-full border border-white/60 bg-white/55 flex items-center justify-center cursor-pointer text-sm font-semibold text-[#1c1c2e]/70 hover:bg-white/85 active:scale-90 transition-all"
                              >
                                +
                              </button>
                            </div>
                          </div>

                          <div>
                            <label className="block text-[10.5px] sm:text-[11.5px] font-semibold tracking-[0.06em] uppercase text-[#1c1c2e]/45 mb-1 h-4 flex items-center">
                              Giảm %
                            </label>
                            <input
                              type="number"
                              min={0}
                              max={100}
                              value={item.discount_percent}
                              onChange={(e) => handleDiscountChange(item.id!, Number(e.target.value))}
                              className="w-14 sm:w-16 h-9 liquid-glass-input px-2 text-center text-xs sm:text-sm font-bold font-mono rounded-xl"
                            />
                          </div>
                        </div>

                        {/* Right Controls: Thành tiền & Delete Button */}
                        <div className="flex items-end gap-3 sm:gap-4 ml-auto">
                          <div className="text-right">
                            <label className="block text-[10.5px] sm:text-[11.5px] font-semibold tracking-[0.06em] uppercase text-[#1c1c2e]/45 mb-1 h-4 flex items-center justify-end">
                              Thành tiền
                            </label>
                            <div className="h-9 flex items-center justify-end">
                              <span className="text-sm sm:text-base md:text-lg font-bold font-mono text-[#1c1c2e]">
                                {formatVND(lineTotal)}
                              </span>
                            </div>
                          </div>

                          <div>
                            <div className="h-4 mb-1" />
                            <div className="h-9 flex items-center justify-center">
                              <button
                                type="button"
                                onClick={() => handleRemoveItem(item.id!)}
                                className="w-9 h-9 rounded-full border border-white/55 bg-white/28 flex items-center justify-center cursor-pointer text-[#1c1c2e]/45 hover:bg-[#ff3b30]/14 hover:border-[#ff3b30]/35 hover:text-[#ff3b30] transition-all shrink-0"
                                title="Xoá dòng này"
                              >
                                <Trash2 className="w-4 h-4" />
                              </button>
                            </div>
                          </div>
                        </div>
                      </div>
                    </div>
                  );
                })}
              </div>
            )}
          </section>
        </div>

        {/* Right Column: Payment & Totals Summary Bento Cards */}
        <div className="lg:col-span-5 space-y-4 sm:space-y-6">
          {/* Payment Method Option Card */}
          <section className="liquid-glass-card p-4 sm:p-5 md:p-6">
            <h2 className="text-base sm:text-lg md:text-[20px] font-bold tracking-[0.04em] uppercase text-[#1c1c2e] drop-shadow-[0_1px_2px_rgba(255,255,255,0.5)] m-0 mb-3 sm:mb-4">THANH TOÁN & HÓA ĐƠN</h2>
            
            <div className="space-y-3 sm:space-y-4">
              <div>
                <label className="block text-[10.5px] sm:text-[11.5px] font-semibold tracking-[0.06em] uppercase text-[#1c1c2e]/45 mb-1 sm:mb-1.5">
                  Phương thức thanh toán
                </label>
                <div
                  onMouseLeave={() => setHoveredPm(null)}
                  className="grid grid-cols-3 gap-1 sm:gap-1.5 p-1 bg-white/40 backdrop-blur-md rounded-2xl border border-white/80 shadow-2xs relative"
                >
                  {[
                    { key: 'Cash' as PaymentMethod, label: 'Tiền mặt' },
                    { key: 'Bank transfer' as PaymentMethod, label: 'Chuyển khoản' },
                    { key: 'POS' as PaymentMethod, label: 'Thẻ (POS)' }
                  ].map((pm) => {
                    const isHighlighted = displayedPm === pm.key;

                    return (
                      <button
                        type="button"
                        key={pm.key}
                        onClick={() => setPaymentMethod(pm.key)}
                        onMouseEnter={() => setHoveredPm(pm.key)}
                        className={`relative z-10 py-2 sm:py-2.5 px-1.5 sm:px-2 rounded-xl text-[11px] sm:text-xs font-bold transition-colors duration-200 text-center cursor-pointer select-none ${
                          isHighlighted ? 'text-[#0a84ff]' : 'text-[#1c1c2e]/70 hover:text-[#1c1c2e]'
                        }`}
                      >
                        {isHighlighted && (
                          <motion.div
                            layoutId="payment-tab-pill"
                            transition={{ type: 'spring', stiffness: 450, damping: 32 }}
                            className="absolute inset-0 rounded-xl bg-white border border-white/95 shadow-[0_4px_16px_rgba(0,0,0,0.08),inset_0_1px_1px_rgba(255,255,255,1)] -z-10"
                          />
                        )}
                        <span className="flex items-center justify-center gap-1.5 truncate">
                          {pm.label}
                        </span>
                      </button>
                    );
                  })}
                </div>
              </div>

              {/* VAT Invoice Request Toggle */}
              <div className="flex items-center justify-between p-3 sm:p-3.5 bg-white/40 backdrop-blur-md rounded-2xl border border-white/80">
                <div className="flex flex-col">
                  <span className="text-xs sm:text-sm md:text-[14.5px] font-semibold text-[#1c1c2e]">Yêu cầu xuất hóa đơn VAT</span>
                  <span className="text-[10px] sm:text-[11.5px] text-[#1c1c2e]/60">Ghi chú xuất VAT</span>
                </div>
                <LiquidGlassToggle
                  checked={needInvoice}
                  onChange={setNeedInvoice}
                  ariaLabel="Yêu cầu xuất hóa đơn VAT"
                />
              </div>
            </div>
          </section>

          {/* Liquid Light Glass Summary Actions Block */}
          <section className="liquid-glass-card p-4 sm:p-5 md:p-6">
            <h2 className="text-base sm:text-lg md:text-[20px] font-bold tracking-[0.04em] uppercase text-[#1c1c2e] drop-shadow-[0_1px_2px_rgba(255,255,255,0.5)] m-0 mb-3 sm:mb-4">TỔNG KẾT</h2>

            <div className="space-y-2.5 sm:space-y-3">
              <div className="flex justify-between items-center text-xs sm:text-sm md:text-[14.5px] font-medium text-[#1c1c2e]/80">
                <span>Tạm tính ({items.reduce((s, i) => s + i.qty, 0)} món)</span>
                <span className="font-mono font-semibold">{formatVND(subtotal)}</span>
              </div>
              <div className="flex justify-between items-center text-xs sm:text-sm md:text-[14.5px] font-medium text-[#1c1c2e]/80">
                <span>Giảm giá dòng hàng</span>
                <span className="font-mono font-semibold text-[#34c759]">
                  {totalDiscount > 0 ? `- ${formatVND(totalDiscount)}` : '0 đ'}
                </span>
              </div>

              <div className="h-[1px] w-full bg-gradient-to-r from-transparent via-[#1c1c2e]/10 to-transparent my-2 sm:my-3" />

              <div className="flex justify-between items-end">
                <span className="block text-[10.5px] sm:text-[11.5px] font-semibold tracking-[0.06em] uppercase text-[#1c1c2e]/45 mb-1">Tổng thanh toán</span>
                <span className="text-2xl sm:text-3xl md:text-4xl font-bold font-mono tracking-tight text-[#1c1c2e]">
                  {formatVND(grandTotal)}
                </span>
              </div>
            </div>

            <button
              type="submit"
              disabled={isSubmitting}
              className="w-full mt-4 sm:mt-6 py-3 sm:py-3.5 rounded-full bg-white/60 backdrop-blur-md border border-white/80 text-xs sm:text-sm md:text-[15px] font-bold flex items-center justify-center gap-2 cursor-pointer text-[#1c1c2e] hover:text-[#0a84ff] hover:bg-white/80 transition-colors shadow-sm disabled:opacity-50 disabled:cursor-not-allowed"
            >
              {isSubmitting ? (
                <span>Đang xử lý đơn hàng...</span>
              ) : (
                <span>XÁC NHẬN & LƯU ĐƠN</span>
              )}
            </button>
          </section>
        </div>
      </form>

      {/* Confirmation Summary Modal after saving order */}
      {savedSuccessOrder && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-[#1c1c2e]/30 backdrop-blur-md">
          <div className="liquid-glass-modal w-full max-w-md rounded-3xl p-6 relative animate-in fade-in zoom-in duration-200">
            <div className="text-center mb-5">
              <div className="w-14 h-14 bg-white/80 backdrop-blur-xl border border-white/95 text-[#1c1c2e] rounded-full flex items-center justify-center mx-auto mb-3 shadow-md">
                <CheckCircle2 className="w-8 h-8 text-[#1c1c2e]" />
              </div>
              <h3 className="text-xl font-bold text-[#1c1c2e]">Tạo đơn thành công!</h3>
              <p className="text-xs text-[#1c1c2e]/60 mt-0.5">Đơn hàng đã ghi nhận vào cơ sở dữ liệu Supabase</p>
            </div>

            <div className="p-4 bg-white/50 backdrop-blur-md rounded-2xl border border-white/80 space-y-2 text-xs text-[#1c1c2e]/70 mb-6 shadow-xs">
              <div className="flex justify-between pb-2 border-b border-slate-200/60 font-mono">
                <span className="text-[#1c1c2e]/50">Mã đơn:</span>
                <span className="font-semibold text-[#1c1c2e]">{savedSuccessOrder.order_id}</span>
              </div>
              <div className="flex justify-between">
                <span className="text-[#1c1c2e]/50">Khách hàng:</span>
                <span className="font-bold text-[#1c1c2e]">{savedSuccessOrder.customer_name}</span>
              </div>
              {savedSuccessOrder.customer_phone && (
                <div className="flex justify-between">
                  <span className="text-[#1c1c2e]/50">Số điện thoại:</span>
                  <span>{savedSuccessOrder.customer_phone}</span>
                </div>
              )}
              <div className="flex justify-between">
                <span className="text-[#1c1c2e]/50">Thanh toán:</span>
                <span className="font-bold">
                  {savedSuccessOrder.payment_method === 'Cash'
                    ? 'Tiền mặt'
                    : savedSuccessOrder.payment_method === 'Bank transfer'
                    ? 'Chuyển khoản'
                    : 'Quẹt thẻ POS'}
                </span>
              </div>
              <div className="flex justify-between pt-2 border-t border-slate-200/60 text-sm">
                <span className="font-bold text-[#1c1c2e]">Tổng cộng:</span>
                <span className="font-bold text-[#1c1c2e]">{formatVND(savedSuccessOrder.grandTotal)}</span>
              </div>
            </div>

            <div className="flex flex-col sm:flex-row gap-2.5">
              <button
                type="button"
                onClick={() => {
                  setSavedSuccessOrder(null);
                  setIsFormOpen(false);
                }}
                className="flex-1 py-3 px-4 rounded-full bg-white/60 hover:bg-white/80 border border-white/80 font-bold text-xs text-[#1c1c2e] transition-colors cursor-pointer"
              >
                Trở về
              </button>
              <button
                type="button"
                onClick={() => {
                  initNewOrder();
                  setIsFormOpen(true);
                }}
                className="flex-1 py-3 px-4 rounded-full bg-[#0a84ff] hover:bg-[#0071e3] text-white font-bold text-xs flex items-center justify-center gap-1.5 cursor-pointer shadow-sm transition-colors"
              >
                <Plus className="w-4 h-4" />
                <span>Đơn tiếp theo</span>
              </button>
            </div>
          </div>
        </div>
      )}
        </>
      )}
    </div>
  );
};
