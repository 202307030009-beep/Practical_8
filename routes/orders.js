const express = require('express');
const router = express.Router();
const Order = require('../models/Order');
const { uploadDocument } = require('../config/cloudinary');

// POST /api/orders — Place a new order (with optional file upload to Cloudinary)
router.post('/', uploadDocument.single('manualFile'), async (req, res) => {
    try {
        const { userId, items, summary, delivery, paymentMethod } = req.body;

        const order = new Order({
            user: userId,
            items: JSON.parse(items),
            summary: JSON.parse(summary),
            delivery: JSON.parse(delivery),
            paymentMethod,
            manualFile: req.file ? req.file.path : null  // Cloudinary URL
        });

        await order.save();

        res.status(201).json({
            message: 'Order placed successfully!',
            order: {
                id: order._id,
                status: order.status,
                total: order.summary.total,
                manualFile: order.manualFile,
                orderDate: order.orderDate
            }
        });
    } catch (error) {
        console.error('Place order error:', error);
        res.status(500).json({ message: 'Server error placing order' });
    }
});

// GET /api/orders/:userId — Get all orders for a user
router.get('/:userId', async (req, res) => {
    try {
        const orders = await Order.find({ user: req.params.userId })
            .sort({ orderDate: -1 });
        res.json(orders);
    } catch (error) {
        console.error('Get orders error:', error);
        res.status(500).json({ message: 'Server error fetching orders' });
    }
});

module.exports = router;
