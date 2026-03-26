'use client';

import { useEffect, useState } from 'react';
import { useRouter } from 'next/navigation';
import Link from 'next/link';
import BottomNav from '@/components/BottomNav';

interface DirectionData {
  stats: { totalStudents: number; totalTeachers: number; collectionRate: number; absenceRate: number };
  classes: { id: number; name: string; studentCount: number }[];
  paymentBreakdown: { paidFull: number; paidPartial: number; unpaid: number; total: number };
}

export default function DirectionDashboard() {
  const [data, setData] = useState<DirectionData | null>(null);
  const [user, setUser] = useState<{ firstName: string; lastName: string } | null>(null);
  const [loading, setLoading] = useState(true);
  const router = useRouter();

  useEffect(() => {
    Promise.all([
      fetch('/api/auth/me').then(r => r.json()),
      fetch('/api/dashboard/direction').then(r => r.json()),
    ]).then(([me, dashboard]) => {
      if (!me.user || me.user.role !== 'direction') { router.push('/login'); return; }
      setUser(me.user);
      setData(dashboard);
      setLoading(false);
    }).catch(() => router.push('/login'));
  }, [router]);

  if (loading || !data || !user) return <div className="loading">Chargement...</div>;

  const maxStudents = Math.max(...data.classes.map(c => c.studentCount), 1);

  return (
    <div className="page-content">
      <div className="header-bar">
        <div className="header-top">
          <div className="header-user">
            <div className="avatar">{user.firstName[0]}{user.lastName[0]}</div>
            <div>
              <div className="header-greeting">Bonjour,</div>
              <div className="header-name">M. {user.lastName}</div>
            </div>
          </div>
          <Link href="/messagerie" className="notif-btn">
            <svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
              <path d="M18 8A6 6 0 0 0 6 8c0 7-3 9-3 9h18s-3-2-3-9"/><path d="M13.73 21a2 2 0 0 1-3.46 0"/>
            </svg>
            <span className="notif-badge"></span>
          </Link>
        </div>
        <div className="student-card">
          <div className="student-label">Directeur</div>
          <div className="student-name">Lycée Privé Sainte-Marie</div>
          <div className="student-school">Cocody, Abidjan — Année 2025-2026</div>
        </div>
      </div>

      <div className="big-stats">
        <div className="big-stat">
          <div className="icon-circle green">
            <svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2"><path d="M17 21v-2a4 4 0 0 0-4-4H5a4 4 0 0 0-4 4v2"/><circle cx="9" cy="7" r="4"/><path d="M23 21v-2a4 4 0 0 0-3-3.87"/><path d="M16 3.13a4 4 0 0 1 0 7.75"/></svg>
          </div>
          <h3>{data.stats.totalStudents}</h3>
          <p>Élèves inscrits</p>
        </div>
        <div className="big-stat">
          <div className="icon-circle blue">
            <svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2"><path d="M22 10v6M2 10l10-5 10 5-10 5z"/><path d="M6 12v5c0 2 3 3 6 3s6-1 6-3v-5"/></svg>
          </div>
          <h3>{data.stats.totalTeachers}</h3>
          <p>Enseignants</p>
        </div>
        <div className="big-stat">
          <div className="icon-circle orange">
            <svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2"><line x1="12" y1="1" x2="12" y2="23"/><path d="M17 5H9.5a3.5 3.5 0 0 0 0 7h5a3.5 3.5 0 0 1 0 7H6"/></svg>
          </div>
          <h3>{data.stats.collectionRate}%</h3>
          <p>Scolarité recouvrée</p>
        </div>
        <div className="big-stat">
          <div className="icon-circle red">
            <svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2"><circle cx="12" cy="12" r="10"/><polyline points="12 6 12 12 16 14"/></svg>
          </div>
          <h3>{data.stats.absenceRate}%</h3>
          <p>Taux d&apos;absentéisme</p>
        </div>
      </div>

      {/* Effectifs chart */}
      <div className="section">
        <div style={{background:'white',border:'1px solid var(--border)',borderRadius:12,padding:16,boxShadow:'0 1px 2px rgba(0,0,0,0.05)'}}>
          <h4 style={{fontSize:14,fontWeight:600,marginBottom:12}}>Effectifs par classe</h4>
          <div style={{display:'flex',alignItems:'flex-end',gap:8,height:120}}>
            {data.classes.map(c => (
              <div key={c.id} style={{flex:1,display:'flex',flexDirection:'column',alignItems:'center',gap:4}}>
                <div style={{fontSize:10,fontWeight:600}}>{c.studentCount}</div>
                <div style={{width:'100%',height:`${(c.studentCount/maxStudents)*100}px`,background:'var(--green-dark)',borderRadius:'4px 4px 0 0',minHeight:8}}></div>
                <div style={{fontSize:10,color:'var(--text-muted)'}}>{c.name}</div>
              </div>
            ))}
          </div>
        </div>
      </div>

      {/* Payment breakdown */}
      <div className="section">
        <div className="section-title">État des paiements</div>
        <div className="list-card">
          <div className="student-row">
            <div className="student-info">
              <div className="avatar avatar-sm" style={{background:'var(--green-light)',color:'var(--green-dark)'}}>
                <svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2"><polyline points="20 6 9 17 4 12"/></svg>
              </div>
              <div><div className="name">À jour</div><div className="matricule">{data.paymentBreakdown.paidFull} élèves ({Math.round(data.paymentBreakdown.paidFull/data.paymentBreakdown.total*100)}%)</div></div>
            </div>
          </div>
          <div className="student-row">
            <div className="student-info">
              <div className="avatar avatar-sm" style={{background:'var(--orange-light)',color:'var(--orange)'}}>
                <svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2"><circle cx="12" cy="12" r="10"/><line x1="12" y1="8" x2="12" y2="12"/><line x1="12" y1="16" x2="12.01" y2="16"/></svg>
              </div>
              <div><div className="name">Partiellement payé</div><div className="matricule">{data.paymentBreakdown.paidPartial} élèves ({Math.round(data.paymentBreakdown.paidPartial/data.paymentBreakdown.total*100)}%)</div></div>
            </div>
          </div>
          <div className="student-row">
            <div className="student-info">
              <div className="avatar avatar-sm" style={{background:'var(--red-light)',color:'var(--red)'}}>
                <svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2"><circle cx="12" cy="12" r="10"/><line x1="15" y1="9" x2="9" y2="15"/><line x1="9" y1="9" x2="15" y2="15"/></svg>
              </div>
              <div><div className="name">Impayé</div><div className="matricule">{data.paymentBreakdown.unpaid} élèves ({Math.round(data.paymentBreakdown.unpaid/data.paymentBreakdown.total*100)}%)</div></div>
            </div>
          </div>
        </div>
      </div>

      <div className="section mb-80">
        <div className="section-title">Actions rapides</div>
        <div style={{display:'flex',flexDirection:'column',gap:8}}>
          <button className="btn btn-green" onClick={() => alert('Génération des bulletins en cours...')}>Générer les bulletins</button>
          <button className="btn btn-outline" onClick={() => alert('Envoi des rappels...')}>Envoyer rappels de paiement</button>
        </div>
      </div>

      <BottomNav role="direction" />
    </div>
  );
}
