export interface Product {
  id: string;
  name: string;
  size: string;
  price: number;
  category: "Skincare" | "Haircare";
  accent: "maroon" | "sage" | "clitoria";
  rating: string;
  benefit: string;
  ingredients: string[];
  bestseller: boolean;
  image: string;
}

export interface OrderItem {
  productId: string;
  name: string;
  size: string;
  price: number;
  qty: number;
}

export interface WhatsAppOrder {
  id: string;
  orderCode: string;
  customerName: string;
  customerPhone: string;
  deliveryAddress: string;
  items: OrderItem[];
  subtotal: number;
  deliveryFee: number;
  total: number;
  status: "Pending WhatsApp" | "Confirmed" | "Dispatched" | "Delivered";
  createdAt: string;
}

export interface StoreSettings {
  whatsappNumber: string; // e.g., "94771234567" (no + sign)
  announcementText: string;
  promoActive: boolean;
  promoTitle: string;
  promoSubtitle: string;
}

export const INITIAL_PRODUCTS: Product[] = [
  {
    id: "clitoria-glow-facewash",
    name: "Clitoria Glow Face Wash",
    size: "100ml",
    price: 390,
    category: "Skincare",
    accent: "clitoria",
    rating: "4.9",
    benefit: "Brightens & Cleanses skin",
    ingredients: ["Clitoria Ternatea (Butterfly Pea) Extract", "Aloe Barbadensis", "Licorice Root", "Gentle Plant Cleansers"],
    bestseller: true,
    image: "/products/clitoria-facewash.jpg",
  },
  {
    id: "aanya-herbal-hair-oil",
    name: "Aanya Herbal Hair Oil",
    size: "100ml",
    price: 1250,
    category: "Haircare",
    accent: "maroon",
    rating: "5.0",
    benefit: "Nature's secret for strong hair",
    ingredients: ["Virgin Coconut Oil", "Bhringraj", "Gotukola", "Hibiscus Flower", "Amla Extract"],
    bestseller: true,
    image: "/products/herbal-hair-oil.jpg",
  },
  {
    id: "guava-fenugreek-shampoo",
    name: "Guava Leaf & Fenugreek Shampoo",
    size: "300ml",
    price: 1100,
    category: "Haircare",
    accent: "sage",
    rating: "4.8",
    benefit: "For Shining & Soft hair",
    ingredients: ["Psidium Guajava (Guava) Leaf Extract", "Fenugreek Seed Infusion", "Curry Leaf", "Mild Coco-Glucoside"],
    bestseller: true,
    image: "/products/guava-shampoo.jpg",
  },
  {
    id: "aanya-herbal-soap",
    name: "Aanya Natural Herbal Soap",
    size: "50g",
    price: 360,
    category: "Skincare",
    accent: "maroon",
    rating: "4.9",
    benefit: "99% Natural Herbal Care",
    ingredients: ["Sandalwood Powder", "Venivelgeta", "Wild Turmeric (Kasturi Manjal)", "Cold-Pressed Coconut Oil"],
    bestseller: true,
    image: "/products/herbal-soap.jpg",
  },
];

export const INITIAL_SETTINGS: StoreSettings = {
  whatsappNumber: "94770000000",
  announcementText: "Free Shipping on Orders Over Rs. 3,500 | 100% Ayurvedic & Herbal Care",
  promoActive: true,
  promoTitle: "Herbal Ritual Bundle Offer",
  promoSubtitle: "Order any 3 Aanya essentials via WhatsApp & get free islandwide delivery.",
};