"use client";

import Link from "next/link";
import { useEffect, useState } from "react";
import { Menu, Search, ShoppingBag, User, X } from "lucide-react";
import { useStore } from "@/context/StoreContext";
import { supabase } from "@/lib/supabase";

interface NavbarProps {
  activeCategory: string;
  setActiveCategory: (cat: string) => void;
  searchQuery: string;
  setSearchQuery: (q: string) => void;
}

export default function Navbar({
  activeCategory,
  setActiveCategory,
  searchQuery,
  setSearchQuery,
}: NavbarProps) {
  const { cart, setIsCartOpen, settings } = useStore();
  const [mobileMenuOpen, setMobileMenuOpen] = useState(false);
  const [userEmail, setUserEmail] = useState<string | null>(null);

  useEffect(() => {
    supabase.auth.getSession().then(({ data: { session } }) => {
      setUserEmail(session?.user?.email || null);
    });

    const { data: listener } = supabase.auth.onAuthStateChange((_event, session) => {
      setUserEmail(session?.user?.email || null);
    });

    return () => listener.subscription.unsubscribe();
  }, []);

  const totalItems = cart.reduce((acc, item) => acc + item.qty, 0);
  const navLinks = ["Shop All", "Skincare", "Haircare"];

  const handleSignOut = async () => {
    await supabase.auth.signOut();
    setUserEmail(null);
    setMobileMenuOpen(false);
  };

  return (
    <header className="sticky top-0 z-40 bg-white/95 backdrop-blur border-b border-[#E5DDD0]">
      {/* Announcement Bar */}
      <div className="bg-[#3A1215] text-[#FAF5ED] text-center text-xs tracking-wide py-2 px-4">
        {settings.announcementText}
      </div>

      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 h-16 flex items-center justify-between gap-4">
        {/* Left: Mobile Menu + Dynamic Brand Logo */}
        <div className="flex items-center gap-3">
          <button
            onClick={() => setMobileMenuOpen(!mobileMenuOpen)}
            className="md:hidden p-2 text-[#1E1412]"
            aria-label="Toggle Menu"
          >
            {mobileMenuOpen ? <X className="w-5 h-5" /> : <Menu className="w-5 h-5" />}
          </button>

          <Link
            href="/"
            onClick={() => setActiveCategory("Shop All")}
            className="flex items-center gap-2.5 group"
          >
            {settings.logoUrl ? (
              <img
                src={settings.logoUrl}
                alt="Aanya Herbal Care"
                className="h-10 w-auto object-contain"
              />
            ) : (
              <>
                <span className="w-8 h-8 rounded-full border border-[#C59B4B] flex items-center justify-center text-[#C59B4B] font-serif text-lg">
                  ✿
                </span>
                <span className="font-serif text-2xl tracking-tight text-[#C59B4B] font-semibold lowercase">
                  aanya
                </span>
              </>
            )}
          </Link>
        </div>

        {/* Center: Desktop Category Links */}
        <nav className="hidden md:flex items-center gap-8 text-sm font-medium">
          {navLinks.map((link) => (
            <button
              key={link}
              onClick={() => setActiveCategory(link)}
              className={`py-1 border-b-2 transition-colors ${
                activeCategory === link
                  ? "border-[#C59B4B] text-[#3A1215] font-semibold"
                  : "border-transparent text-[#1E1412]/75 hover:text-[#3A1215]"
              }`}
            >
              {link}
            </button>
          ))}
          <a href="#ingredients" className="text-[#1E1412]/75 hover:text-[#3A1215] transition-colors">
            Our Ingredients
          </a>
        </nav>

        {/* Right: Search, Cart & Unified Account Sign In */}
        <div className="flex items-center gap-3">
          <div className="hidden sm:flex items-center bg-[#FAF5ED] border border-[#E5DDD0] rounded-full px-3 py-1.5">
            <Search className="w-4 h-4 text-[#1E1412]/50 mr-2" />
            <input
              type="text"
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
              placeholder="Search herbs..."
              className="bg-transparent text-xs focus:outline-none w-28 lg:w-40"
            />
          </div>

          <button
            onClick={() => setIsCartOpen(true)}
            className="relative p-2 text-[#1E1412] hover:text-[#3A1215] transition-colors"
            aria-label="Open Cart"
          >
            <ShoppingBag className="w-5 h-5" />
            {totalItems > 0 && (
              <span className="absolute -top-0.5 -right-0.5 w-4 h-4 rounded-full bg-[#3A1215] text-white text-[10px] flex items-center justify-center font-semibold">
                {totalItems}
              </span>
            )}
          </button>

          {userEmail ? (
            <button
              onClick={handleSignOut}
              className="hidden sm:inline-flex items-center gap-1.5 text-xs font-medium px-3 py-1.5 rounded-full border border-[#E5DDD0] text-[#3A1215] hover:bg-[#FAF5ED] transition-colors"
            >
              <User className="w-3.5 h-3.5 text-[#C59B4B]" />
              Sign Out
            </button>
          ) : (
            <Link
              href="/login"
              className="hidden sm:inline-flex items-center gap-1.5 text-xs font-medium px-3 py-1.5 rounded-full border border-[#E5DDD0] text-[#3A1215] hover:bg-[#FAF5ED] transition-colors"
            >
              <User className="w-3.5 h-3.5 text-[#C59B4B]" />
              Sign In
            </Link>
          )}
        </div>
      </div>

      {/* Mobile Drawer */}
      {mobileMenuOpen && (
        <div className="md:hidden bg-[#FAF5ED] border-b border-[#E5DDD0] px-4 py-4 space-y-3">
          {navLinks.map((link) => (
            <button
              key={link}
              onClick={() => {
                setActiveCategory(link);
                setMobileMenuOpen(false);
              }}
              className="block w-full text-left py-1.5 text-sm font-medium text-[#1E1412]"
            >
              {link}
            </button>
          ))}
          {userEmail ? (
            <button
              onClick={handleSignOut}
              className="block w-full text-left pt-2 border-t border-[#E5DDD0] text-sm font-semibold text-[#3A1215]"
            >
              Sign Out ({userEmail})
            </button>
          ) : (
            <Link
              href="/login"
              onClick={() => setMobileMenuOpen(false)}
              className="block pt-2 border-t border-[#E5DDD0] text-sm font-semibold text-[#3A1215]"
            >
              Sign In / Create Account →
            </Link>
          )}
        </div>
      )}
    </header>
  );
}