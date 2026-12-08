import express from 'express';
import Review from '../models/Review.js';
import Product from '../models/Product.js';

const router = express.Router();

/** GET /api/reviews/:productId  → list recenzija za proizvod */
router.get('/:productId', async (req, res) => {
  const { productId } = req.params;
  const reviews = await Review.find({ product: productId })
    .sort({ createdAt: -1 })
    .populate('user', 'name email')
    .lean();
  res.json(reviews);
});

/** POST /api/reviews/:productId  → kreiraj ili ažuriraj moju recenziju */
router.post('/:productId', async (req, res) => {
  try {
    const { productId } = req.params;
    const { userId, rating, comment } = req.body;

    if (!userId || !rating) return res.status(400).json({ error: 'userId i rating su obavezni' });
    if (rating < 1 || rating > 5) return res.status(400).json({ error: 'Ocjena mora biti 1–5' });

    // upsert recenzije korisnika za taj proizvod
    const review = await Review.findOneAndUpdate(
      { product: productId, user: userId },
      { $set: { rating, comment: comment || '' } },
      { new: true, upsert: true, setDefaultsOnInsert: true }
    );

    // Re-izračun prosjeka i broj recenzija u Product (ratingAvg/ratingCount)
    const agg = await Review.aggregate([
      { $match: { product: review.product } },
      { $group: { _id: '$product', count: { $sum: 1 }, avg: { $avg: '$rating' } } }
    ]);
    if (agg.length) {
      await Product.findByIdAndUpdate(review.product, {
        $set: { ratingAvg: Number(agg[0].avg.toFixed(2)), ratingCount: agg[0].count }
      });
    }

    res.json(review);
  } catch (err) {
    console.error('Review error:', err);
    res.status(500).json({ error: 'Neuspješno spremanje recenzije' });
  }
});

export default router;
