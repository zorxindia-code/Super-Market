import { redirect } from 'next/navigation'
import AdminLogin from '../../../views/admin/AdminLogin.jsx'
import { getAdmin } from '../../../server/session.js'

export const metadata = { title: 'Admin sign in' }

export default async function LoginPage() {
  if (await getAdmin()) redirect('/admin')
  return <AdminLogin />
}
