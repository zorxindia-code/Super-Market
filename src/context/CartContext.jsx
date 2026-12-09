import { createContext, useContext, useEffect, useMemo, useState } from 'react'

const CartContext = createContext(null)
const KEY = 'freshmart-cart-aed' // new key: carts saved with the old rupee prices are not reused

/** qty, but no more than stock (when the stock is known). */
export const capQty = (qty, stock) => (typeof stock === 'number' ? Math.min(qty, stock) : qty)

export function CartProvider({ children }) {
  const [items, setItems] = useState([])
  const [loaded, setLoaded] = useState(false)
  const [isOpen, setOpen] = useState(false)

  // The saved cart is read after the first render (the server has no localStorage)
  useEffect(() => {
    try {
      setItems(JSON.parse(localStorage.getItem(KEY)) ?? [])
    } catch {
      /* broken or missing: start empty */
    }
    setLoaded(true)
  }, [])

  useEffect(() => {
    if (loaded) localStorage.setItem(KEY, JSON.stringify(items))
  }, [items, loaded])

  const value = useMemo(() => {
    // Never more than the shelf holds (as last seen; the server checks again when the order is placed)
    const add = (product) =>
      setItems((prev) => {
        if (product.stock === 0) return prev
        const found = prev.find((i) => i.id === product.id)
        if (found) return prev.map((i) => (i.id === product.id ? { ...i, stock: product.stock, qty: capQty(i.qty + 1, product.stock) } : i))
        return [...prev, { ...product, qty: 1 }]
      })
    const setQty = (id, qty) =>
      setItems((prev) => (qty <= 0 ? prev.filter((i) => i.id !== id) : prev.map((i) => (i.id === id ? { ...i, qty: qty > i.qty ? Math.max(i.qty, capQty(qty, i.stock)) : qty } : i))))
    const remove = (id) => setItems((prev) => prev.filter((i) => i.id !== id))
    const clear = () => setItems([])
    const count = items.reduce((s, i) => s + i.qty, 0)
    // Summed in fils (1/100 AED) so decimals never drift (0.1 + 0.2 ≠ 0.3)
    const subtotal = items.reduce((s, i) => s + i.qty * Math.round(i.price * 100), 0) / 100
    return { items, add, setQty, remove, clear, count, subtotal, isOpen, open: () => setOpen(true), close: () => setOpen(false) }
  }, [items, isOpen])

  return <CartContext.Provider value={value}>{children}</CartContext.Provider>
}

// eslint-disable-next-line react-refresh/only-export-components
export const useCart = () => useContext(CartContext)
