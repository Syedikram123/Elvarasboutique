import React from 'react';
import { useApp } from '../context/AppContext';
import { X, Trash2, ArrowRight, ShoppingBag, ShieldCheck, Truck } from 'lucide-react';
import { resolveProductImage } from '../assets/imageAssets';

export const CartDrawer: React.FC = () => {
  const {
    cart,
    isCartOpen,
    setIsCartOpen,
    updateCartQuantity,
    removeFromCart,
    cartSubtotal,
    setIsCheckoutOpen,
  } = useApp();

  if (!isCartOpen) return null;

  const freeShippingThreshold = 200;
  const remainingForFreeShipping = Math.max(0, freeShippingThreshold - cartSubtotal);
  const progressPercent = Math.min(100, Math.round((cartSubtotal / freeShippingThreshold) * 100));

  const handleProceedToCheckout = () => {
    if (cart.length === 0) {
      setIsCartOpen(false);
      return;
    }
    setIsCartOpen(false);
    setIsCheckoutOpen(true);
  };

  return (
    <div className="fixed inset-0 z-50 overflow-hidden bg-stone-950/50 backdrop-blur-xs flex justify-end animate-fadeIn">
      <div className="relative w-full max-w-md bg-[#FAF8F5] border-l border-stone-200 shadow-2xl flex flex-col h-full">
        
        {/* Header */}
        <div className="p-5 border-b border-stone-200 flex items-center justify-between bg-white">
          <div className="flex items-center gap-2">
            <ShoppingBag className="w-5 h-5 text-stone-900" />
            <h2 className="text-lg font-serif font-medium text-stone-900">Your Shopping Bag</h2>
            <span className="text-xs text-stone-500 tabular-nums font-sans">
              ({cart.length} item{cart.length === 1 ? '' : 's'})
            </span>
          </div>
          <button
            onClick={() => setIsCartOpen(false)}
            className="p-1.5 text-stone-500 hover:text-stone-900 rounded-md hover:bg-stone-100 transition-colors cursor-pointer"
            aria-label="Close bag"
          >
            <X className="w-5 h-5" />
          </button>
        </div>

        {/* Free Shipping Progress Indicator */}
        <div className="p-4 bg-amber-50/60 border-b border-amber-100 text-xs">
          {remainingForFreeShipping > 0 ? (
            <div className="space-y-1.5">
              <div className="flex justify-between text-stone-700">
                <span>Add <strong className="text-stone-900 font-semibold tabular-nums">${remainingForFreeShipping.toLocaleString()}</strong> more for complimentary shipping</span>
                <span className="font-semibold text-amber-900 tabular-nums">{progressPercent}%</span>
              </div>
              <div className="w-full bg-amber-200/60 h-1.5 rounded-full overflow-hidden">
                <div
                  className="bg-amber-700 h-full rounded-full transition-all duration-300"
                  style={{ width: `${progressPercent}%` }}
                />
              </div>
            </div>
          ) : (
            <div className="flex items-center gap-2 text-emerald-800 font-medium">
              <Truck className="w-4 h-4 text-emerald-600 shrink-0" />
              <span>You have unlocked Complimentary Insured Delivery!</span>
            </div>
          )}
        </div>

        {/* Cart Items List */}
        <div className="flex-1 overflow-y-auto p-4 space-y-4">
          {cart.length === 0 ? (
            <div className="text-center py-16 px-4">
              <div className="w-16 h-16 mx-auto mb-4 bg-stone-100 rounded-full flex items-center justify-center text-stone-400">
                <ShoppingBag className="w-8 h-8" />
              </div>
              <h3 className="font-serif text-lg text-stone-900 mb-1">Your bag is currently empty</h3>
              <p className="text-xs text-stone-500 mb-6 max-w-xs mx-auto">
                Explore our couture evening gowns, Banarasi sarees, and designer lehenga collections.
              </p>
              <button
                onClick={() => setIsCartOpen(false)}
                className="px-6 py-2.5 bg-stone-900 text-white text-xs uppercase tracking-wider font-semibold rounded-md hover:bg-stone-800 transition-colors"
              >
                Browse Atelier
              </button>
            </div>
          ) : (
            cart.map((item) => (
              <div
                key={item.id}
                className="flex gap-4 p-3 bg-white border border-stone-200 rounded-lg shadow-xs"
              >
                {/* Thumbnail */}
                <div className="w-20 h-24 bg-stone-100 rounded overflow-hidden shrink-0 border border-stone-200">
                  <img
                    src={resolveProductImage(item.product.image, item.product.name, item.product.category)}
                    alt={item.product.name}
                    referrerPolicy="no-referrer"
                    className="w-full h-full object-cover object-center"
                  />
                </div>

                {/* Details */}
                <div className="flex-1 flex flex-col justify-between min-w-0">
                  <div>
                    <div className="flex items-start justify-between gap-2">
                      <h4 className="text-xs font-semibold text-stone-900 truncate">
                        {item.product.name}
                      </h4>
                      <button
                        onClick={() => removeFromCart(item.id)}
                        className="text-stone-400 hover:text-stone-700 p-1 transition-colors"
                        title="Remove item"
                      >
                        <Trash2 className="w-3.5 h-3.5" />
                      </button>
                    </div>

                    <div className="text-[11px] text-stone-500 mt-0.5 space-x-2">
                      <span>Size: <strong className="text-stone-700 font-medium">{item.selectedSize}</strong></span>
                      <span aria-hidden="true">·</span>
                      <span>Color: <strong className="text-stone-700 font-medium">{item.selectedColor}</strong></span>
                    </div>

                    <div className="text-xs font-semibold text-stone-900 mt-1 tabular-nums">
                      ${item.product.price.toLocaleString()}
                    </div>
                  </div>

                  {/* Quantity Stepper */}
                  <div className="flex items-center justify-between pt-2">
                    <div className="flex items-center border border-stone-200 rounded bg-stone-50">
                      <button
                        onClick={() => updateCartQuantity(item.id, item.quantity - 1)}
                        className="px-2 py-0.5 text-stone-600 hover:text-stone-900 text-xs"
                      >
                        -
                      </button>
                      <span className="w-8 text-center text-xs font-medium tabular-nums text-stone-900">
                        {item.quantity}
                      </span>
                      <button
                        onClick={() => updateCartQuantity(item.id, item.quantity + 1)}
                        className="px-2 py-0.5 text-stone-600 hover:text-stone-900 text-xs"
                      >
                        +
                      </button>
                    </div>

                    <div className="text-xs font-semibold text-stone-900 tabular-nums">
                      ${(item.product.price * item.quantity).toLocaleString()}
                    </div>
                  </div>

                </div>
              </div>
            ))
          )}
        </div>

        {/* Footer with Subtotal & Proceed to Checkout */}
        {cart.length > 0 && (
          <div className="p-5 border-t border-stone-200 bg-white space-y-4">
            <div className="space-y-1.5 text-xs">
              <div className="flex justify-between text-stone-600">
                <span>Subtotal</span>
                <span className="font-medium text-stone-900 tabular-nums">
                  ${cartSubtotal.toLocaleString()}
                </span>
              </div>
              <div className="flex justify-between text-stone-600">
                <span>Estimated Shipping</span>
                <span className="font-medium text-stone-900 tabular-nums">
                  {cartSubtotal >= freeShippingThreshold ? 'FREE' : '$15.00'}
                </span>
              </div>
              <div className="flex justify-between text-sm font-semibold text-stone-900 pt-2 border-t border-stone-100">
                <span>Total Amount</span>
                <span className="tabular-nums">
                  ${(cartSubtotal + (cartSubtotal >= freeShippingThreshold ? 0 : 15)).toLocaleString()}
                </span>
              </div>
            </div>

            <button
              onClick={handleProceedToCheckout}
              className="w-full py-3.5 bg-stone-900 hover:bg-stone-800 text-white text-xs uppercase tracking-wider font-semibold rounded-md transition-colors flex items-center justify-center gap-2 shadow-xs cursor-pointer"
            >
              <span>Proceed to Checkout</span>
              <ArrowRight className="w-4 h-4" />
            </button>

            <div className="flex items-center justify-center gap-2 text-[11px] text-stone-500">
              <ShieldCheck className="w-3.5 h-3.5 text-stone-400" />
              <span>Insured Delivery · 14-Day Boutique Exchange</span>
            </div>
          </div>
        )}

      </div>
    </div>
  );
};
