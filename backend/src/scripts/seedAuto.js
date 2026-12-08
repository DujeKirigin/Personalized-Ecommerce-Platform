// src/scripts/seedAuto.js
import 'dotenv/config';
import mongoose from 'mongoose';
import Product from '../models/Product.js';

const MONGO = process.env.MONGO_URI;
if (!MONGO) {
  console.error('MONGO_URI nije postavljen u .env'); process.exit(1);
}

const AUTOPARTS = [
  {
    title: 'Set kočionih pločica – prednje',
    description: 'Keramičke kočione pločice, niska prašina, tiši rad. Kompatibilno s više modela.',
    price: 49.99,
    images: ['/img/brakepads.jpg'],
    categories: ['kočnice'],
    brand: 'Brembo',
    stock: 120,
    attributes: {
      oem: '1K0698151',
      partNumber: 'BP-PR-FR-001',
      fits: ['VW Golf 7 (2013-2020)', 'Audi A3 8V (2013-2020)']
    }
  },
  {
    title: 'Disk kočnice – ventilirani 288mm',
    description: 'Ventilirani diskovi s visokom otpornošću na toplinu.',
    price: 74.5,
    images: ['/img/brakedisc.jpg'],
    categories: ['kočnice'],
    brand: 'ATE',
    stock: 80,
    attributes: { oem: '1K0615301', partNumber: 'BD-288V-ATE', fits: ['VW Golf 6/7', 'Skoda Octavia III'] }
  },
  {
    title: 'Uljni filter',
    description: 'Visokopropusni uljni filter – OEM kvaliteta.',
    price: 8.9,
    images: ['/img/oilfilter.jpg'],
    categories: ['ulje i filteri'],
    brand: 'MANN',
    stock: 250,
    attributes: { oem: '06L115562', partNumber: 'W-712/95', fits: ['VW/Audi 1.8/2.0 TSI'] }
  },
  {
    title: 'Zračni filter',
    description: 'Papirnati zračni filter s niskim otporom protoku zraka.',
    price: 12.5,
    images: ['/img/airfilter.jpg'],
    categories: ['ulje i filteri'],
    brand: 'Bosch',
    stock: 180,
    attributes: { oem: '1K0129620', partNumber: 'F-026-400-123', fits: ['VW/Seat/Skoda 1.6/2.0'] }
  },
  {
    title: 'Set svjećica Iridium',
    description: 'Iridium svjećice za stabilnu iskru i duži vijek.',
    price: 39.99,
    images: ['/img/sparkplugs.jpg'],
    categories: ['elektrika'],
    brand: 'NGK',
    stock: 140,
    attributes: { partNumber: 'IFR6T-11', gap: '0.8mm', fits: ['Toyota 1.6/1.8', 'Mazda 2.0'] }
  },
  {
    title: 'Amortizer prednji (gasni)',
    description: 'Plinsko-uljni amortizer – poboljšana stabilnost i udobnost.',
    price: 69.0,
    images: ['/img/shock.jpg'],
    categories: ['ovjes'],
    brand: 'KYB',
    stock: 90,
    attributes: { partNumber: '334-814', fits: ['Opel Astra J', 'VW Passat B7'] }
  },
  {
    title: 'Kugla ramena (ball joint)',
    description: 'Ojačana kugla ramena – dugi vijek i precizno upravljanje.',
    price: 24.99,
    images: ['/img/balljoint.jpg'],
    categories: ['ovjes'],
    brand: 'Lemförder',
    stock: 160,
    attributes: { oem: '1K0407365', fits: ['VW/Seat/Skoda MQB'] }
  },
  {
    title: 'Zupčasti remen (kit s natezačem)',
    description: 'Komplet s natezačem – preporučena zamjena svakih 90.000 km.',
    price: 119.0,
    images: ['/img/timingbelt.jpg'],
    categories: ['motorski dijelovi'],
    brand: 'Gates',
    stock: 60,
    attributes: { partNumber: 'K015631XS', fits: ['1.9 TDI', '2.0 TDI'] }
  },
  {
    title: 'Pumpa vode – metalna turbina',
    description: 'Metalna turbina za bolju pouzdanost pri visokim temperaturama.',
    price: 55.5,
    images: ['/img/waterpump.jpg'],
    categories: ['motorski dijelovi'],
    brand: 'HEPU',
    stock: 70,
    attributes: { oem: '06A121011', fits: ['VW/Audi 1.8T', 'Škoda 1.8T'] }
  },
  {
    title: 'Akumulator 60Ah',
    description: 'Bez održavanja, visoka startna struja, 540A EN.',
    price: 89.0,
    images: ['/img/battery.jpg'],
    categories: ['elektrika'],
    brand: 'Varta',
    stock: 50,
    attributes: { voltage: '12V', capacity: '60Ah', cca: '540A' }
  },
  {
    title: 'LED H7 žarulje (par)',
    description: 'Bijelo svjetlo 6000K, CAN-bus kompatibilno.',
    price: 29.9,
    images: ['/img/ledh7.jpg'],
    categories: ['elektrika'],
    brand: 'Philips',
    stock: 110,
    attributes: { type: 'H7', kelvin: '6000K', power: '25W' }
  },
  {
    title: 'Set brisača 600/480mm',
    description: 'Tihi rad, ravnomjeran pritisak, brza montaža.',
    price: 19.9,
    images: ['/img/wiper.jpg'],
    categories: ['karoserija'],
    brand: 'Bosch',
    stock: 140,
    attributes: { adapter: 'QuickFit', length: '600/480mm' }
  }
];

async function run() {
  await mongoose.connect(MONGO);
  console.log('✅ Mongo connected');
  console.log('🧹 Brišem stare proizvode...');
  await Product.deleteMany({});
  console.log('➕ Umećem auto-dijelove...');
  const inserted = await Product.insertMany(AUTOPARTS.map(p => ({
    ...p,
    ratingAvg: 0,
    ratingCount: 0
  })));
  console.log(`✅ Gotovo: ${inserted.length} proizvoda.`);
  await mongoose.disconnect();
}

run().catch(err => {
  console.error('Seed error:', err);
  process.exit(1);
});
