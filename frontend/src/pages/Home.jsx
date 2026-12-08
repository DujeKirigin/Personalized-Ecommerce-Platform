import { useEffect, useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import api from '../api';
import { useCart } from '../context/CartContext.jsx';

export default function Home() {
  const nav = useNavigate();
  const { addToCart } = useCart();

  // lista proizvoda
  const [products, setProducts] = useState([]);
  const [pages, setPages] = useState(1);

  // filteri
  const [q, setQ] = useState('');
  const [category, setCategory] = useState('');
  const [sort, setSort] = useState('');
  const [page, setPage] = useState(1);

  // preporuke
  const [me, setMe] = useState(null);
  const [recs, setRecs] = useState([]);

  // tko sam ja (cookie)
  useEffect(() => {
    api.get('/auth/me').then(r => setMe(r.data)).catch(() => setMe(null));
  }, []);

  // preporuke za mene
  useEffect(() => {
    if (!me) { setRecs([]); return; }
    api.get('/recommendations/for-me', { params: { userId: me._id, limit: 6 } })
      .then(r => setRecs(r.data.products || []))
      .catch(() => setRecs([]));
  }, [me]);

  // dohvat proizvoda (pretraga/filtri/sort/paginacija)
  const fetchProducts = async () => {
    const { data } = await api.get('/products', {
      params: { q, category, sort, page, limit: 8 },
    });
    setProducts(data.products || []);
    setPages(data.pages || 1);
  };

  useEffect(() => {
    fetchProducts();
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [q, category, sort, page]);

  // dodaj u košaricu i otvori /cart (komentiraj nav('/cart') ako želiš ostati)
  const addAndGo = (p) => {
    addToCart(p, 1);
    nav('/cart');
  };

  return (
    <div>
      <h2>Proizvodi</h2>

      {/* Search */}
      <input
        placeholder="Pretraži proizvode..."
        value={q}
        onChange={e => { setPage(1); setQ(e.target.value); }}
        style={{ marginRight: 8, marginBottom: 12 }}
      />

      {/* Kategorija */}
      <select
        value={category}
        onChange={e => { setPage(1); setCategory(e.target.value); }}
        style={{ marginRight: 8 }}
      >
        <option value="">Sve kategorije</option>
        <option value="ulje i filteri">Ulje i filteri</option>
        <option value="kočnice">Kočnice</option>
        <option value="ovjes">Ovjes</option>
        <option value="elektrika">Elektrika</option>
        <option value="motorski dijelovi">Motorski dijelovi</option>
        <option value="karoserija">Karoserija</option>
      </select>

      {/* Sort */}
      <select
        value={sort}
        onChange={e => { setPage(1); setSort(e.target.value); }}
      >
        <option value="">Najnovije</option>
        <option value="price_asc">Cijena: raste</option>
        <option value="price_desc">Cijena: pada</option>
        <option value="name_asc">Naziv A–Z</option>
        <option value="name_desc">Naziv Z–A</option>
      </select>

      {/* Lista proizvoda */}
      <div style={{ display: 'grid', gap: 16, marginTop: 12, gridTemplateColumns: 'repeat(auto-fill, minmax(220px, 1fr))' }}>
        {products.length === 0 ? (
          <p>Nema proizvoda za prikaz.</p>
        ) : products.map(p => (
          <div key={p._id} style={{ border: '1px solid #ddd', padding: 12, borderRadius: 8 }}>
            <img src={p.images?.[0]} alt={p.title} style={{ width: '100%', aspectRatio: '1', objectFit: 'cover', marginBottom: 8 }} />
            <h3 style={{ margin: '4px 0' }}>
              <Link to={`/product/${p._id}`}>{p.title}</Link>
            </h3>
            <p style={{ fontWeight: 'bold', margin: '4px 0 8px' }}>{Number(p.price).toFixed(2)} €</p>
            <button onClick={() => addAndGo(p)}>Dodaj u košaricu</button>
          </div>
        ))}
      </div>

      {/* Paginacija */}
      <div style={{ marginTop: 16 }}>
        {Array.from({ length: pages }, (_, i) => (
          <button
            key={i + 1}
            onClick={() => setPage(i + 1)}
            style={{
              fontWeight: page === i + 1 ? 'bold' : 'normal',
              marginRight: 4,
              padding: '4px 8px'
            }}
          >
            {i + 1}
          </button>
        ))}
      </div>

      {/* ZA TEBE */}
      {me && recs.length > 0 && (
        <div style={{ marginTop: 24 }}>
          <h3>Za tebe</h3>
          <div style={{ display: 'grid', gap: 16, gridTemplateColumns: 'repeat(auto-fill, minmax(220px, 1fr))' }}>
            {recs.map(p => (
              <div key={p._id} style={{ border: '1px solid #ddd', padding: 12, borderRadius: 8 }}>
                <img src={p.images?.[0]} alt={p.title} style={{ width: '100%', aspectRatio: '1', objectFit: 'cover', marginBottom: 8 }} />
                <Link to={`/product/${p._id}`}><b>{p.title}</b></Link>
                <div>{Number(p.price).toFixed(2)} €</div>
                <button onClick={() => addToCart(p)}>Dodaj u košaricu</button>
              </div>
            ))}
          </div>
        </div>
      )}
    </div>
  );
}
