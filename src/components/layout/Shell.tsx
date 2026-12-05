import { ReactNode, useEffect, useState } from 'react';
import { NavLink, Link, useLocation } from 'react-router-dom';
import s from './Layout.module.css';
import { Icon } from '../ui';
import { useAppData } from '../../state/AppDataContext';

const NAV: { to: string; label: string; icon: string; end?: boolean }[] = [
  { to: '/', label: 'Início', icon: 'overview', end: true },
  { to: '/explorer', label: 'Explorador molecular', icon: 'explorer' },
  { to: '/properties', label: 'Propriedades químicas', icon: 'properties' },
  { to: '/functional-groups', label: 'Grupos funcionais', icon: 'groups' },
  { to: '/calculator', label: 'Calculadora química', icon: 'calculator' },
  { to: '/elements', label: 'Tabela periódica', icon: 'table' },
  { to: '/knowledge', label: 'Base de conhecimento', icon: 'knowledge' },
];

export function Logo({ size = 30 }: { size?: number }) {
  // Hexágono (anel) com um nó de dados: química + código.
  return (
    <svg width={size} height={size} viewBox="0 0 32 32" aria-hidden>
      <path d="M16 3.5 26.8 9.75v12.5L16 28.5 5.2 22.25V9.75Z" fill="none" stroke="var(--purple)" strokeWidth="2" />
      <path d="M16 9.5 21.6 12.75v6.5L16 22.5l-5.6-3.25v-6.5Z" fill="var(--purple-soft)" stroke="var(--cyan)" strokeWidth="1.4" />
      <circle cx="16" cy="16" r="2.1" fill="var(--magenta)" />
    </svg>
  );
}

const COLLAPSE_KEY = 'moleculab:sidebar-collapsed';
function readCollapsed() {
  try {
    return localStorage.getItem(COLLAPSE_KEY) === '1';
  } catch {
    return false;
  }
}

function Brand() {
  return (
    <Link to="/" className={s.brand} aria-label="MOLECULAB — início" title="MOLECULAB — início">
      <Logo />
      <span className={s.brandText}>
        <span className={s.brandName}>MOLECULAB</span>
        <span className={s.brandSub}>THE BYTE LAB</span>
      </span>
    </Link>
  );
}

export function Shell({ children }: { children: ReactNode }) {
  const [open, setOpen] = useState(false);
  const [collapsed, setCollapsed] = useState(readCollapsed);
  const toggleCollapsed = () => {
    setCollapsed((c) => {
      try {
        localStorage.setItem(COLLAPSE_KEY, c ? '0' : '1');
      } catch {
        /* armazenamento indisponível: vale só nesta sessão */
      }
      return !c;
    });
  };
  const loc = useLocation();
  const { favorites } = useAppData();
  useEffect(() => setOpen(false), [loc.pathname]);
  useEffect(() => {
    if (!open) return;
    const onKey = (e: KeyboardEvent) => e.key === 'Escape' && setOpen(false);
    window.addEventListener('keydown', onKey);
    return () => window.removeEventListener('keydown', onKey);
  }, [open]);

  const link = ({ isActive }: { isActive: boolean }) => `${s.link} ${isActive ? s.active : ''}`;

  const item = (to: string, label: string, icon: string, end?: boolean, extra?: ReactNode) => (
    <NavLink key={to} to={to} end={end} className={link} title={collapsed ? label : undefined} aria-label={collapsed ? label : undefined}>
      <Icon name={icon} size={18} />
      <span className={s.linkLabel}>{label}</span>
      {extra}
    </NavLink>
  );

  return (
    <div className={`${s.shell} ${collapsed ? s.collapsed : ''}`}>
      <div className={s.topbar}>
        <Brand />
        <button className="btn btn-ghost" onClick={() => setOpen(true)} aria-label="Abrir menu" aria-expanded={open}>
          <Icon name="menu" size={20} />
        </button>
      </div>
      <div className={`${s.scrim} ${open ? s.open : ''}`} onClick={() => setOpen(false)} />
      <aside className={`${s.sidebar} ${open ? s.open : ''}`} aria-label="Navegação principal">
        <Brand />
        <nav className={s.nav}>
          {item(NAV[0].to, NAV[0].label, NAV[0].icon, NAV[0].end)}
          <div className={s.navGroup}>Ferramentas</div>
          {NAV.slice(1).map((n) => item(n.to, n.label, n.icon, n.end))}
          <div className={s.navGroup}>Seu espaço</div>
          {item('/favorites', 'Favoritos', 'favorites', false, favorites.length > 0 ? <span className={s.count}>{favorites.length}</span> : undefined)}
          {item('/settings', 'Configurações', 'settings')}
        </nav>
        <div className={s.sidebarFoot}>
          <p className={s.footText}>
            Dados: PubChem (NCBI) · RDKit · 3Dmol.js
          </p>
          <div className={s.footRow}>
            <span className={`mono ${s.version}`}>v{__APP_VERSION__}</span>
            <button type="button" className={s.collapseBtn} onClick={toggleCollapsed} aria-label={collapsed ? 'Expandir menu lateral' : 'Recolher menu lateral'} title={collapsed ? 'Expandir menu' : 'Recolher menu'} aria-pressed={collapsed}>
              <Icon name="sidebar" size={16} />
            </button>
          </div>
        </div>
      </aside>
      <main className={s.main} id="conteudo">
        {children}
      </main>
    </div>
  );
}
