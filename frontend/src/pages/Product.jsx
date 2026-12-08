import { useEffect, useState } from 'react';
import { useParams } from 'react-router-dom';
import api from '../api';
import { useCart } from '../context/CartContext.jsx';

export default function Product() {
  const { id } = useParams();
  const { addToCart } = useCart();

  const [product, setProduct] = useState(null);
  const [reviews, setReviews] = useState([]);
  const [me, setMe] = useState(null);
  const [myRating, setMyRating] = useState(5);
  const [myComment, setMyComment] = useState('');
  const [status, setStatus] = useState('');
  const [similar, setSimilar] = useState([]);

  // helper: pokušaj /products/:id, fallback na /products
  const fetchProduct = async () => {
    try {
      // ako backend ima /products/:id
      const { data } = await api.get(`/products/${id}`);
      setProduct(data);
    } catch {
      // fallback: uzmi iz liste
      const { data } = await api.get('/products', { params: { page: 1, limit: 50 } });
      const found = (data.products || []).find(p => p._id === id) || null;
      setProduct(found);
    }
  };

  useEffect(() => {
    api.get('/auth/me').then(r => setMe(r.data)).catch(() => setMe(null));
    fetchProduct();
    api.get(`/reviews/${id}`).then(r => setReviews(r.data));
    api.get(`/recommendations/similar/${id}`).then(r => setSimilar(r.data || []));
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [id]);

  const submitReview = async () => {
    try {
      if (!me) { setStatus('Prijavi se za recenziju.'); return; }
      await api.post(`/reviews/${id}`, {
        userId: me._id,
        rating: Number(myRating),
        comment: myComment
      });
      setStatus('Spremljeno ✅');
      setMyComment('');
      const { data: list } = await api.get(`/reviews/${id}`);
      setReviews(list);
    } catch (e) {
      setStatus(e.response?.data?.error || 'Greška pri spremanju recenzije');
    }
  };

  if (!product) return <p>Učitavanje...</p>;

  return (
    <div>
      <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: 16 }}>
        <div>
          <img src={product.images?.[0]} alt={product.title} style={{ width: '100%', maxWidth: 480, borderRadius: 8 }} />
        </div>
        <div>
          <h2>{product.title}</h2>
          <div style={{ margin: '4px 0' }}>Cijena: <b>{Number(product.price).toFixed(2)} €</b></div>
          <div style={{ margin: '4px 0' }}>Ocjena: ⭐ {Number(product.ratingAvg || 0).toFixed(2)} ({product.ratingCount || 0})</div>
          <p>{product.description}</p>
          <button onClick={() => addToCart(product)}>Dodaj u košaricu</button>
        </div>
      </div>

      <hr style={{ margin: '16px 0' }} />

      <h3>Recenzije</h3>
      {reviews.length === 0 ? <p>Još nema recenzija.</p> : (
        <ul style={{ listStyle: 'none', padding: 0, display: 'grid', gap: 12 }}>
          {reviews.map((r) => (
            <li key={r._id} style={{ border: '1px solid #eee', borderRadius: 8, padding: 12 }}>
              <div><b>{r.user?.name || r.user?.email || 'Korisnik'}</b> — ⭐ {r.rating}</div>
              <div style={{ opacity: .7, fontSize: 12 }}>{new Date(r.createdAt).toLocaleString()}</div>
              <div style={{ marginTop: 6 }}>{r.comment}</div>
            </li>
          ))}
        </ul>
      )}

      <div style={{ marginTop: 16 }}>
        <h4>Dodaj/uredi svoju recenziju</h4>
        {!me && <p style={{ color: 'crimson' }}>Prijavi se za pisanje recenzije.</p>}
        <div>
          Ocjena:&nbsp;
          <select value={myRating} onChange={e => setMyRating(e.target.value)}>
            {[5, 4, 3, 2, 1].map(n => <option key={n} value={n}>{n}</option>)}
          </select>
        </div>
        <textarea
          placeholder="Napiši komentar (opcionalno)"
          value={myComment}
          onChange={e => setMyComment(e.target.value)}
          rows={3}
          style={{ width: '100%', maxWidth: 520, marginTop: 8 }}
        />
        <div style={{ marginTop: 8 }}>
          <button onClick={submitReview} disabled={!me}>Spremi recenziju</button>
          <span style={{ marginLeft: 8 }}>{status}</span>
        </div>
      </div>

      {similar.length > 0 && (
        <>
          <hr style={{ margin: '16px 0' }} />
          <h3>Slični proizvodi</h3>
          <div style={{ display: 'grid', gap: 16, gridTemplateColumns: 'repeat(auto-fill, minmax(220px, 1fr))' }}>
            {similar.map(p => (
              <div key={p._id} style={{ border: '1px solid #ddd', padding: 12, borderRadius: 8 }}>
                <img src={p.images?.[0]} alt={p.title} style={{ width: '100%', aspectRatio: '1', objectFit: 'cover', marginBottom: 8 }} />
                <div style={{ fontWeight: 'bold' }}>{p.title}</div>
                <div>{Number(p.price).toFixed(2)} €</div>
                <button onClick={() => addToCart(p)}>Dodaj u košaricu</button>
              </div>
            ))}
          </div>
        </>
      )}
    </div>
  );
}
