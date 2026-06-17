const Product = require('../models/Product');

// GET /api/products
const getProducts = async (req, res, next) => {
  try {
    const { category, search, sort, page = 1, limit = 12, minPrice, maxPrice, featured } = req.query;
    const query = {};

    if (category) query.category = { $regex: category, $options: 'i' };
    if (search) query.$text = { $search: search };
    if (featured === 'true') query.featured = true;
    if (minPrice || maxPrice) {
      query.price = {};
      if (minPrice) query.price.$gte = Number(minPrice);
      if (maxPrice) query.price.$lte = Number(maxPrice);
    }

    const sortOptions = {
      'price_asc': { price: 1 },
      'price_desc': { price: -1 },
      'newest': { createdAt: -1 },
      'rating': { ratingAvg: -1 },
    };
    const sortBy = sortOptions[sort] || { createdAt: -1 };

    const total = await Product.countDocuments(query);
    const products = await Product.find(query)
      .sort(sortBy)
      .skip((page - 1) * limit)
      .limit(Number(limit));

    res.json({ products, total, page: Number(page), pages: Math.ceil(total / limit) });
  } catch (err) {
    next(err);
  }
};

// GET /api/products/categories
const getCategories = async (req, res, next) => {
  try {
    const categories = await Product.distinct('category');
    res.json({ categories });
  } catch (err) {
    next(err);
  }
};

// GET /api/products/:id
const getProductById = async (req, res, next) => {
  try {
    const product = await Product.findById(req.params.id);
    if (!product) return res.status(404).json({ message: 'Product not found' });
    res.json({ product });
  } catch (err) {
    next(err);
  }
};

// POST /api/products  (admin)
const createProduct = async (req, res, next) => {
  try {
    const product = await Product.create(req.body);
    res.status(201).json({ product });
  } catch (err) {
    next(err);
  }
};

// PUT /api/products/:id  (admin)
const updateProduct = async (req, res, next) => {
  try {
    const product = await Product.findByIdAndUpdate(req.params.id, req.body, { new: true, runValidators: true });
    if (!product) return res.status(404).json({ message: 'Product not found' });
    res.json({ product });
  } catch (err) {
    next(err);
  }
};

// DELETE /api/products/:id  (admin)
const deleteProduct = async (req, res, next) => {
  try {
    const product = await Product.findByIdAndDelete(req.params.id);
    if (!product) return res.status(404).json({ message: 'Product not found' });
    res.json({ message: 'Product deleted' });
  } catch (err) {
    next(err);
  }
};

// POST /api/products/seed  (admin) — seed sample data
const seedProducts = async (req, res, next) => {
  try {
    const sample = [
      { name: 'Wireless Noise-Cancelling Headphones', description: 'Premium over-ear headphones with 40hr battery, active noise cancellation, and studio-quality sound.', price: 299.99, category: 'Electronics', imageUrl: 'https://images.unsplash.com/photo-1505740420928-5e560c06d30e?w=600', stock: 25, ratingAvg: 4.7, ratingCount: 312, brand: 'SoundMaster', featured: true, discount: 10 },
      { name: 'Mechanical Gaming Keyboard', description: 'RGB mechanical keyboard with Cherry MX switches, per-key lighting, and aluminum build.', price: 149.99, category: 'Electronics', imageUrl: 'https://images.unsplash.com/photo-1541140532154-b024d705b90a?w=600', stock: 40, ratingAvg: 4.5, ratingCount: 198, brand: 'TypeForce', featured: true },
      { name: 'Minimalist Leather Watch', description: 'Slim Italian leather strap, sapphire glass, Japanese quartz movement. Water resistant 50m.', price: 189.99, category: 'Accessories', imageUrl: 'https://images.unsplash.com/photo-1523275335684-37898b6baf30?w=600', stock: 15, ratingAvg: 4.8, ratingCount: 87, brand: 'TimeCraft', featured: true, discount: 5 },
      { name: 'Ultrabook Laptop Sleeve', description: '15" premium neoprene sleeve with accessory pocket and magnetic closure. Fits most ultrabooks.', price: 49.99, category: 'Accessories', imageUrl: 'https://images.unsplash.com/photo-1553062407-98eeb64c6a62?w=600', stock: 60, ratingAvg: 4.3, ratingCount: 145, brand: 'CarryPro' },
      { name: 'Smart Fitness Tracker', description: 'Track heart rate, sleep, steps, calories and 20+ workout modes. 7-day battery. IP68 waterproof.', price: 89.99, category: 'Wearables', imageUrl: 'https://images.unsplash.com/photo-1575311373937-040b8e1fd5b6?w=600', stock: 55, ratingAvg: 4.4, ratingCount: 532, brand: 'FitPulse', featured: true },
      { name: 'Portable Bluetooth Speaker', description: '360° sound, 24hr playtime, IPX7 waterproof, USB-C charging. Perfect for outdoor adventures.', price: 79.99, category: 'Electronics', imageUrl: 'https://images.unsplash.com/photo-1608043152269-423dbba4e7e1?w=600', stock: 35, ratingAvg: 4.6, ratingCount: 267, brand: 'BoomBox', discount: 15 },
      { name: 'Ergonomic Office Chair', description: 'Lumbar support, adjustable armrests, breathable mesh back, 5-year warranty. Perfect for long work sessions.', price: 449.99, category: 'Furniture', imageUrl: 'https://images.unsplash.com/photo-1580480055273-228ff5388ef8?w=600', stock: 10, ratingAvg: 4.9, ratingCount: 63, brand: 'ErgoHome', featured: true },
      { name: 'Premium Coffee Maker', description: 'Programmable 12-cup coffee maker with thermal carafe, built-in grinder, and smart brew technology.', price: 129.99, category: 'Kitchen', imageUrl: 'https://images.unsplash.com/photo-1495474472287-4d71bcdd2085?w=600', stock: 20, ratingAvg: 4.5, ratingCount: 189, brand: 'BrewMaster' },
      { name: 'Yoga Mat Premium', description: 'Non-slip 6mm thick eco-friendly TPE mat with alignment lines, carrying strap and free online classes.', price: 59.99, category: 'Sports', imageUrl: 'https://images.unsplash.com/photo-1601925228116-31a9e7e1d8b0?w=600', stock: 80, ratingAvg: 4.6, ratingCount: 341, brand: 'FlexPro' },
      { name: 'Stainless Steel Water Bottle', description: 'Triple-wall insulated, keeps cold 48h / hot 24h. BPA-free, leak-proof lid, 32oz.', price: 34.99, category: 'Sports', imageUrl: 'https://images.unsplash.com/photo-1602143407151-7111542de6e8?w=600', stock: 100, ratingAvg: 4.7, ratingCount: 876, brand: 'HydroSteel', discount: 20 },
      { name: 'Wireless Charging Pad', description: 'Fast 15W Qi wireless charger compatible with all Qi devices. LED indicator, anti-slip base.', price: 29.99, category: 'Electronics', imageUrl: 'https://images.unsplash.com/photo-1586953208448-b95a79798f07?w=600', stock: 75, ratingAvg: 4.2, ratingCount: 412, brand: 'ChargeFast' },
      { name: 'Polarized Sunglasses', description: 'UV400 polarized lenses, lightweight TR90 frame, unisex design. Includes hard case.', price: 69.99, category: 'Accessories', imageUrl: 'https://images.unsplash.com/photo-1572635196237-14b3f281503f?w=600', stock: 45, ratingAvg: 4.4, ratingCount: 203, brand: 'ClearVision', featured: true },
    ];

    await Product.deleteMany({});
    const products = await Product.insertMany(sample);
    res.json({ message: `Seeded ${products.length} products`, products });
  } catch (err) {
    next(err);
  }
};

module.exports = { getProducts, getProductById, getCategories, createProduct, updateProduct, deleteProduct, seedProducts };
