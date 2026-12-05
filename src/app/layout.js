import { Plus_Jakarta_Sans } from 'next/font/google'
import Providers from './Providers.jsx'
import '../index.css'

const jakarta = Plus_Jakarta_Sans({ subsets: ['latin'], weight: ['400', '500', '600', '700', '800'], variable: '--font-jakarta' })

export const metadata = {
  title: { default: 'Fresh & Best Supermarket', template: '%s · Fresh & Best' },
  description: 'Fresh & Best Supermarket – fresh groceries delivered to your door.',
  icons: { icon: '/favicon.svg' },
}

export const viewport = { themeColor: '#41693c' }

export default function RootLayout({ children }) {
  return (
    <html lang="en" className={jakarta.variable}>
      <head>
        <link rel="preconnect" href="https://images.unsplash.com" />
      </head>
      {/* Browser extensions (e.g. ColorZilla) add attributes to <body> before React loads: not a real mismatch */}
      <body className="font-sans" suppressHydrationWarning>
        <Providers>{children}</Providers>
      </body>
    </html>
  )
}
