// The shop's contact details, shared by the Contact section and the footer so the two always agree.
export const STORE = {
  address: 'Dubai – United Arab Emirates',
  phone: '+971 1234567891',
  email: 'hello@freshandbest.example',
  hours: '7:00 AM – 11:00 PM',
}

export const telHref = `tel:${STORE.phone.replace(/\s/g, '')}`
export const mailHref = `mailto:${STORE.email}`
export const mapsHref = `https://www.google.com/maps/search/?api=1&query=${encodeURIComponent(`Fresh & Best Supermarket, ${STORE.address}`)}`
