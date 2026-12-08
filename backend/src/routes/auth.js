import express from 'express';
import bcrypt from 'bcryptjs';
import jwt from 'jsonwebtoken';
import User from '../models/User.js';
import auth from '../middleware/auth.js';

const router = express.Router();
const sign = (u) => jwt.sign({ id:u._id, role:u.role }, process.env.JWT_SECRET, { expiresIn:'7d' });

const cookieCfg = {
  httpOnly: true,
  sameSite: 'lax',
  secure: false, // u produkciji true preko HTTPS-a
  path: '/'
};

router.post('/register', async (req,res)=>{
  const { email, password, name } = req.body;
  if(!email || !password) return res.status(400).json({ error:'Email i lozinka su obavezni' });
  const exists = await User.findOne({ email });
  if(exists) return res.status(409).json({ error:'Email je zauzet' });
  const passwordHash = await bcrypt.hash(password, 10);
  const user = await User.create({ email, passwordHash, name });
  const token = sign(user);
  res.cookie('token', token, cookieCfg);
  res.json({ id:user._id, email:user.email, name:user.name, role:user.role });
});

router.post('/login', async (req,res)=>{
  const { email, password } = req.body;
  const user = await User.findOne({ email });
  if(!user) return res.status(401).json({ error:'Krivi podaci' });
  const ok = await bcrypt.compare(password, user.passwordHash);
  if(!ok) return res.status(401).json({ error:'Krivi podaci' });
  const token = sign(user);
  res.cookie('token', token, cookieCfg);
  res.json({ id:user._id, email:user.email, name:user.name, role:user.role });
});

router.post('/logout', (req,res)=>{
  res.clearCookie('token', { ...cookieCfg, maxAge:0 });
  res.json({ ok:true });
});

router.get('/me', auth, async (req,res)=>{
  const user = await User.findById(req.user.id).select('email name role');
  res.json(user);
});

export default router;
