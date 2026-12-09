'use client'

import { ArrowRight, LogIn, ReceiptText } from 'lucide-react'
import Container from '../components/Container.jsx'
import PageBanner from '../components/PageBanner.jsx'
import OrderCard from '../components/orders/OrderCard.jsx'
import PaymentReturn from '../components/orders/PaymentReturn.jsx'
import { useMyOrders } from '../hooks/useMyOrders.js'
import { askLogin } from '../hooks/loginPrompt.js'
import { navigate } from '../lib/nav.js'

function Empty({ icon: Icon, title, text, action, onAction }) {
  return (
    <div className="flex flex-col items-center rounded-2xl border border-lime-light bg-white px-6 py-16 text-center">
      <Icon size={48} strokeWidth={1.4} className="text-lime" />
      <p className="mt-4 font-display text-xl text-forest">{title}</p>
      <p className="mt-1 text-base text-ink/60">{text}</p>
      <button onClick={onAction} className="btn mt-6 bg-forest text-white hover:bg-forest-dark">{action}</button>
    </div>
  )
}

/** "My Orders": the logged-in shopper's orders and where each one is (placed → … → delivered). */
export default function MyOrders({ initial }) {
  const { orders, cancel, remove, pay } = useMyOrders(initial)
  return (
    <>
      <PageBanner title="My" accent="Orders" crumb="My Orders" />
      <Container className="py-12 md:py-16">
        <div className="mx-auto max-w-3xl space-y-5">
        <PaymentReturn check={pay} />
        {orders === null ? (
          <Empty icon={LogIn} title="Log in to see your orders" text="Your orders and their delivery status show up here." action={<>Login <ArrowRight size={15} /></>}
            onAction={() => askLogin('Log in to see your orders.')} />
        ) : orders.length === 0 ? (
          <Empty icon={ReceiptText} title="No orders yet" text="Once you place an order, you can follow it here." action={<>Start Shopping <ArrowRight size={15} /></>}
            onAction={() => navigate('/products')} />
        ) : (
          <div className="space-y-5">
            <p className="text-sm text-ink/55">Status updates by itself. We’ll also call you before delivery.</p>
            {orders.map((o) => <OrderCard key={o.id} order={o} onCancel={cancel} onDelete={remove} onPay={pay} />)}
          </div>
        )}
        </div>
      </Container>
    </>
  )
}
