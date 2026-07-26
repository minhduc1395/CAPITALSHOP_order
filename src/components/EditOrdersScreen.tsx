import React, { useState, useEffect } from 'react';
import { Search, History, RefreshCw, Trash2, Save, XCircle, AlertTriangle, ArrowLeft, CheckCircle2, User, Phone, Mail, Plus, Receipt } from 'lucide-react';
import { Order, OrderItemForm, PaymentMethod, ItemType, Product, CoffeeMenuItem } from '../types';
import { fetchRecentOrders, fetchOrderDetails, updateOrder, cancelOrder, fetchProducts, fetchCoffeeMenu } from '../lib/supabase';
import { formatVND, formatDateTimeVN } from '../utils/formatters';
import { LiquidGlassToggle } from './LiquidGlassToggle';
import { LiquidGlassSelect } from './LiquidGlassSelect';

interface EditOrdersScreenProps {
  userId: string | null;
}

export const EditOrdersScreen: React.FC<EditOrdersScreenProps> = ({ userId }) => {
  const [recentOrders, setRecentOrders] = useState<Order[]>([]);
  const [searchQuery, setSearchQuery] = useState<string>('');
  const [loadingOrders, setLoadingOrders] = useState<boolean>(true);

  // Selected Order for editing
  const [selectedOrder, setSelectedOrder] = useState<Order | null>(null);
  const [loadingDetails, setLoadingDetails] = useState<boolean>(false);
  const [showMobileDetail, setShowMobileDetail] = useState<boolean>(false);

  // Edit form states
  const [customerName, setCustomerName] = useState<string>('');
  const [customerPhone, setCustomerPhone] = useState<string>('');
  const [customerEmail, setCustomerEmail] = useState<string>('');
  const [paymentMethod, setPaymentMethod] = useState<PaymentMethod>('Cash');
  const [needInvoice, setNeedInvoice] = useState<boolean>(false);
  const [items, setItems] = useState<OrderItemForm[]>([]);

  // Catalog for item dropdown options
  const [products, setProducts] = useState<Product[]>([]);
  const [coffeeMenu, setCoffeeMenu] = useState<CoffeeMenuItem[]>([]);

  // Action status
  const [isSubmitting, setIsSubmitting] = useState<boolean>(false);
  const [statusMsg, setStatusMsg] = useState<{ type: 'error' | 'success'; text: string } | null>(null);

  // Modal confirmation for cancellation
  const [showCancelConfirm, setShowCancelConfirm] = useState<boolean>(false);

  // Load 20 recent orders & catalog
  const loadData = async () => {
    setLoadingOrders(true);
    const [orders, prods, menu] = await Promise.all([
      fetchRecentOrders(),
      fetchProducts(),
      fetchCoffeeMenu()
    ]);
    setRecentOrders(orders);
    setProducts(prods);
    setCoffeeMenu(menu);
    setLoadingOrders(false);
  };

  useEffect(() => {
    loadData();
  }, []);

  // Filter orders by search query
  const filteredOrders = recentOrders.filter(o => {
    const q = searchQuery.toLowerCase().trim();
    if (!q) return true;
    return (
      o.order_id.toLowerCase().includes(q) ||
      (o.customer_name && o.customer_name.toLowerCase().includes(q)) ||
      (o.customer_phone && o.customer_phone.includes(q))
    );
  });

  // Load details of an order into edit form
  const handleSelectOrder = async (orderId: string) => {
    setLoadingDetails(true);
    setStatusMsg(null);
    const details = await fetchOrderDetails(orderId);
    setLoadingDetails(false);

    if (!details) {
      setStatusMsg({ type: 'error', text: 'Không tìm thấy chi tiết đơn hàng này' });
      return;
    }

    setShowMobileDetail(true);
    const { order, items: rawItems } = details;
    setSelectedOrder(order);
    setCustomerName(order.customer_name || '');
    setCustomerPhone(order.customer_phone || '');
    setCustomerEmail(order.customer_email || '');
    setPaymentMethod(order.payment_method || 'Cash');
    setNeedInvoice(order.need_invoice || false);

    // Map raw DB items to form state
    const mappedItems: OrderItemForm[] = rawItems.map((it, idx) => ({
      id: String(it.id || idx + 1),
      item_type: it.item_type,
      item_code: it.item_code,
      name: it.item_code,
      qty: it.qty,
      unit_price: Number(it.unit_price),
      discount_percent: Number(it.discount_percent)
    }));

    setItems(mappedItems);
  };

  // Add line item
  const handleAddItem = () => {
    const newId = String(Date.now() + Math.random());
    setItems(prev => [
      ...prev,
      {
        id: newId,
        item_type: 'cafe',
        item_code: '',
        name: '',
        qty: 1,
        unit_price: 0,
        discount_percent: 0
      }
    ]);
  };

  // Item field changes
  const handleRemoveItem = (id: string) => {
    setItems(prev => prev.filter(i => i.id !== id));
  };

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

  const handleItemCodeChange = (id: string, newCode: string, itemType: ItemType) => {
    setItems(prev =>
      prev.map(item => {
        if (item.id !== id) return item;
        if (itemType === 'cafe') {
          const found = coffeeMenu.find(
            c => c.name.toLowerCase() === newCode.toLowerCase() || c.name === newCode
          );
          return {
            ...item,
            item_code: found ? found.name : newCode,
            name: found ? found.name : newCode,
            unit_price: found ? found.price : item.unit_price
          };
        } else {
          const found = products.find(
            p => p.sku.toLowerCase() === newCode.toLowerCase() ||
                 p.name.toLowerCase() === newCode.toLowerCase() ||
                 p.sku === newCode ||
                 p.name === newCode
          );
          return {
            ...item,
            item_code: found ? found.sku : newCode,
            name: found ? found.name : newCode,
            variant: found ? found.variant || undefined : undefined,
            unit_price: found ? found.price : item.unit_price
          };
        }
      })
    );
  };

  // Calculations
  const subtotal = items.reduce((acc, item) => acc + item.qty * item.unit_price, 0);
  const totalDiscount = items.reduce(
    (acc, item) => acc + item.qty * item.unit_price * (item.discount_percent / 100),
    0
  );
  const grandTotal = subtotal - totalDiscount;

  // Save changes handler
  const handleSaveChanges = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!selectedOrder) return;
    setStatusMsg(null);

    if (!customerName.trim()) {
      setStatusMsg({ type: 'error', text: 'Vui lòng nhập Tên khách hàng' });
      return;
    }

    setIsSubmitting(true);

    try {
      const orderUpdate = {
        customer_name: customerName.trim(),
        customer_phone: customerPhone.trim() || null,
        customer_email: customerEmail.trim() || null,
        payment_method: paymentMethod,
        need_invoice: needInvoice,
        status: 'Active' as const
      };

      const updatedItems = items.map(it => ({
        order_id: selectedOrder.order_id,
        item_type: it.item_type,
        item_code: it.item_code,
        qty: it.qty,
        unit_price: it.unit_price,
        discount_percent: it.discount_percent
      }));

      const res = await updateOrder(selectedOrder.order_id, orderUpdate, updatedItems);

      if (!res.success) {
        setStatusMsg({ type: 'error', text: res.message || 'Lỗi cập nhật đơn' });
      } else {
        setStatusMsg({ type: 'success', text: 'Cập nhật thay đổi đơn hàng thành công! Đơn đã kích hoạt Active.' });
        loadData();
        // Refresh selected order
        handleSelectOrder(selectedOrder.order_id);
      }
    } catch (err: any) {
      setStatusMsg({ type: 'error', text: err?.message || 'Có lỗi xảy ra' });
    } finally {
      setIsSubmitting(false);
    }
  };

  // Cancel order handler
  const handleCancelOrder = async () => {
    if (!selectedOrder) return;
    setIsSubmitting(true);
    setShowCancelConfirm(false);

    try {
      const res = await cancelOrder(selectedOrder.order_id);
      if (!res.success) {
        setStatusMsg({ type: 'error', text: res.message || 'Huỷ đơn thất bại' });
      } else {
        setStatusMsg({ type: 'success', text: `Đã huỷ đơn hàng ${selectedOrder.order_id}` });
        loadData();
        handleSelectOrder(selectedOrder.order_id);
      }
    } catch (err: any) {
      setStatusMsg({ type: 'error', text: err?.message || 'Có lỗi khi huỷ đơn' });
    } finally {
      setIsSubmitting(false);
    }
  };

  return (
    <div className="max-w-6xl mx-auto pb-28">
      {/* Title Banner */}
      <div className="mb-4 sm:mb-6 flex items-center justify-between liquid-glass-card p-4 sm:p-5 md:p-6">
        <div>
          <h1 className="text-base sm:text-lg md:text-[20px] font-bold tracking-[0.04em] uppercase text-[#1c1c2e] drop-shadow-[0_1px_2px_rgba(255,255,255,0.5)] m-0">
            Danh Sách & Quản Lý Đơn Hàng
          </h1>
          <p className="text-[10.5px] sm:text-[11.5px] text-[#1c1c2e]/60 font-medium mt-0.5 sm:mt-1">
            Tra cứu các đơn hàng đã tạo, chỉnh sửa sản phẩm hoặc huỷ đơn trực tiếp
          </p>
        </div>
        <button
          onClick={loadData}
          className="w-8 h-8 sm:w-[34px] sm:h-[34px] rounded-full border border-white/55 bg-white/28 flex items-center justify-center cursor-pointer text-[#1c1c2e]/45 hover:bg-white/45 hover:border-white/80 hover:text-[#1c1c2e] transition-all shrink-0"
          title="Tải lại danh sách"
        >
          <RefreshCw className="w-3.5 h-3.5 sm:w-4 sm:h-4" />
        </button>
      </div>

      {statusMsg && (
        <div
          className={`mb-6 p-4 rounded-2xl text-xs font-semibold flex items-center gap-2 border ${
            statusMsg.type === 'success'
              ? 'bg-emerald-50 text-emerald-900 border-emerald-200'
              : 'bg-rose-50 text-rose-800 border-rose-200'
          }`}
        >
          {statusMsg.type === 'success' ? (
            <CheckCircle2 className="w-4 h-4 text-emerald-800 shrink-0" />
          ) : (
            <AlertTriangle className="w-4 h-4 text-rose-600 shrink-0" />
          )}
          <span>{statusMsg.text}</span>
        </div>
      )}

      {/* Main Grid: Order List (Left) / Edit Form (Right) */}
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-4 sm:gap-5">
        {/* Left: Search & Recent Orders List */}
        <div className={`${showMobileDetail ? 'hidden lg:block' : 'block'} lg:col-span-5 space-y-3 sm:space-y-4`}>
          <section className="liquid-glass-card p-3.5 sm:p-5 space-y-2.5 sm:space-y-3">
            <div className="relative">
              <Search className="w-3.5 h-3.5 sm:w-4 sm:h-4 text-[#1c1c2e]/45 absolute left-3 sm:left-3.5 top-2.5 sm:top-3 z-10" />
              <input
                type="text"
                value={searchQuery}
                onChange={(e) => setSearchQuery(e.target.value)}
                placeholder="Tìm mã đơn DH..., Tên, SĐT..."
                className="w-full pl-8 sm:pl-9 pr-3 sm:pr-3.5 py-2 sm:py-2.5 liquid-glass-input text-xs sm:text-sm md:text-[14.5px] text-[#1c1c2e] font-medium"
              />
            </div>

            <div className="flex items-center justify-between p-2 sm:p-2.5 bg-white/40 backdrop-blur-md rounded-xl sm:rounded-[16px] border border-white/80 shadow-2xs mb-1 sm:mb-2">
              <span className="text-[10px] sm:text-[11.5px] font-semibold tracking-[0.06em] uppercase text-[#1c1c2e] px-1">20 ĐƠN GẦN NHẤT</span>
              <span className="bg-white/90 text-[#0a84ff] px-2 sm:px-2.5 py-0.5 rounded-full text-[10px] sm:text-xs font-mono font-bold shadow-2xs border border-white">
                {filteredOrders.length} đơn
              </span>
            </div>

            {loadingOrders ? (
              <div className="py-8 sm:py-12 text-center text-xs text-[#1c1c2e]/50 font-medium">Đang tải lịch sử đơn hàng...</div>
            ) : filteredOrders.length === 0 ? (
              <div className="py-8 sm:py-12 text-center text-xs text-[#1c1c2e]/50 font-medium">Không tìm thấy đơn hàng phù hợp</div>
            ) : (
              <div className="space-y-2 sm:space-y-2.5 max-h-[450px] sm:max-h-[550px] overflow-y-auto pr-1">
                {filteredOrders.map((order) => {
                  const isSelected = selectedOrder?.order_id === order.order_id;
                  const isActive = order.status === 'Active';

                  return (
                    <div
                      key={order.order_id}
                      onClick={() => handleSelectOrder(order.order_id)}
                      className={`p-3 sm:p-3.5 rounded-xl sm:rounded-2xl cursor-pointer border transition-all duration-200 ${
                        isSelected
                          ? 'bg-white/95 backdrop-blur-xl border-[#0a84ff]/40 shadow-[0_6px_20px_rgba(0,122,255,0.12),0_2px_8px_rgba(0,0,0,0.06)] scale-[1.01]'
                          : 'bg-white/40 backdrop-blur-md border-white/80 hover:bg-white/80 hover:border-white/95'
                      }`}
                    >
                      <div className="flex justify-between items-start">
                        <div>
                          <span className={`px-2 sm:px-2.5 py-0.5 rounded-full text-[9px] sm:text-[10px] font-mono font-bold shadow-2xs border ${
                            isSelected 
                              ? 'bg-white text-[#0a84ff] border-[#0a84ff]/30' 
                              : 'bg-white/80 text-[#1c1c2e] border-white/95'
                          }`}>
                            {order.order_id}
                          </span>
                          <h3 className={`font-bold text-xs sm:text-sm mt-1.5 sm:mt-2.5 transition-colors ${
                            isSelected ? 'text-[#0a84ff]' : 'text-[#1c1c2e]'
                          }`}>
                            {order.customer_name || 'Khách vãng lai'}
                          </h3>
                        </div>
                        <span
                          className={`px-2 sm:px-2.5 py-0.5 rounded-full text-[9px] sm:text-[10px] font-bold uppercase ${
                            isActive
                              ? 'bg-emerald-500/15 text-emerald-950 border border-emerald-300/80 shadow-2xs'
                              : 'bg-[#1c1c2e]/20/60 text-[#1c1c2e]/60 border border-[#1c1c2e]/30/60'
                          }`}
                        >
                          {isActive ? 'Active' : 'Cancelled'}
                        </span>
                      </div>

                      <div className="flex justify-between items-center mt-2 sm:mt-2.5 pt-2 border-t border-white/60 text-[10px] sm:text-[11px]">
                        <span className="text-[#1c1c2e]/50 font-mono font-medium">{formatDateTimeVN(order.order_date)}</span>
                        <span className={`font-bold font-mono transition-colors ${
                          isSelected ? 'text-[#0a84ff]' : 'text-[#1c1c2e]'
                        }`}>
                          {formatVND(order.total_amount)}
                        </span>
                      </div>
                    </div>
                  );
                })}
              </div>
            )}
          </section>
        </div>

        {/* Right: Selected Order Detail & Edit Form */}
        <div className={`${!showMobileDetail ? 'hidden lg:block' : 'block'} lg:col-span-7 space-y-4 sm:space-y-6`}>
          {/* Mobile Back Button */}
          {showMobileDetail && (
            <div className="lg:hidden mb-2">
              <button
                type="button"
                onClick={() => setShowMobileDetail(false)}
                className="inline-flex items-center gap-1.5 px-3.5 py-2 rounded-full bg-white/70 hover:bg-white/90 backdrop-blur-md border border-white/80 text-xs font-bold text-[#1c1c2e] active:scale-95 transition-all shadow-xs cursor-pointer"
              >
                <ArrowLeft className="w-4 h-4 text-[#0a84ff]" />
                <span>Quay lại danh sách đơn</span>
              </button>
            </div>
          )}

          {!selectedOrder ? (
            <div className="liquid-glass-card p-8 sm:p-12 text-center text-[#1c1c2e]/60 text-xs sm:text-[11.5px] shadow-xs">
              <History className="w-8 h-8 sm:w-10 sm:h-10 mx-auto mb-2 text-[#1c1c2e]/20" />
              <p className="font-bold text-[#1c1c2e] text-xs sm:text-sm md:text-[14.5px]">Chọn 1 đơn hàng từ danh sách bên trái</p>
              <p className="mt-1 text-[#1c1c2e]/60">hoặc tìm kiếm mã đơn để chỉnh sửa hoặc huỷ đơn</p>
            </div>
          ) : loadingDetails ? (
            <div className="liquid-glass-card p-8 sm:p-12 text-center text-[#1c1c2e]/60 text-xs sm:text-[11.5px] shadow-xs">
              Đang tải thông tin chi tiết đơn hàng...
            </div>
          ) : (
            <form onSubmit={handleSaveChanges} className="space-y-4 sm:space-y-6">
              {/* Top Banner of Selected Order */}
              <div className="liquid-glass-card p-4 sm:p-5 md:p-6">
                <div className="flex flex-wrap justify-between items-center gap-2 mb-3 sm:mb-4">
                  <div className="flex items-center gap-2 sm:gap-2.5">
                    <div className="p-1.5 sm:p-2 rounded-xl sm:rounded-2xl bg-white/80 border border-white/90 text-[#1c1c2e] shadow-2xs">
                      <Receipt className="w-4 h-4 sm:w-5 sm:h-5 text-[#1c1c2e]" />
                    </div>
                    <div>
                      <h2 className="font-mono text-sm sm:text-base font-bold text-[#1c1c2e]">
                        {selectedOrder.order_id}
                      </h2>
                      <p className="text-[10px] sm:text-[11px] text-[#1c1c2e]/60 font-mono">
                        Thời gian: {formatDateTimeVN(selectedOrder.order_date)}
                      </p>
                    </div>
                  </div>

                  <div>
                    <span
                      className={`px-2 sm:px-2.5 py-0.5 rounded-full text-[9px] sm:text-[10px] font-bold uppercase border ${
                        selectedOrder.status === 'Active'
                          ? 'bg-emerald-500/20 text-emerald-950 border-emerald-300 shadow-sm'
                          : 'bg-[#1c1c2e]/20 text-[#1c1c2e]/60 border-white/30 line-through shadow-sm'
                      }`}
                    >
                      {selectedOrder.status === 'Active' ? 'Active' : 'Cancelled'}
                    </span>
                  </div>
                </div>

                {/* Customer fields */}
                <div className="grid grid-cols-1 sm:grid-cols-2 gap-3 sm:gap-4 pt-3 border-t border-[#1c1c2e]/10">
                  <div>
                    <label className="block text-[10.5px] sm:text-[11.5px] font-semibold tracking-[0.06em] uppercase text-[#1c1c2e]/45 mb-1 sm:mb-1.5">
                      Tên khách hàng
                    </label>
                    <input
                      type="text"
                      required
                      value={customerName}
                      onChange={(e) => setCustomerName(e.target.value)}
                      className="w-full px-3 sm:px-3.5 py-2 sm:py-2.5 liquid-glass-input text-xs sm:text-sm md:text-[14.5px] font-medium text-[#1c1c2e]"
                    />
                  </div>

                  <div>
                    <label className="block text-[10.5px] sm:text-[11.5px] font-semibold tracking-[0.06em] uppercase text-[#1c1c2e]/45 mb-1 sm:mb-1.5">
                      Số điện thoại
                    </label>
                    <input
                      type="tel"
                      value={customerPhone}
                      onChange={(e) => setCustomerPhone(e.target.value)}
                      className="w-full px-3 sm:px-3.5 py-2 sm:py-2.5 liquid-glass-input text-xs sm:text-sm md:text-[14.5px] font-medium text-[#1c1c2e]"
                    />
                  </div>

                  <div>
                    <label className="block text-[10.5px] sm:text-[11.5px] font-semibold tracking-[0.06em] uppercase text-[#1c1c2e]/45 mb-1 sm:mb-1.5">
                      Thanh toán
                    </label>
                    <LiquidGlassSelect
                      value={paymentMethod}
                      onChange={(val) => setPaymentMethod(val as PaymentMethod)}
                      options={[
                        { value: 'Cash', label: 'Tiền mặt (Cash)' },
                        { value: 'Bank transfer', label: 'Chuyển khoản (Bank transfer)' },
                        { value: 'POS', label: 'Quẹt thẻ POS' }
                      ]}
                    />
                  </div>

                  <div className="flex items-center justify-between pt-2 sm:pt-3">
                    <span className="text-xs sm:text-sm md:text-[14.5px] font-semibold text-[#1c1c2e]">Xuất hoá đơn (VAT)</span>
                    <LiquidGlassToggle
                      checked={needInvoice}
                      onChange={setNeedInvoice}
                      ariaLabel="Xuất hóa đơn VAT"
                    />
                  </div>
                </div>
              </div>

              {/* Order Items Table / List */}
              <div className="liquid-glass-card p-4 sm:p-5 md:p-6">
                <div className="flex items-center justify-between mb-3 sm:mb-4">
                  <h3 className="text-base sm:text-lg md:text-[20px] font-bold tracking-[0.04em] uppercase text-[#1c1c2e] drop-shadow-[0_1px_2px_rgba(255,255,255,0.5)] m-0">SẢN PHẨM TRONG ĐƠN</h3>
                  <button
                    type="button"
                    onClick={handleAddItem}
                    className="px-2.5 sm:px-3.5 py-1 sm:py-1.5 rounded-full bg-white/60 backdrop-blur-md border border-white/80 text-[11px] sm:text-xs font-bold flex items-center gap-1 cursor-pointer text-[#1c1c2e] hover:text-[#0a84ff] hover:bg-white/80 transition-colors shadow-xs shrink-0 whitespace-nowrap"
                  >
                    <Plus className="w-3.5 h-3.5 sm:w-4 sm:h-4" />
                    <span>Thêm dòng</span>
                  </button>
                </div>

                <div className="space-y-3">
                  {items.map((item, index) => {
                    const lineTotal = item.qty * item.unit_price * (1 - item.discount_percent / 100);

                    return (
                      <div
                        key={item.id}
                        className="p-3 sm:p-3.5 rounded-xl sm:rounded-2xl bg-white/40 backdrop-blur-md border border-white/80 space-y-2 sm:space-y-2.5 relative"
                        style={{ zIndex: items.length - index }}
                      >
                        <div className="grid grid-cols-12 gap-1.5 sm:gap-2 items-center">
                          <div className="col-span-4 relative">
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

                          <div className="col-span-8 relative">
                            {item.item_type === 'merch' ? (
                              <LiquidGlassSelect
                                value={item.item_code}
                                onChange={(val) => handleItemCodeChange(item.id!, val, 'merch')}
                                options={products.map(p => ({
                                  value: p.sku,
                                  label: `[${p.sku}] ${p.name} - ${formatVND(p.price)}`,
                                  sku: p.sku,
                                  name: p.name
                                }))}
                                placeholder="Nhập mã SKU hoặc tên..."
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

                        <div className="grid grid-cols-12 gap-1.5 sm:gap-2 items-end pt-2 border-t border-white/60">
                          <div className="col-span-3">
                            <span className="text-[9.5px] sm:text-[10.5px] text-[#1c1c2e]/45 font-bold uppercase block mb-1 h-4 flex items-center whitespace-nowrap">SL</span>
                            <input
                              type="number"
                              min={1}
                              value={item.qty}
                              onChange={(e) => {
                                const q = Math.max(1, Number(e.target.value));
                                setItems(prev => prev.map(i => (i.id === item.id ? { ...i, qty: q } : i)));
                              }}
                              className="w-full h-8 liquid-glass-input px-1.5 py-0 text-center font-bold font-mono text-xs sm:text-sm text-[#1c1c2e]"
                            />
                          </div>

                          <div className="col-span-3">
                            <span className="text-[9.5px] sm:text-[10.5px] text-[#1c1c2e]/45 font-bold uppercase block mb-1 h-4 flex items-center whitespace-nowrap">Giảm %</span>
                            <input
                              type="number"
                              min={0}
                              max={100}
                              value={item.discount_percent}
                              onChange={(e) => {
                                const d = Math.min(100, Math.max(0, Number(e.target.value)));
                                setItems(prev =>
                                  prev.map(i => (i.id === item.id ? { ...i, discount_percent: d } : i))
                                );
                              }}
                              className="w-full h-8 liquid-glass-input px-1.5 py-0 text-center font-bold font-mono text-xs sm:text-sm text-[#1c1c2e]"
                            />
                          </div>

                          <div className="col-span-5 text-right">
                            <span className="text-[9.5px] sm:text-[10.5px] text-[#1c1c2e]/45 font-bold uppercase block mb-1 h-4 flex items-center justify-end whitespace-nowrap">Thành tiền</span>
                            <div className="h-8 flex items-center justify-end">
                              <span className="font-bold font-mono text-[#1c1c2e] text-[11px] sm:text-xs md:text-sm whitespace-nowrap">{formatVND(lineTotal)}</span>
                            </div>
                          </div>

                          <div className="col-span-1 text-right">
                            <div className="h-4 mb-1" />
                            <div className="h-8 flex items-center justify-end">
                              <button
                                type="button"
                                onClick={() => handleRemoveItem(item.id!)}
                                className="w-7 h-7 rounded-full border border-white/55 bg-white/28 inline-flex items-center justify-center cursor-pointer text-[#1c1c2e]/45 hover:bg-[#ff3b30]/14 hover:border-[#ff3b30]/35 hover:text-[#ff3b30] transition-all shrink-0"
                                title="Xoá"
                              >
                                <Trash2 className="w-3.5 h-3.5" />
                              </button>
                            </div>
                          </div>
                        </div>
                      </div>
                    );
                  })}
                </div>

                {/* Total Summary */}
                <div className="pt-3 sm:pt-4 mt-3 sm:mt-4 border-t border-[#1c1c2e]/10 flex justify-between items-center">
                  <span className="block text-[10.5px] sm:text-[11.5px] font-semibold tracking-[0.06em] uppercase text-[#1c1c2e]/45">Tổng cộng:</span>
                  <span className="text-base sm:text-lg md:text-[20px] font-bold font-mono text-[#1c1c2e]">{formatVND(grandTotal)}</span>
                </div>
              </div>

              {/* Form Action Buttons */}
              <div className="flex flex-col sm:flex-row items-center gap-2.5 sm:gap-3">
                <button
                  type="button"
                  onClick={() => setShowCancelConfirm(true)}
                  disabled={isSubmitting}
                  className="w-full sm:flex-1 py-2.5 sm:py-3.5 rounded-full bg-white/60 backdrop-blur-md border border-white/80 text-xs sm:text-sm md:text-[13.5px] font-bold flex items-center justify-center gap-2 cursor-pointer text-[#1c1c2e] hover:text-[#ff3b30] hover:bg-white/80 transition-colors shadow-sm disabled:opacity-50"
                >
                  <XCircle className="w-4 h-4" />
                  <span>Huỷ đơn hàng này</span>
                </button>

                <button
                  type="submit"
                  disabled={isSubmitting}
                  className="w-full sm:flex-1 py-2.5 sm:py-3.5 rounded-full bg-white/60 backdrop-blur-md border border-white/80 text-xs sm:text-sm md:text-[13.5px] font-bold flex items-center justify-center gap-2 cursor-pointer text-[#1c1c2e] hover:text-[#0a84ff] hover:bg-white/80 transition-colors shadow-sm disabled:opacity-50"
                >
                  <Save className="w-4 h-4" />
                  <span>Lưu thay đổi</span>
                </button>
              </div>
            </form>
          )}
        </div>
      </div>

      {/* Confirmation Modal for Cancelling Order */}
      {showCancelConfirm && selectedOrder && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-[#1c1c2e]/30 backdrop-blur-md">
          <div className="liquid-glass-modal w-full max-w-md rounded-3xl p-6 relative animate-in fade-in zoom-in duration-200">
            <div className="w-12 h-12 rounded-2xl bg-white/80 border border-white/95 text-[#1c1c2e] mx-auto flex items-center justify-center mb-3 shadow-2xs">
              <AlertTriangle className="w-6 h-6 text-[#1c1c2e]/80" />
            </div>
            <h3 className="text-base font-bold text-[#1c1c2e]">Xác nhận huỷ đơn hàng?</h3>
            <p className="text-xs text-[#1c1c2e]/60 my-2">
              Mã đơn <strong className="font-mono text-[#1c1c2e]">{selectedOrder.order_id}</strong> sẽ bị chuyển sang trạng thái <span className="font-bold text-[#1c1c2e]">Cancelled</span> và xoá các dòng hàng chi tiết khỏi doanh thu/tồn kho.
            </p>

            <div className="flex gap-3 mt-5">
              <button
                type="button"
                onClick={() => setShowCancelConfirm(false)}
                className="flex-1 py-2.5 liquid-glass-button text-xs font-bold cursor-pointer"
              >
                Trở lại
              </button>
              <button
                type="button"
                onClick={handleCancelOrder}
                className="flex-1 py-2.5 liquid-glass-button-primary text-xs font-bold cursor-pointer"
              >
                Xác nhận Huỷ
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
};
