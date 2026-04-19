const mongoose = require('mongoose');

const orderSchema = new mongoose.Schema({
    user: {
        type: mongoose.Schema.Types.ObjectId,
        ref: 'User',
        required: true
    },
    items: [{
        productId: Number,
        name: String,
        description: String,
        price: Number,
        image: String,
        tags: [String]
    }],
    summary: {
        subtotal: Number,
        delivery: Number,
        gst: Number,
        total: Number
    },
    delivery: {
        name: String,
        phone: String,
        address: String,
        city: String,
        pincode: String
    },
    paymentMethod: {
        type: String,
        required: true
    },
    manualFile: {
        type: String,
        default: null
    },
    status: {
        type: String,
        enum: ['pending', 'confirmed', 'shipped', 'delivered', 'cancelled'],
        default: 'pending'
    },
    orderDate: {
        type: Date,
        default: Date.now
    }
});

module.exports = mongoose.model('Order', orderSchema);
