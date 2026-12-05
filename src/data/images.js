// Unsplash photos (free to use under the Unsplash License)
// Also accepts a full image URL, or an uploaded file path (/uploads/…) from the admin dashboard
// Unsplash URLs (as stored in the database) are resized to the size asked for, like bare ids
export const img = (id, w = 800, h) => {
  if (id.startsWith('https://images.unsplash.com/')) {
    const u = new URL(id)
    u.searchParams.set('fit', 'crop')
    u.searchParams.set('w', String(w))
    if (h) u.searchParams.set('h', String(h))
    return u.toString()
  }
  return /^https?:/.test(id) || id.startsWith('/')
    ? id
    : `https://images.unsplash.com/photo-${id}?auto=format&fit=crop&w=${w}${h ? `&h=${h}` : ''}&q=75`
}

export const IMAGES = {
  heroPlatter: '1540420773420-3366772f4999',
  groceryBag: '1543168256-418811576931',
  tomatoes: '1592924357228-91a4daadcfea',
  vegCrates: '1557844352-761f2565b576',
  fruitBasket: '1619566636858-adf3ef46400b',
  milkPour: '1550583724-b2692b85b150',
  vegDark: '1518843875459-f738682238a6',
  bowl: '1546069901-ba9599a7e63c',
  peppers: '1563565375-f3fdfdbefa83',
  fruits: '1610832958506-aa56368176cf',
  produceStore: '1542838132-92c53300491e',
  aisle: '1578916171728-46686eac8d58',
  aisle2: '1534723452862-4c874018d66d',
  market: '1550989460-0adf9ea622e2',
  storeShelves: '1604719312566-8912e9227c6a',
  dairyShelf: '1506617420156-8e4536971650',
  veggies: '1488459716781-31db52582fe9',
}
