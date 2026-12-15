import React, { useState, useMemo } from 'react';
import { useApp } from '../context/AppContext';
import { Product, ProductCategory } from '../types';
import { Filter, SlidersHorizontal, Check, Eye, ShoppingBag, AlertCircle } from 'lucide-react';
import { resolveProductImage, IMAGE_ASSETS } from '../assets/imageAssets';

export const ProductCatalog: React.FC = () => {
  const {
    products,
    selectedCategory,
    setSelectedCategory,
    searchQuery,
    setSearchQuery,
    setSelectedProductForDetail,
    addToCart,
  } = useApp();

  // Additional filter states
  const [selectedSize, setSelectedSize] = useState<string>('All');
  const [priceSort, setPriceSort] = useState<'default' | 'asc' | 'desc'>('default');
  const [onlyInStock, setOnlyInStock] = useState<boolean>(false);
  const [showFiltersMobile, setShowFiltersMobile] = useState<boolean>(false);

  const categories: (ProductCategory | 'All')[] = [
    'All',
    'Dresses',
    'Ethnic Wear',
    'Lehengas & Sets',
    'Fine Jewelry & Accessories',
  ];

  const availableSizes = ['All', 'XS', 'S', 'M', 'L', 'XL', 'Free Size'];

  // Filter products
  const filteredProducts = useMemo(() => {
    return products.filter((p) => {
      // Category filter
      if (selectedCategory !== 'All' && p.category !== selectedCategory) {
        return false;
      }
      // Search query
      if (searchQuery.trim()) {
        const q = searchQuery.toLowerCase();
        const matchesName = p.name.toLowerCase().includes(q);
        const matchesDesc = p.description.toLowerCase().includes(q);
        const matchesCategory = p.category.toLowerCase().includes(q);
        const matchesColor = p.colors.some((c) => c.toLowerCase().includes(q));
        if (!matchesName && !matchesDesc && !matchesCategory && !matchesColor) {
          return false;
        }
      }
      // Size filter
      if (selectedSize !== 'All') {
        const hasSize = p.sizes.some((s) => s.toLowerCase().includes(selectedSize.toLowerCase()));
        if (!hasSize) return false;
      }
      // Stock availability
      if (onlyInStock && p.stockQuantity <= 0) {
        return false;
      }
      return true;
    }).sort((a, b) => {
      if (priceSort === 'asc') return a.price - b.price;
      if (priceSort === 'desc') return b.price - a.price;
      return 0;
    });
  }, [products, selectedCategory, searchQuery, selectedSize, onlyInStock, priceSort]);

  const handleQuickAdd = (e: React.MouseEvent, product: Product) => {
    e.stopPropagation();
    if (product.stockQuantity <= 0) return;
    const defaultSize = product.sizes[0] || 'Standard';
    const defaultColor = product.colors[0] || 'Standard';
    addToCart(product, defaultSize, defaultColor, 1);
  };

  return (
    <section id="catalog-section" className="py-12 sm:py-16 max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
      {/* Section Header */}
      <div className="flex flex-col md:flex-row md:items-end justify-between mb-8 pb-4 border-b border-stone-200">
        <div>
          <div className="text-xs font-medium uppercase tracking-widest text-stone-500 mb-1">
            Atelier Catalog
          </div>
          <h2 className="text-3xl sm:text-4xl font-serif tracking-tight text-stone-900">
            Curated Boutique Collections
          </h2>
        </div>
        <div className="mt-3 md:mt-0 text-xs text-stone-500 font-light">
          Showing <span className="font-semibold text-stone-900 tabular-nums">{filteredProducts.length}</span> handcrafted designs
        </div>
      </div>

      {/* Filter and Category Controls Bar */}
      <div className="space-y-4 mb-8">
        {/* Category Tabs (Segmented Buttons) */}
        <div className="flex items-center gap-1.5 overflow-x-auto pb-2 scrollbar-none">
          {categories.map((cat) => (
            <button
              key={cat}
              onClick={() => setSelectedCategory(cat)}
              className={`px-4 py-2 text-xs font-medium rounded-md whitespace-nowrap transition-colors cursor-pointer ${
                selectedCategory === cat
                  ? 'bg-stone-900 text-white shadow-xs'
                  : 'bg-stone-100 hover:bg-stone-200 text-stone-700'
              }`}
            >
              {cat === 'All' ? 'All Pieces' : cat}
            </button>
          ))}
        </div>

        {/* Secondary Filter Row */}
        <div className="flex flex-wrap items-center justify-between gap-4 p-3 bg-stone-50 border border-stone-200 rounded-lg text-xs">
          {/* Left: Size & Stock filters */}
          <div className="flex flex-wrap items-center gap-3">
            <div className="flex items-center gap-1.5 text-stone-600 font-medium">
              <SlidersHorizontal className="w-3.5 h-3.5 text-stone-500" />
              <span>Size:</span>
              <select
                value={selectedSize}
                onChange={(e) => setSelectedSize(e.target.value)}
                className="bg-white border border-stone-300 rounded px-2 py-1 text-xs text-stone-800 outline-none focus:border-stone-500 cursor-pointer"
              >
                {availableSizes.map((sz) => (
                  <option key={sz} value={sz}>{sz}</option>
                ))}
              </select>
            </div>

            <label className="flex items-center gap-1.5 text-stone-700 cursor-pointer select-none">
              <input
                type="checkbox"
                checked={onlyInStock}
                onChange={(e) => setOnlyInStock(e.target.checked)}
                className="rounded border-stone-300 text-stone-900 focus:ring-stone-500"
              />
              <span>In-Stock Only</span>
            </label>

            {searchQuery && (
              <div className="flex items-center gap-1 text-stone-600">
                <span>Filtering by: &ldquo;{searchQuery}&rdquo;</span>
                <button
                  onClick={() => setSearchQuery('')}
                  className="text-stone-400 hover:text-stone-700 font-bold ml-1"
                >
                  &times;
                </button>
              </div>
            )}
          </div>

          {/* Right: Sort order */}
          <div className="flex items-center gap-2">
            <span className="text-stone-500">Sort by:</span>
            <select
              value={priceSort}
              onChange={(e) => setPriceSort(e.target.value as any)}
              className="bg-white border border-stone-300 rounded px-2.5 py-1 text-xs text-stone-800 outline-none focus:border-stone-500 cursor-pointer"
            >
              <option value="default">Featured Atelier Selection</option>
              <option value="asc">Price: Low to High</option>
              <option value="desc">Price: High to Low</option>
            </select>
          </div>
        </div>
      </div>

      {/* Product Cards Grid: 3-column desktop layout adhering to retail guidelines */}
      {filteredProducts.length === 0 ? (
        <div className="text-center py-16 bg-white border border-stone-200 rounded-xl p-8">
          <div className="text-stone-400 mb-3">
            <Filter className="w-8 h-8 mx-auto" />
          </div>
          <h3 className="text-lg font-serif text-stone-900 mb-1">No products match your criteria</h3>
          <p className="text-xs text-stone-500 mb-4 max-w-sm mx-auto">
            Try adjusting your category filter, clearing your search query, or unchecking the in-stock toggle.
          </p>
          <button
            onClick={() => {
              setSelectedCategory('All');
              setSelectedSize('All');
              setSearchQuery('');
              setOnlyInStock(false);
            }}
            className="px-4 py-2 bg-stone-900 text-white text-xs rounded-md hover:bg-stone-800 transition-colors"
          >
            Reset All Filters
          </button>
        </div>
      ) : (
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-6 sm:gap-8">
          {filteredProducts.map((product) => {
            const isLowStock = product.stockQuantity > 0 && product.stockQuantity <= product.lowStockThreshold;
            const isOutOfStock = product.stockQuantity === 0;

            return (
              <div
                key={product.id}
                onClick={() => setSelectedProductForDetail(product)}
                className="group bg-white rounded-lg border border-stone-200/90 overflow-hidden flex flex-col justify-between transition-all duration-200 hover:-translate-y-1 hover:shadow-md cursor-pointer"
              >
                {/* Product Image Slot (65-75% height ratio) */}
                <div className="relative aspect-[4/3] bg-stone-100 overflow-hidden">
                  <img
                    src={resolveProductImage(product.image, product.name, product.category)}
                    alt={product.name}
                    referrerPolicy="no-referrer"
                    onError={(event) => {
                      event.currentTarget.onerror = null;
                      event.currentTarget.src = IMAGE_ASSETS.emeraldDress;
                    }}
                    className="w-full h-full object-cover object-center group-hover:scale-105 transition-transform duration-500"
                  />

                  {/* Stock notice subtle overlay */}
                  {isOutOfStock ? (
                    <div className="absolute inset-0 bg-stone-900/60 backdrop-blur-[1px] flex items-center justify-center">
                      <span className="text-xs font-semibold text-white tracking-wider uppercase px-3 py-1 bg-stone-950/80 rounded">
                        Sold Out
                      </span>
                    </div>
                  ) : isLowStock ? (
                    <div className="absolute top-3 left-3 bg-amber-900/85 backdrop-blur-xs text-amber-100 text-[11px] font-medium px-2 py-0.5 rounded flex items-center gap-1 shadow-xs">
                      <AlertCircle className="w-3 h-3 text-amber-300" />
                      <span>Only {product.stockQuantity} left</span>
                    </div>
                  ) : null}

                  {/* Quick Action Overlay on hover */}
                  <div className="absolute inset-x-3 bottom-3 flex items-center justify-between opacity-0 group-hover:opacity-100 transition-opacity gap-2">
                    <button
                      onClick={(e) => {
                        e.stopPropagation();
                        setSelectedProductForDetail(product);
                      }}
                      className="flex-1 py-2 bg-white/95 hover:bg-white text-stone-900 text-xs font-medium rounded shadow-sm backdrop-blur-xs flex items-center justify-center gap-1.5 transition-colors cursor-pointer"
                    >
                      <Eye className="w-3.5 h-3.5 text-stone-700" />
                      <span>View Details</span>
                    </button>
                    {!isOutOfStock && (
                      <button
                        onClick={(e) => handleQuickAdd(e, product)}
                        className="py-2 px-3 bg-stone-900 hover:bg-stone-800 text-white text-xs font-medium rounded shadow-sm flex items-center justify-center gap-1.5 transition-colors cursor-pointer"
                        title="Add to Shopping Bag"
                      >
                        <ShoppingBag className="w-3.5 h-3.5" />
                        <span>Add</span>
                      </button>
                    )}
                  </div>
                </div>

                {/* Card Content & Metadata */}
                <div className="p-5 flex flex-col justify-between flex-1">
                  <div>
                    {/* Zero-Pill Metadata Discipline: Clean unboxed text with subtle typographic separators */}
                    <div className="flex items-center gap-2 text-[11px] uppercase tracking-wider text-stone-500 mb-1.5 font-medium">
                      <span>{product.category}</span>
                      <span aria-hidden="true" className="text-stone-300">·</span>
                      <span>SKU: {product.sku}</span>
                    </div>

                    <h3 className="text-base font-serif font-medium text-stone-900 group-hover:text-amber-900 transition-colors line-clamp-1 mb-2">
                      {product.name}
                    </h3>

                    <p className="text-xs text-stone-600 line-clamp-2 leading-relaxed mb-4 font-light">
                      {product.description}
                    </p>
                  </div>

                  {/* Price & Availability Row */}
                  <div className="pt-3 border-t border-stone-100 flex items-center justify-between">
                    <div className="flex items-baseline gap-2">
                      <span className="text-base font-semibold text-stone-900 tabular-nums">
                        ${product.price.toLocaleString()}
                      </span>
                      {product.originalPrice && (
                        <span className="text-xs text-stone-400 line-through tabular-nums">
                          ${product.originalPrice.toLocaleString()}
                        </span>
                      )}
                    </div>

                    {/* Available sizes indicators */}
                    <div className="flex items-center gap-1 text-[11px] text-stone-500">
                      <span>Sizes:</span>
                      <span className="font-medium text-stone-700">
                        {product.sizes.length > 2
                          ? `${product.sizes[0]} - ${product.sizes[product.sizes.length - 1]}`
                          : product.sizes.join(', ')}
                      </span>
                    </div>
                  </div>

                </div>
              </div>
            );
          })}
        </div>
      )}
    </section>
  );
};
