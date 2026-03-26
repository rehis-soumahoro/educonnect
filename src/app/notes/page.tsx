'use client';

import { useEffect, useState } from 'react';
import { useRouter } from 'next/navigation';
import BottomNav from '@/components/BottomNav';

interface SubjectGrades {
  subjectName: string; coefficient: number; teacher: string;
  grades: { value: number; type: string; label: string; date: string }[];
  average: number;
}

export default function NotesPage() {
  const [subjects, setSubjects] = useState<SubjectGrades[]>([]);
  const [generalAverage, setGeneralAverage] = useState(0);
  const [trimester, setTrimester] = useState(2);
  const [loading, setLoading] = useState(true);
  const router = useRouter();

  useEffect(() => {
    fetch(`/api/grades?trimester=${trimester}`).then(r => r.json()).then(data => {
      if (data.error) { router.push('/login'); return; }
      setSubjects(data.subjects || []);
      setGeneralAverage(data.generalAverage || 0);
      setLoading(false);
    });
  }, [trimester, router]);

  const gradeClass = (v: number) => v >= 14 ? 'good' : v >= 10 ? 'average' : 'poor';
  const formatDate = (d: string) => new Date(d).toLocaleDateString('fr-FR', { day: 'numeric', month: 'short' });

  if (loading) return <div className="loading">Chargement...</div>;

  return (
    <div className="page-content">
      <div className="page-header">
        <button className="back-btn" onClick={() => router.back()}>
          <svg width="22" height="22" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2"><polyline points="15 18 9 12 15 6"/></svg>
        </button>
        <h2>Relevé de notes</h2>
      </div>

      <div style={{background:'var(--green-light)',padding:'14px 20px',display:'flex',alignItems:'center',gap:12}}>
        <div style={{marginLeft:'auto',textAlign:'right'}}>
          <div style={{fontSize:22,fontWeight:700,color:'var(--green-dark)'}}>{generalAverage}</div>
          <div style={{fontSize:11,color:'var(--text-muted)'}}>Moyenne générale</div>
        </div>
      </div>

      <div className="class-selector">
        {[1, 2, 3].map(t => (
          <button key={t} className={`class-pill ${trimester === t ? 'active' : ''}`} onClick={() => setTrimester(t)}>
            Trimestre {t}
          </button>
        ))}
      </div>

      <div className="section">
        <div className="section-title">Notes par matière</div>
        {subjects.map(s => (
          <div key={s.subjectName} className="list-card" style={{marginBottom:12}}>
            <div style={{padding:'14px 16px',borderBottom:'1px solid var(--border)',display:'flex',justifyContent:'space-between',alignItems:'center'}}>
              <div>
                <div style={{fontSize:14,fontWeight:600}}>{s.subjectName}</div>
                <div style={{fontSize:11,color:'var(--text-muted)'}}>Coeff. {s.coefficient}{s.teacher ? ` — ${s.teacher}` : ''}</div>
              </div>
              <div className={`grade-badge ${gradeClass(s.average)}`}>{s.average}</div>
            </div>
            <div style={{padding:'10px 16px',fontSize:12,color:'var(--text-secondary)',display:'flex',flexDirection:'column',gap:6}}>
              {s.grades.map((g, i) => (
                <div key={i} style={{display:'flex',justifyContent:'space-between'}}>
                  <span>{g.label} — {formatDate(g.date)}</span>
                  <span style={{fontWeight:600}}>{g.value}/20</span>
                </div>
              ))}
            </div>
          </div>
        ))}
      </div>

      <div className="section mb-80">
        <button className="btn btn-green" onClick={() => alert('Téléchargement du bulletin en PDF...')}>
          <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2"><path d="M21 15v4a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2v-4"/><polyline points="7 10 12 15 17 10"/><line x1="12" y1="15" x2="12" y2="3"/></svg>
          Télécharger le bulletin (PDF)
        </button>
      </div>

      <BottomNav role="parent" />
    </div>
  );
}
