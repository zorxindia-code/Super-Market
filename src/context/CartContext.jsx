import { createContext, useContext, useEffect, useMemo, useState } from 'react'

const CartContext = createContext(null)
const KEY = 'freshmart-cart'

export function CartProvider({ children }) {
  const [items, setItems] = useState(() => {
    try {
      return JSON.parse(localStorage.getItem(KEY)) ?? []
    } catch {
      return []
    }
  })
  const [isOpen, setOpen] = useState(false)

  useEffect(() => {
    localStorage.setItem(KEY, JSON.stringify(items))
  }, [items])

  const value = useMemo(() => {
    const add = (product) =>
      setItems((prev) => {
        const found = prev.find((i) => i.id === product.id)
        if (found) return prev.map((i) => (i.id === product.id ? { ...i, qty: i.qty + 1 } : i))
        return [...prev, { ...product, qty: 1 }]
      })
    const setQty = (id, qty) =>
      setItems((prev) => (qty <= 0 ? prev.filter((i) => i.id !== id) : prev.map((i) => (i.id === id ? { ...i, qty } : i))))
    const remove = (id) => setItems((prev) => prev.filter((i) => i.id !== id))
    const clear = () => setItems([])
    const count = items.reduce((s, i) => s + i.qty, 0)
    const subtotal = items.reduce((s, i) => s + i.qty * i.price, 0)
    return { items, add, setQty, remove, clear, count, subtotal, isOpen, open: () => setOpen(true), close: () => setOpen(false) }
  }, [items, isOpen])

  return <CartContext.Provider value={value}>{children}</CartContext.Provider>
}

// eslint-disable-next-line react-refresh/only-export-components
export const useCart = () => useContext(CartContext)
