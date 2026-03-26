'use client';

import { useEffect, useState } from 'react';
import { useRouter } from 'next/navigation';
import BottomNav from '@/components/BottomNav';

interface ClassInfo { id: number; name: string; subject: string; }
interface StudentInfo { id: number; matricule: string; firstName: string; lastName: string; initials: string; status: string; }

export default function EnseignantPage() {
  const [user, setUser] = useState<{ firstName: string; lastName: string } | null>(null);
  const [classes, setClasses] = useState<ClassInfo[]>([]);
  const [selectedClass, setSelectedClass] = useState<ClassInfo | null>(null);
  const [students, setStudents] = useState<StudentInfo[]>([]);
  const [tab, setTab] = useState<'absences' | 'notes'>('absences');
  const [gradeValues, setGradeValues] = useState<Record<number, number>>({});
  const [saving, setSaving] = useState(false);
  const router = useRouter();

  useEffect(() => {
    Promise.all([
      fetch('/api/auth/me').then(r => r.json()),
      fetch('/api/attendance').then(r => r.json()),
    ]).then(([me, att]) => {
      if (!me.user) { router.push('/login'); return; }
      setUser(me.user);
      setClasses(att.classes || []);
      if (att.classes?.length > 0) setSelectedClass(att.classes[0]);
    });
  }, [router]);

  useEffect(() => {
    if (!selectedClass) return;
    fetch(`/api/attendance?classId=${selectedClass.id}`).then(r => r.json()).then(data => {
      setStudents(data.students || []);
      const initGrades: Record<number, number> = {};
      (data.students || []).forEach((s: StudentInfo) => { initGrades[s.id] = 0; });
      setGradeValues(initGrades);
    });
  }, [selectedClass]);

  function toggleStatus(studentId: number, status: string) {
    setStudents(prev => prev.map(s => s.id === studentId ? { ...s, status } : s));
  }

  async function saveAttendance() {
    setSaving(true);
    await fetch('/api/attendance', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({
        records: students.map(s => ({ studentId: s.id, status: s.status })),
        subject: selectedClass?.subject,
      }),
    });
    setSaving(false);
    alert('Appel enregistré ! Les parents des absents seront notifiés via WhatsApp.');
  }

  async function saveGrades() {
    setSaving(true);
    const grades = Object.entries(gradeValues)
      .filter(([, v]) => v > 0)
      .map(([studentId, value]) => ({
        studentId: parseInt(studentId),
        subjectId: 1, // Would need real subject ID
        value,
        type: 'DS',
        label: 'Devoir surveillé',
        date: new Date().toISOString(),
      }));
    await fetch('/api/grades', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ grades }),
    });
    setSaving(false);
    alert('Notes enregistrées ! Les parents seront notifiés.');
  }

  if (!user) return <div className="loading">Chargement...</div>;

  const today = new Date().toLocaleDateString('fr-FR', { day: 'numeric', month: 'long' });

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
        </div>
        <div className="student-card">
          <div className="student-label">Enseignant — {selectedClass?.subject || 'Mathématiques'}</div>
          <div className="student-name">Lycée Privé Sainte-Marie</div>
          <div className="student-school">{classes.length} classes assignées</div>
        </div>
      </div>

      <div className="tab-bar">
        <button className={`tab-item ${tab === 'absences' ? 'active' : ''}`} onClick={() => setTab('absences')}>Absences</button>
        <button className={`tab-item ${tab === 'notes' ? 'active' : ''}`} onClick={() => setTab('notes')}>Saisie notes</button>
      </div>

      <div className="class-selector">
        {classes.map(c => (
          <button key={c.id} className={`class-pill ${selectedClass?.id === c.id ? 'active' : ''}`} onClick={() => setSelectedClass(c)}>
            {c.name}
          </button>
        ))}
      </div>

      {tab === 'absences' && (
        <div className="section">
          <div className="section-title">Appel du jour — {today}</div>
          <div className="list-card">
            {students.map(s => (
              <div key={s.id} className="student-row">
                <div className="student-info">
                  <div className="avatar avatar-sm">{s.initials}</div>
                  <div>
                    <div className="name">{s.lastName} {s.firstName}</div>
                    <div className="matricule">{s.matricule}</div>
                  </div>
                </div>
                <div className="attendance-toggle">
                  <button className={`toggle-btn present ${s.status === 'present' ? 'active' : ''}`} onClick={() => toggleStatus(s.id, 'present')}>&#10003;</button>
                  <button className={`toggle-btn absent ${s.status === 'absent' ? 'active' : ''}`} onClick={() => toggleStatus(s.id, 'absent')}>&#10007;</button>
                  <button className={`toggle-btn late ${s.status === 'late' ? 'active' : ''}`} onClick={() => toggleStatus(s.id, 'late')}>R</button>
                </div>
              </div>
            ))}
          </div>
          <div style={{marginTop:16}}>
            <button className="btn btn-green" onClick={saveAttendance} disabled={saving}>
              {saving ? 'Enregistrement...' : "Valider l'appel"}
            </button>
          </div>
        </div>
      )}

      {tab === 'notes' && (
        <div className="section">
          <div className="section-title">Saisie des notes</div>
          <div className="list-card">
            {students.map(s => (
              <div key={s.id} className="grade-input-row">
                <div className="student-info">
                  <div className="avatar avatar-sm">{s.initials}</div>
                  <div><div className="name">{s.lastName} {s.firstName}</div></div>
                </div>
                <input
                  type="number"
                  className="grade-input"
                  placeholder="/20"
                  min={0}
                  max={20}
                  value={gradeValues[s.id] || ''}
                  onChange={e => setGradeValues(prev => ({ ...prev, [s.id]: parseFloat(e.target.value) || 0 }))}
                />
              </div>
            ))}
          </div>
          <div style={{marginTop:16}}>
            <button className="btn btn-green" onClick={saveGrades} disabled={saving}>
              {saving ? 'Enregistrement...' : 'Enregistrer les notes'}
            </button>
          </div>
        </div>
      )}

      <BottomNav role="enseignant" />
    </div>
  );
}
