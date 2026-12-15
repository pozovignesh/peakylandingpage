import { useMemo, useState } from 'react'
import {
  Bookmark,
  ChefHat,
  Coffee,
  CupSoda,
  Drumstick,
  Flame,
  GlassWater,
  IceCreamCone,
  Milk,
  Minus,
  PauseCircle,
  Plus,
  Printer,
  ReceiptText,
  Sandwich,
  Search,
  ShoppingCart,
  Soup,
  Sparkles,
  User,
  Utensils,
  UtensilsCrossed,
} from 'lucide-react'

const CATEGORIES = [
  { id: 'All', label: 'All', Icon: Utensils },
  { id: 'Tempt Special', label: 'Tempt Special', Icon: Sparkles },
  { id: 'Starters', label: 'Starters', Icon: Flame },
  { id: 'Gravy', label: 'Gravy', Icon: ChefHat },
  { id: 'Tawa Tales', label: 'Tawa Tales', Icon: UtensilsCrossed },
  { id: 'Chilli Collection', label: 'Chilli Collection', Icon: Flame },
  { id: 'Rice & Noodles', label: 'Rice & Noodles', Icon: Coffee },
  { id: 'Shawarma', label: 'Shawarma', Icon: Utensils },
]

const MENU_ITEMS = [
  { id: 'andhra-chicken', name: 'Andhra Chicken', price: 160, veg: false, category: 'Gravy', Icon: Soup },
  { id: 'apple-juice-lg', name: 'Apple Juice (Large 700ml)', price: 90, veg: true, category: 'Tempt Special', Icon: GlassWater },
  { id: 'apple-juice-sm', name: 'Apple Juice (Small)', price: 60, veg: true, category: 'Tempt Special', Icon: CupSoda },
  { id: 'arisimparupu', name: 'Arisimparupu with Chinthamani', price: 219, veg: false, category: 'Rice & Noodles', Icon: Utensils },
  { id: 'avil-milk', name: 'Avil Milk', price: 60, veg: true, category: 'Tempt Special', Icon: Milk },
  { id: 'badam-milk', name: 'Badam Milk (500ml)', price: 50, veg: true, category: 'Tempt Special', Icon: Milk },
  { id: 'bbq-shawarma-plate', name: 'BBQ Shawarma (Plate)', price: 130, veg: false, category: 'Shawarma', Icon: UtensilsCrossed },
  { id: 'bbq-shawarma-roll', name: 'BBQ Shawarma (Roll)', price: 100, veg: false, category: 'Shawarma', Icon: Sandwich },
  { id: 'black-current-shake', name: 'Black Current Milkshake', price: 90, veg: true, category: 'Tempt Special', Icon: CupSoda },
  { id: 'grilled-chicken-full', name: 'Bloody Sweet Grilled Chicken (Full)', price: 450, veg: false, category: 'Starters', Icon: Drumstick },
  { id: 'grilled-chicken-half', name: 'Bloody Sweet Grilled Chicken', price: 230, veg: false, category: 'Starters', Icon: Flame },
  { id: 'parrota', name: 'Bloody Sweet Parrota', price: 160, veg: true, category: 'Tawa Tales', Icon: ChefHat },
  { id: 'blueberry-shake', name: 'Blue Berry Milkshake', price: 80, veg: true, category: 'Tempt Special', Icon: CupSoda },
  { id: 'blue-mojito', name: 'Blue Ocean Mojito', price: 60, veg: true, category: 'Chilli Collection', Icon: GlassWater },
  { id: 'brownie-icecream', name: 'Brownie with Ice Cream', price: 80, veg: true, category: 'Tempt Special', Icon: IceCreamCone },
]

const ORDER_TYPES = ['Dine-In', 'Takeaway', 'Delivery']
const PAY_MODES = ['CASH', 'UPI', 'CARD', 'SPLIT']

export default function PosSalesMock() {
  const [search, setSearch] = useState('')
  const [diet, setDiet] = useState('All')
  const [activeCategory, setActiveCategory] = useState('All')
  const [orderType, setOrderType] = useState('Dine-In')
  const [tableNo, setTableNo] = useState('')
  const [payMode, setPayMode] = useState('CASH')
  const [discountOn, setDiscountOn] = useState(false)
  const [cart, setCart] = useState({})
  const [kotsCount, setKotsCount] = useState(0)
  const [holdCount, setHoldCount] = useState(0)
  const [billNotice, setBillNotice] = useState('')

  const filteredItems = useMemo(() => {
    const q = search.trim().toLowerCase()
    return MENU_ITEMS.filter((item) => {
      if (diet === 'Veg' && !item.veg) return false
      if (diet === 'Non-Veg' && item.veg) return false
      if (activeCategory !== 'All' && item.category !== activeCategory) return false
      if (q && !item.name.toLowerCase().includes(q) && !item.category.toLowerCase().includes(q)) {
        return false
      }
      return true
    })
  }, [search, diet, activeCategory])

  const cartEntries = useMemo(
    () =>
      Object.entries(cart)
        .filter(([, qty]) => qty > 0)
        .map(([id, qty]) => {
          const item = MENU_ITEMS.find((m) => m.id === id)
          return item ? { ...item, qty } : null
        })
        .filter(Boolean),
    [cart],
  )

  const subtotal = cartEntries.reduce((sum, item) => sum + item.price * item.qty, 0)
  const discount = discountOn ? Math.round(subtotal * 0.1) : 0
  const total = Math.max(0, subtotal - discount)

  const addItem = (id) => {
    setBillNotice('')
    setCart((prev) => ({ ...prev, [id]: (prev[id] || 0) + 1 }))
  }

  const updateQty = (id, delta) => {
    setBillNotice('')
    setCart((prev) => {
      const nextQty = (prev[id] || 0) + delta
      if (nextQty <= 0) {
        const copy = { ...prev }
        delete copy[id]
        return copy
      }
      return { ...prev, [id]: nextQty }
    })
  }

  const handleKot = () => {
    if (!cartEntries.length) return
    setKotsCount((c) => c + 1)
    setBillNotice('KOT sent to kitchen')
  }

  const handleHold = () => {
    if (!cartEntries.length) return
    setHoldCount((c) => c + 1)
    setCart({})
    setDiscountOn(false)
    setBillNotice('Bill put on hold')
  }

  const handlePay = () => {
    if (!cartEntries.length) return
    const paid = total
    setCart({})
    setDiscountOn(false)
    setBillNotice(`Bill settled · ₹${paid.toLocaleString('en-IN')} (${payMode})`)
  }

  return (
    <div className="pos-sales-mock grid bg-paper text-ink lg:h-[520px] lg:grid-cols-[1fr_20.5rem]">
      {/* Left Menu Panel */}
      <div className="pos-menu-panel flex min-h-0 flex-col border-b border-rust/20 bg-paper-2 lg:border-b-0 lg:border-r">
        {/* Search + Veg/Non-Veg bar */}
        <div className="pos-menu-toolbar flex flex-wrap items-center gap-2 border-b border-rust/20 bg-rust/[0.04] px-3 py-2.5">
          <div className="pos-search-wrap relative min-w-[11rem] flex-1">
            <Search
              size={13}
              aria-hidden="true"
              className="pointer-events-none absolute left-2.5 top-1/2 -translate-y-1/2 text-rust/75"
            />
            <input
              type="search"
              value={search}
              onChange={(e) => setSearch(e.target.value)}
              placeholder="Search item or category (F2 /)"
              aria-label="Search menu items"
              className="w-full rounded-[6px] border border-rust/20 bg-paper py-1.5 pl-8 pr-2.5 text-[0.72rem] text-ink outline-none transition placeholder:text-ink/40 focus:border-rust focus:ring-2 focus:ring-rust/20"
            />
          </div>

          <div
            role="group"
            aria-label="Dietary filter"
            className="pos-diet-tabs inline-flex rounded-[6px] border border-rust/20 bg-paper p-0.5"
          >
            {['All', 'Veg', 'Non-Veg'].map((opt) => {
              const active = diet === opt
              return (
                <button
                  key={opt}
                  type="button"
                  onClick={() => setDiet(opt)}
                  aria-pressed={active}
                  className={`cursor-pointer rounded-[4px] px-2.5 py-1 text-[0.68rem] font-medium transition-colors ${
                    active ? 'bg-rust text-paper font-semibold' : 'text-ink/70 hover:text-ink'
                  }`}
                >
                  {opt}
                </button>
              )
            })}
          </div>
        </div>

        {/* Category chips strip */}
        <div className="pos-category-strip flex items-center gap-1.5 overflow-x-auto border-b border-rust/25 bg-rust/[0.07] px-3 py-2">
          {CATEGORIES.map(({ id, label, Icon }) => {
            const active = activeCategory === id
            return (
              <button
                key={id}
                type="button"
                onClick={() => setActiveCategory(id)}
                aria-pressed={active}
                className={`inline-flex shrink-0 cursor-pointer items-center gap-1.5 rounded-full border px-2.5 py-1 text-[0.68rem] font-medium transition-colors ${
                  active
                    ? 'border-rust bg-rust text-paper font-semibold'
                    : 'border-ink/15 bg-paper text-ink/75 hover:border-rust/50 hover:text-ink'
                }`}
              >
                <span
                  className={`grid h-4 w-4 place-items-center rounded-full ${
                    active ? 'bg-paper/20 text-paper' : 'bg-rust/15 text-rust'
                  }`}
                >
                  <Icon size={10} aria-hidden="true" />
                </span>
                {label}
              </button>
            )
          })}
        </div>

        {/* Product Grid */}
        <div className="pos-product-grid min-h-0 flex-1 overflow-y-auto p-3">
          {filteredItems.length === 0 ? (
            <div className="pos-empty-filter flex h-40 items-center justify-center text-[0.76rem] text-ink/50">
              No items match &ldquo;{search}&rdquo;.
            </div>
          ) : (
            <div className="pos-cards-grid grid grid-cols-2 gap-2.5 sm:grid-cols-3 md:grid-cols-4 xl:grid-cols-5">
              {filteredItems.map((item) => {
                const qty = cart[item.id] || 0
                const ItemIcon = item.Icon
                return (
                  <button
                    key={item.id}
                    type="button"
                    onClick={() => addItem(item.id)}
                    className={`group relative flex cursor-pointer flex-col rounded-[8px] border p-2 text-left transition-all hover:-translate-y-0.5 ${
                      qty > 0
                        ? 'border-rust bg-rust/[0.15] ring-1 ring-rust/55 shadow-[0_0_22px_-6px_var(--accent-glow)]'
                        : 'border-rust/25 bg-rust/[0.06] hover:border-rust/70 hover:bg-rust/[0.12]'
                    }`}
                  >
                    {qty > 0 ? (
                      <span className="num absolute right-2 top-2 z-10 grid h-5 min-w-5 place-items-center rounded-full bg-rust px-1 text-[0.62rem] font-semibold text-paper shadow-sm">
                        {qty}
                      </span>
                    ) : null}

                    <div className="pos-item-thumb relative flex aspect-[4/3] w-full flex-col items-center justify-center overflow-hidden rounded-[6px] border border-rust/25 bg-gradient-to-br from-rust/[0.18] via-rust/[0.08] to-paper">
                      <span className="absolute left-1.5 top-1.5 rounded-[4px] border border-rust/20 bg-paper/85 px-1.5 py-0.5 text-[0.5rem] font-medium text-ink/65">
                        {item.category}
                      </span>
                      <span className="grid h-10 w-10 place-items-center rounded-full border border-rust/25 bg-rust/12 text-rust transition-transform duration-200 group-hover:scale-105">
                        <ItemIcon size={18} strokeWidth={1.9} aria-hidden="true" />
                      </span>
                    </div>

                    <p className="mt-2 line-clamp-2 min-h-[2rem] text-[0.7rem] font-medium leading-[1.3] text-ink">
                      {item.name}
                    </p>

                    <div className="pos-item-meta mt-1.5 flex items-center justify-between gap-1 pt-0.5">
                      <span className="num text-[0.72rem] font-semibold text-ink">
                        ₹{item.price}
                      </span>
                      <span className="inline-flex items-center gap-1 text-[0.6rem] text-ink/60">
                        <span
                          aria-hidden="true"
                          className={`grid h-2.5 w-2.5 place-items-center rounded-[2px] border ${
                            item.veg ? 'border-rust' : 'border-red-500'
                          }`}
                        >
                          <span
                            className={`h-1.5 w-1.5 rounded-full ${
                              item.veg ? 'bg-rust' : 'bg-red-500'
                            }`}
                          />
                        </span>
                        {item.veg ? 'Veg' : 'Non-Veg'}
                      </span>
                    </div>
                  </button>
                )
              })}
            </div>
          )}
        </div>
      </div>

      {/* Right Bill Panel */}
      <div className="pos-bill-panel flex min-h-0 flex-col bg-paper">
        {/* Bill Header */}
        <div className="pos-bill-header flex items-center justify-between gap-2 border-b border-rust/20 bg-rust/[0.05] px-3 py-2.5">
          <p className="font-display text-[0.86rem] font-semibold text-ink">Bill</p>
          <div className="pos-bill-pills flex items-center gap-1.5">
            <button
              type="button"
              onClick={() => setBillNotice(kotsCount ? `${kotsCount} KOT(s) active` : 'No active KOTs')}
              className="relative inline-flex cursor-pointer items-center gap-1 rounded-[5px] border border-rust/20 bg-paper px-2 py-1 text-[0.64rem] font-medium text-ink/80 transition-colors hover:border-rust"
            >
              <Printer size={10} aria-hidden="true" />
              KOTs
              <span className="num rounded-full border border-rust/30 bg-rust/15 px-1 text-[0.58rem] font-semibold text-rust">
                {kotsCount}
              </span>
            </button>
            <button
              type="button"
              onClick={handleHold}
              className="inline-flex cursor-pointer items-center gap-1 rounded-[5px] border border-ink/15 px-2 py-1 text-[0.64rem] font-medium text-ink/80 transition-colors hover:border-rust"
            >
              <PauseCircle size={10} aria-hidden="true" />
              Hold{holdCount > 0 ? ` (${holdCount})` : ''}
            </button>
            <button
              type="button"
              onClick={() => setBillNotice('Saved bills synced')}
              className="inline-flex cursor-pointer items-center gap-1 rounded-[5px] border border-ink/15 px-2 py-1 text-[0.64rem] font-medium text-ink/80 transition-colors hover:border-rust"
            >
              <Bookmark size={10} aria-hidden="true" />
              Saved
            </button>
          </div>
        </div>

        {/* Order Type + Table # */}
        <div className="pos-order-bar flex items-center gap-1.5 border-b border-ink/12 px-3 py-2">
          <div
            role="group"
            aria-label="Order type"
            className="pos-order-tabs inline-flex flex-1 rounded-[6px] border border-ink/15 bg-paper-2 p-0.5"
          >
            {ORDER_TYPES.map((type) => {
              const active = orderType === type
              return (
                <button
                  key={type}
                  type="button"
                  onClick={() => setOrderType(type)}
                  aria-pressed={active}
                  className={`flex-1 cursor-pointer rounded-[4px] py-1 text-[0.64rem] font-medium transition-colors ${
                    active ? 'bg-rust text-paper font-semibold' : 'text-ink/70 hover:text-ink'
                  }`}
                >
                  {type}
                </button>
              )
            })}
          </div>
          <input
            type="text"
            value={tableNo}
            onChange={(e) => setTableNo(e.target.value)}
            placeholder="Table #"
            aria-label="Table number"
            className="w-14 rounded-[5px] border border-ink/15 bg-paper-2 px-1.5 py-1 text-center text-[0.66rem] text-ink outline-none placeholder:text-ink/40 focus:border-rust"
          />
          <button
            type="button"
            aria-label="Customer details"
            onClick={() => setBillNotice('Walk-in customer selected')}
            className="grid h-7 w-7 shrink-0 cursor-pointer place-items-center rounded-[5px] border border-ink/15 text-ink/70 transition-colors hover:border-rust hover:text-rust"
          >
            <User size={12} aria-hidden="true" />
          </button>
        </div>

        {/* Table Header */}
        <div className="pos-cart-head grid grid-cols-[1fr_4.5rem_3.8rem] items-center border-b border-ink/12 bg-paper-2/50 px-3 py-1.5 text-[0.58rem] font-semibold uppercase tracking-[0.08em] text-ink/50">
          <span>Item</span>
          <span className="text-center">Qty</span>
          <span className="text-right">Amount</span>
        </div>

        {/* Cart Body */}
        <div className="pos-cart-body min-h-[10.5rem] flex-1 overflow-y-auto px-3 py-2">
          {cartEntries.length === 0 ? (
            <div className="pos-cart-empty flex h-full flex-col items-center justify-center gap-2 py-6 text-center">
              <div className="pos-cart-empty-icon grid h-10 w-10 place-items-center rounded-full border border-rust/25 bg-rust/12 text-rust">
                <ShoppingCart size={18} aria-hidden="true" />
              </div>
              <p className="text-[0.72rem] text-ink/55">Tap items on the left to start billing</p>
              {billNotice ? (
                <p
                  role="status"
                  className="rounded-[5px] border border-rust/35 bg-rust/10 px-2.5 py-1 text-[0.68rem] font-medium text-rust"
                >
                  {billNotice}
                </p>
              ) : null}
            </div>
          ) : (
            <div className="pos-cart-rows space-y-2">
              {cartEntries.map((item) => (
                <div
                  key={item.id}
                  className="pos-cart-row grid grid-cols-[1fr_4.5rem_3.8rem] items-center gap-1 border-b border-ink/10 pb-2 text-[0.7rem]"
                >
                  <span className="truncate font-medium text-ink" title={item.name}>
                    {item.name}
                  </span>
                  <div className="pos-qty-ctrl inline-flex items-center justify-center gap-1">
                    <button
                      type="button"
                      onClick={() => updateQty(item.id, -1)}
                      aria-label={`Decrease ${item.name} quantity`}
                      className="grid h-5 w-5 cursor-pointer place-items-center rounded border border-ink/20 text-ink/75 hover:border-rust hover:text-rust"
                    >
                      <Minus size={10} aria-hidden="true" />
                    </button>
                    <span className="num w-4 text-center font-semibold text-ink">{item.qty}</span>
                    <button
                      type="button"
                      onClick={() => updateQty(item.id, 1)}
                      aria-label={`Increase ${item.name} quantity`}
                      className="grid h-5 w-5 cursor-pointer place-items-center rounded border border-ink/20 text-ink/75 hover:border-rust hover:text-rust"
                    >
                      <Plus size={10} aria-hidden="true" />
                    </button>
                  </div>
                  <span className="num text-right font-semibold text-ink">
                    ₹{(item.price * item.qty).toLocaleString('en-IN')}
                  </span>
                </div>
              ))}
              {billNotice ? (
                <p
                  role="status"
                  className="rounded-[5px] border border-rust/35 bg-rust/10 px-2.5 py-1 text-center text-[0.68rem] font-medium text-rust"
                >
                  {billNotice}
                </p>
              ) : null}
            </div>
          )}
        </div>

        {/* Summary & Actions */}
        <div className="pos-bill-footer border-t border-rust/25 bg-rust/[0.05] p-3">
          <div className="pos-summary-box rounded-[6px] border border-rust/30 bg-rust/[0.09] p-2.5">
            <div className="pos-subtotal-row flex items-center justify-between text-[0.7rem] text-ink/65">
              <div className="pos-discount-toggle flex items-center gap-2">
                <span>Subtotal</span>
                <button
                  type="button"
                  onClick={() => setDiscountOn((v) => !v)}
                  className="cursor-pointer font-medium text-rust underline-offset-2 hover:underline"
                >
                  {discountOn ? 'Remove 10%' : '+ Discount'}
                </button>
              </div>
              <span className="num text-ink">₹{subtotal.toLocaleString('en-IN')}</span>
            </div>

            {discountOn && discount > 0 ? (
              <div className="pos-discount-row mt-1 flex items-center justify-between text-[0.68rem] text-rust">
                <span>Demo Discount (10%)</span>
                <span className="num">-₹{discount.toLocaleString('en-IN')}</span>
              </div>
            ) : null}

            <div className="pos-total-row mt-1.5 flex items-baseline justify-between border-t border-ink/10 pt-1.5">
              <span className="text-[0.82rem] font-semibold text-ink">Total</span>
              <span className="num font-display text-[1.05rem] font-semibold text-rust">
                ₹{total.toLocaleString('en-IN')}
              </span>
            </div>
          </div>

          {/* Payment mode selector */}
          <div
            role="group"
            aria-label="Payment mode"
            className="pos-pay-modes mt-2 grid grid-cols-4 gap-1.5"
          >
            {PAY_MODES.map((mode) => {
              const active = payMode === mode
              return (
                <button
                  key={mode}
                  type="button"
                  onClick={() => setPayMode(mode)}
                  aria-pressed={active}
                  className={`cursor-pointer rounded-[5px] border py-1 text-[0.62rem] font-semibold tracking-wide transition-colors ${
                    active
                      ? 'border-rust bg-rust text-paper'
                      : 'border-ink/15 bg-paper text-ink/70 hover:border-rust/50'
                  }`}
                >
                  {mode}
                </button>
              )
            })}
          </div>

          {/* KOT + Pay Actions */}
          <div className="pos-action-row mt-2 grid grid-cols-[5rem_1fr] gap-2">
            <button
              type="button"
              onClick={handleKot}
              disabled={!cartEntries.length}
              className="inline-flex cursor-pointer items-center justify-center gap-1 rounded-[6px] border border-rust/35 bg-rust/[0.06] py-2 text-[0.72rem] font-semibold text-ink transition-colors hover:border-rust hover:bg-rust/12 hover:text-rust disabled:cursor-not-allowed disabled:opacity-45"
            >
              <Printer size={12} aria-hidden="true" />
              KOT
            </button>
            <button
              type="button"
              onClick={handlePay}
              disabled={!cartEntries.length}
              className="num inline-flex cursor-pointer items-center justify-center gap-1.5 rounded-[6px] bg-rust py-2 text-[0.74rem] font-semibold text-paper shadow-[0_6px_20px_-6px_var(--accent-glow)] transition-opacity hover:opacity-90 disabled:cursor-not-allowed disabled:opacity-45 disabled:shadow-none"
            >
              <ReceiptText size={13} aria-hidden="true" />
              Pay ₹{total.toLocaleString('en-IN')}
            </button>
          </div>
        </div>
      </div>
    </div>
  )
}
