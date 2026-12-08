import 'dotenv/config';
import express from 'express';
import Stripe from 'stripe';
import Order from '../models/Order.js';

const router = express.Router();

function getStripe() {
  const key = process.env.STRIPE_SECRET_KEY;
  if (!key) return null;
  return new Stripe(key);
}

// (postoji) PaymentIntent – ostavi kako već imaš; evo kompletno za referencu:
router.post('/create-payment-intent', async (req, res) => {
  try {
    const stripe = getStripe();
    if (!stripe) return res.status(500).json({ error: 'Stripe key not configured' });

    const { items } = req.body; // [{ productId, qty, price }]
    const amount = items.reduce((s, it) => s + it.price * it.qty, 0) * 100; // cents
    const pi = await stripe.paymentIntents.create({ amount: Math.round(amount), currency: 'eur' });
    res.json({ clientSecret: pi.client_secret, paymentIntentId: pi.id });
  } catch (err) {
    console.error('Stripe error:', err);
    res.status(500).json({ error: 'Stripe failed', details: String(err?.message || err) });
  }
});

// ✅ Spremi narudžbu nakon uspješnog plaćanja
router.post('/confirm', async (req, res) => {
  try {
    const { userId, items, amount, paymentIntentId } = req.body;

    if (!userId || !Array.isArray(items) || !amount) {
      return res.status(400).json({ error: 'Missing fields' });
    }

    const order = await Order.create({
      user: userId,
      items: items.map(it => ({
        product: it.productId,
        qty: it.qty,
        price: it.price,
      })),
      amount,
      status: 'paid',
      paymentIntentId,
    });

    res.json(order);
  } catch (err) {
    console.error('Order confirm error:', err);
    res.status(500).json({ error: 'Confirm failed', details: String(err?.message || err) });
  }
});

router.delete('/my', async (req, res) => {
  try {
    const { userId } = req.query;
    if (!userId) return res.status(400).json({ error: 'userId required' });

    const result = await Order.deleteMany({ user: userId });
    res.json({ ok: true, deleted: result.deletedCount || 0 });
  } catch (e) {
    console.error('clear orders error:', e);
    res.status(500).json({ error: 'Neuspjelo brisanje narudžbi' });
  }
});

// ✅ Vrati moje narudžbe (MVP: userId iz query-ja; produkcija: iz JWT-a)
router.get('/my', async (req, res) => {
  const { userId } = req.query;
  if (!userId) return res.status(400).json({ error: 'userId required' });

  const orders = await Order.find({ user: userId })
    .sort({ createdAt: -1 })
    .populate('items.product', 'title price images') // ⬅️ ključna linija
    .lean();

  res.json(orders);
});

export default router;
