export const CATEGORIES = [
  { name: 'Fruits', image: '1619566636858-adf3ef46400b' },
  { name: 'Vegetables', image: '1557844352-761f2565b576' },
  { name: 'Dairy & Eggs', image: '1550583724-b2692b85b150' },
  { name: 'Meat & Fish', image: '1607623814075-e51df1bdc82f' },
  { name: 'Bakery', image: '1509440159596-0249088772ff' },
  { name: 'Staples', image: '1586201375761-83865001e31c' },
  { name: 'Snacks & Drinks', image: '1558961363-fa8fdf82db35' },
  { name: 'Home & Care', image: '1612817288484-6f916006741a' },
]

// Prices in UAE dirhams (AED). mrp = printed price; price = Fresh & Best price
export const PRODUCTS = [
  // Fruits
  { id: 1, name: 'Shimla Red Apples', unit: '1 kg', price: 7.95, mrp: 9.7, category: 'Fruits', image: '1560806887-1e4cd0b6cbd6', tag: 'Fresh', featured: true },
  { id: 2, name: 'Robusta Bananas', unit: '1 dozen', price: 2.65, mrp: 3.15, category: 'Fruits', image: '1571771894821-ce9b6c11b08e' },
  { id: 3, name: 'Hass Avocados', unit: '2 pcs', price: 9.7, mrp: 11.45, category: 'Fruits', image: '1523049673857-eb18f1d7b578', tag: 'Best seller', featured: true },
  { id: 4, name: 'Kiran Watermelon', unit: '1 pc (~3 kg)', price: 4.2, mrp: 4.85, category: 'Fruits', image: '1587049352846-4a222e784d38' },
  { id: 5, name: 'Queen Pineapple', unit: '1 pc', price: 3.1, mrp: 3.75, category: 'Fruits', image: '1550258987-190a2d41a8ba' },
  { id: 6, name: 'Strawberries', unit: '200 g box', price: 6.15, mrp: 7.7, category: 'Fruits', image: '1601004890684-d8cbf643f5f2', tag: 'Seasonal' },

  // Vegetables
  { id: 7, name: 'Vine Tomatoes', unit: '500 g', price: 2, mrp: 2.4, category: 'Vegetables', image: '1592924357228-91a4daadcfea', featured: true },
  { id: 8, name: 'Ooty Carrots', unit: '500 g', price: 1.75, mrp: 2.1, category: 'Vegetables', image: '1589927986089-35812388d1f4' },
  { id: 9, name: 'Bell Pepper Mix', unit: '4 pcs', price: 5.3, mrp: 6.6, category: 'Vegetables', image: '1563565375-f3fdfdbefa83', tag: 'Organic' },
  { id: 10, name: 'Fresh Salad Kit', unit: '350 g', price: 6.6, mrp: 7.95, category: 'Vegetables', image: '1512621776951-a57141f2eefd' },

  // Dairy & Eggs
  { id: 11, name: 'Farm Fresh Eggs', unit: '12 pcs', price: 3.95, mrp: 4.5, category: 'Dairy & Eggs', image: '1582722872445-44dc5f7e3c8f', featured: true },
  { id: 12, name: 'Full Cream Milk', unit: '1 L', price: 3, mrp: 3.1, category: 'Dairy & Eggs', image: '1563636619-e9143da7973b' },
  { id: 13, name: 'Salted Butter', unit: '500 g', price: 12.1, mrp: 12.8, category: 'Dairy & Eggs', image: '1589985270826-4b7bb135bc9d' },
  { id: 14, name: 'Aged Cheddar Cheese', unit: '250 g', price: 13.65, mrp: 15.85, category: 'Dairy & Eggs', image: '1486297678162-eb2a19b0a32d' },

  // Meat & Fish
  { id: 15, name: 'Meat Platter Pack', unit: '1 kg', price: 28.2, mrp: 31.7, category: 'Meat & Fish', image: '1607623814075-e51df1bdc82f', tag: 'Fresh cut' },

  // Bakery
  { id: 16, name: 'Sourdough Loaf', unit: '400 g', price: 4.85, mrp: 5.75, category: 'Bakery', image: '1509440159596-0249088772ff', tag: 'Baked today', featured: true },
  { id: 17, name: 'Breakfast Bundle', unit: 'Bread, eggs & cheese', price: 15.35, mrp: 18.5, category: 'Bakery', image: '1628088062854-d1870b4553da' },

  // Staples
  { id: 18, name: 'Basmati Rice', unit: '5 kg', price: 23.8, mrp: 28.65, category: 'Staples', image: '1586201375761-83865001e31c', tag: 'Best seller', featured: true },
  { id: 19, name: 'Whole Wheat Grain', unit: '5 kg', price: 11.45, mrp: 13.2, category: 'Staples', image: '1574323347407-f5e1ad6d020b' },
  { id: 20, name: 'Extra Virgin Olive Oil', unit: '1 L', price: 39.6, mrp: 46.25, category: 'Staples', image: '1474979266404-7eaacbcd87c5' },
  { id: 21, name: 'Whole Spices Combo', unit: '6 x 50 g', price: 13.15, mrp: 15.85, category: 'Staples', image: '1596040033229-a9821ebd058d', featured: true },
  { id: 22, name: 'Durum Wheat Spaghetti', unit: '500 g', price: 5.5, mrp: 6.6, category: 'Staples', image: '1551462147-ff29053bfc14' },

  // Snacks & Drinks
  { id: 23, name: 'Choco Chip Cookies', unit: '300 g', price: 4.35, mrp: 5.3, category: 'Snacks & Drinks', image: '1558961363-fa8fdf82db35' },
  { id: 24, name: 'Assorted Chocolates', unit: '250 g box', price: 19.8, mrp: 22.9, category: 'Snacks & Drinks', image: '1481391319762-47dff72954d9', tag: 'Gift pick' },
  { id: 25, name: 'Fresh Orange Juice', unit: '1 L', price: 5.75, mrp: 6.6, category: 'Snacks & Drinks', image: '1600271886742-f049cd451bba', featured: true },
  { id: 26, name: 'Roasted Coffee Beans', unit: '250 g', price: 16.75, mrp: 19.8, category: 'Snacks & Drinks', image: '1559056199-641a0ac8b55e' },
  { id: 27, name: 'Potato Chips Party Pack', unit: '12 x 30 g', price: 8.75, mrp: 10.55, category: 'Snacks & Drinks', image: '1566478989037-eec170784d0b' },

  // Home & Care
  { id: 28, name: 'Cleaning Essentials Kit', unit: '4 items', price: 22, mrp: 26.4, category: 'Home & Care', image: '1583947215259-38e31be8751f' },
  { id: 29, name: 'Natural Skin Care Set', unit: '5 items', price: 39.6, mrp: 52.8, category: 'Home & Care', image: '1612817288484-6f916006741a', tag: 'New' },
]

const AED = new Intl.NumberFormat('en-AE', { minimumFractionDigits: 2, maximumFractionDigits: 2 })
/** 7.5 → "AED 7.50" */
export const formatPrice = (n) => `AED ${AED.format(Number(n))}`
export const discount = (p) => (p.mrp > p.price ? Math.round(((p.mrp - p.price) / p.mrp) * 100) : 0)

/** At or below this many units a product counts as running low (admin list and dashboard). */
export const LOW_STOCK = 10
