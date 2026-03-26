'use client';

import Link from 'next/link';
import { usePathname } from 'next/navigation';

interface NavItem {
  href: string;
  label: string;
  icon: string;
}

const parentNav: NavItem[] = [
  { href: '/parent', label: 'Accueil', icon: 'home' },
  { href: '/notes', label: 'Notes', icon: 'file' },
  { href: '/emploi-du-temps', label: 'Emploi du temps', icon: 'calendar' },
  { href: '/messagerie', label: 'Messages', icon: 'message' },
];

const directionNav: NavItem[] = [
  { href: '/direction', label: 'Accueil', icon: 'home' },
  { href: '/enseignant', label: 'Enseignants', icon: 'users' },
  { href: '/messagerie', label: 'Messages', icon: 'message' },
];

const teacherNav: NavItem[] = [
  { href: '/enseignant', label: 'Accueil', icon: 'home' },
  { href: '/emploi-du-temps', label: 'Planning', icon: 'calendar' },
  { href: '/messagerie', label: 'Messages', icon: 'message' },
];

function Icon({ name, active }: { name: string; active: boolean }) {
  const stroke = active ? 'currentColor' : 'currentColor';
  const fill = active ? 'currentColor' : 'none';

  switch (name) {
    case 'home':
      return active
        ? <svg viewBox="0 0 24 24" fill={fill}><path d="M10 20v-6h4v6h5v-8h3L12 3 2 12h3v8z"/></svg>
        : <svg viewBox="0 0 24 24" fill="none" stroke={stroke} strokeWidth="2"><path d="M3 9l9-7 9 7v11a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2z"/><polyline points="9 22 9 12 15 12 15 22"/></svg>;
    case 'file':
      return <svg viewBox="0 0 24 24" fill={active ? fill : 'none'} stroke={active ? 'none' : stroke} strokeWidth="2"><path d="M14 2H6a2 2 0 0 0-2 2v16a2 2 0 0 0 2 2h12a2 2 0 0 0 2-2V8z"/><polyline points="14 2 14 8 20 8" stroke={active ? 'white' : stroke}/><line x1="16" y1="13" x2="8" y2="13" stroke={active ? 'white' : stroke}/><line x1="16" y1="17" x2="8" y2="17" stroke={active ? 'white' : stroke}/></svg>;
    case 'calendar':
      return <svg viewBox="0 0 24 24" fill={active ? fill : 'none'} stroke={active ? 'white' : stroke} strokeWidth="2"><rect x="3" y="4" width="18" height="18" rx="2" ry="2"/><line x1="16" y1="2" x2="16" y2="6"/><line x1="8" y1="2" x2="8" y2="6"/><line x1="3" y1="10" x2="21" y2="10"/></svg>;
    case 'message':
      return <svg viewBox="0 0 24 24" fill={active ? fill : 'none'} stroke={active ? 'none' : stroke} strokeWidth="2"><path d="M21 15a2 2 0 0 1-2 2H7l-4 4V5a2 2 0 0 1 2-2h14a2 2 0 0 1 2 2z"/></svg>;
    case 'users':
      return <svg viewBox="0 0 24 24" fill="none" stroke={stroke} strokeWidth="2"><path d="M17 21v-2a4 4 0 0 0-4-4H5a4 4 0 0 0-4 4v2"/><circle cx="9" cy="7" r="4"/><path d="M23 21v-2a4 4 0 0 0-3-3.87"/><path d="M16 3.13a4 4 0 0 1 0 7.75"/></svg>;
    default:
      return null;
  }
}

export default function BottomNav({ role = 'parent' }: { role?: string }) {
  const pathname = usePathname();
  const items = role === 'direction' ? directionNav : role === 'enseignant' ? teacherNav : parentNav;

  return (
    <nav className="bottom-nav">
      {items.map(item => {
        const active = pathname === item.href;
        return (
          <Link key={item.href} href={item.href} className={`nav-item ${active ? 'active' : ''}`}>
            <Icon name={item.icon} active={active} />
            {item.label}
          </Link>
        );
      })}
    </nav>
  );
}
