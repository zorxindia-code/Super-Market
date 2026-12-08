// Short descriptions for the product popup, by category (products have no description of their own yet)
const ABOUT = {
  Fruits: 'Picked at peak ripeness and checked by hand before it reaches the shelf. Sweet, juicy and full of natural vitamins: perfect for snacking, smoothies, salads and desserts.',
  Vegetables: 'Crisp and colourful, restocked every morning from trusted farms. Wash, chop and cook: great in curries, stir-fries, salads and soups.',
  'Dairy & Eggs': 'From local farms we trust, kept cold all the way from the farm to your fridge. Rich, fresh and ready for breakfast, baking and cooking.',
  'Meat & Fish': 'Freshly cut, cleaned and packed in-store under strict hygiene, then kept chilled until it is delivered to your door.',
  Bakery: 'Baked fresh in-store every day with simple, honest ingredients. Soft inside, golden outside: best enjoyed the day you get it.',
  Staples: 'Everyday pantry essentials at everyday low prices, carefully sourced and packed so your kitchen never runs out.',
  'Snacks & Drinks': 'Tasty bites and refreshing drinks for every craving, from quick snacks to treats for the whole family.',
  'Home & Care': 'Trusted products that keep your home clean and your family cared for, at prices that are easy on the wallet.',
}

export const aboutProduct = (p) =>
  ABOUT[p.category] ?? `${p.name} (${p.unit}), chosen with care and delivered fresh from Fresh & Best to your door.`
