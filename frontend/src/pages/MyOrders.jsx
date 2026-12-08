import { useEffect, useState } from 'react';
import api from '../api';

export default function MyOrders(){
  const [me,setMe] = useState(null);
  const [orders,setOrders] = useState([]);
  const [status, setStatus] = useState('');

  useEffect(()=>{
    (async ()=>{
      try{
        const { data: user } = await api.get('/auth/me');
        setMe(user);
        const { data } = await api.get('/orders/my', { params: { userId: user._id }});
        setOrders(data || []);
      }catch{
        setMe(null); setOrders([]);
      }
    })();
  },[]);

  const clearOrders = async () => {
    if(!me) return;
    if(!confirm('Sigurno želiš obrisati SVE svoje narudžbe?')) return;
    setStatus('Brišem…');
    try{
      const { data } = await api.delete('/orders/my', { params: { userId: me._id }});
      setOrders([]);
      setStatus(`Obrisano narudžbi: ${data.deleted}`);
    }catch(e){
      setStatus(e.response?.data?.error || 'Greška pri brisanju');
    }
  };

  if(!me) return <p>Prijavi se da vidiš svoje narudžbe.</p>;

  return (
    <div>
      <h2>Moje narudžbe</h2>

      {/* Gumb za čišćenje pojavi samo kad ima narudžbi */}
      {orders.length > 0 && (
        <div style={{marginBottom:12, display:'flex', gap:8, alignItems:'center'}}>
          <button onClick={clearOrders} style={{background:'#111', color:'#fff', padding:'6px 12px', borderRadius:6}}>
            Očisti povijest
          </button>
          <span style={{opacity:.8}}>{status}</span>
        </div>
      )}

      {orders.length === 0 ? (
        <p>Još nemaš narudžbi.</p>
      ) : (
        <ul style={{display:'grid', gap:16, padding:0, listStyle:'none'}}>
          {orders.map(o=>(
            <li key={o._id} style={{border:'1px solid #ddd', borderRadius:8, padding:12}}>
              <div style={{display:'flex',justifyContent:'space-between',alignItems:'center'}}>
                <strong>Broj narudžbe: {o._id}</strong>
                <span>{new Date(o.createdAt).toLocaleString()}</span>
              </div>
              <div style={{marginTop:8}}>
                <strong>Stavke:</strong>
                <ul style={{listStyle:'none', padding:0, margin:0, display:'grid', gap:8}}>
                  {o.items.map((it, idx) => {
                    const p = it.product || {};
                    const line = (Number(it.price) * Number(it.qty)).toFixed(2);
                    return (
                      <li key={idx} style={{display:'grid', gridTemplateColumns:'64px 1fr auto', gap:12, alignItems:'center'}}>
                        <img src={p.images?.[0]} alt={p.title} style={{width:64, height:64, objectFit:'cover', borderRadius:6}} />
                        <div>
                          <div style={{fontWeight:'bold'}}>{p.title || 'Proizvod'}</div>
                          <div>Cijena: {Number(it.price).toFixed(2)} € • Količina: {it.qty}</div>
                        </div>
                        <div style={{textAlign:'right', fontWeight:'bold'}}>{line} €</div>
                      </li>
                    );
                  })}
                </ul>
              </div>
              <div style={{marginTop:8, display:'flex', justifyContent:'space-between', alignItems:'center'}}>
                <span>Status: <strong>{o.status}</strong></span>
                <span>Ukupno: <strong>{Number(o.amount).toFixed(2)} €</strong></span>
              </div>
            </li>
          ))}
        </ul>
      )}
    </div>
  );
}
