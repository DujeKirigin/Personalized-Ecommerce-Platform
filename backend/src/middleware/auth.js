import jwt from 'jsonwebtoken';

export default function auth(req, res, next){
  try{
    const token = req.cookies?.token;
    if(!token) return res.status(401).json({ error:'Unauthenticated' });
    const payload = jwt.verify(token, process.env.JWT_SECRET);
    req.user = payload; // { id, role }
    next();
  }catch(e){
    return res.status(401).json({ error:'Unauthenticated' });
  }
}
