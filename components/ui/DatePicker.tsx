'use client';

import { useState, useRef, useEffect } from 'react';

// ── Shared styles ─────────────────────────────────────────────────────────────

const DAYS = ['Mo', 'Tu', 'We', 'Th', 'Fr', 'Sa', 'Su'];
const MONTHS = ['January', 'February', 'March', 'April', 'May', 'June',
  'July', 'August', 'September', 'October', 'November', 'December'];
const MONTHS_SHORT = ['Jan', 'Feb', 'Mar', 'Apr', 'May', 'Jun',
  'Jul', 'Aug', 'Sep', 'Oct', 'Nov', 'Dec'];

function today() {
  const d = new Date();
  return { y: d.getFullYear(), m: d.getMonth(), d: d.getDate() };
}

function parseDate(val: string): { y: number; m: number; d: number } | null {
  if (!val) return null;
  const parts = val.split('-').map(Number);
  if (parts.length !== 3 || parts.some(isNaN)) return null;
  return { y: parts[0], m: parts[1] - 1, d: parts[2] };
}

function formatDisplay(val: string): string {
  const p = parseDate(val);
  if (!p) return '';
  return `${p.d} ${MONTHS_SHORT[p.m]} ${p.y}`;
}

function formatMonthDisplay(val: string): string {
  if (!val) return '';
  const [y, m] = val.split('-').map(Number);
  if (!y || !m) return '';
  return `${MONTHS_SHORT[m - 1]} ${y}`;
}

// ── Calendar popup ────────────────────────────────────────────────────────────

type NavLevel = 'days' | 'months' | 'years' | 'ranges';

function CalendarPopup({
  value,
  onChange,
  onClose,
}: {
  value: string;
  onChange: (v: string) => void;
  onClose: () => void;
}) {
  const sel = parseDate(value);
  const t = today();
  const initY = sel?.y ?? t.y;
  const initM = sel?.m ?? t.m;

  const [viewY, setViewY] = useState(initY);
  const [viewM, setViewM] = useState(initM);
  const [navLevel, setNavLevel] = useState<NavLevel>('days');
  const [decadeStart, setDecadeStart] = useState(() => Math.floor(initY / 10) * 10);

  function cbStart() { return Math.floor(decadeStart / 120) * 120; }

  function daysInMonth(y: number, m: number) {
    return new Date(y, m + 1, 0).getDate();
  }

  // ISO week: 0=Mon … 6=Sun
  function dayOfWeekISO(y: number, m: number, d: number) {
    const dow = new Date(y, m, d).getDay(); // 0=Sun
    return dow === 0 ? 6 : dow - 1;
  }

  const firstDow = dayOfWeekISO(viewY, viewM, 1);
  const dim = daysInMonth(viewY, viewM);
  const prevDim = daysInMonth(viewY, viewM === 0 ? 11 : viewM - 1);

  // Build grid: 42 cells
  const cells: { d: number; y: number; m: number; outside: boolean }[] = [];
  for (let i = 0; i < firstDow; i++) {
    const d = prevDim - firstDow + i + 1;
    const prevM = viewM === 0 ? 11 : viewM - 1;
    const prevY = viewM === 0 ? viewY - 1 : viewY;
    cells.push({ d, y: prevY, m: prevM, outside: true });
  }
  for (let d = 1; d <= dim; d++) cells.push({ d, y: viewY, m: viewM, outside: false });
  const remaining = 42 - cells.length;
  for (let d = 1; d <= remaining; d++) {
    const nextM = viewM === 11 ? 0 : viewM + 1;
    const nextY = viewM === 11 ? viewY + 1 : viewY;
    cells.push({ d, y: nextY, m: nextM, outside: true });
  }

  function prev() {
    if (navLevel === 'days') {
      if (viewM === 0) { setViewM(11); setViewY(viewY - 1); }
      else setViewM(viewM - 1);
    } else if (navLevel === 'months') {
      setViewY(y => y - 1);
    } else if (navLevel === 'years') {
      setDecadeStart(d => d - 10);
    } else {
      setDecadeStart(d => d - 120);
    }
  }
  function next() {
    if (navLevel === 'days') {
      if (viewM === 11) { setViewM(0); setViewY(viewY + 1); }
      else setViewM(viewM + 1);
    } else if (navLevel === 'months') {
      setViewY(y => y + 1);
    } else if (navLevel === 'years') {
      setDecadeStart(d => d + 10);
    } else {
      setDecadeStart(d => d + 120);
    }
  }
  function pick(c: typeof cells[0]) {
    const mm = String(c.m + 1).padStart(2, '0');
    const dd = String(c.d).padStart(2, '0');
    onChange(`${c.y}-${mm}-${dd}`);
    onClose();
  }
  function drillUp() {
    if (navLevel === 'days') setNavLevel('months');
    else if (navLevel === 'months') { setDecadeStart(Math.floor(viewY / 10) * 10); setNavLevel('years'); }
    else if (navLevel === 'years') setNavLevel('ranges');
  }

  const choiceBtn: React.CSSProperties = {
    padding: '9px 0', borderRadius: 8, border: 'none', cursor: 'pointer',
    textAlign: 'center', font: '400 13px var(--font-space-grotesk, system-ui)',
    backgroundColor: 'var(--bg-sunken)', color: 'var(--fg-primary)', transition: 'background 0.1s',
  };

  return (
    <div style={{
      background: 'var(--bg-surface)',
      border: '1px solid var(--border)',
      borderRadius: 14,
      padding: '16px 14px 14px',
      boxShadow: '0 8px 32px rgba(0,0,0,0.14)',
      userSelect: 'none',
      width: 290,
    }}>
      {/* Header */}
      <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', marginBottom: 10 }}>
        <button type="button" onClick={prev} style={navBtn}>{'‹'}</button>
        <button
          type="button"
          onClick={navLevel !== 'ranges' ? drillUp : undefined}
          style={{
            font: '600 15px var(--font-space-grotesk, system-ui)',
            color: 'var(--fg-primary)',
            backgroundColor: 'transparent',
            border: 'none',
            cursor: navLevel !== 'ranges' ? 'pointer' : 'default',
            padding: '4px 8px',
            borderRadius: 6,
          }}
        >
          {navLevel === 'days' && <>{MONTHS[viewM]} <span style={{ color: 'var(--accent)' }}>{viewY}</span></>}
          {navLevel === 'months' && <span style={{ color: 'var(--accent)' }}>{viewY}</span>}
          {navLevel === 'years' && <span style={{ color: 'var(--accent)' }}>{decadeStart}–{decadeStart + 9}</span>}
          {navLevel === 'ranges' && <span style={{ color: 'var(--accent)' }}>{cbStart()}–{cbStart() + 119}</span>}
        </button>
        <button type="button" onClick={next} style={navBtn}>{'›'}</button>
      </div>

      {/* Breadcrumb — shown when drilling up from days */}
      {navLevel !== 'days' && (
        <div style={{ display: 'flex', alignItems: 'center', gap: 4, fontSize: 11, color: 'var(--fg-muted)', marginBottom: 10, paddingBottom: 10, borderBottom: '1px solid var(--border)', flexWrap: 'wrap' }}>
          <span style={{ color: 'var(--accent)', cursor: 'pointer' }} onClick={() => setNavLevel('days')}>
            {MONTHS_SHORT[viewM]} {viewY}
          </span>
          {(navLevel === 'years' || navLevel === 'ranges') && (
            <><span>›</span><span style={{ color: 'var(--accent)', cursor: 'pointer' }} onClick={() => setNavLevel('months')}>{viewY}</span></>
          )}
          {navLevel === 'ranges' && (
            <><span>›</span><span style={{ color: 'var(--accent)', cursor: 'pointer' }} onClick={() => setNavLevel('years')}>{decadeStart}–{decadeStart + 9}</span></>
          )}
          <span>›</span>
          <span>{navLevel.charAt(0).toUpperCase() + navLevel.slice(1)}</span>
        </div>
      )}

      {/* Day headers — days level only */}
      {navLevel === 'days' && (
        <div style={{ display: 'grid', gridTemplateColumns: 'repeat(7, 1fr)', marginBottom: 4 }}>
          {DAYS.map(d => (
            <div key={d} style={{ textAlign: 'center', font: '500 11px var(--font-space-grotesk, system-ui)', color: 'var(--fg-muted)', padding: '2px 0 6px' }}>{d}</div>
          ))}
        </div>
      )}

      {/* Date grid — days level */}
      {navLevel === 'days' && (
        <div style={{ display: 'grid', gridTemplateColumns: 'repeat(7, 1fr)', gap: 1 }}>
          {cells.map((c, i) => {
            const isSelected = !c.outside && sel && sel.y === c.y && sel.m === c.m && sel.d === c.d;
            const isToday = !c.outside && c.y === t.y && c.m === t.m && c.d === t.d;
            return (
              <button
                key={i}
                type="button"
                onClick={() => pick(c)}
                style={{
                  width: '100%', aspectRatio: '1', borderRadius: '50%', border: 'none',
                  cursor: 'pointer', display: 'flex', alignItems: 'center', justifyContent: 'center',
                  font: `${isSelected || isToday ? 600 : 400} 13px var(--font-space-grotesk, system-ui)`,
                  background: isSelected ? 'var(--accent)' : isToday ? 'rgba(37,99,235,0.12)' : 'transparent',
                  color: isSelected ? '#fff' : c.outside ? 'var(--fg-muted)' : isToday ? 'var(--accent)' : 'var(--fg-primary)',
                  opacity: c.outside ? 0.4 : 1,
                  transition: 'background 0.1s',
                }}
              >
                {c.d}
              </button>
            );
          })}
        </div>
      )}

      {/* Month grid — months level */}
      {navLevel === 'months' && (
        <div style={{ display: 'grid', gridTemplateColumns: 'repeat(3, 1fr)', gap: 6 }}>
          {MONTHS_SHORT.map((name, i) => {
            const isSelected = !!(sel && sel.y === viewY && sel.m === i);
            const isCurrent = i === t.m && viewY === t.y;
            return (
              <button
                key={name}
                type="button"
                onClick={() => { setViewM(i); setNavLevel('days'); }}
                style={{
                  ...choiceBtn,
                  fontWeight: isSelected ? 700 : 400,
                  backgroundColor: isSelected ? 'var(--accent)' : isCurrent ? 'rgba(37,99,235,0.1)' : 'var(--bg-sunken)',
                  color: isSelected ? '#fff' : isCurrent ? 'var(--accent)' : 'var(--fg-primary)',
                }}
              >
                {name}
              </button>
            );
          })}
        </div>
      )}

      {/* Year grid — years level */}
      {navLevel === 'years' && (
        <div style={{ display: 'grid', gridTemplateColumns: 'repeat(2, 1fr)', gap: 6 }}>
          {Array.from({ length: 10 }, (_, i) => decadeStart + i).map(y => {
            const isSelected = sel?.y === y;
            const isCurrent = y === t.y;
            const isView = y === viewY && !isSelected;
            return (
              <button
                key={y}
                type="button"
                onClick={() => { setViewY(y); setDecadeStart(Math.floor(y / 10) * 10); setNavLevel('months'); }}
                style={{
                  ...choiceBtn,
                  fontWeight: isSelected ? 700 : 400,
                  border: isView ? '1px solid var(--accent)' : 'none',
                  backgroundColor: isSelected ? 'var(--accent)' : isCurrent ? 'rgba(37,99,235,0.1)' : 'var(--bg-sunken)',
                  color: isSelected ? '#fff' : isCurrent ? 'var(--accent)' : 'var(--fg-primary)',
                }}
              >
                {y}
              </button>
            );
          })}
        </div>
      )}

      {/* Decade range grid — ranges level */}
      {navLevel === 'ranges' && (
        <div style={{ display: 'grid', gridTemplateColumns: 'repeat(3, 1fr)', gap: 6 }}>
          {Array.from({ length: 12 }, (_, i) => cbStart() + i * 10).map(ds => {
            const isCurrent = decadeStart === ds;
            const isToday = t.y >= ds && t.y < ds + 10;
            return (
              <button
                key={ds}
                type="button"
                onClick={() => { setDecadeStart(ds); setNavLevel('years'); }}
                style={{
                  ...choiceBtn,
                  fontSize: 12,
                  fontWeight: isCurrent ? 700 : 400,
                  padding: '9px 4px',
                  backgroundColor: isCurrent ? 'var(--accent)' : isToday ? 'rgba(37,99,235,0.1)' : 'var(--bg-sunken)',
                  color: isCurrent ? '#fff' : isToday ? 'var(--accent)' : 'var(--fg-primary)',
                }}
              >
                {ds}–{ds + 9}
              </button>
            );
          })}
        </div>
      )}
    </div>
  );
}

// ── MonthPicker popup ─────────────────────────────────────────────────────────

function MonthPopup({
  value,
  onChange,
  onClose,
}: {
  value: string;
  onChange: (v: string) => void;
  onClose: () => void;
}) {
  const t = today();
  const selParts = value ? value.split('-').map(Number) : null;
  const [viewY, setViewY] = useState(selParts?.[0] ?? t.y);
  const selY = selParts?.[0];
  const selMIdx = selParts ? selParts[1] - 1 : null;

  function pick(mIdx: number) {
    const mm = String(mIdx + 1).padStart(2, '0');
    onChange(`${viewY}-${mm}`);
    onClose();
  }

  return (
    <div style={{
      background: 'var(--bg-surface)',
      border: '1px solid var(--border)',
      borderRadius: 14,
      padding: '16px 14px',
      boxShadow: '0 8px 32px rgba(0,0,0,0.14)',
      userSelect: 'none',
      width: 240,
    }}>
      {/* Year navigation */}
      <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', marginBottom: 14 }}>
        <button type="button" onClick={() => setViewY(y => y - 1)} style={navBtn}>{'‹'}</button>
        <span style={{ font: '600 15px var(--font-space-grotesk, system-ui)', color: 'var(--fg-primary)' }}>
          <span style={{ color: 'var(--accent)' }}>{viewY}</span>
        </span>
        <button type="button" onClick={() => setViewY(y => y + 1)} style={navBtn}>{'›'}</button>
      </div>

      <div style={{ display: 'grid', gridTemplateColumns: 'repeat(3, 1fr)', gap: 6 }}>
        {MONTHS_SHORT.map((name, i) => {
          const isSelected = selY === viewY && selMIdx === i;
          const isCurrent = i === t.m && viewY === t.y;
          return (
            <button
              key={name}
              type="button"
              onClick={() => pick(i)}
              style={{
                padding: '9px 0', borderRadius: 8, border: 'none',
                cursor: 'pointer', textAlign: 'center',
                font: `${isSelected ? 700 : 400} 13px var(--font-space-grotesk, system-ui)`,
                background: isSelected ? 'var(--accent)' : isCurrent ? 'rgba(37,99,235,0.1)' : 'var(--bg-sunken)',
                color: isSelected ? '#fff' : isCurrent ? 'var(--accent)' : 'var(--fg-primary)',
                transition: 'background 0.1s',
              }}
            >
              {name}
            </button>
          );
        })}
      </div>
    </div>
  );
}

// ── Nav button style ──────────────────────────────────────────────────────────

const navBtn: React.CSSProperties = {
  width: 30, height: 30, borderRadius: '50%', border: '1px solid var(--border)',
  background: 'var(--bg-sunken)', cursor: 'pointer', display: 'flex',
  alignItems: 'center', justifyContent: 'center',
  font: '600 18px system-ui', color: 'var(--fg-secondary)', lineHeight: 1,
};

// ── Wrapper component (trigger + dropdown) ────────────────────────────────────

interface PickerProps {
  value: string;
  onChange: (v: string) => void;
  placeholder?: string;
  disabled?: boolean;
  style?: React.CSSProperties;
}

export function DatePicker({ value, onChange, placeholder = 'Select date', disabled, style }: PickerProps) {
  const [open, setOpen] = useState(false);
  const ref = useRef<HTMLDivElement>(null);

  useEffect(() => {
    if (!open) return;
    function handler(e: MouseEvent) {
      if (ref.current && !ref.current.contains(e.target as Node)) setOpen(false);
    }
    document.addEventListener('mousedown', handler);
    return () => document.removeEventListener('mousedown', handler);
  }, [open]);

  return (
    <div ref={ref} style={{ position: 'relative', display: 'inline-block', width: '100%', ...style }}>
      <button
        type="button"
        disabled={disabled}
        onClick={() => !disabled && setOpen(o => !o)}
        style={{
          width: '100%', padding: '8px 12px', borderRadius: 6, textAlign: 'left',
          border: '1px solid var(--border)', background: disabled ? 'var(--bg-sunken)' : 'var(--bg-sunken)',
          color: value ? 'var(--fg-primary)' : 'var(--fg-muted)',
          font: 'var(--t-body)', cursor: disabled ? 'not-allowed' : 'pointer',
          display: 'flex', alignItems: 'center', justifyContent: 'space-between', gap: 8,
          opacity: disabled ? 0.6 : 1,
        }}
      >
        <span>{value ? formatDisplay(value) : placeholder}</span>
        <span style={{ color: 'var(--fg-muted)', fontSize: 14 }}>📅</span>
      </button>
      {open && (
        <div style={{ position: 'absolute', top: 'calc(100% + 4px)', left: 0, zIndex: 1000 }}>
          <CalendarPopup value={value} onChange={onChange} onClose={() => setOpen(false)} />
        </div>
      )}
    </div>
  );
}

export function MonthPicker({ value, onChange, placeholder = 'Select month', disabled, style }: PickerProps) {
  const [open, setOpen] = useState(false);
  const ref = useRef<HTMLDivElement>(null);

  useEffect(() => {
    if (!open) return;
    function handler(e: MouseEvent) {
      if (ref.current && !ref.current.contains(e.target as Node)) setOpen(false);
    }
    document.addEventListener('mousedown', handler);
    return () => document.removeEventListener('mousedown', handler);
  }, [open]);

  return (
    <div ref={ref} style={{ position: 'relative', display: 'inline-block', width: '100%', ...style }}>
      <button
        type="button"
        disabled={disabled}
        onClick={() => !disabled && setOpen(o => !o)}
        style={{
          width: '100%', padding: '8px 12px', borderRadius: 6, textAlign: 'left',
          border: '1px solid var(--border)', background: 'var(--bg-sunken)',
          color: value ? 'var(--fg-primary)' : 'var(--fg-muted)',
          font: 'var(--t-body)', cursor: disabled ? 'not-allowed' : 'pointer',
          display: 'flex', alignItems: 'center', justifyContent: 'space-between', gap: 8,
          opacity: disabled ? 0.6 : 1,
        }}
      >
        <span>{value ? formatMonthDisplay(value) : placeholder}</span>
        <span style={{ color: 'var(--fg-muted)', fontSize: 14 }}>📅</span>
      </button>
      {open && (
        <div style={{ position: 'absolute', top: 'calc(100% + 4px)', left: 0, zIndex: 1000 }}>
          <MonthPopup value={value} onChange={onChange} onClose={() => setOpen(false)} />
        </div>
      )}
    </div>
  );
}
