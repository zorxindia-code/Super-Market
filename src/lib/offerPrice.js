// How the admin's offers change what the shop charges. Plain functions (no database), shared by
// the product lists, the home page and the order code, so the card and the bill always agree.

/** The shop's filter tab for products with an offer running today (the server reads it as a category). */
export const OFFERS = 'Offers'

// Offer dates are calendar days in the shop's own time zone
export const STORE_TZ = 'Asia/Dubai'

/** Today as "YYYY-MM-DD" in the shop's time zone. */
export const storeToday = (now = new Date()) => new Intl.DateTimeFormat('en-CA', { timeZone: STORE_TZ }).format(now)

/**
 * The biggest live offer for this product, in percent (0 = none). Offers here are already the
 * live ones (switched on, today within their dates): for this product, its category, or the whole store.
 */
export function bestOffer(product, offers) {
  let best = 0
  for (const o of offers) {
    const fits = o.productId ? o.productId === product.id : o.category ? o.category === product.category : true
    if (fits && o.discount > best) best = o.discount
  }
  return best
}

/** Price after `pct` percent off, rounded to the fils. */
export const offerPrice = (price, pct) => Math.round(Number(price) * (100 - pct)) / 100

/**
 * The product as the shop shows it: with an offer, `price` is the offer price, `was` the normal
 * price and `offer` the percent off (the card's ribbon). Without one it's unchanged.
 */
export function withOffer(product, offers) {
  const pct = bestOffer(product, offers)
  if (!pct) return product
  return { ...product, offer: pct, was: Number(product.price), price: offerPrice(product.price, pct) }
}
