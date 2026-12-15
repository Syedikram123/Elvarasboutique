import React, { useState, useEffect } from 'react';
import { useApp } from '../context/AppContext';
import { X, PackageCheck, Clock, Truck, CheckCircle2, ChevronRight, ShoppingBag } from 'lucide-react';
import { OrderStatus } from '../types';
import { resolveProductImage } from '../assets/imageAssets';

export const OrderHistoryModal: React.FC = () => {
  const {
    isOrderHistoryOpen,
    setIsOrderHistoryOpen,
    orders,
    currentUser,
    users,
  } = useApp();

  const [selectedOrderId, setSelectedOrderId] = useState<string | null>(null);

  const activeCustomer = currentUser ?? users.find((user) => user.role === 'customer') ?? null;

  const userOrders = activeCustomer?.role === 'admin'
    ? orders
    : activeCustomer
    ? orders.filter((o) => o.userId === activeCustomer.id || o.customerEmail === activeCustomer.email)
    : orders;

  const activeOrder = userOrders.find((o) => o.id === selectedOrderId) || userOrders[0];

  useEffect(() => {
    if (!isOrderHistoryOpen) return;

    if (!userOrders.length) {
      setSelectedOrderId(null);
      return;
    }

    setSelectedOrderId((previousId) => {
      if (previousId && userOrders.some((order) => order.id === previousId)) {
        return previousId;
      }
      return userOrders[0].id;
    });
  }, [isOrderHistoryOpen, userOrders]);

  if (!isOrderHistoryOpen) return null;

  const getStatusBadge = (status: OrderStatus) => {
    switch (status) {
      case 'Delivered':
        return 'text-emerald-800 bg-emerald-50 border-emerald-200';
      case 'Shipped':
        return 'text-blue-800 bg-blue-50 border-blue-200';
      case 'Processing':
        return 'text-amber-800 bg-amber-50 border-amber-200';
      case 'Cancelled':
        return 'text-red-800 bg-red-50 border-red-200';
      default:
        return 'text-stone-800 bg-stone-100 border-stone-200';
    }
  };

  const statusSteps: OrderStatus[] = ['Pending', 'Processing', 'Shipped', 'Delivered'];

  const getStepIndex = (status: OrderStatus) => {
    return statusSteps.indexOf(status);
  };

  return (
    <div className="fixed inset-0 z-50 overflow-y-auto bg-stone-950/60 backdrop-blur-xs flex items-center justify-center p-3 sm:p-6 animate-fadeIn">
      <div className="relative bg-[#FAF8F5] border border-stone-300 w-full max-w-4xl rounded-xl shadow-2xl overflow-hidden my-auto flex flex-col max-h-[90vh]">
        
        {/* Header */}
        <div className="p-5 border-b border-stone-200 bg-white flex items-center justify-between">
          <div>
            <div className="text-[11px] font-medium uppercase tracking-widest text-stone-500">
              Customer Portal · Section 7.1
            </div>
            <h2 className="text-xl font-serif font-medium text-stone-900">
              My Orders &amp; Shipment Tracking
            </h2>
          </div>
          <button
            onClick={() => setIsOrderHistoryOpen(false)}
            className="p-1.5 text-stone-400 hover:text-stone-700 rounded-md hover:bg-stone-100 transition-colors"
          >
            <X className="w-5 h-5" />
          </button>
        </div>

        {/* Content */}
        <div className="flex-1 overflow-y-auto p-6">
          {userOrders.length === 0 ? (
            <div className="text-center py-16">
              <ShoppingBag className="w-12 h-12 text-stone-300 mx-auto mb-3" />
              <h3 className="font-serif text-lg text-stone-900 mb-1">No orders placed yet</h3>
              <p className="text-xs text-stone-500 mb-6 max-w-sm mx-auto">
                Explore our catalog to place your first bespoke boutique order with live inventory sync!
              </p>
              <button
                onClick={() => {
                  setIsOrderHistoryOpen(false);
                }}
                className="px-5 py-2.5 bg-stone-900 text-white text-xs uppercase tracking-wider font-semibold rounded-md hover:bg-stone-800"
              >
                Browse Catalog
              </button>
            </div>
          ) : (
            <div className="grid grid-cols-1 md:grid-cols-12 gap-6">
              
              {/* Left Column: Orders List (5 cols) */}
              <div className="md:col-span-5 space-y-3">
                <div className="text-xs font-semibold uppercase tracking-wider text-stone-500 mb-1">
                  Order History ({userOrders.length})
                </div>
                {userOrders.map((order) => {
                  const isSelected = activeOrder?.id === order.id;
                  return (
                    <div
                      key={order.id}
                      onClick={() => setSelectedOrderId(order.id)}
                      className={`p-3.5 rounded-lg border transition-all cursor-pointer ${
                        isSelected
                          ? 'bg-white border-stone-900 shadow-xs'
                          : 'bg-stone-50 border-stone-200 hover:bg-white hover:border-stone-300'
                      }`}
                    >
                      <div className="flex items-center justify-between mb-1">
                        <span className="text-xs font-semibold text-stone-900">{order.orderNumber}</span>
                        <span className={`text-[11px] px-2 py-0.5 rounded border font-medium ${getStatusBadge(order.orderStatus)}`}>
                          {order.orderStatus}
                        </span>
                      </div>

                      <div className="text-[11px] text-stone-500 mb-2">
                        {new Date(order.createdAt).toLocaleDateString('en-US', {
                          month: 'short',
                          day: 'numeric',
                          year: 'numeric',
                        })}
                        {' · '}
                        <span className="tabular-nums font-semibold text-stone-800">${order.total.toLocaleString()}</span>
                      </div>

                      <div className="text-[11px] text-stone-600 line-clamp-1">
                        {order.items.map((i) => i.name).join(', ')}
                      </div>
                    </div>
                  );
                })}
              </div>

              {/* Right Column: Detailed Tracking & Invoice (7 cols) */}
              {activeOrder && (
                <div className="md:col-span-7 bg-white border border-stone-200 rounded-lg p-5 space-y-5">
                  
                  {/* Order Top Bar */}
                  <div className="flex items-center justify-between pb-3 border-b border-stone-100">
                    <div>
                      <div className="text-xs text-stone-500 font-mono">Invoice #{activeOrder.orderNumber}</div>
                      <div className="text-base font-serif font-medium text-stone-900">
                        Placed on {new Date(activeOrder.createdAt).toLocaleDateString('en-US', {
                          month: 'long',
                          day: 'numeric',
                          year: 'numeric',
                        })}
                      </div>
                    </div>
                    <span className={`text-xs px-2.5 py-1 rounded border font-medium ${getStatusBadge(activeOrder.orderStatus)}`}>
                      {activeOrder.orderStatus}
                    </span>
                  </div>

                  {/* Status Progress Bar */}
                  {activeOrder.orderStatus !== 'Cancelled' && (
                    <div className="bg-stone-50 p-4 rounded-lg border border-stone-200/80">
                      <div className="text-xs font-semibold text-stone-900 mb-3">Shipment Progress</div>
                      <div className="flex items-center justify-between relative">
                        {/* Connecting line */}
                        <div className="absolute left-4 right-4 top-3 h-0.5 bg-stone-200 -z-0" />
                        <div
                          className="absolute left-4 top-3 h-0.5 bg-stone-900 -z-0 transition-all duration-300"
                          style={{
                            width: `${(Math.max(0, getStepIndex(activeOrder.orderStatus)) / 3) * 100}%`,
                          }}
                        />

                        {statusSteps.map((step, idx) => {
                          const currentIdx = getStepIndex(activeOrder.orderStatus);
                          const isDone = idx <= currentIdx;
                          const isCurrent = idx === currentIdx;

                          return (
                            <div key={step} className="flex flex-col items-center relative z-10">
                              <div
                                className={`w-6 h-6 rounded-full flex items-center justify-center text-[10px] font-bold border-2 ${
                                  isDone
                                    ? 'bg-stone-900 text-white border-stone-900'
                                    : 'bg-white text-stone-400 border-stone-300'
                                }`}
                              >
                                {isDone ? '✓' : idx + 1}
                              </div>
                              <span className={`text-[10px] mt-1 font-medium ${isCurrent ? 'text-stone-950 font-bold' : 'text-stone-500'}`}>
                                {step}
                              </span>
                            </div>
                          );
                        })}
                      </div>
                    </div>
                  )}

                  {/* Order Activity Log / Timeline */}
                  <div>
                    <div className="text-xs font-semibold text-stone-900 mb-2">Tracking Timeline</div>
                    <div className="space-y-2 border-l-2 border-stone-200 ml-2 pl-3 text-xs">
                      {activeOrder.timeline.map((event, i) => (
                        <div key={i} className="relative">
                          <div className="font-medium text-stone-900 flex items-center gap-1.5">
                            <span>{event.status}</span>
                            <span className="text-[10px] text-stone-400 font-normal">({event.timestamp})</span>
                          </div>
                          <div className="text-stone-600 text-[11px] mt-0.5">{event.note}</div>
                        </div>
                      ))}
                    </div>
                  </div>

                  {/* Items Ordered */}
                  <div>
                    <div className="text-xs font-semibold text-stone-900 mb-2">Items in Order</div>
                    <div className="space-y-2">
                      {activeOrder.items.map((item, idx) => (
                        <div key={idx} className="flex items-center gap-3 p-2 bg-stone-50 rounded border border-stone-100 text-xs">
                          <img
                            src={resolveProductImage(item.image, item.name)}
                            alt={item.name}
                            referrerPolicy="no-referrer"
                            className="w-10 h-12 object-cover rounded border border-stone-200"
                          />
                          <div className="flex-1 min-w-0">
                            <div className="font-semibold text-stone-900 truncate">{item.name}</div>
                            <div className="text-stone-500 text-[11px]">
                              Size: {item.size} · Color: {item.color} · Qty: {item.quantity}
                            </div>
                          </div>
                          <div className="font-semibold text-stone-900 tabular-nums">
                            ${(item.price * item.quantity).toLocaleString()}
                          </div>
                        </div>
                      ))}
                    </div>
                  </div>

                  {/* Payment & Delivery Summary */}
                  <div className="pt-3 border-t border-stone-100 grid grid-cols-2 gap-4 text-xs">
                    <div>
                      <div className="text-stone-500 text-[11px]">Delivery Address</div>
                      <div className="font-medium text-stone-800 mt-0.5">
                        {activeOrder.deliveryDetails.streetAddress}<br />
                        {activeOrder.deliveryDetails.city}, {activeOrder.deliveryDetails.state} {activeOrder.deliveryDetails.postalCode}
                      </div>
                    </div>
                    <div>
                      <div className="text-stone-500 text-[11px]">Payment Details</div>
                      <div className="font-medium text-stone-800 mt-0.5">
                        {activeOrder.paymentMethod} ({activeOrder.paymentStatus})
                      </div>
                      <div className="text-stone-900 font-bold text-sm mt-1 tabular-nums">
                        Total: ${activeOrder.total.toLocaleString()}
                      </div>
                    </div>
                  </div>

                  {/* Confirmation email details */}
                  <div className="bg-gradient-to-br from-amber-50 via-white to-stone-50 border border-amber-200 rounded-xl p-4 shadow-sm">
                    <div className="flex items-center justify-between pb-3 border-b border-amber-100 mb-3">
                      <div className="text-[10px] uppercase tracking-[0.18em] font-semibold text-amber-900">Order Confirmation</div>
                      <span className={`text-[10px] px-2 py-1 rounded border font-medium ${getStatusBadge(activeOrder.orderStatus)}`}>
                        {activeOrder.orderStatus}
                      </span>
                    </div>

                    <div className="space-y-3 text-[11px] text-stone-700">
                      <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                        <div className="rounded-lg bg-white border border-stone-200 p-2.5">
                          <div className="text-stone-500 mb-1">Recipient</div>
                          <div className="font-semibold text-stone-900">{activeOrder.customerEmail}</div>
                        </div>
                        <div className="rounded-lg bg-white border border-stone-200 p-2.5">
                          <div className="text-stone-500 mb-1">Official Sender</div>
                          <div className="font-semibold text-stone-900">{activeOrder.confirmation?.from || 'concierge@elvaraboutique.com'}</div>
                        </div>
                      </div>

                      <div className="rounded-lg bg-white border border-stone-200 p-2.5">
                        <div className="text-stone-500 mb-1">Subject</div>
                        <div className="font-semibold text-stone-900">
                          {activeOrder.confirmation?.subject || `Your Elvara Boutique order ${activeOrder.orderNumber} is confirmed`}
                        </div>
                      </div>

                      <div className="rounded-lg bg-white border border-stone-200 p-2.5">
                        <div className="text-stone-500 mb-1">Sent</div>
                        <div className="font-medium text-stone-900">
                          {activeOrder.confirmation?.sentAt
                            ? new Date(activeOrder.confirmation.sentAt).toLocaleString('en-US', {
                                month: 'short',
                                day: 'numeric',
                                year: 'numeric',
                                hour: 'numeric',
                                minute: '2-digit',
                              })
                            : new Date(activeOrder.createdAt).toLocaleString('en-US', {
                                month: 'short',
                                day: 'numeric',
                                year: 'numeric',
                                hour: 'numeric',
                                minute: '2-digit',
                              })}
                        </div>
                      </div>

                      <div className="rounded-lg bg-white border border-stone-200 p-2.5">
                        <div className="text-stone-500 mb-1">Invoice Attachment</div>
                        <div className="font-semibold text-stone-900">{activeOrder.confirmation?.invoice?.attachmentName || `elvara_invoice_${activeOrder.orderNumber}.pdf`}</div>
                        <div className="text-[10px] text-stone-500 mt-1">Invoice #: {activeOrder.confirmation?.invoice?.invoiceNumber || `INV-${activeOrder.orderNumber}`}</div>
                      </div>

                      <div className="rounded-lg bg-white border border-stone-200 p-2.5">
                        <div className="text-stone-500 mb-1">Bill Summary</div>
                        <div className="space-y-1 text-stone-700">
                          <div className="flex justify-between"><span>Subtotal</span><span className="font-medium text-stone-900">${(activeOrder.confirmation?.invoice?.subtotal ?? activeOrder.subtotal).toLocaleString()}</span></div>
                          <div className="flex justify-between"><span>Shipping</span><span className="font-medium text-stone-900">${(activeOrder.confirmation?.invoice?.shippingFee ?? activeOrder.shippingFee).toLocaleString()}</span></div>
                          <div className="flex justify-between"><span>Tax</span><span className="font-medium text-stone-900">${(activeOrder.confirmation?.invoice?.tax ?? activeOrder.tax).toLocaleString()}</span></div>
                          <div className="flex justify-between border-t border-stone-200 pt-1"><span>Total</span><span className="font-semibold text-stone-900">${(activeOrder.confirmation?.invoice?.total ?? activeOrder.total).toLocaleString()}</span></div>
                        </div>
                      </div>
                    </div>
                  </div>

                </div>
              )}

            </div>
          )}
        </div>

      </div>
    </div>
  );
};
