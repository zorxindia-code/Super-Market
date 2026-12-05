import { useEffect } from 'react'
import { useRouter } from 'next/navigation'
import { setNavigate } from '../lib/nav.js'

/** Hands the Next.js router's push() to the helpers in lib/nav.js. */
export default function NavBridge() {
  const router = useRouter()
  useEffect(() => setNavigate(router.push), [router])
  return null
}
