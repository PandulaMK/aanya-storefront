"use client";

import { useState } from "react";
import { Leaf, FlaskConical, HeartHandshake, MessageCircle, ShoppingBag, Sparkles } from "lucide-react";
import Navbar from "@/components/Navbar";
import ProductCard from "@/components/ProductCard";
import CartDrawer from "@/components/CartDrawer";
import { useStore } from "@/context/StoreContext";
import Footer from "@/components/Footer";

export default function HomePage() {
  const { products, settings, toastMessage, setIsCartOpen } = useStore();
  const [activeCategory, setActiveCategory] = useState("Shop All");
  const [searchQuery, setSearchQuery] = useState("");

  const activeOffers = settings.offers?.filter((o) => o.active) || [];

  const filteredProducts = products.filter((p) => {
    const matchesCat = activeCategory === "Shop All" || p.category === activeCategory;
    const matchesQuery =
      p.name.toLowerCase().includes(searchQuery.toLowerCase()) ||
      p.ingredients.some((i) => i.toLowerCase().includes(searchQuery.toLowerCase()));
    return matchesCat && matchesQuery;
  });

  const directWhatsAppUrl = `https://wa.me/${settings.whatsappNumber}?text=${encodeURIComponent(
    "Hello Aanya Herbal Care! I would like to inquire about your herbal products."
  )}`;

  return (
    <div className="min-h-screen flex flex-col">
      <Navbar
        activeCategory={activeCategory}
        setActiveCategory={setActiveCategory}
        searchQuery={searchQuery}
        setSearchQuery={setSearchQuery}
      />

      {/* Multiple Active Offers Strip (Controlled from Admin Panel) */}
      {activeOffers.length > 0 && (
        <div className="bg-[#FAF5ED] border-b border-[#E5DDD0] py-2.5 px-4">
          <div className="max-w-7xl mx-auto flex flex-wrap items-center justify-center gap-x-6 gap-y-1.5 text-center">
            {activeOffers.map((offer) => (
              <div key={offer.id} className="flex items-center gap-2 text-xs">
                <span className="inline-flex items-center gap-1 font-semibold text-[#3A1215] bg-[#C59B4B]/25 px-2.5 py-0.5 rounded-full">
                  <Sparkles className="w-3 h-3 text-[#3A1215]" /> {offer.title}
                </span>
                <span className="text-[#1E1412]/80">{offer.subtitle}</span>
              </div>
            ))}
          </div>
        </div>
      )}

      {/* Editorial Split Hero (Hero image customizable from Admin Panel) */}
      <section className="max-w-7xl mx-auto w-full px-4 sm:px-6 lg:px-8 py-10 lg:py-14">
        <div className="bg-white border border-[#E5DDD0] rounded-2xl overflow-hidden grid grid-cols-1 lg:grid-cols-12">
          <div className="lg:col-span-6 p-8 sm:p-12 lg:p-16 flex flex-col justify-center">
            <span className="text-xs font-semibold tracking-[0.2em] uppercase text-[#C59B4B] mb-3">
              99% Natural Herbal Care
            </span>
            <h1 className="font-serif text-4xl sm:text-5xl lg:text-6xl font-semibold text-[#1E1412] leading-[1.1]">
              Nature’s Luxury for Your Skin & Hair
            </h1>
            <p className="mt-4 text-sm sm:text-base text-[#1E1412]/75 max-w-md leading-relaxed">
              Inspired by ancient Ayurvedic remedies, crafted with pure botanical extracts for daily radiance and strength.
            </p>
            <div className="mt-8 flex flex-wrap gap-3">
              <a
                href="#catalog"
                className="px-6 py-3 rounded-lg bg-[#3A1215] hover:bg-[#290c0e] text-white text-xs sm:text-sm font-semibold transition-colors"
              >
                Shop Best Sellers
              </a>
              <a
                href="#ingredients"
                className="px-6 py-3 rounded-lg border border-[#3A1215]/30 hover:border-[#3A1215] text-[#3A1215] text-xs sm:text-sm font-semibold transition-colors"
              >
                Explore Ingredients
              </a>
            </div>
          </div>

          <div className="lg:col-span-6 bg-[#FAF5ED] min-h-[280px] lg:min-h-[420px] flex items-center justify-center p-6 sm:p-8 border-t lg:border-t-0 lg:border-l border-[#E5DDD0]">
            <img
              src={settings.heroImage}
              alt="Aanya Herbal Care Product Collection"
              className="max-h-80 w-full object-contain rounded-xl"
              onError={(e) => {
                (e.currentTarget as HTMLImageElement).src =
                  "https://placehold.co/600x420/FAF5ED/3A1215?text=Aanya+Botanical+Collection";
              }}
            />
          </div>
        </div>
      </section>

      {/* Catalog Section */}
      <main id="catalog" className="max-w-7xl mx-auto w-full px-4 sm:px-6 lg:px-8 pb-16">
        <div className="flex flex-wrap items-center justify-between gap-4 border-b border-[#E5DDD0] pb-4 mb-8">
          <div className="flex items-center gap-6">
            {["Shop All", "Skincare", "Haircare"].map((tab) => (
              <button
                key={tab}
                onClick={() => setActiveCategory(tab)}
                className={`text-xs sm:text-sm tracking-wider uppercase pb-1 border-b-2 transition-colors ${
                  activeCategory === tab
                    ? "border-[#3A1215] text-[#3A1215] font-bold"
                    : "border-transparent text-[#1E1412]/60 hover:text-[#1E1412]"
                }`}
              >
                {tab === "Shop All" ? "Best Sellers" : tab}
              </button>
            ))}
          </div>
          <p className="text-xs text-[#1E1412]/60">{filteredProducts.length} herbal formulations</p>
        </div>

        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-6">
          {filteredProducts.map((product) => (
            <ProductCard key={product.id} product={product} />
          ))}
        </div>
      </main>

      {/* Trust Strip */}
      <section id="ingredients" className="bg-white border-t border-[#E5DDD0] py-12 px-4">
        <div className="max-w-5xl mx-auto grid grid-cols-1 sm:grid-cols-3 gap-8 text-center">
          <div className="flex flex-col items-center">
            <div className="w-12 h-12 rounded-full border border-[#C59B4B] flex items-center justify-center text-[#3A1215] mb-3">
              <Leaf className="w-5 h-5" />
            </div>
            <h3 className="font-serif text-lg font-semibold">100% Herbal & Natural</h3>
            <p className="text-xs text-[#1E1412]/70 mt-1">Pure Sri Lankan & Ayurvedic plant extracts</p>
          </div>
          <div className="flex flex-col items-center">
            <div className="w-12 h-12 rounded-full border border-[#C59B4B] flex items-center justify-center text-[#3A1215] mb-3">
              <FlaskConical className="w-5 h-5" />
            </div>
            <h3 className="font-serif text-lg font-semibold">No Harsh Chemicals</h3>
            <p className="text-xs text-[#1E1412]/70 mt-1">Free from sulfates, parabens & synthetic dyes</p>
          </div>
          <div className="flex flex-col items-center">
            <div className="w-12 h-12 rounded-full border border-[#C59B4B] flex items-center justify-center text-[#3A1215] mb-3">
              <HeartHandshake className="w-5 h-5" />
            </div>
            <h3 className="font-serif text-lg font-semibold">Cruelty-Free</h3>
            <p className="text-xs text-[#1E1412]/70 mt-1">Ethically crafted and never tested on animals</p>
          </div>
        </div>
      </section>

      {/* Subtle Toast Notification when adding items */}
      {toastMessage && (
        <div className="fixed bottom-20 right-5 z-40 bg-[#3A1215] text-[#FAF5ED] px-4 py-3 rounded-xl shadow-lg border border-[#C59B4B]/40 flex items-center gap-3 text-xs">
          <span>{toastMessage}</span>
          <button
            onClick={() => setIsCartOpen(true)}
            className="font-bold text-[#C59B4B] underline flex items-center gap-1"
          >
            <ShoppingBag className="w-3.5 h-3.5" /> View Bag
          </button>
        </div>
      )}

      {/* Floating WhatsApp Direct Chat Button */}
      <a
        href={directWhatsAppUrl}
        target="_blank"
        rel="noopener noreferrer"
        aria-label="Chat with Aanya Herbal Care on WhatsApp"
        className="fixed bottom-5 right-5 z-40 flex items-center gap-2 bg-[#25D366] hover:bg-[#1ebe5d] text-white font-semibold text-xs sm:text-sm px-4 py-3 rounded-full shadow-xl transition-transform hover:scale-105"
      >
        <MessageCircle className="w-5 h-5 fill-white text-[#25D366]" />
        <span className="hidden sm:inline">Chat on WhatsApp</span>
      </a>

      <Footer onSelectCategory={setActiveCategory} />

      <CartDrawer />
    </div>
  );
}