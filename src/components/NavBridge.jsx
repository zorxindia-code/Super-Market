import { useEffect } from 'react'
import { useNavigate } from 'react-router-dom'
import { setNavigate } from '../lib/nav.js'

/** Hands React Router's navigate() to the helpers in lib/nav.js. */
export default function NavBridge() {
  const navigate = useNavigate()
  useEffect(() => setNavigate(navigate), [navigate])
  return null
}
