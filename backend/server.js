const express = require('express');
const mongoose = require('mongoose');
const cors = require('cors');
const bcrypt = require('bcryptjs');
const jwt = require('jsonwebtoken');

const Product = require('./models/Product');
const User = require('./models/User');

const app = express();
const PORT = 5000;
const JWT_SECRET = 'codealpha_super_secret_key';

// Middleware
app.use(cors());
app.use(express.json());

// MongoDB Connection (Uses local database 'shopDB')
mongoose.connect('mongodb://127.0.0.1:27017/shopDB')
    .then(() => {
        console.log("Connected to MongoDB successfully");
        seedProducts(); // Pre-populate products if DB is empty
    })
    .catch(err => console.error("MongoDB connection error:", err));

// Seed database with sample data if empty
async function seedProducts() {
    const count = await Product.countDocuments();
    if (count === 0) {
        await Product.insertMany([
            { name: "Premium Wireless Headphones", price: 99.99, description: "High-quality sound with noise cancellation.", image: "https://images.unsplash.com/photo-1505740420928-5e560c06d30e?w=500" },
            { name: "Minimalist Smart Watch", price: 149.99, description: "Track your fitness and notifications seamlessly.", image: "https://images.unsplash.com/photo-1523275335684-37898b6baf30?w=500" },
            { name: "Mechanical Gaming Keyboard", price: 79.99, description: "RGB backlit with tactile switches.", image: "https://images.unsplash.com/photo-1587829741301-dc798b83add3?w=500" }
        ]);
        console.log("Database seeded with default products!");
    }
}

// --- API Endpoints ---

// Get all products
app.get('/api/products', async (req, res) => {
    try {
        const products = await Product.find();
        res.json(products);
    } catch (err) {
        res.status(500).json({ error: err.message });
    }
});

// User Registration
app.post('/api/auth/register', async (req, res) => {
    try {
        const { email, password } = req.body;
        const existingUser = await User.findOne({ email });
        if (existingUser) return res.status(400).json({ error: "User already exists" });

        const newUser = new User({ email, password });
        await newUser.save();
        res.status(201).json({ message: "Registration successful" });
    } catch (err) {
        res.status(500).json({ error: err.message });
    }
});

// User Login
app.post('/api/auth/login', async (req, res) => {
    try {
        const { email, password } = req.body;
        const user = await User.findOne({ email });
        if (!user) return res.status(400).json({ error: "Invalid email or password" });

        const isMatch = await bcrypt.compare(password, user.password);
        if (!isMatch) return res.status(400).json({ error: "Invalid email or password" });

        const token = jwt.sign({ userId: user._id }, JWT_SECRET, { expiresIn: '1h' });
        res.json({ token, message: "Login successful" });
    } catch (err) {
        res.status(500).json({ error: err.message });
    }
});

// Place Order
app.post('/api/orders', (req, res) => {
    const { cartItems } = req.body;
    if (!cartItems || cartItems.length === 0) {
        return res.status(400).json({ error: "Cart is empty" });
    }
    // Mock processing tracking number
    res.status(200).json({ message: "Order processed successfully!", orderId: Math.floor(100000 + Math.random() * 900000) });
});

app.listen(PORT, () => console.log(`Server running on http://localhost:${PORT}`));