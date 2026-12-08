import express from 'express';
import Order from '../models/Order.js';
import Product from '../models/Product.js';

const router = express.Router();

/** GET /api/recommendations/for-me?userId=...  */
router.get('/for-me', async (req, res) => {
  const { userId, limit = 8 } = req.query;
  if (!userId) return res.status(400).json({ error: 'userId required' });

  // 1) Skupi sve kupljene productId-e
  const orders = await Order.find({ user: userId }).lean();
  const boughtIds = new Set();
  const catCount = {};
  const brandCount = {};

  for (const o of orders) {
    for (const it of o.items) {
      boughtIds.add(String(it.product));
      // dohvat kategorija/brandova proizvoda (jednostavno: upitom)
      const p = await Product.findById(it.product).lean();
      if (!p) continue;
      (p.categories || []).forEach(c => { catCount[c] = (catCount[c] || 0) + 1; });
      if (p.brand) brandCount[p.brand] = (brandCount[p.brand] || 0) + 1;
    }
  }

  // 2) Rangiraj kategorije/brandove po učestalosti
  const topCats = Object.entries(catCount).sort((a,b)=>b[1]-a[1]).slice(0,3).map(x=>x[0]);
  const topBrands = Object.entries(brandCount).sort((a,b)=>b[1]-a[1]).slice(0,3).map(x=>x[0]);

  // 3) Nađi proizvode iz top kategorija/brandova koje user nije kupio
  const q = {
    $or: [
      ...(topCats.length ? [{ categories: { $in: topCats } }] : []),
      ...(topBrands.length ? [{ brand: { $in: topBrands } }] : []),
    ]
  };
  // ako korisnik nema povijest, fallback na najnovije
  const filter = (topCats.length || topBrands.length) ? q : {};
  const all = await Product.find(filter).sort({ createdAt: -1 }).limit(Number(limit) + boughtIds.size).lean();
  const recs = all.filter(p => !boughtIds.has(String(p._id))).slice(0, Number(limit));

  res.json({ basedOn: { topCats, topBrands }, products: recs });
});

/** GET /api/products/:id/similar */
router.get('/similar/:productId', async (req, res) => {
  const { productId } = req.params;
  const product = await Product.findById(productId).lean();
  if (!product) return res.json([]);

  const candidates = await Product.find({
    _id: { $ne: product._id },
    $or: [
      { brand: product.brand },
      { categories: { $in: product.categories || [] } }
    ]
  }).limit(8).lean();

  res.json(candidates);
});

export default router;
