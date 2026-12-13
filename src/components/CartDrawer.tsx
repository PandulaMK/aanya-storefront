"use client";

import { useState } from "react";
import { MessageCircle, Minus, Plus, X } from "lucide-react";
import { useStore } from "@/context/StoreContext";

export default function CartDrawer() {
  const { cart, isCartOpen, setIsCartOpen, updateCartQty, placeWhatsAppOrder, settings } = useStore();
  const [name, setName] = useState("");
  const [phone, setPhone] = useState("");
  const [address, setAddress] = useState("");

  if (!isCartOpen) return null;

  const subtotal = cart.reduce((sum, item) => sum + item.price * item.qty, 0);
  const delivery = subtotal === 0 || subtotal >= 3500 ? 0 : 350;
  const total = subtotal + delivery;

const handleCheckout = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!name.trim() || !phone.trim() || !address.trim() || cart.length === 0) return;

    const order = await placeWhatsAppOrder({ name, phone, address });

    const lines = [
      `*New Order - Aanya Herbal Care* (${order.orderCode})`,
      ``,
      ...order.items.map((i) => `• ${i.name} (${i.size}) x${i.qty} = Rs. ${(i.price * i.qty).toLocaleString()}`),
      ``,
      `Subtotal: Rs. ${order.subtotal.toLocaleString()}`,
      `Delivery: ${order.deliveryFee === 0 ? "FREE" : `Rs. ${order.deliveryFee}`}`,
      `*Total: Rs. ${order.total.toLocaleString()}/-*`,
      ``,
      `*Customer Details:*`,
      `Name: ${order.customerName}`,
      `Phone: ${order.customerPhone}`,
      `Address: ${order.deliveryAddress}`,
    ];

    const waUrl = `https://wa.me/${settings.whatsappNumber}?text=${encodeURIComponent(lines.join("\n"))}`;
    window.open(waUrl, "_blank", "noopener,noreferrer");
  };

  return (
    <div className="fixed inset-0 z-50 flex justify-end bg-black/40 backdrop-blur-xs">
      <div className="w-full max-w-md bg-[#FAF5ED] h-full flex flex-col justify-between shadow-2xl border-l border-[#E5DDD0]">
        {/* Header */}
        <div className="p-5 bg-white border-b border-[#E5DDD0] flex items-center justify-between">
          <h2 className="font-serif text-xl font-semibold text-[#3A1215]">Your Herbal Bag</h2>
          <button onClick={() => setIsCartOpen(false)} className="p-1.5 text-[#1E1412]/70 hover:text-[#1E1412]">
            <X className="w-5 h-5" />
          </button>
        </div>

        {/* Cart Items + WhatsApp Form */}
        <div className="flex-1 overflow-y-auto p-5 space-y-6">
          {cart.length === 0 ? (
            <p className="text-center text-sm text-[#1E1412]/60 py-12">
              Your bag is empty. Explore our Ayurvedic skincare and haircare remedies.
            </p>
          ) : (
            <>
              <div className="space-y-3">
                {cart.map((item) => (
                  <div
                    key={item.productId}
                    className="bg-white p-3.5 rounded-lg border border-[#E5DDD0] flex items-center justify-between gap-3"
                  >
                    <div>
                      <p className="text-sm font-semibold text-[#1E1412]">{item.name}</p>
                      <p className="text-xs text-[#1E1412]/60">
                        {item.size} • Rs. {item.price.toLocaleString()}
                      </p>
                    </div>
                    <div className="flex items-center gap-2 border border-[#E5DDD0] rounded-lg px-2 py-1">
                      <button onClick={() => updateCartQty(item.productId, -1)}>
                        <Minus className="w-3.5 h-3.5" />
                      </button>
                      <span className="text-xs font-semibold w-5 text-center">{item.qty}</span>
                      <button onClick={() => updateCartQty(item.productId, 1)}>
                        <Plus className="w-3.5 h-3.5" />
                      </button>
                    </div>
                  </div>
                ))}
              </div>

              <form id="wa-checkout-form" onSubmit={handleCheckout} className="space-y-3 pt-4 border-t border-[#E5DDD0]">
                <p className="text-xs font-semibold uppercase tracking-wider text-[#3A1215]">
                  Delivery Details (Cash on Delivery / Bank Transfer via WhatsApp)
                </p>
                <input
                  required
                  type="text"
                  placeholder="Full Name"
                  value={name}
                  onChange={(e) => setName(e.target.value)}
                  className="w-full bg-white border border-[#E5DDD0] rounded-lg px-3.5 py-2.5 text-sm focus:outline-none focus:border-[#C59B4B]"
                />
                <input
                  required
                  type="tel"
                  placeholder="WhatsApp / Mobile Number (e.g. 077 123 4567)"
                  value={phone}
                  onChange={(e) => setPhone(e.target.value)}
                  className="w-full bg-white border border-[#E5DDD0] rounded-lg px-3.5 py-2.5 text-sm focus:outline-none focus:border-[#C59B4B]"
                />
                <textarea
                  required
                  rows={2}
                  placeholder="Delivery Address & City"
                  value={address}
                  onChange={(e) => setAddress(e.target.value)}
                  className="w-full bg-white border border-[#E5DDD0] rounded-lg px-3.5 py-2.5 text-sm focus:outline-none focus:border-[#C59B4B]"
                />
              </form>
            </>
          )}
        </div>

        {/* Footer Totals & Submit */}
        {cart.length > 0 && (
          <div className="p-5 bg-white border-t border-[#E5DDD0] space-y-3">
            <div className="text-xs space-y-1 text-[#1E1412]/75">
              <div className="flex justify-between">
                <span>Subtotal</span>
                <span>Rs. {subtotal.toLocaleString()}</span>
              </div>
              <div className="flex justify-between">
                <span>Islandwide Delivery {subtotal >= 3500 && "(Free Over Rs. 3,500)"}</span>
                <span>{delivery === 0 ? "FREE" : `Rs. ${delivery}`}</span>
              </div>
              <div className="flex justify-between text-sm font-bold text-[#3A1215] pt-1.5 border-t border-[#E5DDD0]">
                <span>Total</span>
                <span>Rs. {total.toLocaleString()}/-</span>
              </div>
            </div>

            <button
              type="submit"
              form="wa-checkout-form"
              className="w-full py-3 px-4 rounded-lg bg-[#205238] hover:bg-[#173d29] text-white text-sm font-semibold flex items-center justify-center gap-2 transition-colors"
            >
              <MessageCircle className="w-4 h-4" />
              Order via WhatsApp
            </button>
          </div>
        )}
      </div>
    </div>
  );
}