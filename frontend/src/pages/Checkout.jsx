import { useEffect, useState } from 'react';
import { loadStripe } from '@stripe/stripe-js';
import { Elements, CardElement, useStripe, useElements } from '@stripe/react-stripe-js';
import { useNavigate } from 'react-router-dom';
import { useCart } from '../context/CartContext.jsx';
import api from '../api';

// Publishable key iz .env (VITE_STRIPE_PUBLISHABLE_KEY)
const stripePromise = loadStripe(import.meta.env.VITE_STRIPE_PUBLISHABLE_KEY);

function CheckoutForm() {
  const { cart, clearCart, total } = useCart();
  const stripe = useStripe();
  const elements = useElements();
  const nav = useNavigate();
  const [status, setStatus] = useState('');
  const [me, setMe] = useState(null);

  // 1) Učitaj podatke o korisniku
  useEffect(() => {
    api.get('/auth/me')
      .then((r) => setMe(r.data))
      .catch(() => setMe(null));
  }, []);


  const pay = async () => {
    try{
      if (cart.length === 0) { setStatus('Košarica je prazna'); return; }

      setStatus('Kreiram PaymentIntent...');
      const { data } = await api.post('/orders/create-payment-intent', { items: cart });

      setStatus('Potvrđujem karticu...');
      const result = await stripe.confirmCardPayment(data.clientSecret, {
        payment_method: { card: elements.getElement(CardElement) }
      });

      if (result.error) { setStatus('Greška: ' + result.error.message); return; }

      if (result.paymentIntent.status === 'succeeded') {
        setStatus('Plaćanje uspješno, spremam narudžbu...');
        const user = await api.get('/auth/me').then(r => r.data).catch(()=>null);
        const userId = user?._id || null;

        await api.post('/orders/confirm', {
          userId,
          items: cart,
          amount: total,
          paymentIntentId: result.paymentIntent.id
        });

        clearCart();
        setStatus('Narudžba spremljena ✅ Preusmjeravam...');
        setTimeout(()=> nav('/orders'), 1000);
      }
    }catch(e){
      setStatus('Greška pri plaćanju: ' + (e.response?.data?.error || e.message));
    }
  };

  return (
    <div>
      {!me && (
        <p style={{ color: 'crimson' }}>
          Preporuka: prijavi se prije plaćanja kako bi se narudžba spremila na profil.
        </p>
      )}
      <CardElement />
      <button onClick={pay} disabled={!stripe} style={{ marginTop: 12 }}>
        Plati (test)
      </button>
      <div style={{ marginTop: 12 }}>{status}</div>
      <p style={{ marginTop: 8 }}>Test kartica: 4242 4242 4242 4242</p>
    </div>
  );
}

// ⬇⬇⬇ DEFAULT EXPORT
export default function Checkout() {
  return (
    <Elements stripe={stripePromise}>
      <h2>Checkout</h2>
      <CheckoutForm />
    </Elements>
  );
}
