'use client';

import { useEffect, useState } from 'react';
import { useRouter } from 'next/navigation';
import BottomNav from '@/components/BottomNav';

interface ScheduleItem { id: number; subject: string; teacher: string; room: string; startTime: string; endTime: string; }

const DAYS = ['Lun', 'Mar', 'Mer', 'Jeu', 'Ven', 'Sam'];
const COLORS = ['green', 'blue', 'orange', 'red', 'green', 'blue'];

export default function EmploiDuTempsPage() {
  const [schedules, setSchedules] = useState<ScheduleItem[]>([]);
  const [selectedDay, setSelectedDay] = useState(new Date().getDay() || 1); // 1=Monday
  const [userRole, setUserRole] = useState('parent');
  const router = useRouter();

  useEffect(() => {
    fetch('/api/auth/me').then(r => r.json()).then(me => {
      if (!me.user) { router.push('/login'); return; }
      setUserRole(me.user.role);
    });
  }, [router]);

  useEffect(() => {
    fetch(`/api/schedule?day=${selectedDay}`).then(r => r.json()).then(data => {
      setSchedules(data.schedules || []);
    });
  }, [selectedDay]);

  // Insert breaks between classes
  const withBreaks: (ScheduleItem | { type: 'break'; startTime: string; endTime: string; label: string })[] = [];
  for (let i = 0; i < schedules.length; i++) {
    withBreaks.push(schedules[i]);
    if (i < schedules.length - 1) {
      const gap = schedules[i + 1].startTime !== schedules[i].endTime;
      if (gap) {
        const label = schedules[i].endTime >= '12:00' && schedules[i].endTime < '13:30' ? 'Déjeuner' : 'Pause';
        withBreaks.push({ type: 'break', startTime: schedules[i].endTime, endTime: schedules[i + 1].startTime, label });
      }
    }
  }

  return (
    <div className="page-content">
      <div className="page-header">
        <button className="back-btn" onClick={() => router.back()}>
          <svg width="22" height="22" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2"><polyline points="15 18 9 12 15 6"/></svg>
        </button>
        <h2>Emploi du temps</h2>
      </div>

      <div className="day-tabs">
        {DAYS.map((d, i) => (
          <button key={i} className={`day-tab ${selectedDay === i + 1 ? 'active' : ''}`} onClick={() => setSelectedDay(i + 1)}>
            {d}
          </button>
        ))}
      </div>

      <div className="schedule-list">
        {withBreaks.length === 0 && (
          <div style={{textAlign:'center',padding:'40px 20px',color:'var(--text-muted)'}}>
            Pas de cours ce jour
          </div>
        )}
        {withBreaks.map((item, i) => {
          if ('type' in item) {
            return (
              <div key={`break-${i}`} className="schedule-item">
                <div className="schedule-time">
                  <div className="start">{item.startTime}</div>
                  <div className="end">{item.endTime}</div>
                </div>
                <div className="schedule-line" style={{background:'var(--border)'}}></div>
                <div className="schedule-detail">
                  <h4 style={{color:'var(--text-muted)',fontWeight:500}}>{item.label}</h4>
                  <p>{item.label === 'Déjeuner' ? 'Cantine ou extérieur' : 'Récréation'}</p>
                </div>
              </div>
            );
          }
          return (
            <div key={item.id} className="schedule-item">
              <div className="schedule-time">
                <div className="start">{item.startTime}</div>
                <div className="end">{item.endTime}</div>
              </div>
              <div className={`schedule-line ${COLORS[i % COLORS.length]}`}></div>
              <div className="schedule-detail">
                <h4>{item.subject}</h4>
                <p>{item.teacher} — {item.room}</p>
              </div>
            </div>
          );
        })}
      </div>

      <div style={{height:80}}></div>
      <BottomNav role={userRole} />
    </div>
  );
}
