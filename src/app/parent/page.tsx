'use client';

import { useEffect, useState } from 'react';
import { useRouter } from 'next/navigation';
import Link from 'next/link';
import BottomNav from '@/components/BottomNav';

interface DashboardData {
  student: { firstName: string; lastName: string; className: string; matricule: string };
  stats: { average: number; absences: number; justified: number; unjustified: number; rank: number; classSize: number; paymentPercent: number; totalPaid: number; totalDue: number; remaining: number };
  recentGrades: { id: number; subject: string; type: string; label: string; value: number; maxValue: number; date: string }[];
  notifications: { id: number; title: string; body: string; type: string; read: boolean; createdAt: string }[];
}

export default function ParentDashboard() {
  const [data, setData] = useState<DashboardData | null>(null);
  const [user, setUser] = useState<{ firstName: string; lastName: string } | null>(null);
  const [loading, setLoading] = useState(true);
  const router = useRouter();

  useEffect(() => {
    Promise.all([
      fetch('/api/auth/me').then(r => r.json()),
      fetch('/api/dashboard/parent').then(r => r.json()),
    ]).then(([me, dashboard]) => {
      if (!me.user) { router.push('/login'); return; }
      setUser(me.user);
      setData(dashboard);
      setLoading(false);
    }).catch(() => { router.push('/login'); });
  }, [router]);

  if (loading || !data || !user) return <div className="loading">Chargement...</div>;

  const notifColor = (type: string) => type === 'absence' ? 'red' : type === 'payment' ? 'orange' : 'blue';
  const gradeClass = (v: number) => v >= 14 ? 'good' : v >= 10 ? 'average' : 'poor';
  const formatDate = (d: string) => {
    const date = new Date(d);
    return date.toLocaleDateString('fr-FR', { day: 'numeric', month: 'short' });
  };
  const timeAgo = (d: string) => {
    const diff = Date.now() - new Date(d).getTime();
    const days = Math.floor(diff / 86400000);
    if (days === 0) return "Aujourd'hui";
    if (days === 1) return 'Hier';
    return `Il y a ${days} jours`;
  };

  return (
    <div className="page-content">
      {/* Header */}
      <div className="header-bar">
        <div className="header-top">
          <div className="header-user">
            <div className="avatar">{user.firstName[0]}{user.lastName[0]}</div>
            <div>
              <div className="header-greeting">Bonjour,</div>
              <div className="header-name">{user.firstName} {user.lastName}</div>
            </div>
          </div>
          <Link href="/messagerie" className="notif-btn">
            <svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
              <path d="M18 8A6 6 0 0 0 6 8c0 7-3 9-3 9h18s-3-2-3-9"/>
              <path d="M13.73 21a2 2 0 0 1-3.46 0"/>
            </svg>
            <span className="notif-badge"></span>
          </Link>
        </div>
        <div className="student-card">
          <div className="student-label">Élève suivi</div>
          <div className="student-name">{data.student.firstName} {data.student.lastName} — {data.student.className}</div>
          <div className="student-school">Lycée Privé Sainte-Marie, Cocody</div>
        </div>
      </div>

      {/* Stats */}
      <div className="stats-grid">
        <div className="stat-card">
          <div className="stat-label">Moyenne générale</div>
          <div className="stat-value">{data.stats.average}</div>
          <div className="stat-sub positive">Trimestre 2</div>
        </div>
        <div className="stat-card">
          <div className="stat-label">Absences ce mois</div>
          <div className="stat-value">{data.stats.absences}</div>
          <div className="stat-sub warning">{data.stats.justified} justifiée, {data.stats.unjustified} non justifiée</div>
        </div>
        <div className="stat-card">
          <div className="stat-label">Rang en classe</div>
          <div className="stat-value">{data.stats.rank}<span style={{fontSize:14,fontWeight:400,color:'var(--text-muted)'}}>e</span> / {data.stats.classSize}</div>
        </div>
        <div className="stat-card">
          <div className="stat-label">Scolarité payée</div>
          <div className="stat-value" style={{color:'var(--orange)'}}>{data.stats.paymentPercent}%</div>
          <div className="progress-bar"><div className="progress-fill orange" style={{width:`${data.stats.paymentPercent}%`}}></div></div>
        </div>
      </div>

      {/* Recent grades */}
      <div className="section">
        <div className="section-title">Dernières notes</div>
        {data.recentGrades.map(g => (
          <Link href="/notes" key={g.id} style={{textDecoration:'none',color:'inherit'}}>
            <div className="grade-card">
              <div className="grade-info">
                <h4>{g.subject}</h4>
                <p>{g.label} — {formatDate(g.date)}</p>
              </div>
              <div className={`grade-badge ${gradeClass(g.value)}`}>{g.value}/{g.maxValue}</div>
            </div>
          </Link>
        ))}
      </div>

      {/* Notifications */}
      <div className="section">
        <div className="section-title">Notifications récentes</div>
        {data.notifications.map(n => (
          <div className="notif-card" key={n.id}>
            <div className={`notif-dot ${notifColor(n.type)}`}></div>
            <div className="notif-content">
              <h4>{n.body}</h4>
              <p>{timeAgo(n.createdAt)}</p>
            </div>
          </div>
        ))}
      </div>

      {/* Payment CTA */}
      <div style={{margin:'20px 20px 100px'}}>
        <Link href="/paiement" className="btn btn-primary" style={{textDecoration:'none',padding:16,borderRadius:12,boxShadow:'0 4px 12px rgba(245,166,35,0.3)'}}>
          Payer la scolarité via mobile money
        </Link>
      </div>

      <BottomNav role="parent" />
    </div>
  );
}
