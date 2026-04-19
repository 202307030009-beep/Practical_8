const express = require('express');
const router = express.Router();
const stripe = require('stripe')(process.env.STRIPE_SECRET_KEY);

// POST /api/payment/create-checkout-session — Create Stripe Checkout Session
router.post('/create-checkout-session', async (req, res) => {
    try {
        const { items, orderSummary, deliveryInfo } = req.body;

        // Build line items for Stripe
        const lineItems = items.map(item => ({
            price_data: {
                currency: 'inr',
                product_data: {
                    name: item.name,
                    description: item.description || '',
                    images: item.image ? [`${req.protocol}://${req.get('host')}/${item.image}`] : []
                },
                unit_amount: item.price * 100 // Stripe expects amount in paise
            },
            quantity: 1
        }));

        // Add delivery charge if applicable
        if (orderSummary.delivery > 0) {
            lineItems.push({
                price_data: {
                    currency: 'inr',
                    product_data: {
                        name: 'Delivery Charge'
                    },
                    unit_amount: orderSummary.delivery * 100
                },
                quantity: 1
            });
        }

        // Add GST
        if (orderSummary.gst > 0) {
            lineItems.push({
                price_data: {
                    currency: 'inr',
                    product_data: {
                        name: 'GST (5%)'
                    },
                    unit_amount: orderSummary.gst * 100
                },
                quantity: 1
            });
        }

        const session = await stripe.checkout.sessions.create({
            payment_method_types: ['card', 'upi'],
            line_items: lineItems,
            mode: 'payment',
            success_url: `${req.protocol}://${req.get('host')}/thankyou.html?session_id={CHECKOUT_SESSION_ID}`,
            cancel_url: `${req.protocol}://${req.get('host')}/payment.html`,
            metadata: {
                deliveryName: deliveryInfo.name,
                deliveryPhone: deliveryInfo.phone,
                deliveryAddress: deliveryInfo.address,
                deliveryCity: deliveryInfo.city,
                deliveryPincode: deliveryInfo.pincode,
                userId: req.body.userId || 'guest'
            }
        });

        res.json({ id: session.id, url: session.url });
    } catch (error) {
        console.error('Stripe session error:', error);
        res.status(500).json({ message: 'Payment session creation failed', error: error.message });
    }
});

// POST /api/payment/verify — Verify payment after redirect
router.post('/verify', async (req, res) => {
    try {
        const { sessionId } = req.body;
        const session = await stripe.checkout.sessions.retrieve(sessionId);

        res.json({
            success: session.payment_status === 'paid',
            paymentStatus: session.payment_status,
            customerEmail: session.customer_details?.email,
            amountTotal: session.amount_total / 100,
            currency: session.currency
        });
    } catch (error) {
        console.error('Payment verify error:', error);
        res.status(500).json({ message: 'Payment verification failed' });
    }
});

module.exports = router;
