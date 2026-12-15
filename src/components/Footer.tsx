import React from 'react';
import { useApp } from '../context/AppContext';
import { Shield, MapPin, Phone, Mail, Clock, LogIn, UserPlus } from 'lucide-react';
import { ProductCategory } from '../types';

export const Footer: React.FC = () => {
  const {
    setSelectedCategory,
    setActiveView,
    openAuthPage,
    currentUser,
    logoutUser,
    setIsOrderHistoryOpen,
  } = useApp();

  const handleCategoryClick = (cat: ProductCategory | 'All') => {
    setSelectedCategory(cat);
    setActiveView('shop');
    const el = document.getElementById('catalog-section');
    if (el) {
      el.scrollIntoView({ behavior: 'smooth' });
    }
  };

  return (
    <footer className="bg-[#1C1917] text-[#EDE8DF] border-t border-stone-800">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-14">
        
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-8 lg:gap-12 pb-12 border-b border-stone-800/80">
          
          {/* Column 1: Brand & Craftsmanship */}
          <div>
            <h3 className="text-2xl font-serif tracking-tight text-white mb-3">
              Elvara&apos;s Boutique
            </h3>
            <p className="text-xs text-stone-400 font-light leading-relaxed mb-4">
              An online boutique shopping and management system delivering luxury handcrafted mulberry silk gowns, Banarasi brocades, and designer bridal lehengas with real-time atelier inventory synchronization.
            </p>
            <div className="text-xs text-stone-500 font-medium">
              Certified Handloom &amp; Ethical Atelier Craft
            </div>
          </div>

          {/* Column 2: Collections & Catalog */}
          <div>
            <h4 className="text-xs uppercase tracking-widest text-stone-300 font-semibold mb-4">
              Atelier Collections
            </h4>
            <ul className="space-y-2 text-xs text-stone-400">
              <li>
                <button
                  onClick={() => handleCategoryClick('Dresses')}
                  className="hover:text-white transition-colors cursor-pointer"
                >
                  Bespoke Silk Dresses &amp; Evening Gowns
                </button>
              </li>
              <li>
                <button
                  onClick={() => handleCategoryClick('Ethnic Wear')}
                  className="hover:text-white transition-colors cursor-pointer"
                >
                  Handwoven Banarasi &amp; Kanjivaram Sarees
                </button>
              </li>
              <li>
                <button
                  onClick={() => handleCategoryClick('Lehengas & Sets')}
                  className="hover:text-white transition-colors cursor-pointer"
                >
                  Bridal &amp; Festive Velvet Lehengas
                </button>
              </li>
              <li>
                <button
                  onClick={() => handleCategoryClick('Fine Jewelry & Accessories')}
                  className="hover:text-white transition-colors cursor-pointer"
                >
                  Freshwater Baroque Pearl Jewelry
                </button>
              </li>
            </ul>
          </div>

          {/* Column 3: Atelier Information */}
          <div>
            <h4 className="text-xs uppercase tracking-widest text-stone-300 font-semibold mb-4">
              Boutique Atelier
            </h4>
            <ul className="space-y-2.5 text-xs text-stone-400">
              <li className="flex items-start gap-2">
                <MapPin className="w-3.5 h-3.5 text-stone-500 shrink-0 mt-0.5" />
                <span>420 High Fashion Row, Atelier Suite 8, New York, NY 10021</span>
              </li>
              <li className="flex items-center gap-2">
                <Clock className="w-3.5 h-3.5 text-stone-500 shrink-0" />
                <span>Mon–Sat: 10:00 AM – 7:30 PM EST</span>
              </li>
              <li className="flex items-center gap-2">
                <Phone className="w-3.5 h-3.5 text-stone-500 shrink-0" />
                <span>+1 (555) 438-9201</span>
              </li>
              <li className="flex items-center gap-2">
                <Mail className="w-3.5 h-3.5 text-stone-500 shrink-0" />
                <span>concierge@elvaraboutique.com</span>
              </li>
            </ul>
          </div>

          {/* Column 4: Account & Administrative Portals */}
          <div>
            <h4 className="text-xs uppercase tracking-widest text-stone-300 font-semibold mb-4">
              Account &amp; Administration
            </h4>
            <ul className="space-y-2.5 text-xs text-stone-400">
              {currentUser ? (
                <>
                  <li className="text-stone-300 font-medium">
                    Signed in as {currentUser.name} ({currentUser.role})
                  </li>
                  {currentUser.role === 'admin' ? (
                    <li>
                      <button
                        onClick={() => setActiveView('admin')}
                        className="text-amber-300 hover:text-amber-200 transition-colors flex items-center gap-1.5 cursor-pointer"
                      >
                        <Shield className="w-3.5 h-3.5 text-amber-400" />
                        <span>Administrator Management Console</span>
                      </button>
                    </li>
                  ) : (
                    <li>
                      <button
                        onClick={() => setIsOrderHistoryOpen(true)}
                        className="hover:text-white transition-colors cursor-pointer"
                      >
                        My Orders &amp; Shipment Tracking
                      </button>
                    </li>
                  )}
                  <li>
                    <button
                      onClick={logoutUser}
                      className="text-stone-400 hover:text-red-400 transition-colors cursor-pointer"
                    >
                      Sign Out
                    </button>
                  </li>
                </>
              ) : (
                <>
                  <li>
                    <button
                      onClick={() => openAuthPage('customer-login')}
                      className="hover:text-white transition-colors flex items-center gap-1.5 cursor-pointer"
                    >
                      <LogIn className="w-3.5 h-3.5 text-stone-400" />
                      <span>Customer Sign In</span>
                    </button>
                  </li>
                  <li>
                    <button
                      onClick={() => openAuthPage('customer-register')}
                      className="hover:text-white transition-colors flex items-center gap-1.5 cursor-pointer"
                    >
                      <UserPlus className="w-3.5 h-3.5 text-stone-400" />
                      <span>Register New Customer Account</span>
                    </button>
                  </li>
                  <li className="pt-2">
                    <button
                      onClick={() => openAuthPage('admin-login')}
                      className="text-amber-400 hover:text-amber-300 transition-colors flex items-center gap-1.5 cursor-pointer font-medium"
                    >
                      <Shield className="w-3.5 h-3.5 text-amber-400" />
                      <span>Owner / Administrator Login</span>
                    </button>
                  </li>
                </>
              )}
            </ul>
          </div>

        </div>

        {/* Bottom Bar: Quiet Copyright */}
        <div className="pt-8 flex flex-col sm:flex-row items-center justify-between gap-4 text-xs text-stone-500">
          <div>
            &copy; {new Date().getFullYear()} Elvara&apos;s Boutique. All rights reserved.
          </div>
          <div className="flex items-center gap-4 text-stone-400">
            <span>Customer E-Commerce &amp; Atelier Management System</span>
          </div>
        </div>

      </div>
    </footer>
  );
};
