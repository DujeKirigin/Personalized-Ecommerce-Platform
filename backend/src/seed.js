import 'dotenv/config';
import mongoose from 'mongoose';
import Product from './models/Product.js';

await mongoose.connect(process.env.MONGO_URI);

await Product.deleteMany({});
await Product.insertMany([
  {
    title: 'Crne tenisice',
    description: 'Udobne sportske tenisice',
    price: 59.99,
    images: ['https://picsum.photos/seed/shoes/600'],
    categories: ['obuća', 'sport'],
    brand: 'RunX',
    stock: 100,
    attributes: { color: 'black', tags: ['tenisice', 'sport'] }
  },
  {
    title: 'Bijela majica',
    description: '100% pamuk',
    price: 14.99,
    images: ['https://picsum.photos/seed/shirt/600'],
    categories: ['odjeća'],
    brand: 'Cotty',
    stock: 200,
    attributes: { color: 'white', tags: ['majica', 'basic'] }
  },
  {
    title: 'Plave traperice',
    description: 'Slim fit',
    price: 39.9,
    images: ['https://picsum.photos/seed/jeans/600'],
    categories: ['odjeća'],
    brand: 'DenimGo',
    stock: 80,
    attributes: { color: 'blue', tags: ['traperice'] }
  }
]);

console.log('Seed gotov ✅');
process.exit(0);
