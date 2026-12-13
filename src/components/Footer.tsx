"use client";

import Link from "next/link";
import { Clock, ExternalLink, Mail, MapPin, MessageCircle, Phone } from "lucide-react";
import { useStore } from "@/context/StoreContext";

interface FooterProps {
  onSelectCategory?: (category: string) => void;
}

export default function Footer({ onSelectCategory }: FooterProps) {
  const { settings } = useStore();

  const address = settings.storeAddress || "No. 42, Peradeniya Road, Kandy, Sri Lanka";
  const hours = settings.storeHours || "Mon – Sat: 9:00 AM – 6:30 PM";
  const mapUrl = settings.mapEmbedUrl || "https://www.google.com/maps?q=Kandy,Sri+Lanka&output=embed";

  const whatsappLink = `https://wa.me/${settings.whatsappNumber}?text=${encodeURIComponent(
    "Hello Aanya Herbal Care! I would like to visit or inquire about your products."
  )}`;

  const directionsLink = `https://www.google.com/maps/search/?api=1&query=${encodeURIComponent(address)}`;

  return (
    <footer className="bg-[#3A1215] text-[#FAF5ED] border-t border-[#C59B4B]/30">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-12 lg:py-16">
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-12 gap-10">
          {/* Column 1: Brand Identity & Story (4 cols) */}
          <div className="lg:col-span-4 space-y-4">
            <div className="flex items-center gap-2.5">
              <span className="w-9 h-9 rounded-full border border-[#C59B4B] flex items-center justify-center text-[#C59B4B] font-serif text-lg">
                ✿
              </span>
              <span className="font-serif text-3xl tracking-tight text-[#C59B4B] font-semibold lowercase">
                aanya
              </span>
            </div>
            <p className="text-xs sm:text-sm text-[#FAF5ED]/80 leading-relaxed max-w-sm">
              Nature’s luxury for your skin and hair. Crafted in Sri Lanka with 99% natural herbal and Ayurvedic botanicals—free from harsh chemicals.
            </p>
            <div className="pt-2 flex flex-wrap gap-3">
              <a
                href={whatsappLink}
                target="_blank"
                rel="noopener noreferrer"
                className="inline-flex items-center gap-2 px-4 py-2 rounded-lg bg-[#205238] hover:bg-[#173d29] text-white text-xs font-semibold transition-colors"
              >
                <MessageCircle className="w-4 h-4" />
                Chat on WhatsApp
              </a>
              <Link
                href="/admin"
                className="inline-flex items-center px-3.5 py-2 rounded-lg border border-[#C59B4B]/40 text-[#C59B4B] hover:bg-[#C59B4B]/10 text-xs font-medium transition-colors"
              >
                Admin Portal
              </Link>
            </div>
          </div>

          {/* Column 2: Quick Links & Visit Info (4 cols) */}
          <div className="lg:col-span-4 grid grid-cols-2 sm:grid-cols-1 gap-6">
            <div>
              <h3 className="font-serif text-base font-semibold text-[#C59B4B] uppercase tracking-wider mb-3">
                Explore
              </h3>
              <ul className="space-y-2 text-xs sm:text-sm text-[#FAF5ED]/80">
                {["Shop All", "Skincare", "Haircare"].map((cat) => (
                  <li key={cat}>
                    <a
                      href="#catalog"
                      onClick={() => onSelectCategory?.(cat)}
                      className="hover:text-[#C59B4B] transition-colors"
                    >
                      {cat}
                    </a>
                  </li>
                ))}
                <li>
                  <a href="#ingredients" className="hover:text-[#C59B4B] transition-colors">
                    Our Ayurvedic Ingredients
                  </a>
                </li>
              </ul>
            </div>

            <div className="space-y-2.5 text-xs sm:text-sm text-[#FAF5ED]/85">
              <h3 className="font-serif text-base font-semibold text-[#C59B4B] uppercase tracking-wider mb-2">
                Visit Our Apothecary
              </h3>
              <p className="flex items-start gap-2.5">
                <MapPin className="w-4 h-4 text-[#C59B4B] shrink-0 mt-0.5" />
                <span>{address}</span>
              </p>
              <p className="flex items-center gap-2.5">
                <Clock className="w-4 h-4 text-[#C59B4B] shrink-0" />
                <span>{hours}</span>
              </p>
              <p className="flex items-center gap-2.5">
                <Phone className="w-4 h-4 text-[#C59B4B] shrink-0" />
                <span>+{settings.whatsappNumber}</span>
              </p>
              <p className="flex items-center gap-2.5">
                <Mail className="w-4 h-4 text-[#C59B4B] shrink-0" />
                <span>care@aanyaherbal.lk</span>
              </p>
            </div>
          </div>

          {/* Column 3: Interactive Location Map (4 cols) */}
          <div className="lg:col-span-4 space-y-2.5">
            <div className="flex items-center justify-between">
              <h3 className="font-serif text-base font-semibold text-[#C59B4B] uppercase tracking-wider">
                Find Us
              </h3>
              <a
                href={directionsLink}
                target="_blank"
                rel="noopener noreferrer"
                className="inline-flex items-center gap-1 text-xs text-[#C59B4B] hover:underline"
              >
                Get Directions <ExternalLink className="w-3 h-3" />
              </a>
            </div>

            <div className="w-full h-52 rounded-xl overflow-hidden border border-[#C59B4B]/40 bg-[#FAF5ED]/10 shadow-inner">
              <iframe
                title="Aanya Herbal Care Store Location"
                src={mapUrl}
                className="w-full h-full border-0"
                loading="lazy"
                referrerPolicy="no-referrer-when-downgrade"
              />
            </div>
          </div>
        </div>

        {/* Bottom Copyright Strip */}
        <div className="mt-10 pt-6 border-t border-[#FAF5ED]/15 flex flex-col sm:flex-row items-center justify-between gap-3 text-xs text-[#FAF5ED]/60">
          <p>© {new Date().getFullYear()} Aanya Herbal Care. All rights reserved.</p>
          <p>Islandwide Delivery across Sri Lanka • 99% Natural Formulations</p>
        </div>
      </div>
    </footer>
  );
}