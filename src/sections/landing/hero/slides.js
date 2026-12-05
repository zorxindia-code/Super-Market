import { PRODUCTS } from '../../../data/products.js'
import { HERO_IDS } from './heroIds.js'

// The four products lined up in the hero; each scroll step brings the next one to the front.
// tint = page background, wave = the coloured wave along the bottom (both change with the product)
const SLIDES = [
  {
    id: HERO_IDS[0],
    tint: '#fdf1ef',
    wave: '#e0565b',
    title: 'Fresh Groceries For The Good Life',
    highlight: ['Fresh', 'Good', 'Life'],
    text: 'Juicy berries and seasonal fruit, picked every morning and delivered to your door the same day.',
    cta: 'Shop Fruits',
  },
  {
    id: HERO_IDS[1],
    tint: '#eef6e9',
    wave: '#5e9a55',
    title: 'Vegetables Your Family Will Love',
    highlight: ['Vegetables'],
    text: 'Crisp greens, ripe tomatoes and colourful peppers, restocked every day so they reach you at their best.',
    cta: 'Shop Vegetables',
  },
  {
    id: HERO_IDS[2],
    tint: '#fcf5e6',
    wave: '#e3a83c',
    title: 'Farm Fresh Dairy Every Morning',
    highlight: ['Farm', 'Fresh'],
    text: 'Eggs, milk, butter and cheese from trusted local farms, kept cold from the farm to your fridge.',
    cta: 'Shop Dairy',
  },
  {
    id: HERO_IDS[3],
    tint: '#f7f0e8',
    wave: '#b9773e',
    title: 'Everything You Need, Under One Roof',
    highlight: ['Everything'],
    text: 'From fresh bread to rice, spices, snacks and home care, your whole shopping list in one place.',
    cta: 'Browse Bakery',
  },
]

/** Product from the database by id; the built-in copy only if the database couldn't be read. */
export const pick = (products, id) => products.find((p) => p.id === id) ?? PRODUCTS.find((p) => p.id === id)

/** The slides with their products (from the database, see src/server/homeProducts.js). */
export const makeSlides = (products) => SLIDES.map((s) => ({ ...s, product: pick(products, s.id) }))
