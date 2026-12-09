'use client'

import AdminShell from '../../admin/AdminShell.jsx'
import DeliveryForm from '../../admin/settings/DeliveryForm.jsx'
import { Toast, useToast } from '../../admin/Toast.jsx'

/** Shop-wide settings; for now the delivery charge. */
export default function AdminSettings({ admin, delivery }) {
  const [toast, showToast] = useToast()
  return (
    <AdminShell email={admin.email}>
      <p className="text-sm text-ink/55">How the shop works for every customer</p>
      <h1 className="font-display text-2xl font-bold text-forest-dark sm:text-3xl">Settings</h1>
      <div className="mt-6 max-w-xl">
        <DeliveryForm initial={delivery} onSaved={() => showToast('Delivery charge saved')} />
      </div>
      <Toast toast={toast} />
    </AdminShell>
  )
}
