import express from 'express';
import Product from '../models/Product.js';

const router = express.Router();

/**
 * GET /api/products
 * Podržava:
 *   q=pojam            -> pretraga po nazivu i opisu
 *   category=Odjeća    -> filtriranje po kategoriji
 *   min=10&max=50      -> filtriranje po cijeni (radi i za min=0)
 *   sort=price_asc     -> (price_asc, price_desc, name_asc, name_desc, created_desc*)
 *   page=1&limit=8     -> paginacija
 * * default: created_desc
 */
router.get('/', async (req, res) => {
  try {
    const {
      q = '',
      category = '',
      min,
      max,
      sort = 'created_desc',
      page = '1',
      limit = '8',
    } = req.query;

    // 1) Filtri
    const filter = {};

    if (q) {
      filter.$or = [
        { title:       { $regex: q, $options: 'i' } },
        { description: { $regex: q, $options: 'i' } },
      ];
    }

    // Normaliziraj i ignoriraj "neutralne" vrijednosti kategorije
    const catNorm = String(category).trim().toLowerCase();
    const isNeutralCat = !catNorm || ['all', 'sve', 'svi', 'all categories', 'sve kategorije', 'all-category'].includes(catNorm);

    if (!isNeutralCat) {
      // Podrži i array i string sheme
      filter.$or = (filter.$or || []).concat([
        { categories: category },           // ako je string
        { categories: { $in: [category] } } // ako je array
      ]);
    }

    // pažljivo detektiraj je li min/max stvarno poslani (da radi i za "0")
    const hasMin = typeof min !== 'undefined' && min !== '';
    const hasMax = typeof max !== 'undefined' && max !== '';
    if (hasMin || hasMax) {
      filter.price = {};
      if (hasMin) filter.price.$gte = Number(min);
      if (hasMax) filter.price.$lte = Number(max);
    }

    // 2) Sortiranje — STABILNO (_id kao tie-breaker)
    const sortMap = {
      price_asc:    { price: 1,  _id: 1 },
      price_desc:   { price: -1, _id: 1 },
      name_asc:     { title: 1,  _id: 1 },
      name_desc:    { title: -1, _id: 1 },
      created_desc: { createdAt: -1, _id: -1 }, // default
    };
    const sortOption = sortMap[sort] || sortMap.created_desc;

    // 3) Paginacija (sigurno parsiranje)
    const pageNum  = Math.max(1, Number(page)  || 1);
    const limitNum = Math.max(1, Number(limit) || 8);
    const skip     = (pageNum - 1) * limitNum;

    // 4) Upit
    const [products, total] = await Promise.all([
      Product.find(filter).sort(sortOption).skip(skip).limit(limitNum).lean(),
      Product.countDocuments(filter),
    ]);

    res.json({
      products,
      total,
      page: pageNum,
      pages: Math.ceil(total / limitNum),
    });
  } catch (err) {
    console.error('Greška kod dohvaćanja proizvoda:', err);
    res.status(500).json({ error: 'Greška kod dohvaćanja proizvoda' });
  }
});

export default router;
