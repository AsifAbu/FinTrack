'use client';

import Link from 'next/link';
import { usePathname, useRouter } from 'next/navigation';
import { useState } from 'react';
import { useGlobalModals } from '@/components/ui/GlobalModalsContext';

function LogoutIcon() {
  // Material Design logout icon paths
  return (
    <svg width="22" height="22" viewBox="0 0 24 24" fill="currentColor" aria-hidden="true">
      <path d="M5 5h7V3H5c-1.1 0-2 .9-2 2v14c0 1.1.9 2 2 2h7v-2H5V5z"/>
      <path d="M21 12l-4-4v3H9v2h8v3l4-4z"/>
    </svg>
  );
}

const mainTabs = [
  { href: '/', label: 'Dashboard', icon: '🏠' },
  { href: '/transactions', label: 'Transactions', icon: '💸' },
  { href: '/fixed-expenses', label: 'Fixed', icon: '📋' },
];

const moreItems = [
  { href: '/income', label: 'Income', icon: '💵' },
  { href: '/savings', label: 'Bank & Wallet', icon: '🏦' },
  { href: '/loans', label: 'Loans', icon: '🤝' },
  { href: '/tax', label: 'Tax', icon: '📊' },
  { href: '/history', label: 'History', icon: '📈' },
  { href: '/settings', label: 'Settings', icon: '⚙' },
  { href: '/profile', label: 'My Profile', icon: '👤' },
];

export function BottomTabBar() {
  const pathname = usePathname();
  const router = useRouter();
  const [moreOpen, setMoreOpen] = useState(false);
  const [showLogoutConfirm, setShowLogoutConfirm] = useState(false);
  const { openAdd } = useGlobalModals();

  function handleLogoutConfirm() {
    try { localStorage.removeItem('token'); } catch { /* storage blocked */ }
    // Hard redirect — clears React Query cache and all in-memory state
    window.location.href = '/login';
  }

  function isActive(href: string) {
    if (href === '/') return pathname === '/';
    return pathname.startsWith(href);
  }

  return (
    <>
      <nav
        aria-label="Mobile navigation"
        style={{
          position: 'fixed',
          bottom: 0,
          left: 0,
          right: 0,
          background: 'var(--bg-surface)',
          borderTop: '1px solid var(--border)',
          display: 'flex',
          alignItems: 'center',
          height: 60,
          paddingBottom: 'env(safe-area-inset-bottom, 0px)',
          zIndex: 100,
        }}
      >
        {mainTabs.slice(0, 2).map((tab) => (
          <Link
            key={tab.href}
            href={tab.href}
            style={{
              flex: 1,
              display: 'flex',
              flexDirection: 'column',
              alignItems: 'center',
              justifyContent: 'center',
              gap: 2,
              color: isActive(tab.href) ? 'var(--accent)' : 'var(--fg-muted)',
              textDecoration: 'none',
              font: 'var(--t-caption)',
              minHeight: 44,
            }}
          >
            <span style={{ fontSize: 20 }}>{tab.icon}</span>
            <span>{tab.label}</span>
          </Link>
        ))}

        {/* FAB — Add */}
        <button
          aria-label="Add"
          onClick={openAdd}
          style={{
            width: 48, height: 48,
            background: 'var(--accent)',
            color: 'var(--accent-fg)',
            borderRadius: '50%',
            border: 'none',
            fontSize: 24,
            cursor: 'pointer',
            flexShrink: 0,
            margin: '0 8px',
            boxShadow: '0 2px 8px rgba(0,0,0,0.3)',
          }}
        >
          ➕
        </button>

        {mainTabs.slice(2).map((tab) => (
          <Link
            key={tab.href}
            href={tab.href}
            style={{
              flex: 1,
              display: 'flex',
              flexDirection: 'column',
              alignItems: 'center',
              justifyContent: 'center',
              gap: 2,
              color: isActive(tab.href) ? 'var(--accent)' : 'var(--fg-muted)',
              textDecoration: 'none',
              font: 'var(--t-caption)',
              minHeight: 44,
            }}
          >
            <span style={{ fontSize: 20 }}>{tab.icon}</span>
            <span>{tab.label}</span>
          </Link>
        ))}

        <button
          onClick={() => setMoreOpen(true)}
          aria-label="More"
          style={{
            flex: 1,
            display: 'flex',
            flexDirection: 'column',
            alignItems: 'center',
            justifyContent: 'center',
            gap: 2,
            background: 'none',
            border: 'none',
            cursor: 'pointer',
            color: 'var(--fg-muted)',
            font: 'var(--t-caption)',
            minHeight: 44,
          }}
        >
          <span style={{ fontSize: 20 }}>📊</span>
          <span>More</span>
        </button>
      </nav>

      {moreOpen && (
        <div
          role="dialog"
          aria-label="More navigation"
          style={{
            position: 'fixed', inset: 0, zIndex: 200,
            background: 'rgba(0,0,0,0.4)',
            display: 'flex',
            flexDirection: 'column',
            justifyContent: 'flex-end',
          }}
          onClick={() => setMoreOpen(false)}
        >
          <div
            onClick={(e) => e.stopPropagation()}
            style={{
              background: 'var(--bg-surface)',
              borderRadius: '16px 16px 0 0',
              padding: '16px 0 0',
              maxHeight: '80vh',
              overflowY: 'auto',
              paddingBottom: 'calc(env(safe-area-inset-bottom, 0px) + 16px)',
            }}
          >
            <div style={{ width: 36, height: 4, background: 'var(--border)', borderRadius: 2, margin: '0 auto 16px' }} />
            {moreItems.map((item) => {
              const isProfile = item.href === '/profile';
              return (
                <div key={item.href} style={{ display: 'flex', alignItems: 'center' }}>
                  <Link
                    href={item.href}
                    onClick={() => setMoreOpen(false)}
                    style={{
                      flex: 1,
                      display: 'flex',
                      alignItems: 'center',
                      gap: 12,
                      padding: '14px 20px',
                      color: 'var(--fg-primary)',
                      textDecoration: 'none',
                      font: 'var(--t-body)',
                      minHeight: 44,
                    }}
                  >
                    <span>{item.icon}</span>
                    <span>{item.label}</span>
                  </Link>
                  {isProfile && (
                    <button
                      aria-label="Sign out"
                      onClick={(e) => { e.stopPropagation(); setShowLogoutConfirm(true); }}
                      style={{
                        display: 'flex',
                        alignItems: 'center',
                        justifyContent: 'center',
                        width: 44,
                        height: 44,
                        marginRight: 12,
                        flexShrink: 0,
                        background: '#FFF3F3',
                        border: '1.5px solid #FFCDD2',
                        borderRadius: 10,
                        color: '#E53935',
                        cursor: 'pointer',
                        fontSize: 20,
                      }}
                    >
                      <LogoutIcon />
                    </button>
                  )}
                </div>
              );
            })}
          </div>
        </div>
      )}

      {/* Logout confirmation modal */}
      {showLogoutConfirm && (
        <div
          role="dialog"
          aria-modal="true"
          aria-labelledby="logout-title"
          style={{
            position: 'fixed', inset: 0, zIndex: 400,
            background: 'rgba(0,0,0,0.5)',
            display: 'flex',
            alignItems: 'center',
            justifyContent: 'center',
            padding: 24,
          }}
          onClick={() => setShowLogoutConfirm(false)}
        >
          <div
            onClick={(e) => e.stopPropagation()}
            style={{
              background: 'var(--bg-surface)',
              borderRadius: 16,
              padding: '28px 24px 24px',
              width: '100%',
              maxWidth: 360,
              boxShadow: '0 8px 32px rgba(0,0,0,0.24)',
            }}
          >
            {/* Warning icon */}
            <div style={{ display: 'flex', justifyContent: 'center', marginBottom: 16 }}>
              <div style={{
                width: 56, height: 56, borderRadius: '50%',
                background: '#FFF3E0',
                display: 'flex', alignItems: 'center', justifyContent: 'center',
              }}>
                <svg width="28" height="28" viewBox="0 0 24 24" fill="#E65100" aria-hidden="true">
                  <path d="M1 21h22L12 2 1 21zm12-3h-2v-2h2v2zm0-4h-2v-4h2v4z"/>
                </svg>
              </div>
            </div>

            <h2 id="logout-title" style={{
              margin: '0 0 8px',
              textAlign: 'center',
              font: '700 17px var(--font-inter, system-ui)',
              color: 'var(--fg-primary)',
            }}>
              Sign Out?
            </h2>
            <p style={{
              margin: '0 0 24px',
              textAlign: 'center',
              font: 'var(--t-body)',
              color: 'var(--fg-secondary)',
              lineHeight: 1.5,
            }}>
              You will be signed out of your account. Any unsaved changes will be lost.
            </p>

            <div style={{ display: 'flex', gap: 12 }}>
              <button
                onClick={() => setShowLogoutConfirm(false)}
                style={{
                  flex: 1,
                  padding: '11px 0',
                  borderRadius: 10,
                  border: '1px solid var(--border)',
                  background: 'var(--bg-raised)',
                  color: 'var(--fg-primary)',
                  font: '600 14px var(--font-inter, system-ui)',
                  cursor: 'pointer',
                }}
              >
                Cancel
              </button>
              <button
                onClick={handleLogoutConfirm}
                style={{
                  flex: 1,
                  padding: '11px 0',
                  borderRadius: 10,
                  border: 'none',
                  background: '#E53935',
                  color: '#fff',
                  font: '600 14px var(--font-inter, system-ui)',
                  cursor: 'pointer',
                }}
              >
                Sign Out
              </button>
            </div>
          </div>
        </div>
      )}
    </>
  );
}
