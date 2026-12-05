// Starting catalogue (same products as the static site), loaded once into an empty database
const u = (id) => `https://images.unsplash.com/photo-${id}?auto=format&fit=crop&w=600&q=75`

export const SEED_PRODUCTS = [
  { name: 'Shimla Red Apples', unit: '1 kg', price: 7.95, mrp: 9.7, category: 'Fruits', image: u('1560806887-1e4cd0b6cbd6'), tag: 'Fresh', featured: true },
  { name: 'Robusta Bananas', unit: '1 dozen', price: 2.65, mrp: 3.15, category: 'Fruits', image: u('1571771894821-ce9b6c11b08e') },
  { name: 'Hass Avocados', unit: '2 pcs', price: 9.7, mrp: 11.45, category: 'Fruits', image: u('1523049673857-eb18f1d7b578'), tag: 'Best seller', featured: true },
  { name: 'Kiran Watermelon', unit: '1 pc (~3 kg)', price: 4.2, mrp: 4.85, category: 'Fruits', image: u('1587049352846-4a222e784d38') },
  { name: 'Queen Pineapple', unit: '1 pc', price: 3.1, mrp: 3.75, category: 'Fruits', image: u('1550258987-190a2d41a8ba') },
  { name: 'Strawberries', unit: '200 g box', price: 6.15, mrp: 7.7, category: 'Fruits', image: u('1601004890684-d8cbf643f5f2'), tag: 'Seasonal' },
  { name: 'Vine Tomatoes', unit: '500 g', price: 2, mrp: 2.4, category: 'Vegetables', image: u('1592924357228-91a4daadcfea'), featured: true },
  { name: 'Ooty Carrots', unit: '500 g', price: 1.75, mrp: 2.1, category: 'Vegetables', image: u('1589927986089-35812388d1f4') },
  { name: 'Bell Pepper Mix', unit: '4 pcs', price: 5.3, mrp: 6.6, category: 'Vegetables', image: u('1563565375-f3fdfdbefa83'), tag: 'Organic' },
  { name: 'Fresh Salad Kit', unit: '350 g', price: 6.6, mrp: 7.95, category: 'Vegetables', image: u('1512621776951-a57141f2eefd') },
  { name: 'Farm Fresh Eggs', unit: '12 pcs', price: 3.95, mrp: 4.5, category: 'Dairy & Eggs', image: u('1582722872445-44dc5f7e3c8f'), featured: true },
  { name: 'Full Cream Milk', unit: '1 L', price: 3, mrp: 3.1, category: 'Dairy & Eggs', image: u('1563636619-e9143da7973b') },
  { name: 'Salted Butter', unit: '500 g', price: 12.1, mrp: 12.8, category: 'Dairy & Eggs', image: u('1589985270826-4b7bb135bc9d') },
  { name: 'Aged Cheddar Cheese', unit: '250 g', price: 13.65, mrp: 15.85, category: 'Dairy & Eggs', image: u('1486297678162-eb2a19b0a32d') },
  { name: 'Meat Platter Pack', unit: '1 kg', price: 28.2, mrp: 31.7, category: 'Meat & Fish', image: u('1607623814075-e51df1bdc82f'), tag: 'Fresh cut' },
  { name: 'Sourdough Loaf', unit: '400 g', price: 4.85, mrp: 5.75, category: 'Bakery', image: u('1509440159596-0249088772ff'), tag: 'Baked today', featured: true },
  { name: 'Breakfast Bundle', unit: 'Bread, eggs & cheese', price: 15.35, mrp: 18.5, category: 'Bakery', image: u('1628088062854-d1870b4553da') },
  { name: 'Basmati Rice', unit: '5 kg', price: 23.8, mrp: 28.65, category: 'Staples', image: u('1586201375761-83865001e31c'), tag: 'Best seller', featured: true },
  { name: 'Whole Wheat Grain', unit: '5 kg', price: 11.45, mrp: 13.2, category: 'Staples', image: u('1574323347407-f5e1ad6d020b') },
  { name: 'Extra Virgin Olive Oil', unit: '1 L', price: 39.6, mrp: 46.25, category: 'Staples', image: u('1474979266404-7eaacbcd87c5') },
  { name: 'Whole Spices Combo', unit: '6 x 50 g', price: 13.15, mrp: 15.85, category: 'Staples', image: u('1596040033229-a9821ebd058d'), featured: true },
  { name: 'Durum Wheat Spaghetti', unit: '500 g', price: 5.5, mrp: 6.6, category: 'Staples', image: u('1551462147-ff29053bfc14') },
  { name: 'Choco Chip Cookies', unit: '300 g', price: 4.35, mrp: 5.3, category: 'Snacks & Drinks', image: u('1558961363-fa8fdf82db35') },
  { name: 'Assorted Chocolates', unit: '250 g box', price: 19.8, mrp: 22.9, category: 'Snacks & Drinks', image: u('1481391319762-47dff72954d9'), tag: 'Gift pick' },
  { name: 'Fresh Orange Juice', unit: '1 L', price: 5.75, mrp: 6.6, category: 'Snacks & Drinks', image: u('1600271886742-f049cd451bba'), featured: true },
  { name: 'Roasted Coffee Beans', unit: '250 g', price: 16.75, mrp: 19.8, category: 'Snacks & Drinks', image: u('1559056199-641a0ac8b55e') },
  { name: 'Potato Chips Party Pack', unit: '12 x 30 g', price: 8.75, mrp: 10.55, category: 'Snacks & Drinks', image: u('1566478989037-eec170784d0b') },
  { name: 'Cleaning Essentials Kit', unit: '4 items', price: 22, mrp: 26.4, category: 'Home & Care', image: u('1583947215259-38e31be8751f') },
  { name: 'Natural Skin Care Set', unit: '5 items', price: 39.6, mrp: 52.8, category: 'Home & Care', image: u('1612817288484-6f916006741a'), tag: 'New' },
]

// Starting categories (in shop order) with the photo shown for each
export const SEED_CATEGORIES = [
  { name: 'Fruits', image: u('1619566636858-adf3ef46400b') },
  { name: 'Vegetables', image: u('1557844352-761f2565b576') },
  { name: 'Dairy & Eggs', image: u('1550583724-b2692b85b150') },
  { name: 'Meat & Fish', image: u('1607623814075-e51df1bdc82f') },
  { name: 'Bakery', image: u('1509440159596-0249088772ff') },
  { name: 'Staples', image: u('1586201375761-83865001e31c') },
  { name: 'Snacks & Drinks', image: u('1558961363-fa8fdf82db35') },
  { name: 'Home & Care', image: u('1612817288484-6f916006741a') },
]
