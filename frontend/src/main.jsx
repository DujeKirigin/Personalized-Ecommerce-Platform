import { useCart } from './context/CartContext.jsx';
import { StrictMode, useEffect, useState } from 'react';
import { createRoot } from 'react-dom/client';
import { BrowserRouter, Routes, Route, Link, useNavigate } from 'react-router-dom';
import Home from './pages/Home.jsx';
import Product from './pages/Product.jsx'
import Cart from './pages/Cart.jsx';
import Checkout from './pages/Checkout.jsx';
import Register from './pages/Register.jsx';
import Login from './pages/Login.jsx';
import MyOrders from './pages/MyOrders.jsx';
import api from './api';

function AppLayout() {
  const [me, setMe] = useState(null);
  const nav = useNavigate();
  const { cart, count } = useCart();

  useEffect(() => {
    api.get('/auth/me').then(r => setMe(r.data)).catch(() => setMe(null));
  }, []);

  const logout = async () => {
    await api.post('/auth/logout');
    setMe(null);
    nav('/');
  };

  return (
    <div style={{ padding: 24 }}>
    <nav style={{display:'flex', gap:16, marginBottom:16}}>
      <Link to="/">Početna</Link>
      <Link to="/cart">Košarica ({count})</Link>  {/* ⬅ broj komada */}
      <Link to="/checkout">Checkout</Link>
      <Link to="/orders">Moje narudžbe</Link>
  <span style={{ marginLeft: 'auto' }} />
  {me ? (
    <>
      <span>Prijavljen: <strong>{me.name || me.email}</strong></span>
      <button onClick={logout}>Odjava</button>
    </>
  ) : (
    <>
      <Link to="/login">Prijava</Link>
      <Link to="/register">Registracija</Link>
    </>
  )}
</nav>

      
      <h1 style={{ fontSize: 48, fontWeight: 900, margin: '8px 0 16px', letterSpacing: 1, color: '#000' }}>
        AutoDijelovi Duje
      </h1>
    
      <Routes>
        <Route path="/" element={<Home />} />
        <Route path="/checkout" element={<Checkout />} />
        <Route path="/register" element={<Register />} />
        <Route path="/login" element={<Login />} />
        <Route path="/orders" element={<MyOrders />} />
	<Route path="/product/:id" element={<Product/>} />
	<Route path="/cart" element={<Cart/>} />
      </Routes>
    </div>
  );
}

import { CartProvider } from './context/CartContext.jsx';

createRoot(document.getElementById('root')).render(
  <StrictMode>
    <BrowserRouter>
      <CartProvider>
        <AppLayout />
      </CartProvider>
    </BrowserRouter>
  </StrictMode>
);