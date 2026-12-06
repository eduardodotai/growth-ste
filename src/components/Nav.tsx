import { NavLink, useLocation } from 'react-router';
import { motion } from 'motion/react';
import { BookOpen, CalendarDays, ChartNoAxesColumn, Sun, Settings2, LogOut } from 'lucide-react';
import { useStudy, firstName } from '@/store/study';
import { Wordmark } from './ui';

export const NAV = [
  { to: '/', label: 'Hoje', icon: Sun },
  { to: '/plano', label: 'Plano', icon: CalendarDays },
  { to: '/leituras', label: 'Leituras', icon: BookOpen },
  { to: '/progresso', label: 'Progresso', icon: ChartNoAxesColumn },
] as const;

const isActive = (path: string, to: string) => (to === '/' ? path === '/' : path.startsWith(to));

/** Barra de abas flutuante (celular). */
export function TabBar() {
  const { pathname } = useLocation();
  return (
    <nav aria-label="Principal" className="fixed inset-x-0 z-30 flex justify-center px-4 md:hidden" style={{ bottom: 'calc(14px + env(safe-area-inset-bottom))' }}>
      <div className="vidro barra-abas flex items-center gap-1 rounded-full p-1.5">
        {NAV.map(({ to, label, icon: Icon }) => {
          const on = isActive(pathname, to);
          return (
            <NavLink key={to} to={to} aria-current={on ? 'page' : undefined} className="relative flex min-h-12 items-center gap-2 rounded-full px-4 text-[14px] font-semibold transition-colors" style={{ color: on ? '#17161B' : '#B9B4C7' }}>
              {on && <motion.span layoutId="tab-pill" className="absolute inset-0 rounded-full" style={{ background: '#C8BCF4' }} transition={{ type: 'spring', bounce: 0.15, duration: 0.4 }} />}
              <Icon size={19} className="relative" strokeWidth={2.2} />
              <span className={`relative ${on ? '' : 'sr-only'}`}>{label}</span>
            </NavLink>
          );
        })}
      </div>
    </nav>
  );
}

/** Barra lateral preta (tablet e computador), como a da referência. */
export function SideNav() {
  const { pathname } = useLocation();
  const name = useStudy((s) => s.name);
  const signOut = useStudy((s) => s.signOut);
  return (
    <nav aria-label="Principal" className="sticky top-4 hidden h-[calc(100dvh-32px)] w-[84px] shrink-0 flex-col items-center gap-2 rounded-[30px] py-5 md:flex lg:w-[220px] lg:items-stretch lg:px-3" style={{ background: 'var(--palco)' }}>
      <div className="mb-6 flex items-center justify-center lg:justify-start lg:px-3"><Wordmark light className="text-[26px]" /></div>
      {NAV.map(({ to, label, icon: Icon }) => {
        const on = isActive(pathname, to);
        return (
          <NavLink key={to} to={to} aria-current={on ? 'page' : undefined} title={label} className="relative flex h-12 w-12 items-center justify-center gap-3 rounded-full text-[15px] font-semibold lg:h-12 lg:w-auto lg:justify-start lg:px-4" style={{ color: on ? '#17161B' : '#B9B4C7' }}>
            {on && <motion.span layoutId="side-pill" className="absolute inset-0 rounded-full" style={{ background: '#C8BCF4' }} transition={{ type: 'spring', bounce: 0.15, duration: 0.4 }} />}
            <Icon size={20} className="relative" strokeWidth={2.2} />
            <span className="relative hidden lg:inline">{label}</span>
          </NavLink>
        );
      })}
      <div className="mt-auto grid gap-2">
        <NavLink to="/ajustes" title="Ajustes" aria-current={pathname.startsWith('/ajustes') ? 'page' : undefined} className="relative flex h-12 w-12 items-center justify-center gap-3 rounded-full text-[15px] font-semibold lg:w-auto lg:justify-start lg:px-4" style={{ color: pathname.startsWith('/ajustes') ? '#17161B' : '#B9B4C7' }}>
          {pathname.startsWith('/ajustes') && <motion.span layoutId="side-pill" className="absolute inset-0 rounded-full" style={{ background: '#C8BCF4' }} />}
          <Settings2 size={20} className="relative" />
          <span className="relative hidden lg:inline">Ajustes{name ? ' · ' + firstName(name) : ''}</span>
        </NavLink>
        <button type="button" onClick={() => void signOut()} title="Sair" className="flex h-12 w-12 items-center justify-center gap-3 rounded-full text-[15px] font-semibold transition-colors hover:text-white lg:w-auto lg:justify-start lg:px-4" style={{ color: '#8E899C' }}>
          <LogOut size={20} /><span className="hidden lg:inline">Sair</span>
        </button>
      </div>
    </nav>
  );
}

/** Avatar com a inicial, leva aos ajustes (celular). */
export function Avatar() {
  const name = useStudy((s) => s.name);
  const ch = (firstName(name)[0] || '·').toUpperCase();
  return (
    <NavLink to="/ajustes" aria-label="Ajustes e conta" className="grid h-11 w-11 shrink-0 place-items-center rounded-full text-[16px] font-bold md:hidden" style={{ background: 'linear-gradient(140deg, #D9CCFA, #F6CDE6 55%, #C9D8FA)', color: '#17161B' }}>
      {ch}
    </NavLink>
  );
}
