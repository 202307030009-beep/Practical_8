const express = require('express');
const mongoose = require('mongoose');
const cors = require('cors');
const path = require('path');
const fs = require('fs');
require('dotenv').config();

const app = express();

// Middleware
app.use(cors());
app.use(express.json());
app.use(express.urlencoded({ extended: true }));

// Serve static files (HTML, CSS, JS, images)
app.use(express.static(path.join(__dirname)));
app.use('/uploads', express.static(path.join(__dirname, 'uploads')));

// Create uploads directory if it doesn't exist
const uploadsDir = path.join(__dirname, 'uploads');
if (!fs.existsSync(uploadsDir)) {
    fs.mkdirSync(uploadsDir, { recursive: true });
}

// MongoDB Connection
const MONGO_URI = process.env.MONGO_URI || 'mongodb://localhost:27017/petalandloop';

mongoose.connect(MONGO_URI)
    .then(() => console.log('✅ MongoDB connected successfully'))
    .catch(err => console.error('❌ MongoDB connection error:', err));

// API Routes
const authRoutes = require('./routes/auth');
const productRoutes = require('./routes/products');
const orderRoutes = require('./routes/orders');
const uploadRoutes = require('./routes/upload');

app.use('/api/auth', authRoutes);
app.use('/api/products', productRoutes);
app.use('/api/orders', orderRoutes);
app.use('/api/upload', uploadRoutes);

// Stripe payment routes
const paymentRoutes = require('./routes/payment');
app.use('/api/payment', paymentRoutes);

// Expose Stripe publishable key to frontend
app.get('/api/config', (req, res) => {
    res.json({
        stripePublishableKey: process.env.STRIPE_PUBLISHABLE_KEY
    });
});

// Seed products if database is empty
const Product = require('./models/Product');
const { cloudinary } = require('./config/cloudinary');

async function seedProducts() {
    try {
        const count = await Product.countDocuments();
        if (count === 0) {
            const products = [
                {
                    name: "Rose Garden Bouquet",
                    description: "Classic butter croissants arranged like roses with pink chocolate drizzle and edible rose petals",
                    price: 1299,
                    image: "images/rose-garden-bouquet.png",
                    badge: "Bestseller",
                    tags: ["6 Croissants", "Rose Theme"]
                },
                {
                    name: "Sunflower Delight",
                    description: "Golden croissants with honey glaze arranged as vibrant sunflowers",
                    price: 1399,
                    image: "images/sunflower.png",
                    badge: "New",
                    tags: ["8 Croissants", "Honey Glaze"]
                },
                {
                    name: "Tulip Paradise",
                    description: "Strawberry-filled croissants shaped as colorful tulips with cream frosting",
                    price: 1499,
                    image: "images/tulip.png",
                    badge: null,
                    tags: ["7 Croissants", "Fruit Filled"]
                },
                {
                    name: "Lavender Dreams",
                    description: "Lavender-infused croissants with purple icing arranged as elegant lavender sprigs",
                    price: 1799,
                    image: "images/lavender.png",
                    badge: "Premium",
                    tags: ["10 Croissants", "Floral Essence"]
                },
                {
                    name: "Lotus Blossom",
                    description: "Exotic lotus-flavored croissants with saffron glaze in a lotus flower arrangement",
                    price: 1899,
                    image: "images/lotus.png",
                    badge: "Premium",
                    tags: ["12 Croissants", "Indian Flavor"]
                },
                {
                    name: "Red Rose Mix Bouquet",
                    description: "Exquisite assortment of all varieties arranged as a grand floral display",
                    price: 2499,
                    image: "images/red-rose.png",
                    badge: "Deluxe",
                    tags: ["15 Croissants", "Assorted"]
                }
            ];

            // Upload local images to Cloudinary
            console.log('☁️ Migrating local images to Cloudinary...');
            for (let product of products) {
                if (product.image.startsWith('images/')) {
                    try {
                        const localPath = path.join(__dirname, product.image);
                        if (fs.existsSync(localPath)) {
                            const result = await cloudinary.uploader.upload(localPath, {
                                folder: 'petal-and-loop/products'
                            });
                            console.log(`✅ Uploaded: ${product.name} -> ${result.secure_url}`);
                            product.image = result.secure_url;
                        }
                    } catch (uploadError) {
                        console.error(`❌ Failed to upload image for ${product.name}:`, uploadError.message);
                    }
                }
            }

            await Product.insertMany(products);
            console.log('🌸 Products seeded and migrated to Cloudinary successfully');
        } else {
            // Check if any existing products still use local images and migrate them
            const localProducts = await Product.find({ image: { $regex: /^images\// } });
            if (localProducts.length > 0) {
                console.log(`☁️ Found ${localProducts.length} products with local images. Migrating...`);
                for (let product of localProducts) {
                    try {
                        const localPath = path.join(__dirname, product.image);
                        if (fs.existsSync(localPath)) {
                            const result = await cloudinary.uploader.upload(localPath, {
                                folder: 'petal-and-loop/products'
                            });
                            product.image = result.secure_url;
                            await product.save();
                            console.log(`✅ Migrated: ${product.name}`);
                        }
                    } catch (err) {
                        console.error(`❌ Migration failed for ${product.name}:`, err.message);
                    }
                }
            }
        }
    } catch (error) {
        console.error('Seed error:', error);
    }
}

// Default route — serve home page
app.get('/', (req, res) => {
    res.sendFile(path.join(__dirname, 'login.html'));
});

// Start server
const PORT = process.env.PORT || 5000;
app.listen(PORT, () => {
    console.log(`🚀 Server running on http://localhost:${PORT}`);
    console.log(`📁 Static files served from: ${__dirname}`);
    console.log(`📤 Uploads directory: ${uploadsDir}`);
    seedProducts();
});
