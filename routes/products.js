const express = require('express');
const router = express.Router();
const Product = require('../models/Product');
const { uploadImage } = require('../config/cloudinary');

// GET /api/products — Get all products
router.get('/', async (req, res) => {
    try {
        const products = await Product.find().sort({ createdAt: -1 });
        res.json(products);
    } catch (error) {
        console.error('Get products error:', error);
        res.status(500).json({ message: 'Server error fetching products' });
    }
});

// GET /api/products/:id — Get a single product
router.get('/:id', async (req, res) => {
    try {
        const product = await Product.findById(req.params.id);
        if (!product) {
            return res.status(404).json({ message: 'Product not found' });
        }
        res.json(product);
    } catch (error) {
        console.error('Get product error:', error);
        res.status(500).json({ message: 'Server error fetching product' });
    }
});

// POST /api/products — Add a new product (with image upload to Cloudinary)
router.post('/', uploadImage.single('image'), async (req, res) => {
    try {
        const { name, description, price, badge, tags } = req.body;

        const product = new Product({
            name,
            description,
            price,
            image: req.file ? req.file.path : req.body.image, // Cloudinary URL or local path
            badge,
            tags: typeof tags === 'string' ? JSON.parse(tags) : tags
        });

        await product.save();
        res.status(201).json({ message: 'Product added successfully', product });
    } catch (error) {
        console.error('Add product error:', error);
        res.status(500).json({ message: 'Server error adding product' });
    }
});

// PUT /api/products/:id — Update a product (with optional image upload)
router.put('/:id', uploadImage.single('image'), async (req, res) => {
    try {
        const updateData = { ...req.body };
        if (req.file) {
            updateData.image = req.file.path; // Cloudinary URL
        }
        if (typeof updateData.tags === 'string') {
            updateData.tags = JSON.parse(updateData.tags);
        }

        const product = await Product.findByIdAndUpdate(
            req.params.id,
            updateData,
            { new: true, runValidators: true }
        );
        if (!product) {
            return res.status(404).json({ message: 'Product not found' });
        }
        res.json({ message: 'Product updated', product });
    } catch (error) {
        console.error('Update product error:', error);
        res.status(500).json({ message: 'Server error updating product' });
    }
});

// DELETE /api/products/:id — Delete a product
router.delete('/:id', async (req, res) => {
    try {
        const product = await Product.findByIdAndDelete(req.params.id);
        if (!product) {
            return res.status(404).json({ message: 'Product not found' });
        }
        res.json({ message: 'Product deleted successfully' });
    } catch (error) {
        console.error('Delete product error:', error);
        res.status(500).json({ message: 'Server error deleting product' });
    }
});

module.exports = router;
