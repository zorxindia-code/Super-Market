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

// mrp = printed price; price = Fresh & Best price
export const PRODUCTS = [
  // Fruits
  { id: 1, name: 'Shimla Red Apples', unit: '1 kg', price: 180, mrp: 220, category: 'Fruits', image: '1560806887-1e4cd0b6cbd6', tag: 'Fresh', featured: true },
  { id: 2, name: 'Robusta Bananas', unit: '1 dozen', price: 60, mrp: 72, category: 'Fruits', image: '1571771894821-ce9b6c11b08e' },
  { id: 3, name: 'Hass Avocados', unit: '2 pcs', price: 220, mrp: 260, category: 'Fruits', image: '1523049673857-eb18f1d7b578', tag: 'Best seller', featured: true },
  { id: 4, name: 'Kiran Watermelon', unit: '1 pc (~3 kg)', price: 95, mrp: 110, category: 'Fruits', image: '1587049352846-4a222e784d38' },
  { id: 5, name: 'Queen Pineapple', unit: '1 pc', price: 70, mrp: 85, category: 'Fruits', image: '1550258987-190a2d41a8ba' },
  { id: 6, name: 'Strawberries', unit: '200 g box', price: 140, mrp: 175, category: 'Fruits', image: '1601004890684-d8cbf643f5f2', tag: 'Seasonal' },

  // Vegetables
  { id: 7, name: 'Vine Tomatoes', unit: '500 g', price: 45, mrp: 55, category: 'Vegetables', image: '1592924357228-91a4daadcfea', featured: true },
  { id: 8, name: 'Ooty Carrots', unit: '500 g', price: 40, mrp: 48, category: 'Vegetables', image: '1589927986089-35812388d1f4' },
  { id: 9, name: 'Bell Pepper Mix', unit: '4 pcs', price: 120, mrp: 150, category: 'Vegetables', image: '1563565375-f3fdfdbefa83', tag: 'Organic' },
  { id: 10, name: 'Fresh Salad Kit', unit: '350 g', price: 150, mrp: 180, category: 'Vegetables', image: '1512621776951-a57141f2eefd' },

  // Dairy & Eggs
  { id: 11, name: 'Farm Fresh Eggs', unit: '12 pcs', price: 90, mrp: 102, category: 'Dairy & Eggs', image: '1582722872445-44dc5f7e3c8f', featured: true },
  { id: 12, name: 'Full Cream Milk', unit: '1 L', price: 68, mrp: 70, category: 'Dairy & Eggs', image: '1563636619-e9143da7973b' },
  { id: 13, name: 'Salted Butter', unit: '500 g', price: 275, mrp: 290, category: 'Dairy & Eggs', image: '1589985270826-4b7bb135bc9d' },
  { id: 14, name: 'Aged Cheddar Cheese', unit: '250 g', price: 310, mrp: 360, category: 'Dairy & Eggs', image: '1486297678162-eb2a19b0a32d' },

  // Meat & Fish
  { id: 15, name: 'Meat Platter Pack', unit: '1 kg', price: 640, mrp: 720, category: 'Meat & Fish', image: '1607623814075-e51df1bdc82f', tag: 'Fresh cut' },

  // Bakery
  { id: 16, name: 'Sourdough Loaf', unit: '400 g', price: 110, mrp: 130, category: 'Bakery', image: '1509440159596-0249088772ff', tag: 'Baked today', featured: true },
  { id: 17, name: 'Breakfast Bundle', unit: 'Bread, eggs & cheese', price: 349, mrp: 420, category: 'Bakery', image: '1628088062854-d1870b4553da' },

  // Staples
  { id: 18, name: 'Basmati Rice', unit: '5 kg', price: 540, mrp: 650, category: 'Staples', image: '1586201375761-83865001e31c', tag: 'Best seller', featured: true },
  { id: 19, name: 'Whole Wheat Grain', unit: '5 kg', price: 260, mrp: 300, category: 'Staples', image: '1574323347407-f5e1ad6d020b' },
  { id: 20, name: 'Extra Virgin Olive Oil', unit: '1 L', price: 899, mrp: 1050, category: 'Staples', image: '1474979266404-7eaacbcd87c5' },
  { id: 21, name: 'Whole Spices Combo', unit: '6 x 50 g', price: 299, mrp: 360, category: 'Staples', image: '1596040033229-a9821ebd058d', featured: true },
  { id: 22, name: 'Durum Wheat Spaghetti', unit: '500 g', price: 125, mrp: 150, category: 'Staples', image: '1551462147-ff29053bfc14' },

  // Snacks & Drinks
  { id: 23, name: 'Choco Chip Cookies', unit: '300 g', price: 99, mrp: 120, category: 'Snacks & Drinks', image: '1558961363-fa8fdf82db35' },
  { id: 24, name: 'Assorted Chocolates', unit: '250 g box', price: 450, mrp: 520, category: 'Snacks & Drinks', image: '1481391319762-47dff72954d9', tag: 'Gift pick' },
  { id: 25, name: 'Fresh Orange Juice', unit: '1 L', price: 130, mrp: 150, category: 'Snacks & Drinks', image: '1600271886742-f049cd451bba', featured: true },
  { id: 26, name: 'Roasted Coffee Beans', unit: '250 g', price: 380, mrp: 450, category: 'Snacks & Drinks', image: '1559056199-641a0ac8b55e' },
  { id: 27, name: 'Potato Chips Party Pack', unit: '12 x 30 g', price: 199, mrp: 240, category: 'Snacks & Drinks', image: '1566478989037-eec170784d0b' },

  // Home & Care
  { id: 28, name: 'Cleaning Essentials Kit', unit: '4 items', price: 499, mrp: 599, category: 'Home & Care', image: '1583947215259-38e31be8751f' },
  { id: 29, name: 'Natural Skin Care Set', unit: '5 items', price: 899, mrp: 1199, category: 'Home & Care', image: '1612817288484-6f916006741a', tag: 'New' },
]

export const formatPrice = (n) => `₹${n.toLocaleString('en-IN')}`
export const discount = (p) => (p.mrp > p.price ? Math.round(((p.mrp - p.price) / p.mrp) * 100) : 0)
