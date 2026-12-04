 "use client";

import { useEffect, useMemo, useState } from "react";
import { Search, ShoppingBag, MapPin, Plus, Minus, X, Bike, Languages, Leaf, Clock3 } from "lucide-react";
import { demoProducts, type Product } from "@/lib/products";
import { supabase } from "@/lib/supabase";

type Cart = Record<string, number>;
type Language = "en" | "hi";

const copy = {
  en: {
    tagline: "Everything you need. Delivered fast.",
    deliver: "DELIVER TO",
    address: "Add your delivery address",
    search: "Search milk, fruits, snacks...",
    categories: "Shop by category",
    popular: "Popular near you",
    add: "ADD",
    cart: "Your cart",
    empty: "Your cart is empty",
    subtotal: "Subtotal",
    delivery: "Delivery fee",
    total: "Total",
    checkout: "Continue to checkout",
    name: "Your name",
    phone: "Mobile number",
    addressLabel: "Full delivery address in Gaya",
    payment: "Payment method",
    cod: "Cash on Delivery",
    upi: "UPI / Online payment (coming soon)",
    place: "Place demo order",
    notice: "Demo mode: orders and payments are not live yet.",
    noProducts: "No products found.",
    mins: "Target delivery: within 30 minutes where feasible",
    all: "All"
  },
  hi: {
    tagline: "आपकी ज़रूरत का हर सामान, जल्दी आपके घर।",
    deliver: "यहाँ डिलीवरी करें",
    address: "डिलीवरी का पता जोड़ें",
    search: "दूध, फल, स्नैक्स खोजें...",
    categories: "कैटेगरी के अनुसार खरीदें",
    popular: "आपके पास लोकप्रिय सामान",
    add: "जोड़ें",
    cart: "आपकी टोकरी",
    empty: "आपकी टोकरी खाली है",
    subtotal: "उप-कुल",
    delivery: "डिलीवरी शुल्क",
    total: "कुल",
    checkout: "चेकआउट करें",
    name: "आपका नाम",
    phone: "मोबाइल नंबर",
    addressLabel: "गया में पूरा डिलीवरी पता",
    payment: "भुगतान का तरीका",
    cod: "कैश ऑन डिलीवरी",
    upi: "UPI / ऑनलाइन भुगतान (जल्द उपलब्ध)",
    place: "डेमो ऑर्डर करें",
    notice: "डेमो मोड: अभी असली ऑर्डर और भुगतान चालू नहीं हैं।",
    noProducts: "कोई सामान नहीं मिला।",
    mins: "लक्ष्य डिलीवरी: जहाँ संभव हो 30 मिनट के भीतर",
    all: "सभी"
  }
};

const categories = [
  { en: "All", hi: "सभी", emoji: "🛍️" },
  { en: "Fruits", hi: "फल", emoji: "🍎" },
  { en: "Vegetables", hi: "सब्ज़ियाँ", emoji: "🥦" },
  { en: "Dairy", hi: "डेयरी", emoji: "🥛" },
  { en: "Snacks", hi: "स्नैक्स", emoji: "🍪" },
  { en: "Bakery", hi: "बेकरी", emoji: "🍞" },
  { en: "Personal Care", hi: "पर्सनल केयर", emoji: "🧼" },
  { en: "Home Care", hi: "होम केयर", emoji: "🧹" }
];

function rupees(paise: number) {
  return new Intl.NumberFormat("en-IN", { style: "currency", currency: "INR", maximumFractionDigits: 0 }).format(paise / 100);
}

export default function Home() {
  const [lang, setLang] = useState<Language>("en");
  const [products, setProducts] = useState<Product[]>(demoProducts);
  const [cart, setCart] = useState<Cart>({});
  const [query, setQuery] = useState("");
  const [category, setCategory] = useState("All");
  const [cartOpen, setCartOpen] = useState(false);
  const [checkoutOpen, setCheckoutOpen] = useState(false);
  const [customerName, setCustomerName] = useState("");
  const [phone, setPhone] = useState("");
  const [address, setAddress] = useState("");
  const [payment, setPayment] = useState("COD");
  const [message, setMessage] = useState("");
  const t = copy[lang];

  useEffect(() => {
    async function loadProducts() {
      if (!supabase) return;
      const { data, error } = await supabase
        .from("products")
        .select("id,name,name_hi,category,category_hi,price_paise,unit,emoji,in_stock")
        .eq("is_active", true)
        .order("name");
      if (!error && data?.length) setProducts(data as Product[]);
    }
    void loadProducts();
  }, []);

  const filtered = useMemo(() => products.filter(p => {
    const text = `${p.name} ${p.name_hi} ${p.category} ${p.category_hi}`.toLowerCase();
    const matchesQuery = text.includes(query.toLowerCase());
    const matchesCategory = category === "All" || p.category === category;
    return matchesQuery && matchesCategory && p.in_stock;
  }), [products, query, category]);

  const cartProducts = products.filter(p => (cart[p.id] || 0) > 0);
  const count = Object.values(cart).reduce((a, b) => a + b, 0);
  const subtotal = cartProducts.reduce((sum, p) => sum + p.price_paise * cart[p.id], 0);
  const deliveryFee = count ? 2000 : 0;
  const total = subtotal + deliveryFee;

  function changeQty(id: string, delta: number) {
    setCart(old => {
      const next = { ...old, [id]: Math.max(0, (old[id] || 0) + delta) };
      if (!next[id]) delete next[id];
      return next;
    });
  }

  function submitDemoOrder(e: React.FormEvent<HTMLFormElement>) {
    e.preventDefault();
    if (!/^[6-9]\d{9}$/.test(phone)) {
      setMessage(lang === "hi" ? "कृपया सही 10 अंकों का मोबाइल नंबर डालें।" : "Enter a valid 10-digit Indian mobile number.");
      return;
    }
    if (!count) return;
    const ref = `QC-DEMO-${Date.now().toString().slice(-7)}`;
    setMessage(lang === "hi"
      ? `डेमो ऑर्डर ${ref} तैयार है। यह असली ऑर्डर नहीं है।`
      : `Demo order ${ref} prepared. This is not a real order.`);
    setCart({});
    setCheckoutOpen(false);
    setCartOpen(false);
  }

  return (
    <main className="shell">
      <header className="topbar">
        <a className="brand" href="#"><span className="brandIcon"><ShoppingBag size={23} /></span><span>QUICK<span>CART</span><small>GAYA • BIHAR</small></span></a>
        <button className="langButton" onClick={() => setLang(lang === "en" ? "hi" : "en")} aria-label="Change language"><Languages size={17} /> {lang === "en" ? "हिन्दी" : "English"}</button>
      </header>

      <section className="deliveryStrip">
        <div className="deliveryIcon"><Bike size={22} /></div>
        <div><b>{t.mins}</b><small>{t.tagline}</small></div>
        <Clock3 size={20} />
      </section>

      <section className="addressRow">
        <MapPin size={19} />
        <div><small>{t.deliver}</small><input aria-label={t.addressLabel} placeholder={t.address} value={address} onChange={e => setAddress(e.target.value)} /></div>
      </section>

      <label className="searchBox"><Search size={20} /><input value={query} onChange={e => setQuery(e.target.value)} placeholder={t.search} /><span>⌕</span></label>

      <section className="hero">
        <div className="heroText"><span className="eyebrow">QUICKCART DAILY</span><h1>{lang === "hi" ? "ताज़ा सामान, सही दाम!" : "Fresh picks.<br/>Fair prices."}</h1><p>{lang === "hi" ? "गया की रोज़मर्रा की खरीदारी अब आसान।" : "Your everyday shopping, made easy in Gaya."}</p><div className="heroTag"><Leaf size={15}/> Fresh • Local • Convenient</div></div>
        <div className="heroArt" aria-hidden="true"><span>🥬</span><span>🍎</span><span>🥛</span><span>🛍️</span></div>
      </section>

      <section className="section">
        <div className="sectionHeading"><h2>{t.categories}</h2><span>{categories.length - 1} categories</span></div>
        <div className="categoryScroller">
          {categories.map(c => <button key={c.en} className={`category ${category === c.en ? "selected" : ""}`} onClick={() => setCategory(c.en)}><span>{c.emoji}</span><small>{lang === "hi" ? c.hi : c.en}</small></button>)}
        </div>
      </section>

      <section className="section">
        <div className="sectionHeading"><h2>{t.popular}</h2><span>{filtered.length} items</span></div>
        <div className="productGrid">
          {filtered.map(p => <article className="productCard" key={p.id}>
            <div className="productEmoji">{p.emoji || "🛒"}</div>
            <div className="productInfo"><h3>{lang === "hi" ? p.name_hi : p.name}</h3><small>{p.unit}</small><div className="productBottom"><b>{rupees(p.price_paise)}</b><button className="addButton" onClick={() => changeQty(p.id, 1)}>{(cart[p.id] || 0) > 0 ? <><Plus size={14}/>{cart[p.id]}</> : t.add}</button></div></div>
          </article>)}
          {!filtered.length && <p className="emptyState">{t.noProducts}</p>}
        </div>
      </section>

      {message && <div className="notice" role="status">{message}<button onClick={() => setMessage("")}><X size={16}/></button></div>}

      <button className="cartBar" onClick={() => setCartOpen(true)}><span><ShoppingBag size={19}/><b>{t.cart}</b><small>{count} items</small></span><strong>{rupees(total)}　→</strong></button>

      {cartOpen && <div className="overlay" onClick={() => setCartOpen(false)}>
        <section className="drawer" onClick={e => e.stopPropagation()}>
          <div className="drawerHead"><h2>{t.cart}</h2><button onClick={() => setCartOpen(false)}><X/></button></div>
          {!count ? <p className="emptyState">{t.empty}</p> : <>
            {cartProducts.map(p => <div className="cartLine" key={p.id}><span className="lineEmoji">{p.emoji}</span><div className="lineInfo"><b>{lang === "hi" ? p.name_hi : p.name}</b><small>{rupees(p.price_paise)} / {p.unit}</small></div><div className="qty"><button onClick={() => changeQty(p.id, -1)}><Minus size={14}/></button><b>{cart[p.id]}</b><button onClick={() => changeQty(p.id, 1)}><Plus size={14}/></button></div></div>)}
            <div className="bill"><div><span>{t.subtotal}</span><b>{rupees(subtotal)}</b></div><div><span>{t.delivery}</span><b>{rupees(deliveryFee)}</b></div><div className="grand"><span>{t.total}</span><b>{rupees(total)}</b></div></div>
            <button className="primaryButton" onClick={() => { setCartOpen(false); setCheckoutOpen(true); }}>{t.checkout}</button>
          </>}
        </section>
      </div>}

      {checkoutOpen && <div className="overlay" onClick={() => setCheckoutOpen(false)}>
        <section className="drawer" onClick={e => e.stopPropagation()}>
          <div className="drawerHead"><h2>{t.checkout}</h2><button onClick={() => setCheckoutOpen(false)}><X/></button></div>
          <form className="checkoutForm" onSubmit={submitDemoOrder}>
            <label>{t.name}<input required value={customerName} onChange={e => setCustomerName(e.target.value)} /></label>
            <label>{t.phone}<input required inputMode="numeric" maxLength={10} value={phone} onChange={e => setPhone(e.target.value.replace(/\D/g, ""))} /></label>
            <label>{t.addressLabel}<textarea required value={address} onChange={e => setAddress(e.target.value)} rows={3}/></label>
            <label>{t.payment}<select value={payment} onChange={e => setPayment(e.target.value)}><option value="COD">{t.cod}</option><option value="UPI" disabled>{t.upi}</option></select></label>
            <div className="demoWarning">{t.notice}</div>
            <button className="primaryButton" type="submit">{t.place} • {rupees(total)}</button>
          </form>
        </section>
      </div>}

      <footer>© {new Date().getFullYear()} QUICKCART • Gaya, Bihar <span>Built for everyday convenience.</span></footer>
    </main>
  );
}
