'use client';

import { useEffect, useState } from 'react';
import { useRouter } from 'next/navigation';

export default function PaiementPage() {
  const [remaining, setRemaining] = useState(0);
  const [totalPaid, setTotalPaid] = useState(0);
  const [totalDue, setTotalDue] = useState(0);
  const [studentName, setStudentName] = useState('');
  const [amount, setAmount] = useState('');
  const [method, setMethod] = useState('orange_money');
  const [phone, setPhone] = useState('+225 07 89 45 12 34');
  const [showModal, setShowModal] = useState(false);
  const [reference, setReference] = useState('');
  const [loading, setLoading] = useState(false);
  const router = useRouter();

  useEffect(() => {
    fetch('/api/payments').then(r => r.json()).then(data => {
      if (data.error) { router.push('/login'); return; }
      setRemaining(data.remaining);
      setTotalPaid(data.totalPaid);
      setTotalDue(data.totalDue);
      setStudentName(`${data.student.firstName} ${data.student.lastName}`);
      setAmount(data.remaining.toLocaleString('fr-FR'));
    });
  }, [router]);

  async function handlePay() {
    setLoading(true);
    const rawAmount = amount.replace(/\s/g, '').replace(/\./g, '');
    const res = await fetch('/api/payments', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ amount: rawAmount, method, phone }),
    });
    const data = await res.json();
    setLoading(false);
    if (data.success) {
      setReference(data.payment.reference);
      setShowModal(true);
    }
  }

  const methodName = method === 'orange_money' ? 'Orange Money' : method === 'wave' ? 'Wave' : 'MTN MoMo';
  const fmt = (n: number) => n.toLocaleString('fr-FR');

  return (
    <div className="page-content">
      <div className="page-header">
        <button className="back-btn" onClick={() => router.back()}>
          <svg width="22" height="22" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2"><polyline points="15 18 9 12 15 6"/></svg>
        </button>
        <h2>Paiement de scolarité</h2>
      </div>

      <div className="payment-summary">
        <div style={{fontSize:13,color:'var(--text-secondary)',marginBottom:4}}>Reste à payer — 3e trimestre</div>
        <div className="amount">{fmt(remaining)} F</div>
        <div style={{fontSize:13,color:'var(--text-secondary)',marginTop:4}}>{studentName}</div>
        <div style={{marginTop:12,display:'flex',justifyContent:'center',gap:20,fontSize:12}}>
          <div><span style={{color:'var(--green-dark)',fontWeight:600}}>{fmt(totalPaid)} F</span><br/>Payé</div>
          <div style={{width:1,background:'var(--border)'}}></div>
          <div><span style={{fontWeight:600}}>{fmt(totalDue)} F</span><br/>Total année</div>
        </div>
      </div>

      <div className="section">
        <div className="section-title">Montant à payer</div>
        <div className="form-group">
          <div className="input-wrapper">
            <svg className="input-icon" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2"><line x1="12" y1="1" x2="12" y2="23"/><path d="M17 5H9.5a3.5 3.5 0 0 0 0 7h5a3.5 3.5 0 0 1 0 7H6"/></svg>
            <input type="text" className="form-input" style={{fontSize:18,fontWeight:600}} value={amount} onChange={e => setAmount(e.target.value)} />
          </div>
        </div>
      </div>

      <div className="section">
        <div className="section-title">Choisir l&apos;opérateur</div>
        {[
          { id: 'orange_money', name: 'Orange Money', desc: 'Paiement via votre compte Orange', color: '#FF6600', label: 'OM' },
          { id: 'wave', name: 'Wave', desc: 'Paiement via votre compte Wave', color: '#1DC3E2', label: 'W' },
          { id: 'mtn_momo', name: 'MTN MoMo', desc: 'Paiement via MTN Mobile Money', color: '#FFCC00', label: 'MTN' },
        ].map(m => (
          <div key={m.id} className={`payment-method ${method === m.id ? 'selected' : ''}`} onClick={() => setMethod(m.id)}>
            <div className="method-logo" style={{background:m.color,color:m.color === '#FFCC00' ? '#333' : 'white',fontSize:m.label.length > 2 ? 9 : 12,fontWeight:800}}>{m.label}</div>
            <div className="method-info"><h4>{m.name}</h4><p>{m.desc}</p></div>
            <div className="radio-dot"></div>
          </div>
        ))}
      </div>

      <div className="section">
        <div className="section-title">Numéro de téléphone</div>
        <div className="form-group">
          <div className="input-wrapper">
            <svg className="input-icon" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2"><path d="M22 16.92v3a2 2 0 0 1-2.18 2 19.79 19.79 0 0 1-8.63-3.07 19.5 19.5 0 0 1-6-6 19.79 19.79 0 0 1-3.07-8.67A2 2 0 0 1 4.11 2h3a2 2 0 0 1 2 1.72"/></svg>
            <input type="tel" className="form-input" value={phone} onChange={e => setPhone(e.target.value)} />
          </div>
        </div>
      </div>

      <div className="section mb-80">
        <button className="btn btn-primary" style={{padding:16,fontSize:16,borderRadius:12}} onClick={handlePay} disabled={loading}>
          {loading ? 'Traitement...' : `Payer ${amount} F CFA`}
        </button>
        <div style={{textAlign:'center',marginTop:12,fontSize:11,color:'var(--text-muted)',display:'flex',alignItems:'center',justifyContent:'center',gap:4}}>
          <svg width="12" height="12" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2"><path d="M12 22s8-4 8-10V5l-8-3-8 3v7c0 6 8 10 8 10z"/></svg>
          Paiement sécurisé — Reçu envoyé automatiquement
        </div>
      </div>

      {showModal && (
        <div className="modal-overlay" onClick={() => setShowModal(false)}>
          <div className="modal-content" onClick={e => e.stopPropagation()}>
            <div style={{width:64,height:64,borderRadius:'50%',background:'var(--green-light)',display:'flex',alignItems:'center',justifyContent:'center',margin:'0 auto 16px'}}>
              <svg width="32" height="32" viewBox="0 0 24 24" fill="none" stroke="var(--green-dark)" strokeWidth="2.5"><polyline points="20 6 9 17 4 12"/></svg>
            </div>
            <h3 style={{fontSize:18,marginBottom:8}}>Paiement réussi !</h3>
            <p style={{fontSize:14,color:'var(--text-secondary)',marginBottom:20}}>Votre paiement a été enregistré avec succès.</p>
            <div style={{background:'var(--bg-page)',borderRadius:8,padding:12,marginBottom:20,fontSize:13}}>
              <div style={{display:'flex',justifyContent:'space-between',marginBottom:6}}><span style={{color:'var(--text-muted)'}}>Montant</span><span style={{fontWeight:600}}>{amount} F CFA</span></div>
              <div style={{display:'flex',justifyContent:'space-between',marginBottom:6}}><span style={{color:'var(--text-muted)'}}>Opérateur</span><span style={{fontWeight:600}}>{methodName}</span></div>
              <div style={{display:'flex',justifyContent:'space-between'}}><span style={{color:'var(--text-muted)'}}>Référence</span><span style={{fontWeight:600}}>{reference}</span></div>
            </div>
            <button className="btn btn-green" onClick={() => { setShowModal(false); router.push('/parent'); }}>Fermer</button>
          </div>
        </div>
      )}
    </div>
  );
}
