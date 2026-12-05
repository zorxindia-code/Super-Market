import { PRODUCTS } from '../../../data/products.js'

const byId = (id) => PRODUCTS.find((p) => p.id === id)

// The four products lined up in the hero; each scroll step brings the next one to the front.
// tint = page background, wave = the coloured wave along the bottom (both change with the product)
export const slides = [
  {
    id: 6,
    tint: '#fdf1ef',
    wave: '#e0565b',
    title: 'Fresh Groceries For The Good Life',
    highlight: ['Fresh', 'Good', 'Life'],
    text: 'Juicy berries and seasonal fruit, picked every morning and delivered to your door the same day.',
    cta: 'Shop Fruits',
  },
  {
    id: 10,
    tint: '#eef6e9',
    wave: '#5e9a55',
    title: 'Vegetables Your Family Will Love',
    highlight: ['Vegetables'],
    text: 'Crisp greens, ripe tomatoes and colourful peppers, restocked every day so they reach you at their best.',
    cta: 'Shop Vegetables',
  },
  {
    id: 11,
    tint: '#fcf5e6',
    wave: '#e3a83c',
    title: 'Farm Fresh Dairy Every Morning',
    highlight: ['Farm', 'Fresh'],
    text: 'Eggs, milk, butter and cheese from trusted local farms, kept cold from the farm to your fridge.',
    cta: 'Shop Dairy',
  },
  {
    id: 17,
    tint: '#f7f0e8',
    wave: '#b9773e',
    title: 'Everything You Need, Under One Roof',
    highlight: ['Everything'],
    text: 'From fresh bread to rice, spices, snacks and home care, your whole shopping list in one place.',
    cta: 'Browse Bakery',
  },
].map((s) => ({ ...s, product: byId(s.id) }))
