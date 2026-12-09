import MyOrders from '../../../views/MyOrders.jsx'
import { getAccount } from '../../../server/accountSession.js'
import { accountOrders } from '../../../server/myOrders.js'

export const metadata = { title: 'My Orders' }

// Per request (reads the login cookie): the shopper's own orders arrive with the HTML
export default async function MyOrdersPage() {
  const account = await getAccount()
  return <MyOrders initial={account ? await accountOrders(account.id) : null} />
}
