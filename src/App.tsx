"use client";

import Link from "next/link";
import { useEffect, useMemo, useState } from "react";
import { CATEGORIES, PRODUCTS, productSlug, type Category, type Product } from "./data";
import {
  addLine,
  cartEntries,
  cartTotals,
  catalogueSummary,
  changeLineQuantity,
  filterProducts,
  isValidMobile,
  isValidPromo,
  type CartLine,
  type PriceBand,
  type SortKey,
  type Zone,
} from "./lib/shop";

type View = "shop" | "checkout" | "confirmed";

interface Order {
  number: string;
  name: string;
  city: string;
  zone: Zone;
  total: number;
  items: number;
  payment: string;
  delivery: number;
  discount: number;
}

const CART_KEY = "commerceStorefrontCartV2";
const WISH_KEY = "commerceStorefrontWishlistV2";

function taka(value: number): string {
  return "Tk " + Math.round(value).toLocaleString("en-US");
}

function loadCart(): CartLine[] {
  try {
    const raw = localStorage.getItem(CART_KEY);
    if (!raw) return [];
    const parsed = JSON.parse(raw) as CartLine[];
    return Array.isArray(parsed)
      ? parsed.filter((line) => PRODUCTS.some((p) => p.id === line.productId) && line.quantity > 0)
      : [];
  } catch {
    return [];
  }
}

function loadWishlist(): number[] {
  try {
    const raw = localStorage.getItem(WISH_KEY);
    if (!raw) return [];
    const parsed = JSON.parse(raw) as number[];
    return Array.isArray(parsed) ? parsed.filter((id) => PRODUCTS.some((p) => p.id === id)) : [];
  } catch {
    return [];
  }
}

const journeySteps = [
  {
    title: "Browse and filter",
    text: "Search the sample products, then narrow by category, price, rating or offers and sort the results your way.",
  },
  {
    title: "Open a product",
    text: "Read the detail notes, check the rating and stock, choose a quantity, or save it to your wishlist for later.",
  },
  {
    title: "Build your cart",
    text: "Add items and adjust quantities in the cart drawer. Your cart and wishlist stay saved after a refresh.",
  },
  {
    title: "Check promo and delivery",
    text: "Try sample promo code WELCOME10 for ten percent off, and see the delivery charge before you confirm. Delivery becomes free when the subtotal reaches Tk 3,000.",
  },
  {
    title: "Check out and confirm",
    text: "Add delivery details, choose a payment option for delivery, review the total, then place the sample order. No real payment is taken.",
  },
];

function JourneySection() {
  return (
    <section className="journey" aria-labelledby="journeyTitle">
      <p className="eyebrow">Customer journey</p>
      <h2 id="journeyTitle">How it works</h2>
      <p className="journeyWho">
        For online shoppers in Bangladesh who want clear taka prices and payment on delivery, browsing a sample
        catalogue.
      </p>
      <ol className="journeySteps">
        {journeySteps.map((step, index) => (
          <li key={step.title}>
            <span className="journeyNumber" aria-hidden="true">
              {index + 1}
            </span>
            <h3>{step.title}</h3>
            <p>{step.text}</p>
          </li>
        ))}
      </ol>
    </section>
  );
}

function Stars({ rating }: { rating: number }) {
  const full = Math.round(rating);
  return (
    <span className="stars" aria-label={"Rated " + rating.toFixed(1) + " out of 5"}>
      {[1, 2, 3, 4, 5].map((step) => (
        <svg key={step} viewBox="0 0 20 20" className={step <= full ? "star filled" : "star"} aria-hidden="true">
          <path d="M10 1.6l2.6 5.3 5.8.8-4.2 4.1 1 5.8L10 14.9l-5.2 2.7 1-5.8L1.6 7.7l5.8-.8z" />
        </svg>
      ))}
    </span>
  );
}

function ProductArt({ product, large = false }: { product: Product; large?: boolean }) {
  const initials = product.name
    .split(" ")
    .slice(0, 2)
    .map((word) => word[0])
    .join("");
  return (
    <span className={large ? "art large" : "art"} style={{ background: product.soft }} aria-hidden="true">
      <svg viewBox="0 0 200 140" preserveAspectRatio="xMidYMid slice">
        {product.shape === "circle" && (
          <>
            <circle cx="150" cy="26" r="52" fill={product.hue} opacity="0.16" />
            <circle cx="34" cy="118" r="34" fill={product.hue} opacity="0.22" />
            <circle cx="100" cy="70" r="40" fill="none" stroke={product.hue} strokeWidth="3" opacity="0.55" />
          </>
        )}
        {product.shape === "arch" && (
          <>
            <path d="M55 140V70a45 45 0 0 1 90 0v70z" fill={product.hue} opacity="0.18" />
            <path d="M75 140V78a25 25 0 0 1 50 0v62z" fill={product.hue} opacity="0.28" />
          </>
        )}
        {product.shape === "wave" && (
          <>
            <path d="M0 96c30-26 60-26 90 0s60 26 110 0v44H0z" fill={product.hue} opacity="0.2" />
            <path
              d="M0 70c30-26 60-26 90 0s60 26 110 0"
              fill="none"
              stroke={product.hue}
              strokeWidth="3"
              opacity="0.5"
            />
          </>
        )}
        {product.shape === "diamond" && (
          <>
            <rect
              x="62"
              y="32"
              width="76"
              height="76"
              rx="14"
              transform="rotate(45 100 70)"
              fill={product.hue}
              opacity="0.2"
            />
            <rect
              x="82"
              y="52"
              width="36"
              height="36"
              rx="8"
              transform="rotate(45 100 70)"
              fill={product.hue}
              opacity="0.32"
            />
          </>
        )}
        {product.shape === "bars" && (
          <>
            {[0, 1, 2, 3, 4].map((index) => (
              <rect
                key={index}
                x={42 + index * 26}
                y={92 - index * 13}
                width="15"
                height={48 + index * 13}
                rx="7"
                fill={product.hue}
                opacity={0.22 + index * 0.12}
              />
            ))}
          </>
        )}
      </svg>
      <span className="artInitials" style={{ color: product.hue }}>
        {initials}
      </span>
      <span className="artTag">{product.tag}</span>
    </span>
  );
}

export default function App() {
  const [view, setView] = useState<View>("shop");
  const [step, setStep] = useState(1);
  const [query, setQuery] = useState("");
  const [category, setCategory] = useState<"All" | Category>("All");
  const [priceBand, setPriceBand] = useState<PriceBand>("all");
  const [minRating, setMinRating] = useState(0);
  const [sort, setSort] = useState<SortKey>("featured");
  const [onlyOffers, setOnlyOffers] = useState(false);
  const [onlyWishlist, setOnlyWishlist] = useState(false);
  const [selected, setSelected] = useState<Product | null>(null);
  const [detailQty, setDetailQty] = useState(1);
  const [cart, setCart] = useState<CartLine[]>([]);
  const [wishlist, setWishlist] = useState<number[]>([]);
  const [storageLoaded, setStorageLoaded] = useState(false);
  const [cartOpen, setCartOpen] = useState(false);
  const [notice, setNotice] = useState("");
  const [order, setOrder] = useState<Order | null>(null);
  const [promoInput, setPromoInput] = useState("");
  const [promoApplied, setPromoApplied] = useState(false);
  const [promoMessage, setPromoMessage] = useState("");
  const [form, setForm] = useState({
    name: "",
    phone: "",
    address: "",
    city: "",
    zone: "outside" as Zone,
    note: "",
    payment: "Cash on delivery",
  });
  const [errors, setErrors] = useState<Record<string, string>>({});

  useEffect(() => {
    setCart(loadCart());
    setWishlist(loadWishlist());
    setStorageLoaded(true);
  }, []);

  useEffect(() => {
    if (!storageLoaded) return;
    localStorage.setItem(CART_KEY, JSON.stringify(cart));
  }, [cart, storageLoaded]);

  useEffect(() => {
    if (!storageLoaded) return;
    localStorage.setItem(WISH_KEY, JSON.stringify(wishlist));
  }, [wishlist, storageLoaded]);

  useEffect(() => {
    if (!notice) return;
    const timer = window.setTimeout(() => setNotice(""), 2800);
    return () => window.clearTimeout(timer);
  }, [notice]);

  const summary = useMemo(() => catalogueSummary(PRODUCTS), []);

  const visible = useMemo(
    () =>
      filterProducts(PRODUCTS, {
        query,
        category,
        priceBand,
        minRating,
        onlyOffers,
        onlyWishlist,
        wishlist,
        sort,
      }),
    [query, category, priceBand, minRating, sort, onlyOffers, onlyWishlist, wishlist],
  );

  const cartDetails = cartEntries(cart, PRODUCTS);
  const totals = cartTotals(cart, PRODUCTS, form.zone, promoApplied);
  const { itemCount, subtotal, savings, discount, delivery, total, freeDeliveryGap, freeDeliveryProgress } = totals;

  function addToCart(product: Product, quantity = 1) {
    setCart((current) => addLine(current, product, quantity));
    setNotice(product.name + " added to your cart.");
  }

  function toggleWishlist(product: Product) {
    setWishlist((current) => {
      const saved = current.includes(product.id);
      setNotice(saved ? product.name + " removed from your wishlist." : product.name + " saved to your wishlist.");
      return saved ? current.filter((id) => id !== product.id) : [...current, product.id];
    });
  }

  function changeQuantity(productId: number, delta: number) {
    setCart((current) => changeLineQuantity(current, PRODUCTS, productId, delta));
  }

  function removeLine(productId: number) {
    const product = PRODUCTS.find((item) => item.id === productId);
    setCart((current) => current.filter((line) => line.productId !== productId));
    if (product) setNotice(product.name + " removed from your cart.");
  }

  const filtersActive =
    query.trim() !== "" ||
    category !== "All" ||
    priceBand !== "all" ||
    minRating > 0 ||
    sort !== "featured" ||
    onlyOffers ||
    onlyWishlist;

  function setField(key: string, value: string) {
    setForm((current) => ({ ...current, [key]: value }));
    setErrors((current) => {
      if (!current[key]) return current;
      const next = { ...current };
      delete next[key];
      return next;
    });
  }

  function clearFilters() {
    setQuery("");
    setCategory("All");
    setPriceBand("all");
    setMinRating(0);
    setSort("featured");
    setOnlyOffers(false);
    setOnlyWishlist(false);
  }

  function applyPromo() {
    if (isValidPromo(promoInput)) {
      setPromoApplied(true);
      setPromoMessage("Promo applied. You save ten percent on the subtotal.");
    } else {
      setPromoApplied(false);
      setPromoMessage("That code is not recognised. Try the sample code shown on the shop page.");
    }
  }

  function validateDetails(): boolean {
    const nextErrors: Record<string, string> = {};
    if (form.name.trim().length < 3) nextErrors.name = "Please enter your full name.";
    if (!isValidMobile(form.phone)) {
      nextErrors.phone = "Please enter a valid mobile number with eleven digits, starting with 01.";
    }
    if (form.address.trim().length < 8) nextErrors.address = "Please enter a complete delivery address.";
    if (form.city.trim().length < 2) nextErrors.city = "Please enter your city.";
    if (cart.length === 0) nextErrors.cart = "Your cart is empty. Add a product before checkout.";
    setErrors(nextErrors);
    return Object.keys(nextErrors).length === 0;
  }

  function submitOrder(event: React.FormEvent) {
    event.preventDefault();
    if (!validateDetails()) {
      setStep(1);
      return;
    }
    setOrder({
      number: "ORD" + String(100000 + ((itemCount * 7919 + total) % 900000)),
      name: form.name.trim(),
      city: form.city.trim(),
      zone: form.zone,
      total,
      items: itemCount,
      payment: form.payment,
      delivery,
      discount,
    });
    setCart([]);
    setPromoApplied(false);
    setPromoInput("");
    setPromoMessage("");
    setCartOpen(false);
    setView("confirmed");
    window.scrollTo({ top: 0 });
  }

  function goCheckout() {
    setCartOpen(false);
    setStep(1);
    setView("checkout");
    window.scrollTo({ top: 0 });
  }

  const summaryPanel = (
    <aside className="panel summary" aria-label="Order summary">
      <h2>Order summary</h2>
      {cartDetails.length === 0 ? (
        <div className="emptyState small">
          <h3>Your cart is empty</h3>
          <p>Add a sample product first, then come back to checkout.</p>
          <button className="primaryButton" onClick={() => setView("shop")}>
            Browse products
          </button>
        </div>
      ) : (
        <>
          {cartDetails.map(({ line, product }) => (
            <div className="summaryLine" key={product.id}>
              <span>
                {product.name} <small>x {line.quantity}</small>
              </span>
              <strong>{taka(product.price * line.quantity)}</strong>
            </div>
          ))}
          <div className="promoBox">
            <label>
              <span>Promo code</span>
              <span className="promoRow">
                <input
                  value={promoInput}
                  onChange={(e) => setPromoInput(e.target.value)}
                  placeholder="Try WELCOME10"
                  aria-label="Promo code"
                />
                <button type="button" className="ghostButton" onClick={applyPromo}>
                  Apply
                </button>
              </span>
            </label>
            {promoMessage && <p className={promoApplied ? "promoOk" : "error"}>{promoMessage}</p>}
          </div>
          <div className="summaryLine">
            <span>Subtotal</span>
            <strong>{taka(subtotal)}</strong>
          </div>
          {discount > 0 && (
            <div className="summaryLine saving">
              <span>Promo saving</span>
              <strong>{taka(discount)}</strong>
            </div>
          )}
          {savings > 0 && (
            <div className="summaryLine saving">
              <span>Offer saving</span>
              <strong>{taka(savings)}</strong>
            </div>
          )}
          <div className="summaryLine">
            <span>Delivery ({form.zone === "inside" ? "inside Dhaka" : "outside Dhaka"})</span>
            <strong>{delivery === 0 ? "Free" : taka(delivery)}</strong>
          </div>
          <div className="summaryLine totalLine">
            <span>Total to pay</span>
            <strong>{taka(total)}</strong>
          </div>
          <div className="freeBar" aria-hidden="true">
            <span style={{ width: freeDeliveryProgress + "%" }} />
          </div>
          <p className="muted">
            {delivery === 0
              ? "Free delivery unlocked, because the subtotal reached Tk 3,000."
              : "Add " +
                taka(freeDeliveryGap) +
                " more for free delivery. Standard delivery is Tk 60 inside Dhaka and Tk 120 outside Dhaka."}
          </p>
        </>
      )}
    </aside>
  );

  return (
    <div className={view === "shop" && itemCount > 0 && !cartOpen ? "page hasCartBar" : "page"}>
      <header className="topbar">
        <button className="brand" onClick={() => setView("shop")} aria-label="Go to shop">
          <span className="brandMark">S</span>
          <span>
            <strong>Sample Store</strong>
            <small>Portfolio shop by Ibrahim Khalil Ullah</small>
          </span>
        </button>
        <nav className="topNav" aria-label="Main">
          <button className={view === "shop" ? "active" : ""} onClick={() => setView("shop")}>
            Shop
          </button>
          <button className={view === "checkout" ? "active" : ""} onClick={goCheckout}>
            Checkout
          </button>
        </nav>
        <div className="topActions">
          <button
            className="wishButton"
            onClick={() => {
              setOnlyWishlist(true);
              setView("shop");
            }}
            aria-label="Show wishlist"
          >
            Wishlist <span>{wishlist.length}</span>
          </button>
          <button key={itemCount} className="cartButton" onClick={() => setCartOpen(true)}>
            Cart <span>{itemCount}</span>
          </button>
        </div>
      </header>

      {notice && (
        <div className="notice" role="status">
          {notice}
        </div>
      )}

      {view === "shop" && (
        <main>
          <section className="hero">
            <div className="heroCopy">
              <p className="eyebrow">Sample catalogue with prices in taka</p>
              <h1>Good things for home, kitchen, care, tech and training.</h1>
              <p className="heroText">
                Browse the sample range, compare prices and ratings, save favourites to a wishlist and build a cart.
                Checkout is a front end demonstration, so no real payment is taken and no order leaves this browser.
              </p>
              <div className="heroActions">
                <a href="#products" className="primaryLink">
                  Browse products
                </a>
                <button className="ghostButton light" onClick={() => setCartOpen(true)}>
                  View cart
                </button>
              </div>
              <p className="heroPromo">
                Sample promo code <strong>WELCOME10</strong> saves ten percent at checkout.
              </p>
            </div>
            <div className="heroPanel" aria-label="Shop summary computed from the sample catalogue">
              <div>
                <strong>{PRODUCTS.length}</strong>
                <span>sample products</span>
              </div>
              <div>
                <strong>{summary.categories}</strong>
                <span>categories</span>
              </div>
              <div>
                <strong>{summary.offers}</strong>
                <span>products on offer</span>
              </div>
              <div>
                <strong>{summary.average.toFixed(1)}</strong>
                <span>average sample rating</span>
              </div>
              <div>
                <strong>{summary.reviews.toLocaleString("en-US")}</strong>
                <span>sample reviews counted</span>
              </div>
              <div>
                <strong>{itemCount}</strong>
                <span>items in your cart</span>
              </div>
            </div>
          </section>

          <JourneySection />

          <section className="toolbar" id="products" aria-label="Product filters">
            <label className="searchBox">
              <span>Search products</span>
              <input
                value={query}
                onChange={(e) => setQuery(e.target.value)}
                placeholder="Try lamp, serum, Clayhouse or kitchen"
              />
            </label>
            <label>
              <span>Price</span>
              <select value={priceBand} onChange={(e) => setPriceBand(e.target.value as PriceBand)}>
                <option value="all">All prices</option>
                <option value="under1000">Under Tk 1,000</option>
                <option value="mid">Tk 1,000 to Tk 3,000</option>
                <option value="over3000">Over Tk 3,000</option>
              </select>
            </label>
            <label>
              <span>Minimum rating</span>
              <select value={minRating} onChange={(e) => setMinRating(Number(e.target.value))}>
                <option value={0}>Any rating</option>
                <option value={4.5}>4.5 and above</option>
                <option value={4.7}>4.7 and above</option>
                <option value={4.8}>4.8 and above</option>
              </select>
            </label>
            <label>
              <span>Sort by</span>
              <select value={sort} onChange={(e) => setSort(e.target.value as SortKey)}>
                <option value="featured">Featured</option>
                <option value="priceLow">Price low to high</option>
                <option value="priceHigh">Price high to low</option>
                <option value="rating">Highest rating</option>
                <option value="reviews">Most reviews</option>
                <option value="name">Name A to Z</option>
              </select>
            </label>
          </section>

          <div className="categoryRow" aria-label="Categories">
            {CATEGORIES.map((item) => (
              <button
                key={item}
                className={category === item ? "chip active" : "chip"}
                onClick={() => setCategory(item)}
                aria-pressed={category === item}
              >
                {item}
                <small>{item === "All" ? PRODUCTS.length : PRODUCTS.filter((p) => p.category === item).length}</small>
              </button>
            ))}
            <label className="toggleChip">
              <input type="checkbox" checked={onlyOffers} onChange={(e) => setOnlyOffers(e.target.checked)} />
              <span>Offers only</span>
            </label>
            <label className="toggleChip">
              <input type="checkbox" checked={onlyWishlist} onChange={(e) => setOnlyWishlist(e.target.checked)} />
              <span>Wishlist only</span>
            </label>
            {filtersActive && (
              <button className="ghostButton small" onClick={clearFilters}>
                Clear all filters
              </button>
            )}
            <span className="resultCount" aria-live="polite">
              {visible.length} of {PRODUCTS.length} products shown
              {filtersActive ? " with filters on" : ""}
            </span>
          </div>

          {visible.length === 0 ? (
            <section className="emptyState">
              <div className="emptyMark">?</div>
              <h2>No products match those filters</h2>
              <p>
                {onlyWishlist && wishlist.length === 0
                  ? "Your wishlist is empty. Tap the heart on any product to save it here."
                  : "Try a shorter search word, or clear the filters to see the full sample catalogue again."}
              </p>
              <button className="primaryButton" onClick={clearFilters}>
                Clear all filters
              </button>
            </section>
          ) : (
            <section className="grid" aria-label="Products">
              {visible.map((product) => {
                const saved = wishlist.includes(product.id);
                const discountPercent = product.oldPrice
                  ? Math.round(((product.oldPrice - product.price) / product.oldPrice) * 100)
                  : 0;
                return (
                  <article className="card" key={product.id}>
                    <div className="cardVisualWrap">
                      <button
                        className="visual"
                        onClick={() => {
                          setSelected(product);
                          setDetailQty(1);
                        }}
                        aria-label={"View " + product.name}
                      >
                        <ProductArt product={product} />
                      </button>
                      {discountPercent > 0 && <span className="offerBadge">Save {discountPercent}%</span>}
                      <button
                        className={saved ? "heart saved" : "heart"}
                        onClick={() => toggleWishlist(product)}
                        aria-label={
                          (saved ? "Remove " : "Save ") + product.name + (saved ? " from" : " to") + " wishlist"
                        }
                        aria-pressed={saved}
                      >
                        <svg viewBox="0 0 24 24" aria-hidden="true">
                          <path
                            d="M12 21s-7.5-4.7-10-9.3C.4 8.6 2.3 5 5.7 5c2 0 3.4 1.1 4.3 2.4h4C15 6.1 16.4 5 18.3 5c3.4 0 5.3 3.6 3.7 6.7C19.5 16.3 12 21 12 21z"
                            transform="scale(0.92) translate(1 0)"
                          />
                        </svg>
                      </button>
                    </div>
                    <div className="cardBody">
                      <div className="cardMeta">
                        <span>
                          {product.brand} · {product.category}
                        </span>
                      </div>
                      <h2>{product.name}</h2>
                      <p className="ratingRow">
                        <Stars rating={product.rating} />
                        <span>
                          {product.rating.toFixed(1)} from {product.reviews} sample reviews
                        </span>
                      </p>
                      <p className="cardText">{product.description}</p>
                      <div className="priceRow">
                        <strong>{taka(product.price)}</strong>
                        {product.oldPrice && <del>{taka(product.oldPrice)}</del>}
                      </div>
                      <p className={product.stock <= 10 ? "stock low" : "stock"}>
                        {product.stock <= 10 ? "Only " + product.stock + " left in sample stock" : "In sample stock"}
                      </p>
                      <div className="cardActions">
                        <button className="primaryButton" onClick={() => addToCart(product)}>
                          Add to cart
                        </button>
                        <button
                          className="ghostButton"
                          onClick={() => {
                            setSelected(product);
                            setDetailQty(1);
                          }}
                        >
                          Details
                        </button>
                      </div>
                    </div>
                  </article>
                );
              })}
            </section>
          )}

          <section className="assurance">
            <article>
              <h3>Clear prices in taka</h3>
              <p>Every sample price is shown in taka, with the delivery charge worked out before you confirm.</p>
            </article>
            <article>
              <h3>Cart and wishlist that remember</h3>
              <p>Your cart and wishlist are saved in this browser, so a refresh keeps your choices in place.</p>
            </article>
            <article>
              <h3>Honest delivery logic</h3>
              <p>Delivery is Tk 60 inside Dhaka and Tk 120 outside Dhaka, and it becomes free from Tk 3,000.</p>
            </article>
            <article>
              <h3>No real payment</h3>
              <p>This portfolio build never asks for card details and never sends an order anywhere.</p>
            </article>
          </section>
        </main>
      )}

      {view === "checkout" && (
        <main className="checkoutLayout">
          <section className="panel">
            <p className="eyebrow">Checkout</p>
            <h1>{step === 1 ? "Delivery details" : "Payment and review"}</h1>
            <ol className="steps" aria-label="Checkout steps">
              <li className={step === 1 ? "current" : "done"}>
                <span>1</span> Delivery details
              </li>
              <li className={step === 2 ? "current" : ""}>
                <span>2</span> Payment and review
              </li>
              <li>
                <span>3</span> Confirmation
              </li>
            </ol>
            <p className="muted">Sample checkout only. Nothing is charged and nothing is sent to a server.</p>
            <form onSubmit={submitOrder} noValidate>
              {step === 1 && (
                <>
                  <label>
                    <span>Full name</span>
                    <input
                      value={form.name}
                      onChange={(e) => setField("name", e.target.value)}
                      placeholder="Your name"
                      autoComplete="name"
                    />
                    {errors.name && <small className="error">{errors.name}</small>}
                  </label>
                  <label>
                    <span>Mobile number</span>
                    <input
                      value={form.phone}
                      onChange={(e) => setField("phone", e.target.value)}
                      placeholder="01XXXXXXXXX"
                      inputMode="tel"
                      autoComplete="tel"
                      aria-invalid={Boolean(errors.phone)}
                      aria-describedby={errors.phone ? "phoneError" : "phoneHelp"}
                    />
                    {errors.phone ? (
                      <small className="error" id="phoneError">
                        {errors.phone}
                      </small>
                    ) : (
                      <small className="helperText" id="phoneHelp">
                        Eleven digits starting with 01, so the rider can reach you.
                      </small>
                    )}
                  </label>
                  <label>
                    <span>Delivery address</span>
                    <textarea
                      value={form.address}
                      onChange={(e) => setField("address", e.target.value)}
                      placeholder="House, road and area"
                      rows={3}
                      autoComplete="street-address"
                      aria-invalid={Boolean(errors.address)}
                      aria-describedby={errors.address ? "addressError" : "addressHelp"}
                    />
                    {errors.address ? (
                      <small className="error" id="addressError">
                        {errors.address}
                      </small>
                    ) : (
                      <small className="helperText" id="addressHelp">
                        House, road and area is enough. Add a landmark in the order note if it helps.
                      </small>
                    )}
                  </label>
                  <div className="formGrid">
                    <label>
                      <span>City</span>
                      <input
                        value={form.city}
                        onChange={(e) => setField("city", e.target.value)}
                        placeholder="Cumilla"
                      />
                      {errors.city && <small className="error">{errors.city}</small>}
                    </label>
                    <label>
                      <span>Delivery zone</span>
                      <select value={form.zone} onChange={(e) => setForm({ ...form, zone: e.target.value as Zone })}>
                        <option value="inside">Inside Dhaka, Tk 60</option>
                        <option value="outside">Outside Dhaka, Tk 120</option>
                      </select>
                    </label>
                  </div>
                  {errors.cart && <p className="error">{errors.cart}</p>}
                  <button
                    className="primaryButton wide"
                    type="button"
                    onClick={() => {
                      if (validateDetails()) setStep(2);
                    }}
                  >
                    Continue to payment and review
                  </button>
                  <button className="ghostButton wide" type="button" onClick={() => setView("shop")}>
                    Continue shopping
                  </button>
                </>
              )}
              {step === 2 && (
                <>
                  <fieldset>
                    <legend>Payment choice</legend>
                    {["Cash on delivery", "Card on delivery", "Mobile wallet on delivery"].map((option) => (
                      <label className="radioRow" key={option}>
                        <input
                          type="radio"
                          name="payment"
                          checked={form.payment === option}
                          onChange={() => setForm({ ...form, payment: option })}
                        />
                        <span>{option}</span>
                      </label>
                    ))}
                  </fieldset>
                  <label>
                    <span>Order note, optional</span>
                    <input
                      value={form.note}
                      onChange={(e) => setField("note", e.target.value)}
                      placeholder="Anything the rider should know"
                    />
                  </label>
                  <div className="reviewBox">
                    <h3>Review before you confirm</h3>
                    <p>
                      <strong>{form.name}</strong> · {form.phone}
                    </p>
                    <p>
                      {form.address}, {form.city} ({form.zone === "inside" ? "inside Dhaka" : "outside Dhaka"})
                    </p>
                    <p>
                      {itemCount} {itemCount === 1 ? "item" : "items"} · {form.payment} · Total {taka(total)}
                    </p>
                    {form.note.trim() && <p>Note: {form.note.trim()}</p>}
                  </div>
                  {errors.cart && <p className="error">{errors.cart}</p>}
                  <button className="primaryButton wide" type="submit">
                    Place sample order for {taka(total)}
                  </button>
                  <button className="ghostButton wide" type="button" onClick={() => setStep(1)}>
                    Back to delivery details
                  </button>
                </>
              )}
            </form>
          </section>
          {summaryPanel}
        </main>
      )}

      {view === "confirmed" && order && (
        <main className="confirmed">
          <div className="successMark">✓</div>
          <p className="eyebrow">Sample order confirmed</p>
          <h1>Thank you, {order.name}.</h1>
          <p>
            Order {order.number} holds {order.items} {order.items === 1 ? "item" : "items"} for delivery in {order.city}{" "}
            ({order.zone === "inside" ? "inside Dhaka" : "outside Dhaka"}). The total is {taka(order.total)} with{" "}
            {order.payment.toLowerCase()}.
          </p>
          <div className="confirmFacts">
            <div>
              <strong>{taka(order.total)}</strong>
              <span>total to pay</span>
            </div>
            <div>
              <strong>{order.delivery === 0 ? "Free" : taka(order.delivery)}</strong>
              <span>delivery charge</span>
            </div>
            <div>
              <strong>{order.discount > 0 ? taka(order.discount) : "None"}</strong>
              <span>promo saving</span>
            </div>
          </div>
          <p className="muted">This is a portfolio demonstration with sample data, so no real order was placed.</p>
          <div className="heroActions center">
            <button className="primaryButton" onClick={() => setView("shop")}>
              Shop again
            </button>
            <button
              className="ghostButton"
              onClick={() => {
                setOrder(null);
                setView("shop");
              }}
            >
              Clear confirmation
            </button>
          </div>
        </main>
      )}

      {selected && (
        <div className="overlay" role="dialog" aria-modal="true" aria-label={selected.name}>
          <div className="detailPanel">
            <button className="closeButton" onClick={() => setSelected(null)} aria-label="Close details">
              Close
            </button>
            <div className="detailVisual">
              <ProductArt product={selected} large />
            </div>
            <div className="detailBody">
              <p className="eyebrow">
                {selected.brand} · {selected.category}
              </p>
              <h2>{selected.name}</h2>
              <p className="ratingRow">
                <Stars rating={selected.rating} />
                <span>
                  {selected.rating.toFixed(1)} from {selected.reviews} sample reviews
                </span>
              </p>
              <p>{selected.description}</p>
              <ul className="detailList">
                {selected.details.map((detail) => (
                  <li key={detail}>{detail}</li>
                ))}
              </ul>
              <div className="priceRow large">
                <strong>{taka(selected.price)}</strong>
                {selected.oldPrice && <del>{taka(selected.oldPrice)}</del>}
                {selected.oldPrice && <span className="savePill">Save {taka(selected.oldPrice - selected.price)}</span>}
              </div>
              <p className="muted">Sample stock: {selected.stock} available in this demonstration.</p>
              <div className="detailActions">
                <div className="quantityRow boxed" aria-label="Choose quantity">
                  <button onClick={() => setDetailQty(Math.max(1, detailQty - 1))} aria-label="Reduce quantity">
                    Less
                  </button>
                  <strong>{detailQty}</strong>
                  <button
                    onClick={() => setDetailQty(Math.min(selected.stock, detailQty + 1))}
                    aria-label="Increase quantity"
                  >
                    More
                  </button>
                </div>
                <button
                  className="primaryButton"
                  onClick={() => {
                    addToCart(selected, detailQty);
                    setSelected(null);
                  }}
                >
                  Add {detailQty} to cart
                </button>
                <button className="ghostButton" onClick={() => toggleWishlist(selected)}>
                  {wishlist.includes(selected.id) ? "Saved to wishlist" : "Save to wishlist"}
                </button>
                <Link className="ghostButton" href={"/products/" + productSlug(selected)}>
                  Open the product page
                </Link>
              </div>
            </div>
          </div>
        </div>
      )}

      {cartOpen && (
        <div className="drawerWrap" role="dialog" aria-modal="true" aria-label="Shopping cart">
          <button className="drawerBackdrop" onClick={() => setCartOpen(false)} aria-label="Close cart" />
          <aside className="drawer">
            <div className="drawerHead">
              <div>
                <h2>Your cart</h2>
                <p>
                  {itemCount} {itemCount === 1 ? "item" : "items"} saved in this browser
                </p>
              </div>
              <button className="ghostButton" onClick={() => setCartOpen(false)}>
                Close
              </button>
            </div>
            {cartDetails.length === 0 ? (
              <div className="emptyState small">
                <div className="emptyMark">0</div>
                <h3>Nothing here yet</h3>
                <p>Add a sample product and it will appear here with quantity controls.</p>
                <button className="primaryButton" onClick={() => setCartOpen(false)}>
                  Browse products
                </button>
              </div>
            ) : (
              <>
                <div className="freeBarBlock">
                  <p>
                    {delivery === 0
                      ? "Free delivery unlocked."
                      : "Add " + taka(freeDeliveryGap) + " more for free delivery."}
                  </p>
                  <div className="freeBar" aria-hidden="true">
                    <span style={{ width: freeDeliveryProgress + "%" }} />
                  </div>
                </div>
                <div className="cartLines">
                  {cartDetails.map(({ line, product }) => (
                    <article className="cartLine" key={product.id}>
                      <span className="cartThumb" style={{ background: product.soft, color: product.hue }}>
                        {product.name
                          .split(" ")
                          .slice(0, 2)
                          .map((word) => word[0])
                          .join("")}
                      </span>
                      <div className="cartInfo">
                        <strong>{product.name}</strong>
                        <span>{taka(product.price)} each</span>
                        <div className="quantityRow">
                          <button
                            onClick={() => changeQuantity(product.id, -1)}
                            aria-label={"Reduce quantity of " + product.name}
                          >
                            Less
                          </button>
                          <strong>{line.quantity}</strong>
                          <button
                            onClick={() => changeQuantity(product.id, 1)}
                            aria-label={"Increase quantity of " + product.name}
                          >
                            More
                          </button>
                          <button className="removeButton" onClick={() => removeLine(product.id)}>
                            Remove
                          </button>
                        </div>
                      </div>
                      <strong>{taka(product.price * line.quantity)}</strong>
                    </article>
                  ))}
                </div>
                <div className="drawerTotals">
                  <div className="summaryLine">
                    <span>Subtotal</span>
                    <strong>{taka(subtotal)}</strong>
                  </div>
                  {discount > 0 && (
                    <div className="summaryLine saving">
                      <span>Promo saving</span>
                      <strong>{taka(discount)}</strong>
                    </div>
                  )}
                  <div className="summaryLine">
                    <span>Delivery</span>
                    <strong>{delivery === 0 ? "Free" : taka(delivery)}</strong>
                  </div>
                  <div className="summaryLine totalLine">
                    <span>Total</span>
                    <strong>{taka(total)}</strong>
                  </div>
                  <p className="muted">
                    Delivery zone is confirmed at checkout, Tk 60 inside Dhaka and Tk 120 outside Dhaka.
                  </p>
                </div>
                <button className="primaryButton wide" onClick={goCheckout}>
                  Go to checkout
                </button>
                <button className="ghostButton wide" onClick={() => setCart([])}>
                  Clear cart
                </button>
              </>
            )}
          </aside>
        </div>
      )}

      <footer className="footer">
        <strong>Commerce Storefront</strong>
        <span>
          Built by Ibrahim Khalil Ullah as a portfolio project in December 2026. All products, brands, prices, ratings
          and reviews are sample data.
        </span>
      </footer>

      {view === "shop" && itemCount > 0 && !cartOpen && (
        <div className="cartBar" aria-label="Cart summary">
          <span>
            <strong>
              {itemCount} {itemCount === 1 ? "item" : "items"}
            </strong>{" "}
            in your cart · Subtotal {taka(subtotal)}
            {freeDeliveryGap > 0
              ? " · Add " + taka(freeDeliveryGap) + " more for free delivery"
              : " · Free delivery unlocked"}
          </span>
          <span className="cartBarActions">
            <button className="ghostButton" onClick={() => setCartOpen(true)}>
              View cart
            </button>
            <button className="primaryButton" onClick={goCheckout}>
              Go to checkout
            </button>
          </span>
        </div>
      )}
    </div>
  );
}
