export const metadata = { title: 'Admin', robots: { index: false, follow: false } }

export default function AdminLayout({ children }) {
  return <div className="min-h-svh bg-paper">{children}</div>
}
