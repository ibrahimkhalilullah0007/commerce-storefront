import { useEffect, useMemo, useState } from 'react'

type Category = 'All' | 'Home' | 'Kitchen' | 'Care' | 'Tech'
type SortKey = 'featured' | 'priceLow' | 'priceHigh' | 'rating' | 'name'
type PriceBand = 'all' | 'under1000' | 'mid' | 'over3000'
type View = 'shop' | 'checkout' | 'confirmed'

interface Product {
  id: number
  name: string
  category: Exclude<Category, 'All'>
  price: number
  oldPrice?: number
  rating: number
  reviews: number
  stock: number
  tag: string
  description: string
  details: string[]
  initials: string
  hue: string
}

interface CartLine {
  productId: number
  quantity: number
}

interface Order {
  number: string
  name: string
  city: string
  total: number
  items: number
  payment: string
}

const PRODUCTS: Product[] = [
  { id: 1, name: 'Ceramic Dinner Set', category: 'Kitchen', price: 2450, oldPrice: 3200, rating: 4.8, reviews: 132, stock: 18, tag: 'Best seller', description: 'A calm glazed set for everyday meals and guests, made to stack neatly in a small cabinet.', details: ['Six plates and six bowls', 'Dishwasher safe glaze', 'Sample product for display only'], initials: 'CD', hue: '#0f766e' },
  { id: 2, name: 'Cotton Throw Blanket', category: 'Home', price: 1290, rating: 4.7, reviews: 86, stock: 24, tag: 'New arrival', description: 'A soft woven throw for reading corners, cool evenings and a tidy living room.', details: ['Breathable cotton weave', 'Generous sofa size', 'Sample product for display only'], initials: 'CT', hue: '#b45309' },
  { id: 3, name: 'Herbal Face Wash', category: 'Care', price: 450, oldPrice: 590, rating: 4.6, reviews: 214, stock: 60, tag: 'Everyday care', description: 'A gentle daily wash with a light herbal scent and a clean finish that never feels tight.', details: ['Suitable for daily use', '150 ml bottle', 'Sample product for display only'], initials: 'HF', hue: '#15803d' },
  { id: 4, name: 'Wireless Desk Lamp', category: 'Tech', price: 1850, rating: 4.9, reviews: 97, stock: 12, tag: 'Staff pick', description: 'A rechargeable lamp with warm and cool light, a folding arm and touch controls.', details: ['Three light levels', 'USB charging in the box', 'Sample product for display only'], initials: 'WD', hue: '#1d4ed8' },
  { id: 5, name: 'Cast Iron Skillet', category: 'Kitchen', price: 1680, rating: 4.8, reviews: 158, stock: 9, tag: 'Built to last', description: 'A heavy skillet that holds heat well for eggs, flatbreads and slow Sunday cooking.', details: ['Pre seasoned surface', 'Works on gas and induction', 'Sample product for display only'], initials: 'CI', hue: '#374151' },
  { id: 6, name: 'Linen Cushion Pair', category: 'Home', price: 980, oldPrice: 1250, rating: 4.5, reviews: 64, stock: 31, tag: 'Home refresh', description: 'Two textured cushions that add colour and comfort without taking over the room.', details: ['Removable covers', 'Hidden zip closure', 'Sample product for display only'], initials: 'LC', hue: '#be185d' },
  { id: 7, name: 'Aloe Body Lotion', category: 'Care', price: 620, rating: 4.7, reviews: 143, stock: 44, tag: 'Everyday care', description: 'A light lotion that absorbs quickly and keeps skin comfortable through the day.', details: ['Fast absorbing finish', '250 ml pump bottle', 'Sample product for display only'], initials: 'AB', hue: '#65a30d' },
  { id: 8, name: 'Bluetooth Speaker', category: 'Tech', price: 3290, oldPrice: 4200, rating: 4.8, reviews: 201, stock: 15, tag: 'Best seller', description: 'A compact speaker with clear vocals, deep bass and a simple pairing flow.', details: ['Up to twelve hours of play', 'Splash resistant shell', 'Sample product for display only'], initials: 'BS', hue: '#7c3aed' },
  { id: 9, name: 'Glass Storage Jars', category: 'Kitchen', price: 890, rating: 4.6, reviews: 78, stock: 37, tag: 'Kitchen order', description: 'A set of clear jars with bamboo lids for rice, lentils, tea and spices.', details: ['Four jars in mixed sizes', 'Airtight silicone seal', 'Sample product for display only'], initials: 'GS', hue: '#0891b2' },
  { id: 10, name: 'Bamboo Bath Tray', category: 'Home', price: 1150, rating: 4.4, reviews: 41, stock: 20, tag: 'Small luxury', description: 'A sturdy tray for a book, a cup and a quiet half hour at the end of the day.', details: ['Adjustable width', 'Water resistant finish', 'Sample product for display only'], initials: 'BB', hue: '#a16207' },
  { id: 11, name: 'Vitamin C Serum', category: 'Care', price: 790, oldPrice: 990, rating: 4.7, reviews: 176, stock: 28, tag: 'Glow routine', description: 'A brightening serum for a simple morning routine, with a dropper for measured use.', details: ['30 ml glass bottle', 'Use once each morning', 'Sample product for display only'], initials: 'VC', hue: '#ea580c' },
  { id: 12, name: 'Mechanical Keyboard', category: 'Tech', price: 4650, rating: 4.9, reviews: 112, stock: 7, tag: 'Work setup', description: 'A tactile keyboard with a solid frame, quiet switches and a layout made for long writing days.', details: ['Hot swappable switches', 'Wired and wireless modes', 'Sample product for display only'], initials: 'MK', hue: '#0f172a' },
]

const CATEGORIES: Category[] = ['All', 'Home', 'Kitchen', 'Care', 'Tech']
const STORAGE_KEY = 'commerceStorefrontCartV1'

function taka(value: number): string {
  return 'Tk ' + value.toLocaleString('en-US')
}

function loadCart(): CartLine[] {
  try {
    const raw = localStorage.getItem(STORAGE_KEY)
    if (!raw) return []
    const parsed = JSON.parse(raw) as CartLine[]
    return Array.isArray(parsed)
      ? parsed.filter((line) => PRODUCTS.some((p) => p.id === line.productId) && line.quantity > 0)
      : []
  } catch {
    return []
  }
}

export default function App() {
  const [view, setView] = useState<View>('shop')
  const [query, setQuery] = useState('')
  const [category, setCategory] = useState<Category>('All')
  const [priceBand, setPriceBand] = useState<PriceBand>('all')
  const [sort, setSort] = useState<SortKey>('featured')
  const [selected, setSelected] = useState<Product | null>(null)
  const [cart, setCart] = useState<CartLine[]>(loadCart)
  const [cartOpen, setCartOpen] = useState(false)
  const [notice, setNotice] = useState('')
  const [order, setOrder] = useState<Order | null>(null)
  const [form, setForm] = useState({ name: '', phone: '', address: '', city: '', note: '', payment: 'Cash on delivery' })
  const [errors, setErrors] = useState<Record<string, string>>({})

  useEffect(() => {
    localStorage.setItem(STORAGE_KEY, JSON.stringify(cart))
  }, [cart])

  useEffect(() => {
    if (!notice) return
    const timer = window.setTimeout(() => setNotice(''), 2600)
    return () => window.clearTimeout(timer)
  }, [notice])

  const visible = useMemo(() => {
    const term = query.trim().toLowerCase()
    const filtered = PRODUCTS.filter((product) => {
      const matchesQuery =
        !term ||
        product.name.toLowerCase().includes(term) ||
        product.category.toLowerCase().includes(term) ||
        product.description.toLowerCase().includes(term)
      const matchesCategory = category === 'All' || product.category === category
      const matchesPrice =
        priceBand === 'all' ||
        (priceBand === 'under1000' && product.price < 1000) ||
        (priceBand === 'mid' && product.price >= 1000 && product.price <= 3000) ||
        (priceBand === 'over3000' && product.price > 3000)
      return matchesQuery && matchesCategory && matchesPrice
    })
    const sorted = [...filtered]
    if (sort === 'priceLow') sorted.sort((a, b) => a.price - b.price)
    if (sort === 'priceHigh') sorted.sort((a, b) => b.price - a.price)
    if (sort === 'rating') sorted.sort((a, b) => b.rating - a.rating)
    if (sort === 'name') sorted.sort((a, b) => a.name.localeCompare(b.name))
    return sorted
  }, [query, category, priceBand, sort])

  const cartDetails = cart
    .map((line) => ({ line, product: PRODUCTS.find((p) => p.id === line.productId)! }))
    .filter((entry) => entry.product)
  const itemCount = cart.reduce((sum, line) => sum + line.quantity, 0)
  const subtotal = cartDetails.reduce((sum, entry) => sum + entry.product.price * entry.line.quantity, 0)
  const delivery = subtotal === 0 || subtotal >= 3000 ? 0 : 80
  const total = subtotal + delivery
  const savings = cartDetails.reduce(
    (sum, entry) => sum + ((entry.product.oldPrice ?? entry.product.price) - entry.product.price) * entry.line.quantity,
    0,
  )

  function addToCart(product: Product) {
    setCart((current) => {
      const existing = current.find((line) => line.productId === product.id)
      if (existing) {
        return current.map((line) =>
          line.productId === product.id
            ? { ...line, quantity: Math.min(line.quantity + 1, product.stock) }
            : line,
        )
      }
      return [...current, { productId: product.id, quantity: 1 }]
    })
    setNotice(product.name + ' added to your cart.')
  }

  function changeQuantity(productId: number, delta: number) {
    setCart((current) =>
      current
        .map((line) => (line.productId === productId ? { ...line, quantity: line.quantity + delta } : line))
        .filter((line) => line.quantity > 0),
    )
  }

  function removeLine(productId: number) {
    setCart((current) => current.filter((line) => line.productId !== productId))
  }

  function clearFilters() {
    setQuery('')
    setCategory('All')
    setPriceBand('all')
    setSort('featured')
  }

  function submitOrder(event: React.FormEvent) {
    event.preventDefault()
    const nextErrors: Record<string, string> = {}
    if (form.name.trim().length < 3) nextErrors.name = 'Please enter your full name.'
    if (!/^01[3-9]\d{8}$/.test(form.phone.trim())) nextErrors.phone = 'Please enter a valid mobile number with eleven digits.'
    if (form.address.trim().length < 8) nextErrors.address = 'Please enter a complete delivery address.'
    if (form.city.trim().length < 2) nextErrors.city = 'Please enter your city.'
    if (cart.length === 0) nextErrors.cart = 'Your cart is empty. Add a product before checkout.'
    setErrors(nextErrors)
    if (Object.keys(nextErrors).length > 0) return
    setOrder({
      number: 'ORD' + Math.floor(100000 + Math.random() * 900000).toString(),
      name: form.name.trim(),
      city: form.city.trim(),
      total,
      items: itemCount,
      payment: form.payment,
    })
    setCart([])
    setCartOpen(false)
    setView('confirmed')
    window.scrollTo({ top: 0 })
  }

  return (
    <div className="page">
      <header className="topbar">
        <button className="brand" onClick={() => setView('shop')} aria-label="Go to shop">
          <span className="brandMark">S</span>
          <span>
            <strong>Sample Store</strong>
            <small>Portfolio shop by Ibrahim Khalil Ullah</small>
          </span>
        </button>
        <nav className="topNav" aria-label="Main">
          <button className={view === 'shop' ? 'active' : ''} onClick={() => setView('shop')}>Shop</button>
          <button className={view === 'checkout' ? 'active' : ''} onClick={() => setView('checkout')}>Checkout</button>
        </nav>
        <button className="cartButton" onClick={() => setCartOpen(true)}>
          Cart <span>{itemCount}</span>
        </button>
      </header>

      {notice && <div className="notice" role="status">{notice}</div>}

      {view === 'shop' && (
        <main>
          <section className="hero">
            <div>
              <p className="eyebrow">Sample catalogue with prices in taka</p>
              <h1>Good things for home, kitchen, care and work.</h1>
              <p className="heroText">
                Browse the sample range, compare prices, open a product for detail and build a cart.
                Checkout is a front end demonstration, so no real payment is taken and no order leaves this browser.
              </p>
              <div className="heroActions">
                <a href="#products" className="primaryLink">Browse products</a>
                <button className="ghostButton" onClick={() => setCartOpen(true)}>View cart</button>
              </div>
            </div>
            <div className="heroPanel" aria-label="Shop summary">
              <div><strong>{PRODUCTS.length}</strong><span>sample products</span></div>
              <div><strong>4</strong><span>categories</span></div>
              <div><strong>Free</strong><span>delivery from Tk 3,000</span></div>
              <div><strong>{itemCount}</strong><span>items in your cart</span></div>
            </div>
          </section>

          <section className="toolbar" id="products" aria-label="Product filters">
            <label className="searchBox">
              <span>Search products</span>
              <input value={query} onChange={(e) => setQuery(e.target.value)} placeholder="Try lamp, serum or kitchen" />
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
              <span>Sort by</span>
              <select value={sort} onChange={(e) => setSort(e.target.value as SortKey)}>
                <option value="featured">Featured</option>
                <option value="priceLow">Price low to high</option>
                <option value="priceHigh">Price high to low</option>
                <option value="rating">Highest rating</option>
                <option value="name">Name A to Z</option>
              </select>
            </label>
          </section>

          <div className="categoryRow" role="tablist" aria-label="Categories">
            {CATEGORIES.map((item) => (
              <button key={item} className={category === item ? 'chip active' : 'chip'} onClick={() => setCategory(item)}>
                {item}
                <small>{item === 'All' ? PRODUCTS.length : PRODUCTS.filter((p) => p.category === item).length}</small>
              </button>
            ))}
            <span className="resultCount">{visible.length} products shown</span>
          </div>

          {visible.length === 0 ? (
            <section className="emptyState">
              <div className="emptyMark">?</div>
              <h2>No products match those filters</h2>
              <p>Try a shorter search word, or clear the filters to see the full sample catalogue again.</p>
              <button className="primaryButton" onClick={clearFilters}>Clear all filters</button>
            </section>
          ) : (
            <section className="grid" aria-label="Products">
              {visible.map((product) => (
                <article className="card" key={product.id}>
                  <button className="visual" style={{ background: product.hue }} onClick={() => setSelected(product)} aria-label={'View ' + product.name}>
                    <span className="visualInitials">{product.initials}</span>
                    <span className="visualTag">{product.tag}</span>
                  </button>
                  <div className="cardBody">
                    <div className="cardMeta">
                      <span>{product.category}</span>
                      <span>{product.rating.toFixed(1)} rating, {product.reviews} reviews</span>
                    </div>
                    <h2>{product.name}</h2>
                    <p>{product.description}</p>
                    <div className="priceRow">
                      <strong>{taka(product.price)}</strong>
                      {product.oldPrice && <del>{taka(product.oldPrice)}</del>}
                    </div>
                    <p className={product.stock <= 10 ? 'stock low' : 'stock'}>
                      {product.stock <= 10 ? 'Only ' + product.stock + ' left in sample stock' : 'In sample stock'}
                    </p>
                    <div className="cardActions">
                      <button className="primaryButton" onClick={() => addToCart(product)}>Add to cart</button>
                      <button className="ghostButton" onClick={() => setSelected(product)}>Details</button>
                    </div>
                  </div>
                </article>
              ))}
            </section>
          )}

          <section className="assurance">
            <article><h3>Clear prices</h3><p>Every sample price is shown in taka, with delivery worked out before checkout.</p></article>
            <article><h3>Cart that remembers</h3><p>Your cart is saved in this browser, so a refresh keeps your choices in place.</p></article>
            <article><h3>No real payment</h3><p>This portfolio build never asks for card details and never sends an order anywhere.</p></article>
          </section>
        </main>
      )}

      {view === 'checkout' && (
        <main className="checkoutLayout">
          <section className="panel">
            <p className="eyebrow">Checkout</p>
            <h1>Delivery details</h1>
            <p className="muted">Sample checkout only. Nothing is charged and nothing is sent to a server.</p>
            <form onSubmit={submitOrder} noValidate>
              <label>
                <span>Full name</span>
                <input value={form.name} onChange={(e) => setForm({ ...form, name: e.target.value })} placeholder="Your name" />
                {errors.name && <small className="error">{errors.name}</small>}
              </label>
              <label>
                <span>Mobile number</span>
                <input value={form.phone} onChange={(e) => setForm({ ...form, phone: e.target.value })} placeholder="01XXXXXXXXX" inputMode="tel" />
                {errors.phone && <small className="error">{errors.phone}</small>}
              </label>
              <label>
                <span>Delivery address</span>
                <textarea value={form.address} onChange={(e) => setForm({ ...form, address: e.target.value })} placeholder="House, road and area" rows={3} />
                {errors.address && <small className="error">{errors.address}</small>}
              </label>
              <label>
                <span>City</span>
                <input value={form.city} onChange={(e) => setForm({ ...form, city: e.target.value })} placeholder="Cumilla" />
                {errors.city && <small className="error">{errors.city}</small>}
              </label>
              <fieldset>
                <legend>Payment choice</legend>
                {['Cash on delivery', 'Card on delivery', 'Mobile wallet on delivery'].map((option) => (
                  <label className="radioRow" key={option}>
                    <input type="radio" name="payment" checked={form.payment === option} onChange={() => setForm({ ...form, payment: option })} />
                    <span>{option}</span>
                  </label>
                ))}
              </fieldset>
              <label>
                <span>Order note, optional</span>
                <input value={form.note} onChange={(e) => setForm({ ...form, note: e.target.value })} placeholder="Anything the rider should know" />
              </label>
              {errors.cart && <p className="error">{errors.cart}</p>}
              <button className="primaryButton wide" type="submit">Place sample order</button>
              <button className="ghostButton wide" type="button" onClick={() => setView('shop')}>Continue shopping</button>
            </form>
          </section>

          <aside className="panel summary">
            <h2>Order summary</h2>
            {cartDetails.length === 0 ? (
              <div className="emptyState small">
                <h3>Your cart is empty</h3>
                <p>Add a sample product first, then come back to checkout.</p>
                <button className="primaryButton" onClick={() => setView('shop')}>Browse products</button>
              </div>
            ) : (
              <>
                {cartDetails.map(({ line, product }) => (
                  <div className="summaryLine" key={product.id}>
                    <span>{product.name} <small>x {line.quantity}</small></span>
                    <strong>{taka(product.price * line.quantity)}</strong>
                  </div>
                ))}
                <div className="summaryLine"><span>Subtotal</span><strong>{taka(subtotal)}</strong></div>
                <div className="summaryLine"><span>Delivery</span><strong>{delivery === 0 ? 'Free' : taka(delivery)}</strong></div>
                {savings > 0 && <div className="summaryLine saving"><span>You save</span><strong>{taka(savings)}</strong></div>}
                <div className="summaryLine totalLine"><span>Total to pay</span><strong>{taka(total)}</strong></div>
                <p className="muted">Free delivery applies when the subtotal reaches Tk 3,000.</p>
              </>
            )}
          </aside>
        </main>
      )}

      {view === 'confirmed' && order && (
        <main className="confirmed">
          <div className="successMark">✓</div>
          <p className="eyebrow">Sample order confirmed</p>
          <h1>Thank you, {order.name}.</h1>
          <p>
            Order {order.number} holds {order.items} {order.items === 1 ? 'item' : 'items'} for delivery in {order.city}.
            The total is {taka(order.total)} with {order.payment.toLowerCase()}.
          </p>
          <p className="muted">This is a portfolio demonstration with sample data, so no real order was placed.</p>
          <div className="heroActions center">
            <button className="primaryButton" onClick={() => setView('shop')}>Shop again</button>
            <button className="ghostButton" onClick={() => { setOrder(null); setView('shop') }}>Clear confirmation</button>
          </div>
        </main>
      )}

      {selected && (
        <div className="overlay" role="dialog" aria-modal="true" aria-label={selected.name}>
          <div className="detailPanel">
            <button className="closeButton" onClick={() => setSelected(null)} aria-label="Close details">Close</button>
            <div className="detailVisual" style={{ background: selected.hue }}>
              <span>{selected.initials}</span>
              <small>{selected.tag}</small>
            </div>
            <div className="detailBody">
              <p className="eyebrow">{selected.category} category</p>
              <h2>{selected.name}</h2>
              <p>{selected.description}</p>
              <ul className="detailList">
                {selected.details.map((detail) => <li key={detail}>{detail}</li>)}
              </ul>
              <div className="priceRow large">
                <strong>{taka(selected.price)}</strong>
                {selected.oldPrice && <del>{taka(selected.oldPrice)}</del>}
              </div>
              <p className="muted">{selected.rating.toFixed(1)} rating from {selected.reviews} sample reviews. Sample stock: {selected.stock}.</p>
              <div className="cardActions">
                <button className="primaryButton" onClick={() => addToCart(selected)}>Add to cart</button>
                <button className="ghostButton" onClick={() => { setSelected(null); setCartOpen(true) }}>Open cart</button>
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
                <p>{itemCount} {itemCount === 1 ? 'item' : 'items'} saved in this browser</p>
              </div>
              <button className="ghostButton" onClick={() => setCartOpen(false)}>Close</button>
            </div>
            {cartDetails.length === 0 ? (
              <div className="emptyState small">
                <div className="emptyMark">0</div>
                <h3>Nothing here yet</h3>
                <p>Add a sample product and it will appear here with quantity controls.</p>
                <button className="primaryButton" onClick={() => setCartOpen(false)}>Browse products</button>
              </div>
            ) : (
              <>
                <div className="cartLines">
                  {cartDetails.map(({ line, product }) => (
                    <article className="cartLine" key={product.id}>
                      <span className="cartThumb" style={{ background: product.hue }}>{product.initials}</span>
                      <div className="cartInfo">
                        <strong>{product.name}</strong>
                        <span>{taka(product.price)} each</span>
                        <div className="quantityRow">
                          <button onClick={() => changeQuantity(product.id, -1)} aria-label={'Reduce quantity of ' + product.name}>Less</button>
                          <strong>{line.quantity}</strong>
                          <button onClick={() => changeQuantity(product.id, 1)} aria-label={'Increase quantity of ' + product.name}>More</button>
                          <button className="removeButton" onClick={() => removeLine(product.id)}>Remove</button>
                        </div>
                      </div>
                      <strong>{taka(product.price * line.quantity)}</strong>
                    </article>
                  ))}
                </div>
                <div className="drawerTotals">
                  <div className="summaryLine"><span>Subtotal</span><strong>{taka(subtotal)}</strong></div>
                  <div className="summaryLine"><span>Delivery</span><strong>{delivery === 0 ? 'Free' : taka(delivery)}</strong></div>
                  <div className="summaryLine totalLine"><span>Total</span><strong>{taka(total)}</strong></div>
                  {delivery > 0 && <p className="muted">Add {taka(3000 - subtotal)} more for free delivery.</p>}
                </div>
                <button className="primaryButton wide" onClick={() => { setCartOpen(false); setView('checkout'); window.scrollTo({ top: 0 }) }}>
                  Go to checkout
                </button>
                <button className="ghostButton wide" onClick={() => setCart([])}>Clear cart</button>
              </>
            )}
          </aside>
        </div>
      )}

      <footer className="footer">
        <strong>Commerce Storefront</strong>
        <span>Built by Ibrahim Khalil Ullah as a portfolio project. All products, prices and reviews are sample data.</span>
      </footer>
    </div>
  )
}
