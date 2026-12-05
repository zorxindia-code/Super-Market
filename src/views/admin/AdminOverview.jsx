'use client'

import { useEffect } from 'react'
import { useRouter } from 'next/navigation'
import AdminShell from '../../admin/AdminShell.jsx'
import KpiCards from '../../admin/dashboard/KpiCards.jsx'
import SalesChart from '../../admin/dashboard/SalesChart.jsx'
import TopProducts from '../../admin/dashboard/TopProducts.jsx'
import BarList from '../../admin/dashboard/BarList.jsx'
import LowStock from '../../admin/dashboard/LowStock.jsx'
import RecentOrders from '../../admin/dashboard/RecentOrders.jsx'
import { formatPrice } from '../../data/products.js'
import { onProductsChanged } from '../../lib/liveEvents.js'

const units = (n) => `${new Intl.NumberFormat('en-AE').format(n)} units`

/**
 * Sales and stock at a glance. Numbers come from the server page; an order or a stock edit
 * (both change the Product table) re-renders it, so the dashboard keeps itself current.
 */
export default function AdminOverview({ admin, data, version }) {
  const router = useRouter()
  useEffect(() => onProductsChanged((v) => v > version && router.refresh()), [router, version])
  const { sales, stock, recent } = data

  return (
    <AdminShell email={admin.email}>
      <p className="text-sm text-ink/55">Welcome back, {admin.email.split('@')[0]}</p>
      <h1 className="font-display text-2xl font-bold text-forest-dark sm:text-3xl">Dashboard</h1>

      <div className="mt-6"><KpiCards sales={sales} stock={stock} /></div>

      <div className="mt-5 grid grid-cols-1 gap-5 xl:grid-cols-3">
        <SalesChart daily={sales.daily} className="xl:col-span-2" />
        <TopProducts top={sales.top} />
      </div>

      <div className="mt-5 grid grid-cols-1 gap-5 md:grid-cols-2 xl:grid-cols-3">
        <BarList title="Sales by category" note="Revenue, last 30 days" rows={sales.byCategory} format={formatPrice} empty="No sales in the last 30 days yet." />
        <BarList title="Stock by category" note={`${units(stock.units)} worth ${formatPrice(stock.value)}`} rows={stock.byCategory} format={units} empty="No stock on the shelves." />
        <LowStock stock={stock} />
      </div>

      <div className="mt-5"><RecentOrders orders={recent} /></div>
    </AdminShell>
  )
}
