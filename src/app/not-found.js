import { redirect } from 'next/navigation'

// Unknown addresses go back to the home page
export default function NotFound() {
  redirect('/')
}
