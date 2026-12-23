const express = require('express')
const cors = require('cors')
const mongoose = require('mongoose')
const bcrypt = require('bcryptjs')
const dns = require('dns')

// Keep DNS servers setting for MongoDB Atlas connection
dns.setServers(['8.8.8.8', '1.1.1.1'])

require('dotenv').config()

const PORT = process.env.PORT || 5000
const app = express()

app.use(cors())
app.use(express.json())

// Connect to MongoDB database
mongoose
  .connect(process.env.MONGO_URI)
  .then(() => console.log('MONGO DB IS CONNECTED'))
  .catch((err) => console.log('ERROR CONNECTING', err))

// ---------- Product Schema (kept compatible with AddProduct.js) ----------
const ProductSchema = new mongoose.Schema({
  name: String,
  category: String,
  price: String,
  discountedPrice: String,
  offerPercentage: String,
  ratings: Number,
  image: String,
  stock: String,
  sizes: [String]
})

const Product = mongoose.model('Product', ProductSchema)

// ---------- User Schema (for Login and Registration) ----------
const UserSchema = new mongoose.Schema({
  name: String,
  email: { type: String, unique: true },
  password: String
})

const User = mongoose.model('User', UserSchema)

// ---------- Order Schema (for saving checkout orders) ----------
const OrderSchema = new mongoose.Schema(
  {
    customer: String,
    phone: String,
    address: String,
    items: Array,
    total: Number,
    product: String,
    price: String
  },
  { timestamps: true }
)

const Order = mongoose.model('Order', OrderSchema)

// ---------- Health Check Route ----------
app.get('/', (req, res) => {
  res.send('Shopping Zone Backend is Running')
})

// ---------- Product API Routes ----------
// Add a new product (used by AddProduct.js)
app.post('/addProduct', async (req, res) => {
  try {
    const prod = await Product.create(req.body)
    res.json({ success: true, product: prod })
  } catch (err) {
    res.status(500).json({ success: false, message: 'Error adding product' })
  }
})

// Get all products (used by Home.js and Shop.js)
app.get('/addProduct', async (req, res) => {
  try {
    const prod = await Product.find()
    res.send(prod)
  } catch (err) {
    res.status(500).json({ success: false, message: 'Error loading products' })
  }
})

// Get a single product by ID (used by ProductDetails.js)
app.get('/addProduct/:id', async (req, res) => {
  try {
    const prod = await Product.findById(req.params.id)
    if (!prod) {
      return res.status(404).json({ success: false, message: 'Product not found' })
    }
    res.send(prod)
  } catch (err) {
    res.status(500).json({ success: false, message: 'Error loading product' })
  }
})

// Update a product by ID
app.put('/addProduct/:id', async (req, res) => {
  try {
    const prod = await Product.findByIdAndUpdate(req.params.id, req.body, { new: true })
    if (!prod) {
      return res.status(404).json({ success: false, message: 'Product not found' })
    }
    res.json({ success: true, product: prod })
  } catch (err) {
    res.status(500).json({ success: false, message: 'Error updating product' })
  }
})

// Delete a product by ID
app.delete('/addProduct/:id', async (req, res) => {
  try {
    const prod = await Product.findByIdAndDelete(req.params.id)
    if (!prod) {
      return res.status(404).json({ success: false, message: 'Product not found' })
    }
    res.json({ success: true, message: 'Product deleted' })
  } catch (err) {
    res.status(500).json({ success: false, message: 'Error deleting product' })
  }
})

// ---------- Auth API Routes (Register & Login) ----------
app.post('/signup', async (req, res) => {
  try {
    const { name, email, password } = req.body
    if (!name || !email || !password) {
      return res.json({ success: false, message: 'Please fill all fields' })
    }
    const existing = await User.findOne({ email: String(email).toLowerCase() })
    if (existing) {
      return res.json({ success: false, message: 'Email already registered' })
    }
    const hashedPassword = await bcrypt.hash(String(password), 10)
    await User.create({
      name: String(name),
      email: String(email).toLowerCase(),
      password: hashedPassword
    })
    res.json({ success: true, name: String(name) })
  } catch (err) {
    res.status(500).json({ success: false, message: 'Error creating account' })
  }
})

app.post('/login', async (req, res) => {
  try {
    const { email, password } = req.body
    if (!email || !password) {
      return res.json({ success: false, message: 'Please enter email and password' })
    }
    const user = await User.findOne({ email: String(email).toLowerCase() })
    if (!user) {
      return res.json({ success: false, message: 'Wrong email or password' })
    }
    const isMatch = await bcrypt.compare(String(password), user.password)
    if (!isMatch) {
      return res.json({ success: false, message: 'Wrong email or password' })
    }
    res.json({ success: true, name: user.name, email: user.email })
  } catch (err) {
    res.status(500).json({ success: false, message: 'Error logging in' })
  }
})

// ---------- Order API Routes ----------
app.post('/order', async (req, res) => {
  try {
    const order = await Order.create(req.body)
    res.json({ success: true, id: order._id })
  } catch (err) {
    res.status(500).json({ success: false, message: 'Error saving order' })
  }
})

app.get('/order', async (req, res) => {
  try {
    const orders = await Order.find().sort({ createdAt: -1 })
    res.send(orders)
  } catch (err) {
    res.status(500).json({ success: false, message: 'Error loading orders' })
  }
})

// ---------- Optional Seed Route ----------
// Visit http://localhost:5000/seed once to add sample products to MongoDB
app.get('/seed', async (req, res) => {
  try {
    const sampleData = [
      {
        name: 'Classic Black Leather Wallet',
        category: 'Wallet',
        price: '4999',
        discountedPrice: '1499',
        offerPercentage: '70',
        ratings: 4.6,
        image: '/images/cat-wallet.jpg',
        stock: '15',
        sizes: ['Free Size']
      },
      {
        name: 'Classic Steel Men Chronograph Watch',
        category: "Men's Watch",
        price: '6499',
        discountedPrice: '2499',
        offerPercentage: '62',
        ratings: 4.7,
        image: '/images/cat-mens-watch.jpg',
        stock: '12',
        sizes: ['Free Size']
      },
      {
        name: 'Aero Black Men Running Shoes',
        category: "Men's Shoes",
        price: '6000',
        discountedPrice: '2999',
        offerPercentage: '50',
        ratings: 4.8,
        image: '/images/cat-mens-shoes.jpg',
        stock: '18',
        sizes: ['41', '42', '43', '44', '45']
      },
      {
        name: 'Classic Aviator UV400 Sunglass',
        category: 'Premium Sunglass',
        price: '3300',
        discountedPrice: '1100',
        offerPercentage: '67',
        ratings: 4.5,
        image: '/images/cat-sunglass.jpg',
        stock: '25',
        sizes: ['Free Size']
      },
      {
        name: 'Pro Bass Wireless Bluetooth Earbuds',
        category: 'Earbuds',
        price: '2999',
        discountedPrice: '1299',
        offerPercentage: '57',
        ratings: 4.6,
        image: '/images/cat-earbuds.jpg',
        stock: '20',
        sizes: ['Free Size']
      },
      {
        name: 'Classic Slim Fit Cotton Shirt',
        category: 'Shirt',
        price: '2499',
        discountedPrice: '1099',
        offerPercentage: '56',
        ratings: 4.6,
        image: '/images/cat-shirt.jpg',
        stock: '14',
        sizes: ['S', 'M', 'L', 'XL']
      },
      {
        name: 'Essential Fleece Pullover Hoodie',
        category: 'Hoodies',
        price: '3499',
        discountedPrice: '1699',
        offerPercentage: '51',
        ratings: 4.7,
        image: '/images/cat-hoodies.jpg',
        stock: '16',
        sizes: ['S', 'M', 'L', 'XL']
      },
      {
        name: 'Tailored Charcoal Slim Trousers',
        category: 'Trousers',
        price: '3299',
        discountedPrice: '1599',
        offerPercentage: '52',
        ratings: 4.5,
        image: '/images/cat-trousers.jpg',
        stock: '10',
        sizes: ['30', '32', '34', '36']
      }
    ]

    let added = 0
    for (const item of sampleData) {
      const exists = await Product.findOne({ name: item.name })
      if (!exists) {
        await Product.create(item)
        added++
      }
    }
    res.send('Seed completed. Added ' + added + ' new sample product(s).')
  } catch (err) {
    res.status(500).send('Error seeding products')
  }
})

// Start server
app.listen(PORT, '0.0.0.0', () => {
  console.log('APP IS WORKING ON http://localhost:' + PORT)
})
