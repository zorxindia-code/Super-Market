'use client'

import Layout from '../../components/Layout.jsx'
import { CartProvider } from '../../context/CartContext.jsx'

/** Cart + navbar/footer frame, shared by every public page (kept mounted between them). */
export default function SiteShell({ children }) {
  return (
    <CartProvider>
      <Layout>{children}</Layout>
    </CartProvider>
  )
}
