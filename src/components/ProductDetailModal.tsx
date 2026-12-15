import React, { useState } from 'react';
import { useApp } from '../context/AppContext';
import { X, ShoppingBag, ShieldCheck, Truck, RefreshCw, AlertTriangle, Check, Sparkles } from 'lucide-react';
import { resolveProductImage } from '../assets/imageAssets';

export const ProductDetailModal: React.FC = () => {
  const {
    selectedProductForDetail,
    setSelectedProductForDetail,
    addToCart,
    setIsCartOpen,
  } = useApp();

  const product = selectedProductForDetail;

  const [selectedSize, setSelectedSize] = useState<string>(() => product?.sizes[0] || 'Standard');
  const [selectedColor, setSelectedColor] = useState<string>(() => product?.colors[0] || 'Standard');
  const [quantity, setQuantity] = useState<number>(1);
  const [activeTab, setActiveTab] = useState<'details' | 'care' | 'delivery'>('details');

  React.useEffect(() => {
    if (!product) return;
    setSelectedSize(product.sizes[0] || 'Standard');
    setSelectedColor(product.colors[0] || 'Standard');
    setQuantity(1);
    setActiveTab('details');
  }, [product]);

  if (!product) return null;

  const isLowStock = product.stockQuantity > 0 && product.stockQuantity <= product.lowStockThreshold;
  const isOutOfStock = product.stockQuantity === 0;

  const handleAddToCart = () => {
    if (isOutOfStock) return;
    addToCart(product, selectedSize, selectedColor, quantity);
    setSelectedProductForDetail(null);
    setIsCartOpen(true);
  };

  return (
    <div className="fixed inset-0 z-50 overflow-y-auto bg-stone-950/60 backdrop-blur-xs flex items-center justify-center p-3 sm:p-6 animate-fadeIn">
      <div className="relative bg-[#FAF8F5] border border-stone-300 w-full max-w-4xl rounded-xl shadow-2xl overflow-hidden my-auto">
        
        {/* Close Button */}
        <button
          onClick={() => setSelectedProductForDetail(null)}
          className="absolute top-4 right-4 z-10 p-2 text-stone-500 hover:text-stone-900 bg-white/80 hover:bg-white rounded-full transition-colors border border-stone-200 cursor-pointer"
          aria-label="Close modal"
        >
          <X className="w-5 h-5" />
        </button>

        <div className="grid grid-cols-1 md:grid-cols-12 max-h-[90vh] overflow-y-auto">
          
          {/* Left Column: Product Imagery Gallery (5 cols) */}
          <div className="md:col-span-5 bg-stone-100 p-6 flex flex-col justify-between border-b md:border-b-0 md:border-r border-stone-200">
            <div className="relative aspect-[3/4] rounded-lg overflow-hidden border border-stone-200 shadow-xs bg-white">
              <img
                src={resolveProductImage(product.image, product.name, product.category)}
                alt={product.name}
                referrerPolicy="no-referrer"
                className="w-full h-full object-cover object-center"
              />
              {isLowStock && (
                <div className="absolute top-3 left-3 bg-amber-900/90 text-amber-100 text-xs px-2.5 py-1 rounded shadow-xs flex items-center gap-1.5 font-medium">
                  <AlertTriangle className="w-3.5 h-3.5 text-amber-300" />
                  <span>Only {product.stockQuantity} remaining in stock</span>
                </div>
              )}
            </div>

            {/* Atelier Verification Strip */}
            <div className="mt-4 pt-3 border-t border-stone-200/80 flex items-center justify-around text-stone-600 text-[11px]">
              <span className="flex items-center gap-1">
                <Sparkles className="w-3.5 h-3.5 text-amber-700" /> Handloom Silk
              </span>
              <span className="text-stone-300" aria-hidden="true">·</span>
              <span className="flex items-center gap-1">
                <ShieldCheck className="w-3.5 h-3.5 text-amber-700" /> Atelier Inspected
              </span>
              <span className="text-stone-300" aria-hidden="true">·</span>
              <span className="flex items-center gap-1">
                <Truck className="w-3.5 h-3.5 text-amber-700" /> Tracked Dispatch
              </span>
            </div>
          </div>

          {/* Right Column: Contiguous Purchase Module (7 cols) */}
          <div className="md:col-span-7 p-6 sm:p-8 flex flex-col justify-between">
            <div>
              {/* Category & SKU metadata (zero-pill discipline) */}
              <div className="flex items-center gap-2 text-xs uppercase tracking-widest text-stone-500 font-medium mb-1.5">
                <span>{product.category}</span>
                <span aria-hidden="true" className="text-stone-300">·</span>
                <span>SKU: {product.sku}</span>
              </div>

              <h2 className="text-2xl sm:text-3xl font-serif font-normal text-stone-900 mb-3 leading-tight">
                {product.name}
              </h2>

              {/* Price & Savings */}
              <div className="flex items-baseline gap-3 mb-5">
                <span className="text-2xl font-semibold text-stone-900 tabular-nums">
                  ${product.price.toLocaleString()}
                </span>
                {product.originalPrice && (
                  <>
                    <span className="text-sm text-stone-400 line-through tabular-nums">
                      ${product.originalPrice.toLocaleString()}
                    </span>
                    <span className="text-xs text-amber-800 font-medium">
                      Save ${(product.originalPrice - product.price).toLocaleString()}
                    </span>
                  </>
                )}
              </div>

              <p className="text-sm text-stone-600 font-light leading-relaxed mb-6">
                {product.description}
              </p>

              {/* Color Selection */}
              <div className="mb-5">
                <div className="text-xs font-semibold text-stone-900 mb-2 flex items-center justify-between">
                  <span>Select Colorway:</span>
                  <span className="font-normal text-stone-500">{selectedColor}</span>
                </div>
                <div className="flex flex-wrap gap-2">
                  {product.colors.map((color) => (
                    <button
                      key={color}
                      onClick={() => setSelectedColor(color)}
                      className={`px-3 py-1.5 text-xs rounded border transition-colors cursor-pointer ${
                        selectedColor === color
                          ? 'bg-stone-900 text-white border-stone-900'
                          : 'bg-white text-stone-700 border-stone-300 hover:border-stone-500'
                      }`}
                    >
                      {color}
                    </button>
                  ))}
                </div>
              </div>

              {/* Size Selection */}
              <div className="mb-6">
                <div className="text-xs font-semibold text-stone-900 mb-2 flex items-center justify-between">
                  <span>Select Size:</span>
                  <span className="font-normal text-stone-500">{selectedSize}</span>
                </div>
                <div className="flex flex-wrap gap-2">
                  {product.sizes.map((size) => (
                    <button
                      key={size}
                      onClick={() => setSelectedSize(size)}
                      className={`min-w-10 px-3 py-1.5 text-xs font-medium rounded border transition-colors cursor-pointer ${
                        selectedSize === size
                          ? 'bg-stone-900 text-white border-stone-900'
                          : 'bg-white text-stone-700 border-stone-300 hover:border-stone-500'
                      }`}
                    >
                      {size}
                    </button>
                  ))}
                </div>
              </div>

              {/* Quantity Stepper & Stock Availability */}
              <div className="flex items-center gap-4 mb-6 pt-4 border-t border-stone-200">
                <div className="flex items-center border border-stone-300 rounded bg-white">
                  <button
                    onClick={() => setQuantity((q) => Math.max(1, q - 1))}
                    disabled={quantity <= 1 || isOutOfStock}
                    className="px-3 py-1.5 text-stone-600 hover:text-stone-900 disabled:opacity-30 disabled:cursor-not-allowed cursor-pointer"
                  >
                    -
                  </button>
                  <span className="w-10 text-center text-xs font-semibold tabular-nums text-stone-900">
                    {quantity}
                  </span>
                  <button
                    onClick={() => setQuantity((q) => Math.min(product.stockQuantity, q + 1))}
                    disabled={quantity >= product.stockQuantity || isOutOfStock}
                    className="px-3 py-1.5 text-stone-600 hover:text-stone-900 disabled:opacity-30 disabled:cursor-not-allowed cursor-pointer"
                  >
                    +
                  </button>
                </div>

                <div className="text-xs">
                  {isOutOfStock ? (
                    <span className="text-red-700 font-medium">Currently Out of Stock</span>
                  ) : (
                    <span className="text-emerald-800 font-medium">
                      In Stock ({product.stockQuantity} units available)
                    </span>
                  )}
                </div>
              </div>

              {/* Primary Purchase CTA */}
              <button
                onClick={handleAddToCart}
                disabled={isOutOfStock}
                className="w-full py-3.5 bg-stone-900 hover:bg-stone-800 disabled:bg-stone-300 disabled:cursor-not-allowed text-white text-xs uppercase tracking-wider font-semibold rounded-md transition-colors flex items-center justify-center gap-2 shadow-sm cursor-pointer mb-6"
              >
                <ShoppingBag className="w-4 h-4" />
                <span>{isOutOfStock ? 'Sold Out' : `Add to Bag · $${(product.price * quantity).toLocaleString()}`}</span>
              </button>
            </div>

            {/* Information Tabs: Specifications, Care, Delivery */}
            <div className="pt-4 border-t border-stone-200 text-xs">
              <div className="flex items-center gap-4 mb-3 border-b border-stone-200/80 pb-2">
                <button
                  onClick={() => setActiveTab('details')}
                  className={`font-medium pb-1 transition-colors cursor-pointer ${
                    activeTab === 'details'
                      ? 'text-stone-900 border-b-2 border-stone-900'
                      : 'text-stone-500 hover:text-stone-800'
                  }`}
                >
                  Specifications
                </button>
                <button
                  onClick={() => setActiveTab('care')}
                  className={`font-medium pb-1 transition-colors cursor-pointer ${
                    activeTab === 'care'
                      ? 'text-stone-900 border-b-2 border-stone-900'
                      : 'text-stone-500 hover:text-stone-800'
                  }`}
                >
                  Care &amp; Storage
                </button>
                <button
                  onClick={() => setActiveTab('delivery')}
                  className={`font-medium pb-1 transition-colors cursor-pointer ${
                    activeTab === 'delivery'
                      ? 'text-stone-900 border-b-2 border-stone-900'
                      : 'text-stone-500 hover:text-stone-800'
                  }`}
                >
                  Shipping &amp; Returns
                </button>
              </div>

              <div className="text-stone-600 text-xs leading-relaxed">
                {activeTab === 'details' && (
                  <ul className="space-y-1">
                    {product.details.map((d, i) => (
                      <li key={i} className="flex items-center gap-2">
                        <Check className="w-3.5 h-3.5 text-amber-700 shrink-0" />
                        <span>{d}</span>
                      </li>
                    ))}
                  </ul>
                )}
                {activeTab === 'care' && (
                  <p>
                    Dry clean only by specialized luxury garment care. Store draped in breathable muslin bag away from direct sunlight and moisture. Steam iron on reverse silk setting.
                  </p>
                )}
                {activeTab === 'delivery' && (
                  <p>
                    Orders are packaged in signature Elvara boutique gift boxes. Complimentary express shipping on orders over $200. Return or exchange within 14 days of delivery.
                  </p>
                )}
              </div>
            </div>

          </div>

        </div>

      </div>
    </div>
  );
};
