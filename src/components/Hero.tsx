import React from 'react';
import { useApp } from '../context/AppContext';
import { ArrowDown, Sparkles, ShieldCheck, Truck, RefreshCw } from 'lucide-react';
import { IMAGE_ASSETS } from '../assets/imageAssets';

export const Hero: React.FC = () => {
  const { setSelectedCategory, openAuthPage, currentUser, setActiveView } = useApp();

  const scrollToCatalog = () => {
    const el = document.getElementById('catalog-section');
    if (el) {
      el.scrollIntoView({ behavior: 'smooth' });
    }
  };

  return (
    <section className="relative overflow-hidden bg-[#FAF8F5] pt-4 pb-12 sm:pb-16 border-b border-stone-200">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        
        {/* Split Grid Hero: Editorial Copy on Left, Masterpiece Studio Atmosphere on Right */}
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 lg:gap-12 items-stretch">
          
          {/* Left Column: Brand Story & CTA */}
          <div className="lg:col-span-5 flex flex-col justify-between py-6 sm:py-10">
            <div>
              {/* Unboxed natural kicker */}
              <div className="text-xs uppercase tracking-widest text-stone-500 font-medium mb-3">
                Autumn / Festive Collection 2026
              </div>

              <h1 className="text-4xl sm:text-5xl lg:text-6xl font-serif tracking-tight text-stone-900 leading-[1.08] mb-6 text-balance">
                Couture Artistry, Modernized for the Digital Era.
              </h1>

              <p className="text-base sm:text-lg text-stone-600 font-light leading-relaxed mb-8 max-w-xl">
                Elvara&apos;s Boutique bridges artisanal heritage and seamless online commerce. Discover handcrafted mulberry silk gowns, heirloom Banarasi weaves, and bespoke bridal lehengas with real-time atelier inventory.
              </p>

              {/* Action Buttons */}
              <div className="flex flex-wrap items-center gap-4">
                <button
                  onClick={scrollToCatalog}
                  className="px-6 py-3.5 bg-stone-900 text-white text-xs uppercase tracking-wider font-semibold rounded-md hover:bg-stone-800 transition-colors shadow-xs flex items-center gap-2 cursor-pointer"
                >
                  <span>Explore Boutique Catalogue</span>
                  <ArrowDown className="w-3.5 h-3.5" />
                </button>

                <button
                  onClick={() => {
                    if (currentUser?.role === 'admin') {
                      setActiveView('admin');
                    } else {
                      openAuthPage('admin-login');
                    }
                  }}
                  className="px-5 py-3.5 bg-stone-100 hover:bg-stone-200 text-stone-800 text-xs uppercase tracking-wider font-semibold rounded-md border border-stone-300 transition-colors flex items-center gap-2 cursor-pointer"
                >
                  <span>Owner / Admin Portal</span>
                </button>
              </div>
            </div>

            {/* Quick Category Jump Badges (Clickable Filters) */}
            <div className="pt-8 border-t border-stone-200/80 mt-8">
              <div className="text-xs font-medium text-stone-500 mb-3">Quick Navigation:</div>
              <div className="flex flex-wrap gap-2 text-xs">
                {(['Dresses', 'Ethnic Wear', 'Lehengas & Sets', 'Fine Jewelry & Accessories'] as const).map((cat) => (
                  <button
                    key={cat}
                    onClick={() => {
                      setSelectedCategory(cat);
                      scrollToCatalog();
                    }}
                    className="px-3 py-1.5 bg-white border border-stone-200 hover:border-stone-400 text-stone-700 rounded-md transition-colors cursor-pointer"
                  >
                    {cat}
                  </button>
                ))}
              </div>
            </div>

          </div>

          {/* Right Column: High Fidelity Boutique Showcase Image */}
          <div className="lg:col-span-7 relative min-h-[380px] lg:min-h-[520px] rounded-xl overflow-hidden border border-stone-200 shadow-sm bg-stone-100">
            <img
              src={IMAGE_ASSETS.boutiqueHero}
              alt="Elvara's Luxury Boutique Atelier Interior"
              referrerPolicy="no-referrer"
              className="w-full h-full object-cover object-center"
            />
            {/* Measured Scrim for contrast overlay */}
            <div className="absolute inset-0 bg-gradient-to-t from-stone-950/70 via-stone-900/10 to-transparent flex flex-col justify-end p-6 sm:p-8 text-white">
              <span className="text-xs tracking-widest uppercase text-amber-200/90 font-medium mb-1">
                Atelier Showcase
              </span>
              <h2 className="text-2xl sm:text-3xl font-serif tracking-tight text-white mb-2">
                The Heritage Craftsmanship Collection
              </h2>
              <p className="text-xs sm:text-sm text-stone-200 max-w-lg font-light leading-snug">
                Each silhouette is individually hand-finished with authentic gold bullion zardozi and certified organic silks.
              </p>
            </div>
          </div>

        </div>

        {/* 4-Column Proof & Value Strip Below Hero */}
        <div className="grid grid-cols-2 md:grid-cols-4 gap-4 sm:gap-6 mt-12 pt-8 border-t border-stone-200">
          <div className="flex items-start gap-3">
            <div className="p-2 bg-stone-100 rounded-md text-stone-800 shrink-0">
              <Sparkles className="w-4 h-4 text-amber-700" />
            </div>
            <div>
              <div className="text-xs font-semibold text-stone-900">Artisanal Purity</div>
              <div className="text-xs text-stone-500 mt-0.5">100% Certified Mulberry & Handloom Silk</div>
            </div>
          </div>

          <div className="flex items-start gap-3">
            <div className="p-2 bg-stone-100 rounded-md text-stone-800 shrink-0">
              <ShieldCheck className="w-4 h-4 text-amber-700" />
            </div>
            <div>
              <div className="text-xs font-semibold text-stone-900">Live Inventory Sync</div>
              <div className="text-xs text-stone-500 mt-0.5">Automated stock reduction upon order</div>
            </div>
          </div>

          <div className="flex items-start gap-3">
            <div className="p-2 bg-stone-100 rounded-md text-stone-800 shrink-0">
              <Truck className="w-4 h-4 text-amber-700" />
            </div>
            <div>
              <div className="text-xs font-semibold text-stone-900">Express Delivery</div>
              <div className="text-xs text-stone-500 mt-0.5">Dispatched within 24h with tracked courier</div>
            </div>
          </div>

          <div className="flex items-start gap-3">
            <div className="p-2 bg-stone-100 rounded-md text-stone-800 shrink-0">
              <RefreshCw className="w-4 h-4 text-amber-700" />
            </div>
            <div>
              <div className="text-xs font-semibold text-stone-900">Full 3-Tier Architecture</div>
              <div className="text-xs text-stone-500 mt-0.5">Customer & Owner management portals</div>
            </div>
          </div>
        </div>

      </div>
    </section>
  );
};
