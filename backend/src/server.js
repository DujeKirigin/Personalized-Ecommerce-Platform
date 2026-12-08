import 'dotenv/config';
import express from 'express';
import cors from 'cors';
import cookieParser from 'cookie-parser';
import morgan from 'morgan';
import mongoose from 'mongoose';

const app = express();
const PORT = Number(process.env.PORT) || 4000;
const CLIENT = process.env.CLIENT_URL || 'http://localhost:5173';
const MONGO = process.env.MONGO_URI || '';

app.use(morgan('dev'));
app.use(cors({ origin: CLIENT, credentials: true }));
app.use(express.json());
app.use(cookieParser());

// Status baze (za /api/health)
let dbStatus = { connected: false, error: null };

// Health endpoint — uvijek radi
app.get('/api/health', (req, res) => {
  res.json({
    ok: true,
    server: 'up',
    port: PORT,
    mongoConfigured: Boolean(MONGO),
    mongoConnected: dbStatus.connected,
    mongoError: dbStatus.error ? String(dbStatus.error) : null
  });
});

// Pokreni HTTP server odmah (da health radi i ako DB ne radi)
app.listen(PORT, () => {
  console.log(`🟢 Server listening → http://localhost:${PORT}`);
});

// Spoji Mongo u pozadini pa tek onda učitaj rute
(async () => {
  try {
    if (!MONGO) throw new Error('MONGO_URI nije postavljen u .env');
    console.log('🔌 Connecting to Mongo:', MONGO);
    await mongoose.connect(MONGO);
    dbStatus.connected = true;
    dbStatus.error = null;
    console.log('✅ MongoDB connected');

    // Dinamički učitaj rute nakon što DB radi
    const { default: productRoutes } = await import('./routes/products.js');
    app.use('/api/products', productRoutes);

    const { default: orderRoutes } = await import('./routes/orders.js');
    app.use('/api/orders', orderRoutes);

    const { default: recRoutes } = await import('./routes/recommendations.js');
    app.use('/api/recommendations', recRoutes);

    const { default: reviewRoutes } = await import('./routes/reviews.js');
    app.use('/api/reviews', reviewRoutes);

    // NEW — auth routes
    const { default: authRoutes } = await import('./routes/auth.js');
    app.use('/api/auth', authRoutes);

    // Stripe ćemo dodati kasnije kad dodaš STRIPE_SECRET_KEY
    // const { default: orderRoutes } = await import('./routes/orders.js');
    // app.use('/api/orders', orderRoutes);

  } catch (err) {
    dbStatus.connected = false;
    dbStatus.error = err?.message || String(err);
    console.error('❌ Mongo connect error:', err?.message || err);
    console.error('ℹ️ Health endpoint i dalje radi: GET /api/health');
  }
})();
