"use client";

import { Suspense, useEffect, useState } from "react";
import { useParams, useRouter } from "next/navigation";
import Link from "next/link";
import {
  ChevronDown,
  ChevronRight,
  Leaf,
  MessageCircle,
  Minus,
  Plus,
  ShieldCheck,
  ShoppingBag,
  Sparkles,
  Star,
  Truck,
} from "lucide-react";
import Navbar from "@/components/Navbar";
import ProductCard from "@/components/ProductCard";
import Footer from "@/components/Footer";
import CartDrawer from "@/components/CartDrawer";
import { useStore } from "@/context/StoreContext";
import { supabase } from "@/lib/supabase";

interface Review {
  id: string;
  product_id: string;
  reviewer_name: string;
  rating: number;
  comment: string;
  created_at: string;
}

function ProductDetailContent() {
  const params = useParams();
  const router = useRouter();
  const productId = params?.id as string;

  const { products, settings, addToCart, toastMessage, setIsCartOpen } = useStore();
  const product = products.find((p) => p.id === productId);

  const [qty, setQty] = useState(1);
  const [openAccordion, setOpenAccordion] = useState<"details" | "ingredients" | "purchase">("details");

  // Reviews State
  const [reviews, setReviews] = useState<Review[]>([]);
  const [showReviewForm, setShowReviewForm] = useState(false);
  const [reviewerName, setReviewerName] = useState("");
  const [rating, setRating] = useState(5);
  const [comment, setComment] = useState("");
  const [submittingReview, setSubmittingReview] = useState(false);

  useEffect(() => {
    if (!productId) return;
    async function loadReviews() {
      const { data } = await supabase
        .from("reviews")
        .select("*")
        .eq("product_id", productId)
        .order("created_at", { ascending: false });
      if (data) setReviews(data as Review[]);
    }
    loadReviews();
  }, [productId]);

  if (!product) {
    return (
      <div className="min-h-screen flex flex-col bg-[#FAF5ED]">
        <Navbar
          activeCategory="Shop All"
          setActiveCategory={() => router.push("/")}
          searchQuery=""
          setSearchQuery={() => {}}
        />
        <div className="flex-1 flex flex-col items-center justify-center p-8 text-center">
          <p className="font-serif text-2xl text-[#3A1215]">Product not found</p>
          <Link href="/" className="mt-4 px-5 py-2.5 rounded-lg bg-[#3A1215] text-white text-xs font-semibold">
            Return to Storefront
          </Link>
        </div>
        <Footer />
      </div>
    );
  }

  const otherProducts = products.filter((p) => p.id !== product.id).slice(0, 4);

  const averageRating =
    reviews.length > 0
      ? (reviews.reduce((sum, r) => sum + r.rating, 0) / reviews.length).toFixed(1)
      : product.rating;

  const handleInstantWhatsAppBuy = () => {
    const subtotal = product.price * qty;
    const delivery = subtotal >= 3500 ? 0 : 350;
    const total = subtotal + delivery;

    const msg = [
      `Ayubowan Aanya Herbal Care! 🌿`,
      `I would like to order:`,
      ``,
      `• *${product.name}* (${product.size}) × ${qty}`,
      `• Subtotal: Rs. ${subtotal.toLocaleString()}`,
      `• Delivery: ${delivery === 0 ? "FREE" : `Rs. ${delivery}`}`,
      `• *Total: Rs. ${total.toLocaleString()}/-*`,
      ``,
      `Please confirm availability so I can share my delivery details.`,
    ].join("\n");

    window.open(
      `https://wa.me/${settings.whatsappNumber}?text=${encodeURIComponent(msg)}`,
      "_blank",
      "noopener,noreferrer"
    );
  };

  const handleReviewSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!reviewerName.trim() || !comment.trim()) return;
    setSubmittingReview(true);

    const { data, error } = await supabase
      .from("reviews")
      .insert({
        product_id: product.id,
        reviewer_name: reviewerName.trim(),
        rating,
        comment: comment.trim(),
      })
      .select()
      .single();

    if (!error && data) {
      setReviews((prev) => [data as Review, ...prev]);
      setReviewerName("");
      setRating(5);
      setComment("");
      setShowReviewForm(false);
    }
    setSubmittingReview(false);
  };

  return (
    <div className="min-h-screen flex flex-col bg-[#FAF5ED]">
      <Navbar
        activeCategory={product.category}
        setActiveCategory={() => router.push("/")}
        searchQuery=""
        setSearchQuery={() => {}}
      />

      {/* Breadcrumb */}
      <div className="max-w-7xl mx-auto w-full px-4 sm:px-6 lg:px-8 pt-6 pb-2">
        <nav className="flex items-center gap-1.5 text-xs text-[#1E1412]/60">
          <Link href="/" className="hover:text-[#3A1215]">
            Home
          </Link>
          <ChevronRight className="w-3.5 h-3.5" />
          <Link href="/#catalog" className="hover:text-[#3A1215]">
            {product.category}
          </Link>
          <ChevronRight className="w-3.5 h-3.5" />
          <span className="text-[#3A1215] font-medium truncate">{product.name}</span>
        </nav>
      </div>

      {/* SECTION 1: PRODUCT DETAILS & PURCHASE METHODS */}
      <section className="max-w-7xl mx-auto w-full px-4 sm:px-6 lg:px-8 py-6 lg:py-10">
        <div className="bg-white border border-[#E5DDD0] rounded-2xl p-6 sm:p-10 grid grid-cols-1 lg:grid-cols-12 gap-8 lg:gap-12">
          {/* Left: Product Visual Showcase (6 cols) */}
          <div className="lg:col-span-6 space-y-4">
            <div className="aspect-square rounded-2xl bg-[#FAF5ED] border border-[#E5DDD0] flex items-center justify-center p-8 relative">
              <span className="absolute top-4 left-4 bg-[#3A1215] text-[#FAF5ED] text-[11px] font-semibold px-3 py-1 rounded-full">
                99% Natural Herbal
              </span>
              <img
                src={product.image}
                alt={product.name}
                className="max-h-96 w-full object-contain"
                onError={(e) => {
                  (e.currentTarget as HTMLImageElement).src =
                    "https://placehold.co/500x500/FAF5ED/3A1215?text=Aanya+Herbal";
                }}
              />
            </div>

            {/* Herbal Highlights Strip */}
            <div className="grid grid-cols-3 gap-3 text-center">
              <div className="p-3 rounded-xl bg-[#FAF5ED] border border-[#E5DDD0]">
                <Leaf className="w-4 h-4 mx-auto text-[#205238] mb-1" />
                <p className="text-[11px] font-semibold text-[#1E1412]">Pure Botanicals</p>
              </div>
              <div className="p-3 rounded-xl bg-[#FAF5ED] border border-[#E5DDD0]">
                <ShieldCheck className="w-4 h-4 mx-auto text-[#3A1215] mb-1" />
                <p className="text-[11px] font-semibold text-[#1E1412]">No Harsh Chemicals</p>
              </div>
              <div className="p-3 rounded-xl bg-[#FAF5ED] border border-[#E5DDD0]">
                <Truck className="w-4 h-4 mx-auto text-[#C59B4B] mb-1" />
                <p className="text-[11px] font-semibold text-[#1E1412]">Islandwide Delivery</p>
              </div>
            </div>
          </div>

          {/* Right: Info, Quantity, Add to Cart & WhatsApp Order (6 cols) */}
          <div className="lg:col-span-6 flex flex-col justify-between space-y-6">
            <div className="space-y-4">
              <span className="text-xs font-semibold uppercase tracking-[0.18em] text-[#C59B4B]">
                Aanya {product.category} Ritual
              </span>
              <h1 className="font-serif text-3xl sm:text-4xl font-semibold text-[#1E1412] leading-tight">
                {product.name}
              </h1>

              {/* Rating Summary */}
              <div className="flex items-center gap-3">
                <div className="flex items-center gap-1">
                  {[1, 2, 3, 4, 5].map((s) => (
                    <Star
                      key={s}
                      className={`w-4 h-4 ${
                        s <= Math.round(Number(averageRating))
                          ? "fill-[#C59B4B] text-[#C59B4B]"
                          : "text-[#E5DDD0]"
                      }`}
                    />
                  ))}
                </div>
                <a href="#reviews" className="text-xs font-medium text-[#3A1215] hover:underline">
                  {averageRating} ({reviews.length} customer {reviews.length === 1 ? "review" : "reviews"})
                </a>
              </div>

              {/* Price & Size */}
              <div className="pt-2 pb-3 border-b border-[#E5DDD0] flex items-baseline justify-between">
                <div>
                  <p className="text-2xl font-bold text-[#3A1215]">Rs. {product.price.toLocaleString()}/-</p>
                  <p className="text-xs text-[#1E1412]/60 mt-0.5">Inclusive of all taxes • Cash on Delivery available</p>
                </div>
                <span className="px-3.5 py-1.5 rounded-lg border border-[#3A1215] bg-[#FAF5ED] text-xs font-bold text-[#3A1215]">
                  Size: {product.size}
                </span>
              </div>

              <p className="text-sm text-[#1E1412]/80 leading-relaxed">
                {product.description ||
                  `${product.benefit}. Formulated with authentic Sri Lankan Ayurvedic herbs to gently restore balance, radiance, and strength without sulfates or parabens.`}
              </p>

              {/* Quantity & Purchase Buttons (Add to Cart + WhatsApp Order) */}
              <div className="pt-2 space-y-3">
                <div className="flex items-center gap-3">
                  <div className="flex items-center justify-between border border-[#E5DDD0] bg-[#FAF5ED] rounded-xl px-4 py-3 w-36">
                    <button
                      type="button"
                      onClick={() => setQty((q) => Math.max(1, q - 1))}
                      className="text-[#3A1215] hover:opacity-70"
                    >
                      <Minus className="w-4 h-4" />
                    </button>
                    <span className="text-sm font-bold text-[#1E1412]">{qty}</span>
                    <button
                      type="button"
                      onClick={() => setQty((q) => q + 1)}
                      className="text-[#3A1215] hover:opacity-70"
                    >
                      <Plus className="w-4 h-4" />
                    </button>
                  </div>

                  <button
                    type="button"
                    onClick={() => addToCart(product, qty)}
                    className="flex-1 py-3.5 px-6 rounded-xl bg-[#3A1215] hover:bg-[#290c0e] text-white text-sm font-semibold flex items-center justify-center gap-2 transition-colors"
                  >
                    <ShoppingBag className="w-4 h-4" />
                    Add to Cart — Rs. {(product.price * qty).toLocaleString()}
                  </button>
                </div>

                {/* Direct WhatsApp Purchase Method */}
                <button
                  type="button"
                  onClick={handleInstantWhatsAppBuy}
                  className="w-full py-3.5 px-6 rounded-xl bg-[#205238] hover:bg-[#173d29] text-white text-sm font-semibold flex items-center justify-center gap-2 transition-colors"
                >
                  <MessageCircle className="w-4 h-4" />
                  Buy Directly via WhatsApp
                </button>
              </div>
            </div>

            {/* Expandable Details, Ingredients & Purchase Methods Accordions */}
            <div className="border-t border-[#E5DDD0] divide-y divide-[#E5DDD0]">
              {/* Accordion 1: Product Benefits & Details */}
              <div className="py-3.5">
                <button
                  type="button"
                  onClick={() => setOpenAccordion(openAccordion === "details" ? "purchase" : "details")}
                  className="w-full flex items-center justify-between text-left text-xs font-bold uppercase tracking-wider text-[#3A1215]"
                >
                  <span>Product Benefits & Details</span>
                  <ChevronDown
                    className={`w-4 h-4 transition-transform ${openAccordion === "details" ? "rotate-180" : ""}`}
                  />
                </button>
                {openAccordion === "details" && (
                  <p className="mt-2.5 text-xs text-[#1E1412]/80 leading-relaxed">
                    • <strong>Primary Benefit:</strong> {product.benefit}
                    <br />• <strong>Suitable For:</strong> All skin & hair types, including sensitive scalps and skin
                    <br />• <strong>Formulation:</strong> 99% Natural Herbal & Ayurvedic Actives, Cruelty-Free
                  </p>
                )}
              </div>

              {/* Accordion 2: Key Herbal Ingredients */}
              <div className="py-3.5">
                <button
                  type="button"
                  onClick={() => setOpenAccordion("ingredients")}
                  className="w-full flex items-center justify-between text-left text-xs font-bold uppercase tracking-wider text-[#3A1215]"
                >
                  <span>Key Herbal Ingredients</span>
                  <ChevronDown
                    className={`w-4 h-4 transition-transform ${openAccordion === "ingredients" ? "rotate-180" : ""}`}
                  />
                </button>
                {openAccordion === "ingredients" && (
                  <div className="mt-2.5 flex flex-wrap gap-2">
                    {product.ingredients.map((ing) => (
                      <span
                        key={ing}
                        className="px-3 py-1 rounded-full bg-[#FAF5ED] border border-[#E5DDD0] text-xs text-[#3A1215]"
                      >
                        {ing}
                      </span>
                    ))}
                  </div>
                )}
              </div>

              {/* Accordion 3: Purchase & Delivery Methods */}
              <div className="py-3.5">
                <button
                  type="button"
                  onClick={() => setOpenAccordion("purchase")}
                  className="w-full flex items-center justify-between text-left text-xs font-bold uppercase tracking-wider text-[#3A1215]"
                >
                  <span>Purchase & Delivery Methods</span>
                  <ChevronDown
                    className={`w-4 h-4 transition-transform ${openAccordion === "purchase" ? "rotate-180" : ""}`}
                  />
                </button>
                {openAccordion === "purchase" && (
                  <div className="mt-2.5 text-xs text-[#1E1412]/80 space-y-1.5 leading-relaxed">
                    <p>
                      <strong>1. WhatsApp Express Checkout:</strong> Add items to your bag or click{" "}
                      <em>Buy Directly via WhatsApp</em> to confirm your order in seconds.
                    </p>
                    <p>
                      <strong>2. Payment Options:</strong> Cash on Delivery (COD) islandwide or Direct Bank Transfer
                      shared upon WhatsApp confirmation.
                    </p>
                    <p>
                      <strong>3. Shipping:</strong> Free islandwide courier delivery on orders over Rs. 3,500 (Rs.
                      350 flat rate below Rs. 3,500).
                    </p>
                  </div>
                )}
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* SECTION 2: HOW TO USE */}
      <section className="max-w-7xl mx-auto w-full px-4 sm:px-6 lg:px-8 py-6">
        <div className="bg-white border border-[#E5DDD0] rounded-2xl p-6 sm:p-10">
          <div className="flex items-center gap-2 text-xs font-semibold uppercase tracking-widest text-[#C59B4B] mb-2">
            <Sparkles className="w-4 h-4" /> Application Ritual
          </div>
          <h2 className="font-serif text-2xl sm:text-3xl font-semibold text-[#3A1215] mb-4">How To Use</h2>
          <p className="text-sm text-[#1E1412]/80 leading-relaxed max-w-3xl">
            {product.howToUse ||
              "Apply a suitable amount gently onto clean skin or scalp. Massage softly in upward circular motions for 2–3 minutes so the pure herbal actives absorb deeply. Use consistently as part of your daily Aanya wellness ritual."}
          </p>
        </div>
      </section>

      {/* SECTION 3: CUSTOMER REVIEWS & ADD REVIEW */}
      <section id="reviews" className="max-w-7xl mx-auto w-full px-4 sm:px-6 lg:px-8 py-6">
        <div className="bg-white border border-[#E5DDD0] rounded-2xl p-6 sm:p-10 space-y-6">
          <div className="flex flex-wrap items-center justify-between gap-4 border-b border-[#E5DDD0] pb-5">
            <div>
              <h2 className="font-serif text-2xl sm:text-3xl font-semibold text-[#3A1215]">Customer Reviews</h2>
              <div className="flex items-center gap-2 mt-1">
                <div className="flex">
                  {[1, 2, 3, 4, 5].map((s) => (
                    <Star key={s} className="w-4 h-4 fill-[#C59B4B] text-[#C59B4B]" />
                  ))}
                </div>
                <span className="text-xs font-semibold text-[#1E1412]">
                  {averageRating} out of 5 ({reviews.length} {reviews.length === 1 ? "review" : "reviews"})
                </span>
              </div>
            </div>

            <button
              type="button"
              onClick={() => setShowReviewForm(!showReviewForm)}
              className="px-5 py-2.5 rounded-xl bg-[#3A1215] hover:bg-[#290c0e] text-white text-xs font-semibold transition-colors"
            >
              {showReviewForm ? "Cancel Review" : "Write a Review"}
            </button>
          </div>

          {/* Interactive Add Review Form */}
          {showReviewForm && (
            <form
              onSubmit={handleReviewSubmit}
              className="bg-[#FAF5ED] border border-[#E5DDD0] rounded-xl p-5 space-y-4 max-w-xl"
            >
              <h3 className="font-serif text-lg font-semibold text-[#3A1215]">Share Your Experience</h3>
              <div>
                <label className="block text-xs font-semibold mb-1">Your Rating</label>
                <div className="flex gap-1.5">
                  {[1, 2, 3, 4, 5].map((starValue) => (
                    <button
                      key={starValue}
                      type="button"
                      onClick={() => setRating(starValue)}
                      className="p-1"
                    >
                      <Star
                        className={`w-6 h-6 ${
                          starValue <= rating ? "fill-[#C59B4B] text-[#C59B4B]" : "text-[#E5DDD0]"
                        }`}
                      />
                    </button>
                  ))}
                </div>
              </div>
              <input
                required
                placeholder="Your Name"
                value={reviewerName}
                onChange={(e) => setReviewerName(e.target.value)}
                className="w-full bg-white border border-[#E5DDD0] rounded-lg px-3.5 py-2.5 text-sm"
              />
              <textarea
                required
                rows={3}
                placeholder="How did this Aanya herbal product work for your skin or hair?"
                value={comment}
                onChange={(e) => setComment(e.target.value)}
                className="w-full bg-white border border-[#E5DDD0] rounded-lg px-3.5 py-2.5 text-sm"
              />
              <button
                type="submit"
                disabled={submittingReview}
                className="px-5 py-2.5 rounded-lg bg-[#205238] hover:bg-[#173d29] text-white text-xs font-semibold disabled:opacity-60"
              >
                {submittingReview ? "Posting..." : "Submit Review"}
              </button>
            </form>
          )}

          {/* Reviews List */}
          {reviews.length === 0 ? (
            <p className="text-xs text-[#1E1412]/60 py-4">
              No written reviews yet for {product.name}. Be the first to share your experience!
            </p>
          ) : (
            <div className="divide-y divide-[#E5DDD0]">
              {reviews.map((rev) => (
                <div key={rev.id} className="py-4 space-y-1.5">
                  <div className="flex items-center justify-between">
                    <p className="text-sm font-semibold text-[#1E1412]">{rev.reviewer_name}</p>
                    <div className="flex">
                      {[1, 2, 3, 4, 5].map((s) => (
                        <Star
                          key={s}
                          className={`w-3.5 h-3.5 ${
                            s <= rev.rating ? "fill-[#C59B4B] text-[#C59B4B]" : "text-[#E5DDD0]"
                          }`}
                        />
                      ))}
                    </div>
                  </div>
                  <p className="text-xs sm:text-sm text-[#1E1412]/80 leading-relaxed">{rev.comment}</p>
                </div>
              ))}
            </div>
          )}
        </div>
      </section>

      {/* SECTION 4: OTHER PRODUCTS */}
      {otherProducts.length > 0 && (
        <section className="max-w-7xl mx-auto w-full px-4 sm:px-6 lg:px-8 py-12">
          <div className="flex items-center justify-between mb-6">
            <h2 className="font-serif text-2xl sm:text-3xl font-semibold text-[#3A1215]">You May Also Like</h2>
            <Link href="/#catalog" className="text-xs font-semibold text-[#3A1215] hover:underline">
              View All Products →
            </Link>
          </div>
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-6">
            {otherProducts.map((item) => (
              <ProductCard key={item.id} product={item} />
            ))}
          </div>
        </section>
      )}

      {/* Toast Notification */}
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

      {/* SECTION 5: BOTTOM FOOTER & CART DRAWER */}
      <Footer />
      <CartDrawer />
    </div>
  );
}

export default function ProductDetailPage() {
  return (
    <Suspense
      fallback={
        <div className="min-h-screen flex items-center justify-center bg-[#FAF5ED] text-[#3A1215] text-sm">
          Loading herbal ritual...
        </div>
      }
    >
      <ProductDetailContent />
    </Suspense>
  );
}