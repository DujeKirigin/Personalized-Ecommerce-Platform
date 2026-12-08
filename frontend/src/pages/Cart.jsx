import { Link, useNavigate } from 'react-router-dom';
import { useCart } from '../context/CartContext.jsx';

export default function Cart(){
  const { cart, updateQty, removeFromCart, total } = useCart();
  const nav = useNavigate();

  if (cart.length === 0) {
    return (
      <div>
        <h2>Košarica je prazna</h2>
        <Link to="/">Vrati se na proizvode</Link>
      </div>
    );
  }

  return (
    <div>
      <h2>Moja košarica</h2>
      <div style={{display:'grid', gap:12}}>
        {cart.map(item => (
          <div key={item.productId} style={{border:'1px solid #ddd', borderRadius:8, padding:12, display:'grid', gridTemplateColumns:'100px 1fr auto', gap:12, alignItems:'center'}}>
            <img src={item.image} alt={item.title} style={{width:100, height:100, objectFit:'cover'}}/>
            <div>
              <div style={{fontWeight:'bold'}}>{item.title}</div>
              <div>Cijena: {item.price.toFixed(2)} €</div>
              <label>
                Količina:{' '}
                <input type="number" min="1" value={item.qty} onChange={e=>updateQty(item.productId, e.target.value)} style={{width:60}}/>
              </label>
            </div>
            <div style={{textAlign:'right'}}>
              <div>Ukupno: {(item.qty*item.price).toFixed(2)} €</div>
              <button onClick={()=>removeFromCart(item.productId)} style={{marginTop:8}}>Ukloni</button>
            </div>
          </div>
        ))}
      </div>

      <h3 style={{marginTop:16}}>Međuzbroj: {total.toFixed(2)} €</h3>
      <button onClick={()=>nav('/checkout')} style={{marginTop:8}}>Idi na plaćanje</button>
    </div>
  );
}
