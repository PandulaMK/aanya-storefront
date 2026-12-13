"use client";

import React, { createContext, useContext, useEffect, useState } from "react";
import { supabase } from "@/lib/supabase";
import {
  INITIAL_PRODUCTS,
  INITIAL_SETTINGS,
  OrderItem,
  Product,
  StoreSettings,
  WhatsAppOrder,
} from "@/data/initialData";

interface StoreContextType {
  products: Product[];
  cart: OrderItem[];
  orders: WhatsAppOrder[];
  settings: StoreSettings;
  loading: boolean;
  isCartOpen: boolean;
  setIsCartOpen: (open: boolean) => void;
  addToCart: (product: Product) => void;
  updateCartQty: (productId: string, delta: number) => void;
  placeWhatsAppOrder: (details: { name: string; phone: string; address: string }) => Promise<WhatsAppOrder>;
  fetchAdminOrders: () => Promise<void>;
  addProduct: (product: Omit<Product, "id">) => Promise<void>;
  deleteProduct: (id: string) => Promise<void>;
  updateOrderStatus: (orderId: string, status: WhatsAppOrder["status"]) => Promise<void>;
  updateSettings: (newSettings: StoreSettings) => Promise<void>;
}

const StoreContext = createContext<StoreContextType | null>(null);

export function StoreProvider({ children }: { children: React.ReactNode }) {
  const [products, setProducts] = useState<Product[]>(INITIAL_PRODUCTS);
  const [cart, setCart] = useState<OrderItem[]>([]);
  const [orders, setOrders] = useState<WhatsAppOrder[]>([]);
  const [settings, setSettings] = useState<StoreSettings>(INITIAL_SETTINGS);
  const [loading, setLoading] = useState(true);
  const [isCartOpen, setIsCartOpen] = useState(false);

  // Load live products & settings on startup
  useEffect(() => {
    async function loadStorefrontData() {
      const [{ data: prodData }, { data: setData }] = await Promise.all([
        supabase.from("products").select("*").order("created_at", { ascending: true }),
        supabase.from("store_settings").select("*").eq("id", 1).single(),
      ]);

      if (prodData && prodData.length > 0) setProducts(prodData as Product[]);
      if (setData) {
        setSettings({
          whatsappNumber: setData.whatsapp_number,
          announcementText: setData.announcement_text,
          promoActive: setData.promo_active,
          promoTitle: setData.promo_title,
          promoSubtitle: setData.promo_subtitle,
        });
      }
      setLoading(false);
    }
    loadStorefrontData();
  }, []);

  const fetchAdminOrders = async () => {
    const { data } = await supabase.from("orders").select("*").order("created_at", { ascending: false });
    if (data) {
      setOrders(
        data.map((row) => ({
          id: row.id,
          orderCode: row.order_code,
          customerName: row.customer_name,
          customerPhone: row.customer_phone,
          deliveryAddress: row.delivery_address,
          items: row.items,
          subtotal: row.subtotal,
          deliveryFee: row.delivery_fee,
          total: row.total,
          status: row.status,
          createdAt: new Date(row.created_at).toLocaleString("en-LK", {
            dateStyle: "medium",
            timeStyle: "short",
          }),
        }))
      );
    }
  };

  const addToCart = (product: Product) => {
    setCart((prev) => {
      const existing = prev.find((i) => i.productId === product.id);
      if (existing) {
        return prev.map((i) => (i.productId === product.id ? { ...i, qty: i.qty + 1 } : i));
      }
      return [...prev, { productId: product.id, name: product.name, size: product.size, price: product.price, qty: 1 }];
    });
    setIsCartOpen(true);
  };

  const updateCartQty = (productId: string, delta: number) => {
    setCart((prev) =>
      prev
        .map((item) => (item.productId === productId ? { ...item, qty: item.qty + delta } : item))
        .filter((item) => item.qty > 0)
    );
  };

  const placeWhatsAppOrder = async ({ name, phone, address }: { name: string; phone: string; address: string }) => {
    const subtotal = cart.reduce((sum, item) => sum + item.price * item.qty, 0);
    const deliveryFee = subtotal >= 3500 ? 0 : 350;
    const total = subtotal + deliveryFee;
    const orderCode = `AA-${Math.floor(1000 + Math.random() * 9000)}`;

    const { error } = await supabase.from("orders").insert({
      order_code: orderCode,
      customer_name: name,
      customer_phone: phone,
      delivery_address: address,
      items: cart,
      subtotal,
      delivery_fee: deliveryFee,
      total,
      status: "Pending WhatsApp",
    });

    if (error) console.error("Order insert error:", error.message);

    const newOrder: WhatsAppOrder = {
      id: crypto.randomUUID(),
      orderCode,
      customerName: name,
      customerPhone: phone,
      deliveryAddress: address,
      items: [...cart],
      subtotal,
      deliveryFee,
      total,
      status: "Pending WhatsApp",
      createdAt: "Just now",
    };

    setCart([]);
    setIsCartOpen(false);
    return newOrder;
  };

  const addProduct = async (product: Omit<Product, "id">) => {
    const { data, error } = await supabase.from("products").insert(product).select().single();
    if (!error && data) setProducts((prev) => [...prev, data as Product]);
  };

  const deleteProduct = async (id: string) => {
    const { error } = await supabase.from("products").delete().eq("id", id);
    if (!error) setProducts((prev) => prev.filter((p) => p.id !== id));
  };

  const updateOrderStatus = async (orderId: string, status: WhatsAppOrder["status"]) => {
    const { error } = await supabase.from("orders").update({ status }).eq("id", orderId);
    if (!error) setOrders((prev) => prev.map((o) => (o.id === orderId ? { ...o, status } : o)));
  };

  const updateSettings = async (next: StoreSettings) => {
    const { error } = await supabase
      .from("store_settings")
      .update({
        whatsapp_number: next.whatsappNumber,
        announcement_text: next.announcementText,
        promo_active: next.promoActive,
        promo_title: next.promoTitle,
        promo_subtitle: next.promoSubtitle,
      })
      .eq("id", 1);

    if (!error) setSettings(next);
  };

  return (
    <StoreContext.Provider
      value={{
        products,
        cart,
        orders,
        settings,
        loading,
        isCartOpen,
        setIsCartOpen,
        addToCart,
        updateCartQty,
        placeWhatsAppOrder,
        fetchAdminOrders,
        addProduct,
        deleteProduct,
        updateOrderStatus,
        updateSettings,
      }}
    >
      {children}
    </StoreContext.Provider>
  );
}

export const useStore = () => {
  const ctx = useContext(StoreContext);
  if (!ctx) throw new Error("useStore must be used inside StoreProvider");
  return ctx;
};