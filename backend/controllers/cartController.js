const Cart = require('../models/Cart');
const Product = require('../models/Product');

const populateCart = (cart) => cart.populate({ path: 'items.productId', select: 'name price imageUrl stock discount' });

// GET /api/cart
const getCart = async (req, res, next) => {
  try {
    let cart = await Cart.findOne({ userId: req.user._id });
    if (!cart) cart = await Cart.create({ userId: req.user._id, items: [] });
    await populateCart(cart);

    const subtotal = cart.items.reduce((sum, i) => {
      const price = i.productId?.price ?? i.priceAtAdd;
      return sum + price * i.quantity;
    }, 0);

    res.json({ cart, subtotal: parseFloat(subtotal.toFixed(2)) });
  } catch (err) {
    next(err);
  }
};

// POST /api/cart/add
const addToCart = async (req, res, next) => {
  try {
    const { productId, quantity = 1 } = req.body;
    if (!productId) return res.status(400).json({ message: 'productId is required' });

    const product = await Product.findById(productId);
    if (!product) return res.status(404).json({ message: 'Product not found' });
    if (product.stock < quantity) {
      return res.status(400).json({ message: 'Not enough stock available' });
    }

    let cart = await Cart.findOne({ userId: req.user._id });
    if (!cart) cart = new Cart({ userId: req.user._id, items: [] });

    const existing = cart.items.find((i) => i.productId.toString() === productId);
    if (existing) {
      const newQty = existing.quantity + Number(quantity);
      if (product.stock < newQty) {
        return res.status(400).json({ message: 'Not enough stock available' });
      }
      existing.quantity = newQty;
    } else {
      cart.items.push({ productId, quantity: Number(quantity), priceAtAdd: product.price });
    }

    cart.updatedAt = Date.now();
    await cart.save();
    await populateCart(cart);
    res.json({ cart });
  } catch (err) {
    next(err);
  }
};

// PUT /api/cart/update
const updateCart = async (req, res, next) => {
  try {
    const { productId, quantity } = req.body;
    if (!productId || quantity === undefined) {
      return res.status(400).json({ message: 'productId and quantity are required' });
    }

    const product = await Product.findById(productId);
    if (!product) return res.status(404).json({ message: 'Product not found' });

    const cart = await Cart.findOne({ userId: req.user._id });
    if (!cart) return res.status(404).json({ message: 'Cart not found' });

    const item = cart.items.find((i) => i.productId.toString() === productId);
    if (!item) return res.status(404).json({ message: 'Item not in cart' });

    if (quantity <= 0) {
      cart.items = cart.items.filter((i) => i.productId.toString() !== productId);
    } else {
      if (product.stock < quantity) {
        return res.status(400).json({ message: 'Not enough stock available' });
      }
      item.quantity = Number(quantity);
    }

    cart.updatedAt = Date.now();
    await cart.save();
    await populateCart(cart);
    res.json({ cart });
  } catch (err) {
    next(err);
  }
};

// DELETE /api/cart/remove/:productId
const removeFromCart = async (req, res, next) => {
  try {
    const cart = await Cart.findOne({ userId: req.user._id });
    if (!cart) return res.status(404).json({ message: 'Cart not found' });

    cart.items = cart.items.filter((i) => i.productId.toString() !== req.params.productId);
    cart.updatedAt = Date.now();
    await cart.save();
    await populateCart(cart);
    res.json({ cart });
  } catch (err) {
    next(err);
  }
};

// DELETE /api/cart/clear
const clearCart = async (req, res, next) => {
  try {
    const cart = await Cart.findOne({ userId: req.user._id });
    if (cart) { cart.items = []; await cart.save(); }
    res.json({ message: 'Cart cleared' });
  } catch (err) {
    next(err);
  }
};

module.exports = { getCart, addToCart, updateCart, removeFromCart, clearCart };
