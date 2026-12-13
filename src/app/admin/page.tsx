"use client";

import { useEffect, useState } from "react";
import Link from "next/link";
import { ArrowLeft, CheckCircle2, Loader2, MessageCircle, Plus, RefreshCw, Trash2 } from "lucide-react";
import { useStore } from "@/context/StoreContext";
import { Product, StoreSettings, WhatsAppOrder } from "@/data/initialData";
import { supabase } from "@/lib/supabase";

export default function AdminPage() {
  const {
    orders,
    products,
    settings,
    fetchAdminOrders,
    addProduct,
    deleteProduct,
    updateOrderStatus,
    updateSettings,
  } = useStore();

  // Auth State
  const [isAuthenticated, setIsAuthenticated] = useState(false);
  const [checkingSession, setCheckingSession] = useState(true);
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [authError, setAuthError] = useState("");
  const [signingIn, setSigningIn] = useState(false);

  // Dashboard Tabs & Feedback
  const [activeTab, setActiveTab] = useState<"orders" | "products" | "offers">("orders");
  const [refreshingOrders, setRefreshingOrders] = useState(false);
  const [savingSettings, setSavingSettings] = useState(false);
  const [settingsSavedMsg, setSettingsSavedMsg] = useState(false);

  // New Product Form State
  const [name, setName] = useState("");
  const [size, setSize] = useState("100ml");
  const [price, setPrice] = useState("");
  const [category, setCategory] = useState<"Skincare" | "Haircare">("Skincare");
  const [accent, setAccent] = useState<Product["accent"]>("maroon");
  const [benefit, setBenefit] = useState("");
  const [ingredientsInput, setIngredientsInput] = useState("");
  const [imageUrl, setImageUrl] = useState("");
  const [addingProduct, setAddingProduct] = useState(false);

  // Local Draft State for Store Settings & Offers
  const [draftSettings, setDraftSettings] = useState<StoreSettings>(settings);

  // Sync draft settings once Supabase settings finish loading
  useEffect(() => {
    setDraftSettings(settings);
  }, [settings]);

  // Check active Supabase session on mount
  useEffect(() => {
    supabase.auth.getSession().then(({ data: { session } }) => {
      if (session) {
        setIsAuthenticated(true);
        fetchAdminOrders();
      }
      setCheckingSession(false);
    });
  }, []);

  const handleLogin = async (e: React.FormEvent) => {
    e.preventDefault();
    setAuthError("");
    setSigningIn(true);

    const { error } = await supabase.auth.signInWithPassword({
      email: email.trim(),
      password,
    });

    if (error) {
      setAuthError(error.message);
    } else {
      setIsAuthenticated(true);
      await fetchAdminOrders();
    }
    setSigningIn(false);
  };

  const handleSignOut = async () => {
    await supabase.auth.signOut();
    setIsAuthenticated(false);
    setEmail("");
    setPassword("");
  };

  const handleRefreshOrders = async () => {
    setRefreshingOrders(true);
    await fetchAdminOrders();
    setRefreshingOrders(false);
  };

  const handleCreateProduct = async (e: React.FormEvent) => {
    e.preventDefault();
    setAddingProduct(true);

    const parsedIngredients = ingredientsInput
      .split(",")
      .map((item) => item.trim())
      .filter(Boolean);

    await addProduct({
      name: name.trim(),
      size: size.trim(),
      price: Number(price),
      category,
      accent,
      rating: "5.0",
      benefit: benefit.trim() || "99% Natural Herbal Care",
      ingredients: parsedIngredients.length > 0 ? parsedIngredients : ["Ayurvedic Herbal Extracts"],
      bestseller: true,
      image: imageUrl.trim() || "/products/placeholder.jpg",
    });

    setName("");
    setPrice("");
    setBenefit("");
    setIngredientsInput("");
    setImageUrl("");
    setAddingProduct(false);
  };

  const handleSaveSettings = async (e: React.FormEvent) => {
    e.preventDefault();
    setSavingSettings(true);
    setSettingsSavedMsg(false);
    await updateSettings(draftSettings);
    setSavingSettings(false);
    setSettingsSavedMsg(true);
    setTimeout(() => setSettingsSavedMsg(false), 3000);
  };

  if (checkingSession) {
    return (
      <div className="min-h-screen flex items-center justify-center bg-[#FAF5ED] text-[#3A1215]">
        <Loader2 className="w-6 h-6 animate-spin" />
      </div>
    );
  }

  if (!isAuthenticated) {
    return (
      <div className="min-h-screen flex items-center justify-center px-4 bg-[#FAF5ED]">
        <form
          onSubmit={handleLogin}
          className="w-full max-w-sm bg-white border border-[#E5DDD0] rounded-2xl p-8 space-y-4 shadow-sm"
        >
          <div className="text-center">
            <span className="font-serif text-3xl text-[#C59B4B] font-semibold lowercase">aanya</span>
            <h1 className="font-serif text-xl font-semibold text-[#3A1215] mt-1">Admin Portal</h1>
            <p className="text-xs text-[#1E1412]/60 mt-1">Sign in with your Supabase Admin account</p>
          </div>

          {authError && (
            <div className="p-3 rounded-lg bg-red-50 border border-red-200 text-xs text-red-700">
              {authError}
            </div>
          )}

          <input
            type="email"
            required
            placeholder="Admin Email"
            value={email}
            onChange={(e) => setEmail(e.target.value)}
            className="w-full border border-[#E5DDD0] rounded-lg px-3.5 py-2.5 text-sm focus:outline-none focus:border-[#C59B4B]"
          />
          <input
            type="password"
            required
            placeholder="Password"
            value={password}
            onChange={(e) => setPassword(e.target.value)}
            className="w-full border border-[#E5DDD0] rounded-lg px-3.5 py-2.5 text-sm focus:outline-none focus:border-[#C59B4B]"
          />
          <button
            type="submit"
            disabled={signingIn}
            className="w-full py-2.5 rounded-lg bg-[#3A1215] text-white text-sm font-semibold hover:bg-[#290c0e] disabled:opacity-60 flex items-center justify-center gap-2"
          >
            {signingIn && <Loader2 className="w-4 h-4 animate-spin" />}
            {signingIn ? "Signing In..." : "Sign In"}
          </button>
          <Link href="/" className="block text-center text-xs text-[#1E1412]/60 hover:text-[#3A1215]">
            ← Back to Storefront
          </Link>
        </form>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-[#FAF5ED]">
      <header className="bg-[#3A1215] text-[#FAF5ED] px-4 sm:px-6 py-4 flex items-center justify-between">
        <div className="flex items-center gap-4">
          <Link href="/" className="text-xs flex items-center gap-1 text-[#C59B4B] hover:underline">
            <ArrowLeft className="w-3.5 h-3.5" /> Storefront
          </Link>
          <h1 className="font-serif text-lg sm:text-xl font-semibold">Aanya Admin Dashboard</h1>
        </div>
        <button onClick={handleSignOut} className="text-xs text-[#FAF5ED]/80 hover:text-white">
          Sign Out
        </button>
      </header>

      <div className="max-w-6xl mx-auto p-4 sm:p-6">
        {/* Tabs & Refresh Button */}
        <div className="flex flex-wrap items-center justify-between gap-3 mb-6 border-b border-[#E5DDD0] pb-3">
          <div className="flex gap-2">
            {(["orders", "products", "offers"] as const).map((tab) => (
              <button
                key={tab}
                onClick={() => setActiveTab(tab)}
                className={`px-4 py-2 rounded-lg text-xs font-semibold uppercase tracking-wider transition-colors ${
                  activeTab === tab
                    ? "bg-[#3A1215] text-white"
                    : "bg-white text-[#1E1412] border border-[#E5DDD0] hover:border-[#C59B4B]"
                }`}
              >
                {tab === "orders" ? `Orders (${orders.length})` : tab}
              </button>
            ))}
          </div>

          {activeTab === "orders" && (
            <button
              onClick={handleRefreshOrders}
              disabled={refreshingOrders}
              className="inline-flex items-center gap-1.5 px-3 py-2 rounded-lg bg-white border border-[#E5DDD0] text-xs font-semibold text-[#3A1215] hover:border-[#C59B4B]"
            >
              <RefreshCw className={`w-3.5 h-3.5 ${refreshingOrders ? "animate-spin" : ""}`} />
              Refresh Orders
            </button>
          )}
        </div>

        {/* ORDERS TAB */}
        {activeTab === "orders" && (
          <div className="space-y-4">
            {orders.length === 0 ? (
              <div className="bg-white p-10 rounded-xl border border-[#E5DDD0] text-center text-sm text-[#1E1412]/60">
                No WhatsApp orders recorded yet. Place a test order from the storefront bag to see it appear here.
              </div>
            ) : (
              orders.map((order) => (
                <div
                  key={order.id}
                  className="bg-white p-5 rounded-xl border border-[#E5DDD0] flex flex-col md:flex-row md:items-center justify-between gap-4"
                >
                  <div className="space-y-1">
                    <div className="flex items-center gap-2">
                      <span className="font-bold text-sm text-[#3A1215]">{order.orderCode}</span>
                      <span className="text-xs text-[#1E1412]/60">{order.createdAt}</span>
                    </div>
                    <p className="text-sm font-semibold">
                      {order.customerName} • <span className="font-normal">{order.customerPhone}</span>
                    </p>
                    <p className="text-xs text-[#1E1412]/70">{order.deliveryAddress}</p>
                    <p className="text-xs text-[#3A1215] pt-1">
                      {order.items.map((i) => `${i.name} (${i.size}) x${i.qty}`).join(", ")} —{" "}
                      <strong>Rs. {order.total.toLocaleString()}/-</strong>
                    </p>
                  </div>

                  <div className="flex items-center gap-2">
                    <select
                      value={order.status}
                      onChange={(e) => updateOrderStatus(order.id, e.target.value as WhatsAppOrder["status"])}
                      className="text-xs border border-[#E5DDD0] rounded-lg px-3 py-2 bg-[#FAF5ED]"
                    >
                      <option value="Pending WhatsApp">Pending WhatsApp</option>
                      <option value="Confirmed">Confirmed</option>
                      <option value="Dispatched">Dispatched</option>
                      <option value="Delivered">Delivered</option>
                    </select>
                    <a
                      href={`https://wa.me/${order.customerPhone.replace(/\D/g, "")}`}
                      target="_blank"
                      rel="noreferrer"
                      className="inline-flex items-center gap-1.5 px-3 py-2 rounded-lg bg-[#205238] hover:bg-[#173d29] text-white text-xs font-semibold"
                    >
                      <MessageCircle className="w-3.5 h-3.5" /> Chat
                    </a>
                  </div>
                </div>
              ))
            )}
          </div>
        )}

        {/* PRODUCTS TAB */}
        {activeTab === "products" && (
          <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
            <form
              onSubmit={handleCreateProduct}
              className="bg-white p-5 rounded-xl border border-[#E5DDD0] space-y-3 h-fit"
            >
              <h2 className="font-serif text-lg font-semibold text-[#3A1215]">Add New Product</h2>
              <input
                required
                placeholder="Product Name"
                value={name}
                onChange={(e) => setName(e.target.value)}
                className="w-full border border-[#E5DDD0] rounded-lg px-3 py-2 text-sm"
              />
              <div className="grid grid-cols-2 gap-2">
                <input
                  required
                  placeholder="Size (e.g. 100ml)"
                  value={size}
                  onChange={(e) => setSize(e.target.value)}
                  className="border border-[#E5DDD0] rounded-lg px-3 py-2 text-sm"
                />
                <input
                  required
                  type="number"
                  placeholder="Price (Rs.)"
                  value={price}
                  onChange={(e) => setPrice(e.target.value)}
                  className="border border-[#E5DDD0] rounded-lg px-3 py-2 text-sm"
                />
              </div>
              <div className="grid grid-cols-2 gap-2">
                <select
                  value={category}
                  onChange={(e) => setCategory(e.target.value as "Skincare" | "Haircare")}
                  className="border border-[#E5DDD0] rounded-lg px-3 py-2 text-sm"
                >
                  <option value="Skincare">Skincare</option>
                  <option value="Haircare">Haircare</option>
                </select>
                <select
                  value={accent}
                  onChange={(e) => setAccent(e.target.value as Product["accent"])}
                  className="border border-[#E5DDD0] rounded-lg px-3 py-2 text-sm"
                >
                  <option value="maroon">Maroon Button</option>
                  <option value="sage">Forest Sage Button</option>
                  <option value="clitoria">Clitoria Blue Button</option>
                </select>
              </div>
              <input
                placeholder="Short Benefit Tagline"
                value={benefit}
                onChange={(e) => setBenefit(e.target.value)}
                className="w-full border border-[#E5DDD0] rounded-lg px-3 py-2 text-sm"
              />
              <input
                placeholder="Key Ingredients (comma separated)"
                value={ingredientsInput}
                onChange={(e) => setIngredientsInput(e.target.value)}
                className="w-full border border-[#E5DDD0] rounded-lg px-3 py-2 text-sm"
              />
              <input
                placeholder="Image URL (e.g. /products/item.jpg)"
                value={imageUrl}
                onChange={(e) => setImageUrl(e.target.value)}
                className="w-full border border-[#E5DDD0] rounded-lg px-3 py-2 text-sm"
              />
              <button
                type="submit"
                disabled={addingProduct}
                className="w-full py-2.5 rounded-lg bg-[#3A1215] hover:bg-[#290c0e] text-white text-xs font-semibold flex items-center justify-center gap-1.5 disabled:opacity-60"
              >
                {addingProduct ? <Loader2 className="w-4 h-4 animate-spin" /> : <Plus className="w-4 h-4" />}
                {addingProduct ? "Saving..." : "Add to Storefront"}
              </button>
            </form>

            <div className="lg:col-span-2 space-y-3">
              {products.map((p) => (
                <div
                  key={p.id}
                  className="bg-white p-4 rounded-xl border border-[#E5DDD0] flex items-center justify-between"
                >
                  <div>
                    <p className="text-sm font-semibold">
                      {p.name} ({p.size})
                    </p>
                    <p className="text-xs text-[#1E1412]/60">
                      {p.category} • Rs. {p.price.toLocaleString()}/- • {p.benefit}
                    </p>
                  </div>
                  <button
                    onClick={() => deleteProduct(p.id)}
                    className="p-2 text-red-600 hover:bg-red-50 rounded-lg"
                    aria-label="Delete product"
                  >
                    <Trash2 className="w-4 h-4" />
                  </button>
                </div>
              ))}
            </div>
          </div>
        )}

        {/* OFFERS & SETTINGS TAB */}
        {activeTab === "offers" && (
          <form
            onSubmit={handleSaveSettings}
            className="max-w-xl bg-white p-6 rounded-xl border border-[#E5DDD0] space-y-4"
          >
            <h2 className="font-serif text-lg font-semibold text-[#3A1215]">Storefront Offers & WhatsApp Number</h2>
            <div>
              <label className="block text-xs font-semibold mb-1">Business WhatsApp Number (Country code, no +)</label>
              <input
                required
                value={draftSettings.whatsappNumber}
                onChange={(e) => setDraftSettings({ ...draftSettings, whatsappNumber: e.target.value })}
                className="w-full border border-[#E5DDD0] rounded-lg px-3 py-2 text-sm"
              />
            </div>
            <div>
              <label className="block text-xs font-semibold mb-1">Top Announcement Bar</label>
              <input
                required
                value={draftSettings.announcementText}
                onChange={(e) => setDraftSettings({ ...draftSettings, announcementText: e.target.value })}
                className="w-full border border-[#E5DDD0] rounded-lg px-3 py-2 text-sm"
              />
            </div>
            <label className="flex items-center gap-2 text-sm font-medium pt-2">
              <input
                type="checkbox"
                checked={draftSettings.promoActive}
                onChange={(e) => setDraftSettings({ ...draftSettings, promoActive: e.target.checked })}
              />
              Show Promotional Offer Banner on Homepage
            </label>
            <input
              placeholder="Offer Title"
              value={draftSettings.promoTitle}
              onChange={(e) => setDraftSettings({ ...draftSettings, promoTitle: e.target.value })}
              className="w-full border border-[#E5DDD0] rounded-lg px-3 py-2 text-sm"
            />
            <input
              placeholder="Offer Subtitle"
              value={draftSettings.promoSubtitle}
              onChange={(e) => setDraftSettings({ ...draftSettings, promoSubtitle: e.target.value })}
              className="w-full border border-[#E5DDD0] rounded-lg px-3 py-2 text-sm"
            />

            <div className="flex items-center gap-3 pt-2">
              <button
                type="submit"
                disabled={savingSettings}
                className="px-5 py-2.5 rounded-lg bg-[#3A1215] hover:bg-[#290c0e] text-white text-xs font-semibold disabled:opacity-60"
              >
                {savingSettings ? "Saving Changes..." : "Save Store Settings"}
              </button>
              {settingsSavedMsg && (
                <span className="inline-flex items-center gap-1 text-xs font-semibold text-[#205238]">
                  <CheckCircle2 className="w-4 h-4" /> Saved to database
                </span>
              )}
            </div>
          </form>
        )}
      </div>
    </div>
  );
}