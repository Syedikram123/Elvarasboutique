import React, { useState } from 'react';
import { useApp } from '../context/AppContext';
import { ShoppingBag, Search, User as UserIcon, Shield, X, LogOut, LogIn } from 'lucide-react';
import { ProductCategory } from '../types';

export const Header: React.FC = () => {
  const {
    currentUser,
    cartCount,
    setIsCartOpen,
    setIsOrderHistoryOpen,
    selectedCategory,
    setSelectedCategory,
    searchQuery,
    setSearchQuery,
    activeView,
    setActiveView,
    openAuthPage,
    logoutUser,
  } = useApp();

  const [showSearch, setShowSearch] = useState(false);
  const [showBanner, setShowBanner] = useState(true);
  const [userDropdownOpen, setUserDropdownOpen] = useState(false);

  const navItems: { label: string; cat: ProductCategory | 'All' }[] = [
    { label: 'Collections', cat: 'All' },
    { label: 'Dresses', cat: 'Dresses' },
    { label: 'Ethnic Wear', cat: 'Ethnic Wear' },
    { label: 'Lehengas', cat: 'Lehengas & Sets' },
    { label: 'Fine Jewelry', cat: 'Fine Jewelry & Accessories' },
  ];

  const handleNavClick = (cat: ProductCategory | 'All') => {
    setSelectedCategory(cat);
    setActiveView('shop');
    const catalogEl = document.getElementById('catalog-section');
    if (catalogEl) {
      catalogEl.scrollIntoView({ behavior: 'smooth' });
    }
  };

  return (
    <header className="sticky top-0 z-40 bg-[#FAF8F5]/95 backdrop-blur-md border-b border-stone-200">
      {/* Slim Promotional Announcement Banner (<= 40px) */}
      {showBanner && (
        <div className="bg-[#1C1917] text-[#EDE8DF] text-[12px] tracking-wide py-1.5 px-4 flex items-center justify-between">
          <div className="flex-1 text-center font-normal">
            <span>Bespoke Handcrafted Fashion</span>
            <span className="mx-2 text-stone-500" aria-hidden="true">·</span>
            <span className="text-amber-200">Complimentary Insured Shipping Over $200</span>
            <span className="mx-2 text-stone-500" aria-hidden="true">·</span>
            <span>Artisanal Handloom Certified</span>
          </div>
          <button
            onClick={() => setShowBanner(false)}
            className="text-stone-400 hover:text-white p-0.5 text-xs transition-colors"
            title="Dismiss"
            aria-label="Dismiss banner"
          >
            <X className="w-3.5 h-3.5" />
          </button>
        </div>
      )}

      {/* Top Bar Contract: Zone 1 (Wordmark) - Zone 2 (4-5 Nav Links) - Zone 3 (Action Zone) */}
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        <div className="flex items-center justify-between gap-8 h-18">
          
          {/* Zone 1: Brand Wordmark (Display Serif, Single Text Element) */}
          <div className="flex items-center gap-4 shrink-0">
            <button
              onClick={() => {
                setActiveView('shop');
                setSelectedCategory('All');
                window.scrollTo({ top: 0, behavior: 'smooth' });
              }}
              className="text-2xl sm:text-3xl font-serif tracking-tight text-stone-900 hover:opacity-90 transition-opacity text-left cursor-pointer whitespace-nowrap"
            >
              Elvara&apos;s Boutique
            </button>
          </div>

          {/* Zone 2: 4-5 Concise Single-line Navigation Links */}
          <nav className="hidden lg:flex items-center gap-7 text-sm tracking-wide text-stone-700">
            {navItems.map((item) => (
              <button
                key={item.label}
                onClick={() => handleNavClick(item.cat)}
                className={`transition-colors whitespace-nowrap py-1 border-b cursor-pointer ${
                  activeView === 'shop' && selectedCategory === item.cat
                    ? 'text-stone-950 border-stone-900 font-medium'
                    : 'border-transparent text-stone-600 hover:text-stone-900 hover:border-stone-400'
                }`}
              >
                {item.label}
              </button>
            ))}
          </nav>

          {/* Zone 3: Primary Action Cluster */}
          <div className="flex items-center gap-3 shrink-0">
            {/* Search Input Toggle */}
            <div className="relative hidden sm:block">
              {showSearch ? (
                <div className="flex items-center bg-stone-100/90 border border-stone-300 rounded-md px-2.5 py-1 text-xs">
                  <Search className="w-3.5 h-3.5 text-stone-400 mr-2" />
                  <input
                    type="text"
                    value={searchQuery}
                    onChange={(e) => setSearchQuery(e.target.value)}
                    placeholder="Search silks, lehengas, jewelry..."
                    className="w-36 md:w-48 bg-transparent outline-none text-stone-800 placeholder-stone-400"
                    autoFocus
                  />
                  <button
                    onClick={() => {
                      setShowSearch(false);
                      setSearchQuery('');
                    }}
                    className="text-stone-400 hover:text-stone-600 ml-1"
                  >
                    <X className="w-3 h-3" />
                  </button>
                </div>
              ) : (
                <button
                  onClick={() => setShowSearch(true)}
                  className="p-2 text-stone-600 hover:text-stone-950 transition-colors rounded-md hover:bg-stone-100 cursor-pointer"
                  title="Search products"
                  aria-label="Search catalogue"
                >
                  <Search className="w-4 h-4" />
                </button>
              )}
            </div>

            {/* Authentication / User Profile Controls */}
            {currentUser ? (
              <div className="relative">
                <button
                  onClick={() => setUserDropdownOpen(!userDropdownOpen)}
                  className={`flex items-center gap-1.5 px-3 py-1.5 rounded-md text-xs font-medium border transition-colors cursor-pointer ${
                    currentUser.role === 'admin'
                      ? 'bg-amber-50 text-amber-950 border-amber-300 hover:bg-amber-100'
                      : 'bg-white text-stone-800 border-stone-300 hover:border-stone-500'
                  }`}
                >
                  {currentUser.role === 'admin' ? (
                    <Shield className="w-3.5 h-3.5 text-amber-800" />
                  ) : (
                    <UserIcon className="w-3.5 h-3.5 text-stone-600" />
                  )}
                  <span className="max-w-[110px] truncate">{currentUser.name}</span>
                </button>

                {/* Dropdown Menu */}
                {userDropdownOpen && (
                  <div className="absolute right-0 mt-1.5 w-48 bg-white border border-stone-200 rounded-lg shadow-lg py-1.5 z-50 text-xs">
                    <div className="px-3 py-2 border-b border-stone-100">
                      <div className="font-semibold text-stone-900 truncate">{currentUser.name}</div>
                      <div className="text-[11px] text-stone-500 truncate">{currentUser.email}</div>
                      <div className="text-[10px] uppercase font-bold text-amber-800 mt-0.5">
                        Role: {currentUser.role}
                      </div>
                    </div>

                    {currentUser.role === 'admin' && (
                      <button
                        onClick={() => {
                          setActiveView('admin');
                          setUserDropdownOpen(false);
                        }}
                        className="w-full text-left px-3 py-2 text-stone-700 hover:bg-stone-50 flex items-center gap-2 cursor-pointer font-medium"
                      >
                        <Shield className="w-3.5 h-3.5 text-amber-700" />
                        <span>Admin Console</span>
                      </button>
                    )}

                    <button
                      onClick={() => {
                        setActiveView('shop');
                        setIsOrderHistoryOpen(true);
                        setUserDropdownOpen(false);
                      }}
                      className="w-full text-left px-3 py-2 text-stone-700 hover:bg-stone-50 flex items-center gap-2 cursor-pointer"
                    >
                      <UserIcon className="w-3.5 h-3.5 text-stone-500" />
                      <span>My Orders &amp; Tracking</span>
                    </button>

                    <button
                      onClick={() => {
                        logoutUser();
                        setUserDropdownOpen(false);
                      }}
                      className="w-full text-left px-3 py-2 text-red-700 hover:bg-red-50 flex items-center gap-2 cursor-pointer border-t border-stone-100"
                    >
                      <LogOut className="w-3.5 h-3.5" />
                      <span>Sign Out</span>
                    </button>
                  </div>
                )}
              </div>
            ) : (
              <div className="flex items-center gap-1.5">
                <button
                  onClick={() => openAuthPage('customer-login')}
                  className="px-3 py-1.5 text-xs text-stone-700 hover:text-stone-950 font-medium transition-colors cursor-pointer flex items-center gap-1.5"
                >
                  <LogIn className="w-3.5 h-3.5 text-stone-600" />
                  <span>Sign In</span>
                </button>
                <button
                  onClick={() => openAuthPage('customer-register')}
                  className="hidden sm:inline-flex px-3 py-1.5 text-xs text-stone-900 border border-stone-300 hover:border-stone-900 rounded-md font-medium transition-colors cursor-pointer"
                >
                  Register
                </button>
              </div>
            )}

            {/* Shopping Bag Button */}
            <button
              onClick={() => setIsCartOpen(true)}
              className="relative flex items-center justify-center p-2.5 bg-stone-900 text-white rounded-md hover:bg-stone-800 transition-colors cursor-pointer"
              aria-label={`Shopping bag with ${cartCount} items`}
            >
              <ShoppingBag className="w-4 h-4" />
              {cartCount > 0 && (
                <span className="absolute -top-1.5 -right-1.5 bg-amber-600 text-white text-[10px] font-semibold w-5 h-5 rounded-full flex items-center justify-center border-2 border-[#FAF8F5]">
                  {cartCount}
                </span>
              )}
            </button>
          </div>

        </div>

        {/* Mobile Search Input */}
        <div className="sm:hidden pb-3">
          <div className="flex items-center bg-stone-100 border border-stone-200 rounded-md px-3 py-1.5 text-xs">
            <Search className="w-3.5 h-3.5 text-stone-400 mr-2" />
            <input
              type="text"
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
              placeholder="Search boutique dresses, sarees, lehengas..."
              className="w-full bg-transparent outline-none text-stone-800 placeholder-stone-400"
            />
          </div>
        </div>

      </div>
    </header>
  );
};
