"use client";

import { useEffect, useState } from "react";
import { useRouter } from "next/navigation";
import Link from "next/link";
import {
  ArrowLeft,
  CheckCircle2,
  ImagePlus,
  Loader2,
  MessageCircle,
  Pencil,
  Plus,
  RefreshCw,
  Trash2,
  Upload,
  X,
} from "lucide-react";
import { useStore } from "@/context/StoreContext";
import { Product, PromoOffer, StoreSettings, WhatsAppOrder } from "@/data/initialData";
import { supabase, uploadStoreImage } from "@/lib/supabase";

const ADMIN_EMAIL = (process.env.NEXT_PUBLIC_ADMIN_EMAIL || "").toLowerCase();

function formatWhatsAppPhone(raw: string): string {
  const digits = raw.replace(/\D/g, "");
  if (digits.startsWith("0")) return `94${digits.slice(1)}`;
  return digits;
}

export default function AdminPage() {
  const router = useRouter();
  const {
    orders,
    products,
    settings,
    fetchAdminOrders,
    addProduct,
    updateProduct,
    deleteProduct,
    updateOrderStatus,
    updateSettings,
  } = useStore();

  const [isAuthenticated, setIsAuthenticated] = useState(false);
  const [checkingSession, setCheckingSession] = useState(true);

  const [activeTab, setActiveTab] = useState<"orders" | "products" | "offers">("orders");
  const [orderFilter, setOrderFilter] = useState<"All" | WhatsAppOrder["status"]>("All");
  const [refreshingOrders, setRefreshingOrders] = useState(false);

  // New Product Form State
  const [name, setName] = useState("");
  const [size, setSize] = useState("100ml");
  const [price, setPrice] = useState("");
  const [category, setCategory] = useState<"Skincare" | "Haircare">("Skincare");
  const [accent, setAccent] = useState<Product["accent"]>("maroon");
  const [benefit, setBenefit] = useState("");
  const [ingredientsInput, setIngredientsInput] = useState("");
  const [howToUse, setHowToUse] = useState("");
  const [imageFile, setImageFile] = useState<File | null>(null);
  const [imagePreview, setImagePreview] = useState<string | null>(null);
  const [addingProduct, setAddingProduct] = useState(false);
  const [uploadingProductId, setUploadingProductId] = useState<string | null>(null);

  // Edit Existing Product State
  const [editingProductId, setEditingProductId] = useState<string | null>(null);
  const [editForm, setEditForm] = useState<{
    name: string;
    size: string;
    price: string;
    category: "Skincare" | "Haircare";
    accent: Product["accent"];
    benefit: string;
    ingredientsInput: string;
    howToUse: string;
  }>({
    name: "",
    size: "",
    price: "",
    category: "Skincare",
    accent: "maroon",
    benefit: "",
    ingredientsInput: "",
    howToUse: "",
  });
  const [savingEdit, setSavingEdit] = useState(false);

  // Offers & Landing Page Settings State
  const [draftSettings, setDraftSettings] = useState<StoreSettings>(settings);
  const [newOfferTitle, setNewOfferTitle] = useState("");
  const [newOfferSubtitle, setNewOfferSubtitle] = useState("");
  const [uploadingLogo, setUploadingLogo] = useState(false);
  const [uploadingHero, setUploadingHero] = useState(false);
  const [savingSettings, setSavingSettings] = useState(false);
  const [settingsSavedMsg, setSettingsSavedMsg] = useState(false);

  useEffect(() => {
    setDraftSettings(settings);
  }, [settings]);

  useEffect(() => {
    supabase.auth.getSession().then(({ data: { session } }) => {
      const userEmail = session?.user?.email?.toLowerCase() || "";
      if (session && ADMIN_EMAIL && userEmail === ADMIN_EMAIL) {
        setIsAuthenticated(true);
        fetchAdminOrders();
        setCheckingSession(false);
      } else if (session) {
        router.replace("/");
      } else {
        router.replace("/login");
      }
    });
  }, [router]);

  const handleSignOut = async () => {
    await supabase.auth.signOut();
    router.replace("/login");
  };

  const openCustomerConfirmationWhatsApp = (order: WhatsAppOrder) => {
    const waPhone = formatWhatsAppPhone(order.customerPhone);
    const message = [
      `Ayubowan ${order.customerName}! 🌿`,
      ``,
      `Your *Aanya Herbal Care* order (*${order.orderCode}*) has been *CONFIRMED*!`,
      ``,
      `*Items:*`,
      ...order.items.map((i) => `• ${i.name} (${i.size}) × ${i.qty}`),
      `*Total Payable:* Rs. ${order.total.toLocaleString()}/-`,
      `*Delivery Address:* ${order.deliveryAddress}`,
      ``,
      `We are preparing your herbal remedies with care and will notify you once dispatched. Thank you for choosing Aanya! ✨`,
    ].join("\n");

    window.open(`https://wa.me/${waPhone}?text=${encodeURIComponent(message)}`, "_blank", "noopener,noreferrer");
  };

  const handleStatusChange = async (order: WhatsAppOrder, nextStatus: WhatsAppOrder["status"]) => {
    await updateOrderStatus(order.id, nextStatus);
    if (nextStatus === "Confirmed") {
      openCustomerConfirmationWhatsApp(order);
    }
  };

  const handleProductFileSelect = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;
    setImageFile(file);
    setImagePreview(URL.createObjectURL(file));
  };

  const handleCreateProduct = async (e: React.FormEvent) => {
    e.preventDefault();
    setAddingProduct(true);

    let finalImageUrl = "/products/placeholder.jpg";
    if (imageFile) {
      const uploadedUrl = await uploadStoreImage(imageFile, "products");
      if (uploadedUrl) finalImageUrl = uploadedUrl;
    }

    const parsedIngredients = ingredientsInput
      .split(",")
      .map((i) => i.trim())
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
      howToUse: howToUse.trim() || undefined,
      bestseller: true,
      image: finalImageUrl,
    });

    setName("");
    setPrice("");
    setBenefit("");
    setIngredientsInput("");
    setHowToUse("");
    setImageFile(null);
    setImagePreview(null);
    setAddingProduct(false);
  };

  const startEditingProduct = (p: Product) => {
    setEditingProductId(p.id);
    setEditForm({
      name: p.name,
      size: p.size,
      price: String(p.price),
      category: p.category,
      accent: p.accent,
      benefit: p.benefit || "",
      ingredientsInput: (p.ingredients || []).join(", "),
      howToUse: p.howToUse || "",
    });
  };

  const handleSaveProductEdit = async (e: React.FormEvent, productId: string) => {
    e.preventDefault();
    setSavingEdit(true);

    const parsedIngredients = editForm.ingredientsInput
      .split(",")
      .map((i) => i.trim())
      .filter(Boolean);

    await updateProduct(productId, {
      name: editForm.name.trim(),
      size: editForm.size.trim(),
      price: Number(editForm.price),
      category: editForm.category,
      accent: editForm.accent,
      benefit: editForm.benefit.trim() || "99% Natural Herbal Care",
      ingredients: parsedIngredients.length > 0 ? parsedIngredients : ["Ayurvedic Herbal Extracts"],
      howToUse: editForm.howToUse.trim(),
    });

    setSavingEdit(false);
    setEditingProductId(null);
  };

  const handleReplaceExistingProductImage = async (productId: string, file?: File) => {
    if (!file) return;
    setUploadingProductId(productId);
    const uploadedUrl = await uploadStoreImage(file, "products");
    if (uploadedUrl) {
      await updateProduct(productId, { image: uploadedUrl });
    }
    setUploadingProductId(null);
  };

  const handleLogoImageUpload = async (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;
    setUploadingLogo(true);
    const uploadedUrl = await uploadStoreImage(file, "branding");
    if (uploadedUrl) {
      setDraftSettings((prev) => ({ ...prev, logoUrl: uploadedUrl }));
    }
    setUploadingLogo(false);
  };

  const handleHeroImageUpload = async (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;
    setUploadingHero(true);
    const uploadedUrl = await uploadStoreImage(file, "hero");
    if (uploadedUrl) {
      setDraftSettings((prev) => ({ ...prev, heroImage: uploadedUrl }));
    }
    setUploadingHero(false);
  };

  const handleAddOffer = () => {
    if (!newOfferTitle.trim() || !newOfferSubtitle.trim()) return;
    const newOffer: PromoOffer = {
      id: crypto.randomUUID(),
      title: newOfferTitle.trim(),
      subtitle: newOfferSubtitle.trim(),
      active: true,
    };
    setDraftSettings((prev) => ({ ...prev, offers: [...(prev.offers || []), newOffer] }));
    setNewOfferTitle("");
    setNewOfferSubtitle("");
  };

  const toggleOffer = (id: string) => {
    setDraftSettings((prev) => ({
      ...prev,
      offers: prev.offers.map((o) => (o.id === id ? { ...o, active: !o.active } : o)),
    }));
  };

  const removeOffer = (id: string) => {
    setDraftSettings((prev) => ({
      ...prev,
      offers: prev.offers.filter((o) => o.id !== id),
    }));
  };

  const handleSaveSettings = async (e: React.FormEvent) => {
    e.preventDefault();
    setSavingSettings(true);
    await updateSettings(draftSettings);
    setSavingSettings(false);
    setSettingsSavedMsg(true);
    setTimeout(() => setSettingsSavedMsg(false), 3000);
  };

  if (checkingSession || !isAuthenticated) {
    return (
      <div className="min-h-screen flex items-center justify-center bg-[#FAF5ED] text-[#3A1215]">
        <Loader2 className="w-6 h-6 animate-spin" />
      </div>
    );
  }

  const orderCategories: ("All" | WhatsAppOrder["status"])[] = [
    "All",
    "Pending WhatsApp",
    "Confirmed",
    "Dispatched",
    "Delivered",
  ];

  const filteredOrders =
    orderFilter === "All" ? orders : orders.filter((o) => o.status === orderFilter);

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
        <div className="flex flex-wrap items-center justify-between gap-3 mb-6 border-b border-[#E5DDD0] pb-3">
          <div className="flex gap-2">
            {(["orders", "products", "offers"] as const).map((tab) => (
              <button
                key={tab}
                onClick={() => setActiveTab(tab)}
                className={`px-4 py-2 rounded-lg text-xs font-semibold uppercase tracking-wider ${
                  activeTab === tab ? "bg-[#3A1215] text-white" : "bg-white text-[#1E1412] border border-[#E5DDD0]"
                }`}
              >
                {tab === "orders"
                  ? `Orders (${orders.length})`
                  : tab === "offers"
                  ? "Offers & Landing Page"
                  : "Products"}
              </button>
            ))}
          </div>

          {activeTab === "orders" && (
            <button
              onClick={async () => {
                setRefreshingOrders(true);
                await fetchAdminOrders();
                setRefreshingOrders(false);
              }}
              className="inline-flex items-center gap-1.5 px-3 py-2 rounded-lg bg-white border border-[#E5DDD0] text-xs font-semibold text-[#3A1215]"
            >
              <RefreshCw className={`w-3.5 h-3.5 ${refreshingOrders ? "animate-spin" : ""}`} /> Refresh
            </button>
          )}
        </div>

        {/* ORDERS TAB */}
        {activeTab === "orders" && (
          <div className="space-y-4">
            <div className="flex flex-wrap gap-2">
              {orderCategories.map((cat) => {
                const count =
                  cat === "All" ? orders.length : orders.filter((o) => o.status === cat).length;
                return (
                  <button
                    key={cat}
                    onClick={() => setOrderFilter(cat)}
                    className={`px-3.5 py-1.5 rounded-full text-xs font-semibold transition-colors ${
                      orderFilter === cat
                        ? "bg-[#C59B4B] text-[#1E1412]"
                        : "bg-white border border-[#E5DDD0] text-[#1E1412]/75 hover:border-[#C59B4B]"
                    }`}
                  >
                    {cat} ({count})
                  </button>
                );
              })}
            </div>

            {filteredOrders.length === 0 ? (
              <div className="bg-white p-10 rounded-xl border border-[#E5DDD0] text-center text-sm text-[#1E1412]/60">
                No orders in <strong>{orderFilter}</strong>.
              </div>
            ) : (
              filteredOrders.map((order) => (
                <div
                  key={order.id}
                  className="bg-white p-5 rounded-xl border border-[#E5DDD0] flex flex-col md:flex-row md:items-center justify-between gap-4"
                >
                  <div className="space-y-1">
                    <div className="flex items-center gap-2.5">
                      <span className="font-bold text-sm text-[#3A1215]">{order.orderCode}</span>
                      <span
                        className={`text-[11px] font-semibold px-2.5 py-0.5 rounded-full ${
                          order.status === "Pending WhatsApp"
                            ? "bg-amber-100 text-amber-800"
                            : order.status === "Confirmed"
                            ? "bg-emerald-100 text-emerald-800"
                            : order.status === "Dispatched"
                            ? "bg-blue-100 text-blue-800"
                            : "bg-stone-200 text-stone-800"
                        }`}
                      >
                        {order.status}
                      </span>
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

                  <div className="flex flex-wrap items-center gap-2">
                    <select
                      value={order.status}
                      onChange={(e) => handleStatusChange(order, e.target.value as WhatsAppOrder["status"])}
                      className="text-xs border border-[#E5DDD0] rounded-lg px-3 py-2 bg-[#FAF5ED] font-medium"
                    >
                      <option value="Pending WhatsApp">Pending WhatsApp</option>
                      <option value="Confirmed">Confirmed (Sends WhatsApp)</option>
                      <option value="Dispatched">Dispatched</option>
                      <option value="Delivered">Delivered</option>
                    </select>

                    <button
                      type="button"
                      onClick={() => openCustomerConfirmationWhatsApp(order)}
                      className="inline-flex items-center gap-1.5 px-3 py-2 rounded-lg bg-[#205238] hover:bg-[#173d29] text-white text-xs font-semibold"
                    >
                      <MessageCircle className="w-3.5 h-3.5" /> Send Confirmation
                    </button>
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

              <label className="flex flex-col items-center justify-center border-2 border-dashed border-[#E5DDD0] hover:border-[#C59B4B] rounded-xl p-4 cursor-pointer bg-[#FAF5ED]/60 transition-colors">
                {imagePreview ? (
                  <img src={imagePreview} alt="Preview" className="h-28 object-contain rounded-lg" />
                ) : (
                  <div className="text-center space-y-1">
                    <ImagePlus className="w-6 h-6 mx-auto text-[#C59B4B]" />
                    <p className="text-xs font-semibold text-[#3A1215]">Browse & Upload Product Photo</p>
                    <p className="text-[11px] text-[#1E1412]/55">PNG or JPG (Square recommended)</p>
                  </div>
                )}
                <input type="file" accept="image/*" onChange={handleProductFileSelect} className="hidden" />
              </label>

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
                  placeholder="Size (e.g. 200ml)"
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
              <textarea
                rows={3}
                placeholder="How To Use instructions..."
                value={howToUse}
                onChange={(e) => setHowToUse(e.target.value)}
                className="w-full border border-[#E5DDD0] rounded-lg px-3 py-2 text-sm"
              />
              <button
                type="submit"
                disabled={addingProduct}
                className="w-full py-2.5 rounded-lg bg-[#3A1215] hover:bg-[#290c0e] text-white text-xs font-semibold flex items-center justify-center gap-1.5 disabled:opacity-60"
              >
                {addingProduct ? <Loader2 className="w-4 h-4 animate-spin" /> : <Plus className="w-4 h-4" />}
                {addingProduct ? "Uploading & Saving..." : "Add to Storefront"}
              </button>
            </form>

            <div className="lg:col-span-2 space-y-3">
              {products.map((p) => (
                <div
                  key={p.id}
                  className="bg-white p-4 rounded-xl border border-[#E5DDD0] space-y-3"
                >
                  <div className="flex items-center justify-between gap-4">
                    <div className="flex items-center gap-3.5">
                      <img
                        src={p.image}
                        alt={p.name}
                        className="w-14 h-14 rounded-lg object-contain bg-[#FAF5ED] border border-[#E5DDD0] p-1"
                        onError={(e) => {
                          (e.currentTarget as HTMLImageElement).src =
                            "https://placehold.co/100x100/FAF5ED/3A1215?text=Aanya";
                        }}
                      />
                      <div>
                        <p className="text-sm font-semibold">
                          {p.name} ({p.size})
                        </p>
                        <p className="text-xs text-[#1E1412]/60">
                          {p.category} • Rs. {p.price.toLocaleString()}/- • {p.benefit}
                        </p>
                      </div>
                    </div>

                    <div className="flex items-center gap-2">
                      <button
                        type="button"
                        onClick={() =>
                          editingProductId === p.id ? setEditingProductId(null) : startEditingProduct(p)
                        }
                        className="inline-flex items-center gap-1 px-2.5 py-1.5 rounded-lg border border-[#E5DDD0] hover:border-[#C59B4B] text-xs font-medium text-[#3A1215]"
                      >
                        {editingProductId === p.id ? (
                          <>
                            <X className="w-3.5 h-3.5" /> Close
                          </>
                        ) : (
                          <>
                            <Pencil className="w-3.5 h-3.5" /> Edit
                          </>
                        )}
                      </button>

                      <label className="cursor-pointer inline-flex items-center gap-1 px-2.5 py-1.5 rounded-lg border border-[#E5DDD0] hover:border-[#C59B4B] text-xs font-medium text-[#3A1215]">
                        {uploadingProductId === p.id ? (
                          <Loader2 className="w-3.5 h-3.5 animate-spin" />
                        ) : (
                          <Upload className="w-3.5 h-3.5" />
                        )}
                        Photo
                        <input
                          type="file"
                          accept="image/*"
                          className="hidden"
                          onChange={(e) => handleReplaceExistingProductImage(p.id, e.target.files?.[0])}
                        />
                      </label>

                      <button
                        type="button"
                        onClick={() => deleteProduct(p.id)}
                        className="p-2 text-red-600 hover:bg-red-50 rounded-lg"
                        aria-label="Delete product"
                      >
                        <Trash2 className="w-4 h-4" />
                      </button>
                    </div>
                  </div>

                  {editingProductId === p.id && (
                    <form
                      onSubmit={(e) => handleSaveProductEdit(e, p.id)}
                      className="pt-3 border-t border-[#E5DDD0] grid grid-cols-1 sm:grid-cols-2 gap-2.5"
                    >
                      <input
                        required
                        placeholder="Product Name"
                        value={editForm.name}
                        onChange={(e) => setEditForm({ ...editForm, name: e.target.value })}
                        className="sm:col-span-2 border border-[#E5DDD0] rounded-lg px-3 py-2 text-sm"
                      />
                      <input
                        required
                        placeholder="Size (e.g. 200ml)"
                        value={editForm.size}
                        onChange={(e) => setEditForm({ ...editForm, size: e.target.value })}
                        className="border border-[#E5DDD0] rounded-lg px-3 py-2 text-sm"
                      />
                      <input
                        required
                        type="number"
                        placeholder="Price (Rs.)"
                        value={editForm.price}
                        onChange={(e) => setEditForm({ ...editForm, price: e.target.value })}
                        className="border border-[#E5DDD0] rounded-lg px-3 py-2 text-sm"
                      />
                      <select
                        value={editForm.category}
                        onChange={(e) =>
                          setEditForm({ ...editForm, category: e.target.value as "Skincare" | "Haircare" })
                        }
                        className="border border-[#E5DDD0] rounded-lg px-3 py-2 text-sm"
                      >
                        <option value="Skincare">Skincare</option>
                        <option value="Haircare">Haircare</option>
                      </select>
                      <select
                        value={editForm.accent}
                        onChange={(e) =>
                          setEditForm({ ...editForm, accent: e.target.value as Product["accent"] })
                        }
                        className="border border-[#E5DDD0] rounded-lg px-3 py-2 text-sm"
                      >
                        <option value="maroon">Maroon Button</option>
                        <option value="sage">Forest Sage Button</option>
                        <option value="clitoria">Clitoria Blue Button</option>
                      </select>
                      <input
                        placeholder="Short Benefit Tagline"
                        value={editForm.benefit}
                        onChange={(e) => setEditForm({ ...editForm, benefit: e.target.value })}
                        className="sm:col-span-2 border border-[#E5DDD0] rounded-lg px-3 py-2 text-sm"
                      />
                      <input
                        placeholder="Key Ingredients (comma separated)"
                        value={editForm.ingredientsInput}
                        onChange={(e) => setEditForm({ ...editForm, ingredientsInput: e.target.value })}
                        className="sm:col-span-2 border border-[#E5DDD0] rounded-lg px-3 py-2 text-sm"
                      />
                      <textarea
                        rows={2}
                        placeholder="How To Use instructions..."
                        value={editForm.howToUse}
                        onChange={(e) => setEditForm({ ...editForm, howToUse: e.target.value })}
                        className="sm:col-span-2 border border-[#E5DDD0] rounded-lg px-3 py-2 text-sm"
                      />
                      <div className="sm:col-span-2 flex justify-end gap-2 pt-1">
                        <button
                          type="button"
                          onClick={() => setEditingProductId(null)}
                          className="px-3.5 py-2 rounded-lg border border-[#E5DDD0] text-xs font-medium"
                        >
                          Cancel
                        </button>
                        <button
                          type="submit"
                          disabled={savingEdit}
                          className="px-4 py-2 rounded-lg bg-[#205238] hover:bg-[#173d29] text-white text-xs font-semibold disabled:opacity-60"
                        >
                          {savingEdit ? "Saving..." : "Save Changes"}
                        </button>
                      </div>
                    </form>
                  )}
                </div>
              ))}
            </div>
          </div>
        )}

        {/* OFFERS & LANDING PAGE CUSTOMIZER */}
        {activeTab === "offers" && (
          <form onSubmit={handleSaveSettings} className="grid grid-cols-1 lg:grid-cols-2 gap-6">
            <div className="bg-white p-6 rounded-xl border border-[#E5DDD0] space-y-4 h-fit">
              <h2 className="font-serif text-lg font-semibold text-[#3A1215]">
                Brand Logo, Landing Page & Location
              </h2>

              {/* Brand Logo Uploader */}
              <div>
                <label className="block text-xs font-semibold mb-1.5">Brand Logo (Navbar & Footer)</label>
                <div className="bg-[#FAF5ED] border border-[#E5DDD0] rounded-xl p-4 flex flex-col items-center gap-3">
                  {draftSettings.logoUrl ? (
                    <img
                      src={draftSettings.logoUrl}
                      alt="Brand Logo Preview"
                      className="max-h-20 object-contain rounded-lg"
                    />
                  ) : (
                    <span className="font-serif text-2xl text-[#C59B4B] font-semibold lowercase">
                      ✿ aanya (Default Text Logo)
                    </span>
                  )}
                  <div className="flex items-center gap-2">
                    <label className="cursor-pointer inline-flex items-center gap-2 px-4 py-2 rounded-lg bg-white border border-[#C59B4B] text-xs font-semibold text-[#3A1215] hover:bg-[#FAF5ED]">
                      {uploadingLogo ? <Loader2 className="w-4 h-4 animate-spin" /> : <ImagePlus className="w-4 h-4" />}
                      {uploadingLogo ? "Uploading Logo..." : "Upload Logo (PNG/SVG)"}
                      <input
                        type="file"
                        accept="image/*"
                        onChange={handleLogoImageUpload}
                        className="hidden"
                      />
                    </label>
                    {draftSettings.logoUrl && (
                      <button
                        type="button"
                        onClick={() => setDraftSettings((prev) => ({ ...prev, logoUrl: "" }))}
                        className="px-3 py-2 rounded-lg border border-red-200 text-red-600 text-xs font-medium hover:bg-red-50"
                      >
                        Reset
                      </button>
                    )}
                  </div>
                </div>
              </div>

              {/* Hero Image Uploader */}
              <div>
                <label className="block text-xs font-semibold mb-1.5">Front Landing Page Hero Photo</label>
                <div className="bg-[#FAF5ED] border border-[#E5DDD0] rounded-xl p-4 flex flex-col items-center gap-3">
                  <img
                    src={draftSettings.heroImage}
                    alt="Hero Preview"
                    className="max-h-44 object-contain rounded-lg"
                    onError={(e) => {
                      (e.currentTarget as HTMLImageElement).src =
                        "https://placehold.co/500x300/FAF5ED/3A1215?text=Hero+Banner+Preview";
                    }}
                  />
                  <label className="cursor-pointer inline-flex items-center gap-2 px-4 py-2 rounded-lg bg-white border border-[#C59B4B] text-xs font-semibold text-[#3A1215] hover:bg-[#FAF5ED]">
                    {uploadingHero ? <Loader2 className="w-4 h-4 animate-spin" /> : <ImagePlus className="w-4 h-4" />}
                    {uploadingHero ? "Uploading Hero Photo..." : "Browse & Change Hero Image"}
                    <input type="file" accept="image/*" onChange={handleHeroImageUpload} className="hidden" />
                  </label>
                </div>
              </div>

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
                <label className="block text-xs font-semibold mb-1">Top Announcement Bar Text</label>
                <input
                  required
                  value={draftSettings.announcementText}
                  onChange={(e) => setDraftSettings({ ...draftSettings, announcementText: e.target.value })}
                  className="w-full border border-[#E5DDD0] rounded-lg px-3 py-2 text-sm"
                />
              </div>

              <div>
                <label className="block text-xs font-semibold mb-1">Store Address</label>
                <input
                  value={draftSettings.storeAddress}
                  onChange={(e) => setDraftSettings({ ...draftSettings, storeAddress: e.target.value })}
                  className="w-full border border-[#E5DDD0] rounded-lg px-3 py-2 text-sm"
                />
              </div>

              <div>
                <label className="block text-xs font-semibold mb-1">Opening Hours</label>
                <input
                  value={draftSettings.storeHours}
                  onChange={(e) => setDraftSettings({ ...draftSettings, storeHours: e.target.value })}
                  className="w-full border border-[#E5DDD0] rounded-lg px-3 py-2 text-sm"
                />
              </div>

              <div>
                <label className="block text-xs font-semibold mb-1">Google Maps Embed URL</label>
                <input
                  value={draftSettings.mapEmbedUrl}
                  onChange={(e) => setDraftSettings({ ...draftSettings, mapEmbedUrl: e.target.value })}
                  className="w-full border border-[#E5DDD0] rounded-lg px-3 py-2 text-sm"
                />
              </div>
            </div>

            <div className="bg-white p-6 rounded-xl border border-[#E5DDD0] space-y-4 h-fit">
              <h2 className="font-serif text-lg font-semibold text-[#3A1215]">
                Promotional Offers ({draftSettings.offers?.length || 0})
              </h2>

              <div className="p-4 rounded-xl bg-[#FAF5ED] border border-[#E5DDD0] space-y-2.5">
                <p className="text-xs font-semibold text-[#3A1215]">Add Another Offer</p>
                <input
                  placeholder="Offer Badge Title (e.g. Avurudu Glow Sale)"
                  value={newOfferTitle}
                  onChange={(e) => setNewOfferTitle(e.target.value)}
                  className="w-full bg-white border border-[#E5DDD0] rounded-lg px-3 py-2 text-sm"
                />
                <input
                  placeholder="Offer Details (e.g. 15% Off on all Haircare combos)"
                  value={newOfferSubtitle}
                  onChange={(e) => setNewOfferSubtitle(e.target.value)}
                  className="w-full bg-white border border-[#E5DDD0] rounded-lg px-3 py-2 text-sm"
                />
                <button
                  type="button"
                  onClick={handleAddOffer}
                  className="inline-flex items-center gap-1.5 px-3.5 py-2 rounded-lg bg-[#205238] text-white text-xs font-semibold"
                >
                  <Plus className="w-3.5 h-3.5" /> Add Offer to List
                </button>
              </div>

              <div className="space-y-2.5">
                {(draftSettings.offers || []).map((offer) => (
                  <div
                    key={offer.id}
                    className="p-3.5 rounded-xl border border-[#E5DDD0] flex items-start justify-between gap-3"
                  >
                    <label className="flex items-start gap-2.5 cursor-pointer">
                      <input
                        type="checkbox"
                        checked={offer.active}
                        onChange={() => toggleOffer(offer.id)}
                        className="mt-1"
                      />
                      <div>
                        <p className="text-xs font-bold text-[#3A1215]">{offer.title}</p>
                        <p className="text-xs text-[#1E1412]/70">{offer.subtitle}</p>
                      </div>
                    </label>
                    <button
                      type="button"
                      onClick={() => removeOffer(offer.id)}
                      className="p-1.5 text-red-600 hover:bg-red-50 rounded-lg"
                    >
                      <Trash2 className="w-4 h-4" />
                    </button>
                  </div>
                ))}
              </div>

              <div className="flex items-center gap-3 pt-3 border-t border-[#E5DDD0]">
                <button
                  type="submit"
                  disabled={savingSettings}
                  className="px-5 py-2.5 rounded-lg bg-[#3A1215] hover:bg-[#290c0e] text-white text-xs font-semibold disabled:opacity-60"
                >
                  {savingSettings ? "Saving..." : "Save All Offers & Hero Settings"}
                </button>
                {settingsSavedMsg && (
                  <span className="inline-flex items-center gap-1 text-xs font-semibold text-[#205238]">
                    <CheckCircle2 className="w-4 h-4" /> Saved live!
                  </span>
                )}
              </div>
            </div>
          </form>
        )}
      </div>
    </div>
  );
}