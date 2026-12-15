import React, { useState } from 'react';
import { useApp } from '../context/AppContext';
import { Order, PaymentMethod } from '../types';
import { X, CheckCircle2, ShieldCheck, Truck, CreditCard, Banknote, Smartphone, Building2 } from 'lucide-react';

const buildUpiQrMatrix = (value: string, size = 21) => {
  const matrix = Array.from({ length: size }, () => Array(size).fill(0));

  const drawFinder = (startX: number, startY: number) => {
    for (let y = 0; y < 7; y += 1) {
      for (let x = 0; x < 7; x += 1) {
        const isBorder = x === 0 || y === 0 || x === 6 || y === 6;
        const isCenter = x >= 2 && x <= 4 && y >= 2 && y <= 4;
        matrix[startY + y][startX + x] = isBorder || isCenter ? 1 : 0;
      }
    }
  };

  drawFinder(0, 0);
  drawFinder(size - 7, 0);
  drawFinder(0, size - 7);

  const seed = Array.from(value || 'elvara@upi').reduce((acc, char) => acc + char.charCodeAt(0), 0);

  for (let row = 0; row < size; row += 1) {
    for (let col = 0; col < size; col += 1) {
      const isReserved =
        (col < 7 && row < 7) ||
        (col >= size - 7 && row < 7) ||
        (col < 7 && row >= size - 7);

      if (!isReserved) {
        const dark = ((seed + row * 17 + col * 13 + row * col) % 7) < 3;
        matrix[row][col] = dark ? 1 : 0;
      }
    }
  }

  return matrix;
};

export const CheckoutModal: React.FC = () => {
  const {
    isCheckoutOpen,
    setIsCheckoutOpen,
    cart,
    cartSubtotal,
    currentUser,
    placeOrder,
    setIsOrderHistoryOpen,
  } = useApp();

  const [formData, setFormData] = useState({
    fullName: currentUser?.name || 'Aria Montgomery',
    email: currentUser?.email || 'aria.m@example.com',
    phone: currentUser?.phone || '+1 (555) 872-4190',
    streetAddress: currentUser?.address || '742 Evergreen Terrace, Apt 4B',
    city: currentUser?.city || 'San Francisco',
    state: 'CA',
    postalCode: currentUser?.postalCode || '94107',
    deliveryNotes: 'Please ring the bell or leave with building concierge.',
    upiId: currentUser?.email ? currentUser.email.split('@')[0] + '@upi' : 'aria@upi',
    bankName: 'HDFC Bank',
  });

  React.useEffect(() => {
    if (!isCheckoutOpen) return;
    setFormData({
      fullName: currentUser?.name || 'Aria Montgomery',
      email: currentUser?.email || 'aria.m@example.com',
      phone: currentUser?.phone || '+1 (555) 872-4190',
      streetAddress: currentUser?.address || '742 Evergreen Terrace, Apt 4B',
      city: currentUser?.city || 'San Francisco',
      state: 'CA',
      postalCode: currentUser?.postalCode || '94107',
      deliveryNotes: 'Please ring the bell or leave with building concierge.',
      upiId: currentUser?.email ? currentUser.email.split('@')[0] + '@upi' : 'aria@upi',
      bankName: 'HDFC Bank',
    });
  }, [currentUser, isCheckoutOpen]);

  const [paymentMethod, setPaymentMethod] = useState<PaymentMethod>('Cash on Delivery');
  const [confirmedOrder, setConfirmedOrder] = useState<Order | null>(null);
  const [isSubmitting, setIsSubmitting] = useState(false);

  if (!isCheckoutOpen) return null;

  const shippingFee = cartSubtotal >= 200 ? 0 : 15;
  const tax = Math.round(cartSubtotal * 0.08 * 100) / 100;
  const grandTotal = Math.round((cartSubtotal + shippingFee + tax) * 100) / 100;
  const upiQrMatrix = buildUpiQrMatrix(formData.upiId || 'elvara@upi');

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();

    if (cart.length === 0) {
      setIsCheckoutOpen(false);
      return;
    }

    setIsSubmitting(true);

    try {
      const order = await placeOrder({
        deliveryDetails: {
          fullName: formData.fullName,
          email: formData.email,
          phone: formData.phone,
          streetAddress: formData.streetAddress,
          city: formData.city,
          state: formData.state,
          postalCode: formData.postalCode,
          deliveryNotes: formData.deliveryNotes,
        },
        paymentMethod,
        paymentDetails:
          paymentMethod === 'UPI'
            ? { upiId: formData.upiId }
            : paymentMethod === 'NetBanking'
              ? { bankName: formData.bankName }
              : undefined,
      });

      setConfirmedOrder(order);
    } catch (error) {
      console.error('Checkout failed:', error);
    } finally {
      setIsSubmitting(false);
    }
  };

  const handleFinishAndTrack = () => {
    setConfirmedOrder(null);
    setIsCheckoutOpen(false);
    setIsOrderHistoryOpen(true);
  };

  return (
    <div className="fixed inset-0 z-50 overflow-y-auto bg-stone-950/60 backdrop-blur-xs flex items-center justify-center p-3 sm:p-6 animate-fadeIn">
      <div className="relative bg-[#FAF8F5] border border-stone-300 w-full max-w-3xl rounded-xl shadow-2xl overflow-hidden my-auto">
        
        {/* Header */}
        <div className="p-5 border-b border-stone-200 bg-white flex items-center justify-between">
          <div>
            <div className="text-[11px] font-medium uppercase tracking-widest text-stone-500">
              Boutique Order Processing
            </div>
            <h2 className="text-xl font-serif font-medium text-stone-900">
              {confirmedOrder ? 'Order Confirmed' : 'Checkout & Delivery'}
            </h2>
          </div>
          <button
            onClick={() => {
              if (confirmedOrder) {
                setConfirmedOrder(null);
              }
              setIsCheckoutOpen(false);
            }}
            className="p-1.5 text-stone-400 hover:text-stone-700 rounded-md hover:bg-stone-100 transition-colors"
          >
            <X className="w-5 h-5" />
          </button>
        </div>

        {/* Confirmation Screen */}
        {confirmedOrder ? (
          <div className="p-8 text-center space-y-6">
            <div className="w-16 h-16 bg-emerald-100 text-emerald-800 rounded-full flex items-center justify-center mx-auto shadow-xs">
              <CheckCircle2 className="w-9 h-9" />
            </div>

            <div>
              <span className="text-xs uppercase tracking-widest text-emerald-800 font-semibold">
                Order Confirmed &amp; In Production
              </span>
              <h3 className="text-2xl font-serif text-stone-900 mt-1 mb-2">
                Thank you for your order, {confirmedOrder.customerName}!
              </h3>
              <p className="text-xs text-stone-600 max-w-md mx-auto">
                Your order <strong className="text-stone-900">{confirmedOrder.orderNumber}</strong> has been registered in the boutique system. Inventory has been automatically decremented in the database.
              </p>
            </div>

            {/* Receipt Summary Box */}
            <div className="max-w-md mx-auto p-4 bg-white border border-stone-200 rounded-lg text-left text-xs space-y-2.5">
              <div className="flex justify-between pb-2 border-b border-stone-100">
                <span className="text-stone-500">Order Number</span>
                <span className="font-semibold text-stone-900">{confirmedOrder.orderNumber}</span>
              </div>
              <div className="flex justify-between pb-2 border-b border-stone-100">
                <span className="text-stone-500">Items Ordered</span>
                <span className="font-medium text-stone-900">
                  {confirmedOrder.items.map((i) => `${i.name} (${i.size}) × ${i.quantity}`).join(', ')}
                </span>
              </div>
              <div className="flex justify-between pb-2 border-b border-stone-100">
                <span className="text-stone-500">Payment Method</span>
                <span className="font-medium text-stone-900">{confirmedOrder.paymentMethod}</span>
              </div>
              <div className="flex justify-between pb-2 border-b border-stone-100">
                <span className="text-stone-500">Delivery Address</span>
                <span className="font-medium text-stone-900 text-right truncate max-w-[220px]">
                  {confirmedOrder.deliveryDetails.streetAddress}, {confirmedOrder.deliveryDetails.city}
                </span>
              </div>
              <div className="flex justify-between pb-2 border-b border-stone-100">
                <span className="text-stone-500">Confirmation Email</span>
                <span className="font-medium text-stone-900 text-right">
                  {confirmedOrder.confirmation?.to || confirmedOrder.customerEmail}
                </span>
              </div>
              <div className="flex justify-between pb-2 border-b border-stone-100">
                <span className="text-stone-500">Sent From</span>
                <span className="font-medium text-stone-900 text-right">
                  {confirmedOrder.confirmation?.from || 'concierge@elvaraboutique.com'}
                </span>
              </div>
              <div className="flex justify-between pt-1 text-sm font-semibold text-stone-900">
                <span>Total Amount</span>
                <span className="tabular-nums">${confirmedOrder.total.toLocaleString()}</span>
              </div>
            </div>

            {/* Actions */}
            <div className="flex flex-wrap items-center justify-center gap-3 pt-2">
              <button
                onClick={handleFinishAndTrack}
                className="px-6 py-2.5 bg-stone-900 text-white text-xs uppercase tracking-wider font-semibold rounded-md hover:bg-stone-800 transition-colors cursor-pointer"
              >
                Track Live Order Progress
              </button>
              <button
                onClick={() => {
                  setConfirmedOrder(null);
                  setIsCheckoutOpen(false);
                }}
                className="px-5 py-2.5 bg-stone-100 text-stone-700 text-xs font-medium rounded-md hover:bg-stone-200 transition-colors cursor-pointer"
              >
                Continue Browsing
              </button>
            </div>
          </div>
        ) : (
          /* Checkout Form */
          <form onSubmit={handleSubmit} className="p-6 max-h-[80vh] overflow-y-auto space-y-6">
            
            {/* Delivery Information */}
            <div>
              <h3 className="text-sm font-semibold uppercase tracking-wider text-stone-800 mb-3 flex items-center gap-2">
                <Truck className="w-4 h-4 text-stone-600" />
                <span>1. Shipping &amp; Delivery Details</span>
              </h3>

              <div className="grid grid-cols-1 sm:grid-cols-2 gap-3 text-xs">
                <div>
                  <label className="block text-stone-600 mb-1 font-medium">Full Name *</label>
                  <input
                    type="text"
                    required
                    value={formData.fullName}
                    onChange={(e) => setFormData({ ...formData, fullName: e.target.value })}
                    className="w-full bg-white border border-stone-300 rounded px-3 py-2 text-stone-800 outline-none focus:border-stone-600"
                    placeholder="e.g. Aria Montgomery"
                  />
                </div>
                <div>
                  <label className="block text-stone-600 mb-1 font-medium">Email Address *</label>
                  <input
                    type="email"
                    required
                    value={formData.email}
                    onChange={(e) => setFormData({ ...formData, email: e.target.value })}
                    className="w-full bg-white border border-stone-300 rounded px-3 py-2 text-stone-800 outline-none focus:border-stone-600"
                    placeholder="aria@example.com"
                  />
                </div>
                <div>
                  <label className="block text-stone-600 mb-1 font-medium">Phone Number *</label>
                  <input
                    type="tel"
                    required
                    value={formData.phone}
                    onChange={(e) => setFormData({ ...formData, phone: e.target.value })}
                    className="w-full bg-white border border-stone-300 rounded px-3 py-2 text-stone-800 outline-none focus:border-stone-600"
                    placeholder="+1 (555) 000-0000"
                  />
                </div>
                <div>
                  <label className="block text-stone-600 mb-1 font-medium">City *</label>
                  <input
                    type="text"
                    required
                    value={formData.city}
                    onChange={(e) => setFormData({ ...formData, city: e.target.value })}
                    className="w-full bg-white border border-stone-300 rounded px-3 py-2 text-stone-800 outline-none focus:border-stone-600"
                    placeholder="San Francisco"
                  />
                </div>
                <div className="sm:col-span-2">
                  <label className="block text-stone-600 mb-1 font-medium">Street Address *</label>
                  <input
                    type="text"
                    required
                    value={formData.streetAddress}
                    onChange={(e) => setFormData({ ...formData, streetAddress: e.target.value })}
                    className="w-full bg-white border border-stone-300 rounded px-3 py-2 text-stone-800 outline-none focus:border-stone-600"
                    placeholder="Apt, Suite, Street name"
                  />
                </div>
                <div>
                  <label className="block text-stone-600 mb-1 font-medium">State / Region</label>
                  <input
                    type="text"
                    value={formData.state}
                    onChange={(e) => setFormData({ ...formData, state: e.target.value })}
                    className="w-full bg-white border border-stone-300 rounded px-3 py-2 text-stone-800 outline-none focus:border-stone-600"
                    placeholder="CA"
                  />
                </div>
                <div>
                  <label className="block text-stone-600 mb-1 font-medium">Postal / ZIP Code *</label>
                  <input
                    type="text"
                    required
                    value={formData.postalCode}
                    onChange={(e) => setFormData({ ...formData, postalCode: e.target.value })}
                    className="w-full bg-white border border-stone-300 rounded px-3 py-2 text-stone-800 outline-none focus:border-stone-600"
                    placeholder="94107"
                  />
                </div>
                <div className="sm:col-span-2">
                  <label className="block text-stone-600 mb-1 font-medium">Special Delivery Instructions</label>
                  <input
                    type="text"
                    value={formData.deliveryNotes}
                    onChange={(e) => setFormData({ ...formData, deliveryNotes: e.target.value })}
                    className="w-full bg-white border border-stone-300 rounded px-3 py-2 text-stone-800 outline-none focus:border-stone-600"
                    placeholder="Gate code, ringing instructions, etc."
                  />
                </div>
              </div>
            </div>

            {/* Payment Method Selection */}
            <div>
              <h3 className="text-sm font-semibold uppercase tracking-wider text-stone-800 mb-3 flex items-center gap-2">
                <CreditCard className="w-4 h-4 text-stone-600" />
                <span>2. Select Payment Method</span>
              </h3>

              <div className="grid grid-cols-1 sm:grid-cols-2 gap-2.5 text-xs">
                {/* Cash on Delivery option (prominently supported) */}
                <label
                  className={`flex items-start gap-3 p-3 rounded-lg border cursor-pointer transition-colors ${
                    paymentMethod === 'Cash on Delivery'
                      ? 'bg-amber-50/50 border-amber-800 text-stone-900 shadow-xs'
                      : 'bg-white border-stone-200 text-stone-700 hover:border-stone-300'
                  }`}
                >
                  <input
                    type="radio"
                    name="payment"
                    checked={paymentMethod === 'Cash on Delivery'}
                    onChange={() => setPaymentMethod('Cash on Delivery')}
                    className="mt-0.5 text-amber-800 focus:ring-amber-800"
                  />
                  <div>
                    <div className="flex items-center gap-1.5 font-semibold text-stone-900">
                      <Banknote className="w-4 h-4 text-amber-800" />
                      <span>Cash on Delivery (COD)</span>
                    </div>
                    <p className="text-[11px] text-stone-500 mt-0.5">
                      Pay upon physical inspection and doorstep delivery.
                    </p>
                  </div>
                </label>

                {/* Credit / Debit Card */}
                <label
                  className={`flex items-start gap-3 p-3 rounded-lg border cursor-pointer transition-colors ${
                    paymentMethod === 'Credit/Debit Card'
                      ? 'bg-amber-50/50 border-amber-800 text-stone-900 shadow-xs'
                      : 'bg-white border-stone-200 text-stone-700 hover:border-stone-300'
                  }`}
                >
                  <input
                    type="radio"
                    name="payment"
                    checked={paymentMethod === 'Credit/Debit Card'}
                    onChange={() => setPaymentMethod('Credit/Debit Card')}
                    className="mt-0.5 text-amber-800 focus:ring-amber-800"
                  />
                  <div>
                    <div className="flex items-center gap-1.5 font-semibold text-stone-900">
                      <CreditCard className="w-4 h-4 text-amber-800" />
                      <span>Credit / Debit Card</span>
                    </div>
                    <p className="text-[11px] text-stone-500 mt-0.5">
                      Visa, Mastercard, Amex with 256-bit SSL encryption.
                    </p>
                  </div>
                </label>

                {/* UPI / Instant Pay */}
                <label
                  className={`flex items-start gap-3 p-3 rounded-lg border cursor-pointer transition-colors ${
                    paymentMethod === 'UPI'
                      ? 'bg-amber-50/50 border-amber-800 text-stone-900 shadow-xs'
                      : 'bg-white border-stone-200 text-stone-700 hover:border-stone-300'
                  }`}
                >
                  <input
                    type="radio"
                    name="payment"
                    checked={paymentMethod === 'UPI'}
                    onChange={() => setPaymentMethod('UPI')}
                    className="mt-0.5 text-amber-800 focus:ring-amber-800"
                  />
                  <div>
                    <div className="flex items-center gap-1.5 font-semibold text-stone-900">
                      <Smartphone className="w-4 h-4 text-amber-800" />
                      <span>UPI / Instant Pay</span>
                    </div>
                    <p className="text-[11px] text-stone-500 mt-0.5">
                      Google Pay, Apple Pay, PhonePe, or BHIM UPI.
                    </p>
                  </div>
                </label>

                {/* NetBanking */}
                <label
                  className={`flex items-start gap-3 p-3 rounded-lg border cursor-pointer transition-colors ${
                    paymentMethod === 'NetBanking'
                      ? 'bg-amber-50/50 border-amber-800 text-stone-900 shadow-xs'
                      : 'bg-white border-stone-200 text-stone-700 hover:border-stone-300'
                  }`}
                >
                  <input
                    type="radio"
                    name="payment"
                    checked={paymentMethod === 'NetBanking'}
                    onChange={() => setPaymentMethod('NetBanking')}
                    className="mt-0.5 text-amber-800 focus:ring-amber-800"
                  />
                  <div>
                    <div className="flex items-center gap-1.5 font-semibold text-stone-900">
                      <Building2 className="w-4 h-4 text-amber-800" />
                      <span>NetBanking Transfer</span>
                    </div>
                    <p className="text-[11px] text-stone-500 mt-0.5">
                      Direct secure bank portal authorization.
                    </p>
                  </div>
                </label>
              </div>

              {paymentMethod === 'UPI' && (
                <div className="mt-4 rounded-lg border border-stone-200 bg-white p-3 space-y-3">
                  <div>
                    <label className="block text-stone-600 mb-1 font-medium">UPI ID</label>
                    <input
                      type="text"
                      required={paymentMethod === 'UPI'}
                      value={formData.upiId}
                      onChange={(e) => setFormData({ ...formData, upiId: e.target.value })}
                      className="w-full bg-stone-50 border border-stone-300 rounded px-3 py-2 text-stone-800 outline-none focus:border-stone-600"
                      placeholder="yourname@upi"
                    />
                  </div>

                  <div className="grid grid-cols-[110px_minmax(0,1fr)] gap-3 items-center rounded-md border border-stone-200 bg-stone-50 p-2">
                    <div className="bg-white border border-stone-200 rounded-md p-1">
                      <svg viewBox="0 0 21 21" className="w-full h-full bg-white" aria-label="UPI payment QR code">
                        {upiQrMatrix.map((row, rowIndex) =>
                          row.map((cell, colIndex) => (
                            <rect
                              key={`${rowIndex}-${colIndex}`}
                              x={colIndex}
                              y={rowIndex}
                              width={1}
                              height={1}
                              fill={cell ? '#111827' : '#ffffff'}
                            />
                          ))
                        )}
                      </svg>
                    </div>
                    <div className="text-[11px] text-stone-600">
                      <p className="font-semibold text-stone-800 mb-1">Scan QR to pay</p>
                      <p>UPI ID: <span className="font-medium text-stone-900 break-all">{formData.upiId || 'yourname@upi'}</span></p>
                      <p className="mt-1">Amount: <span className="font-semibold text-stone-900">₹{grandTotal.toLocaleString()}</span></p>
                    </div>
                  </div>

                  <p className="text-[11px] text-stone-500">
                    You will receive a payment request on this UPI ID before the order is confirmed.
                  </p>
                </div>
              )}

              {paymentMethod === 'NetBanking' && (
                <div className="mt-4 rounded-lg border border-stone-200 bg-white p-3">
                  <label className="block text-stone-600 mb-1 font-medium">Bank Name</label>
                  <input
                    type="text"
                    required={paymentMethod === 'NetBanking'}
                    value={formData.bankName}
                    onChange={(e) => setFormData({ ...formData, bankName: e.target.value })}
                    className="w-full bg-stone-50 border border-stone-300 rounded px-3 py-2 text-stone-800 outline-none focus:border-stone-600"
                    placeholder="HDFC Bank"
                  />
                </div>
              )}
            </div>

            {/* Order Review Box */}
            <div className="p-4 bg-stone-100 rounded-lg text-xs space-y-2">
              <div className="font-semibold text-stone-900 mb-2">Order Summary ({cart.length} items)</div>
              {cart.map((c) => (
                <div key={c.id} className="flex justify-between text-stone-700">
                  <span>{c.product.name} ({c.selectedSize}) × {c.quantity}</span>
                  <span className="font-medium text-stone-900 tabular-nums">${(c.product.price * c.quantity).toLocaleString()}</span>
                </div>
              ))}
              <div className="pt-2 border-t border-stone-200 flex justify-between text-stone-600">
                <span>Subtotal</span>
                <span className="tabular-nums">${cartSubtotal.toLocaleString()}</span>
              </div>
              <div className="flex justify-between text-stone-600">
                <span>Insured Express Shipping</span>
                <span className="tabular-nums">{shippingFee === 0 ? 'COMPLIMENTARY' : `$${shippingFee}`}</span>
              </div>
              <div className="flex justify-between text-stone-600">
                <span>Estimated Sales Tax (8%)</span>
                <span className="tabular-nums">${tax.toLocaleString()}</span>
              </div>
              <div className="flex justify-between text-sm font-semibold text-stone-900 pt-2 border-t border-stone-200">
                <span>Total Amount Due</span>
                <span className="tabular-nums">${grandTotal.toLocaleString()}</span>
              </div>
            </div>

            {/* Submit Button */}
            <button
              type="submit"
              disabled={isSubmitting || cart.length === 0}
              className="w-full py-3.5 bg-stone-900 hover:bg-stone-800 disabled:bg-stone-400 text-white text-xs uppercase tracking-wider font-semibold rounded-md transition-colors flex items-center justify-center gap-2 shadow-xs cursor-pointer"
            >
              <ShieldCheck className="w-4 h-4" />
              <span>{isSubmitting ? 'Recording Order in Boutique Database...' : `Confirm Order · $${grandTotal.toLocaleString()}`}</span>
            </button>

          </form>
        )}

      </div>
    </div>
  );
};
