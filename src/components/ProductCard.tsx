"use client";

import Link from "next/link";
import { useState } from "react";
import { Star, Sparkles, Minus, Plus, Check } from "lucide-react";
import { Product } from "@/data/initialData";
import { useStore } from "@/context/StoreContext";

const BUTTON_STYLES: Record<Product["accent"], string> = {
  maroon: "bg-[#3A1215] hover:bg-[#290c0e] text-white",
  sage: "bg-[#205238] hover:bg-[#173d29] text-white",
  clitoria: "bg-[#2C4DBF] hover:bg-[#213a94] text-white",
};

export default function ProductCard({ product }: { product: Product }) {
  const { addToCart } = useStore();
  const [showInci, setShowInci] = useState(false);
  const [selectingQty, setSelectingQty] = useState(false);
  const [qty, setQty] = useState(1);

  const handleConfirmAdd = () => {
    addToCart(product, qty);
    setSelectingQty(false);
    setQty(1);
  };

  return (
    <div className="bg-white border border-[#E5DDD0] rounded-xl p-4 flex flex-col justify-between transition-all hover:shadow-md group">
      <div>
        <div className="relative aspect-square rounded-lg bg-[#FAF5ED] border border-[#E5DDD0]/60 mb-4 overflow-hidden flex items-center justify-center p-4">
          <Link href={`/product/${product.id}`} className="w-full h-full flex items-center justify-center">
            <img
              src={product.image}
              alt={product.name}
              className="object-contain h-full w-full transition-transform duration-300 group-hover:scale-105"
              onError={(e) => {
                (e.currentTarget as HTMLImageElement).src =
                  "https://placehold.co/400x400/FAF5ED/3A1215?text=Aanya+Herbal";
              }}
            />
          </Link>
          <button
            onClick={() => setShowInci(!showInci)}
            className="absolute top-2.5 right-2.5 bg-white/90 backdrop-blur border border-[#E5DDD0] text-[11px] font-medium px-2.5 py-1 rounded-full text-[#3A1215] hover:border-[#C59B4B]"
          >
            {showInci ? "Close" : "INCI +"}
          </button>
        </div>

        {showInci ? (
          <div className="mb-3 p-3 rounded-lg bg-[#FAF5ED] border border-[#E5DDD0] text-xs space-y-1">
            <p className="font-semibold text-[#3A1215] flex items-center gap-1">
              <Sparkles className="w-3.5 h-3.5 text-[#C59B4B]" /> Key Herbal Actives
            </p>
            <p className="text-[#1E1412]/80 leading-relaxed">{product.ingredients.join(" • ")}</p>
          </div>
        ) : (
          <Link href={`/product/${product.id}`} className="block">
            <h3 className="font-semibold text-sm text-[#1E1412] group-hover:text-[#3A1215] leading-snug">
              {product.name} <span className="text-[#1E1412]/60 font-normal">({product.size})</span>
            </h3>
            <p className="font-bold text-sm text-[#3A1215] mt-1">
              Rs. {product.price.toLocaleString()}/-
            </p>
            <div className="flex items-center gap-1.5 mt-1.5 text-xs text-[#1E1412]/70">
              <Star className="w-3.5 h-3.5 fill-[#C59B4B] text-[#C59B4B]" />
              <span className="font-semibold text-[#1E1412]">{product.rating}</span>
              <span className="truncate">{product.benefit}</span>
            </div>
          </Link>
        )}
      </div>

      <div className="mt-4">
        {selectingQty ? (
          <div className="flex items-center gap-2">
            <div className="flex items-center justify-between border border-[#E5DDD0] bg-[#FAF5ED] rounded-lg px-2.5 py-2 flex-1">
              <button
                type="button"
                onClick={() => setQty((q) => Math.max(1, q - 1))}
                className="p-0.5 text-[#3A1215] hover:opacity-70"
              >
                <Minus className="w-3.5 h-3.5" />
              </button>
              <span className="text-xs font-bold text-[#1E1412]">{qty}</span>
              <button
                type="button"
                onClick={() => setQty((q) => q + 1)}
                className="p-0.5 text-[#3A1215] hover:opacity-70"
              >
                <Plus className="w-3.5 h-3.5" />
              </button>
            </div>
            <button
              type="button"
              onClick={handleConfirmAdd}
              className={`py-2 px-3.5 rounded-lg text-xs font-semibold flex items-center gap-1 transition-colors ${
                BUTTON_STYLES[product.accent]
              }`}
            >
              <Check className="w-3.5 h-3.5" /> Add
            </button>
          </div>
        ) : (
          <button
            type="button"
            onClick={() => setSelectingQty(true)}
            className={`w-full py-2.5 px-4 rounded-lg text-xs font-semibold tracking-wide transition-colors ${
              BUTTON_STYLES[product.accent]
            }`}
          >
            Add to Cart
          </button>
        )}
      </div>
    </div>
  );
}