"use client";

import React, { useState, useEffect } from 'react';
import Link from 'next/link';
import { usePathname } from 'next/navigation';
import { 
  BarChart3, 
  Users, 
  ArrowUpRight, 
  Calendar, 
  HelpCircle, 
  Bell, 
  LogOut,
  Sparkles
} from 'lucide-react';
import '../styles/global.css';
import { dataService } from '../shared/supabaseClient';
import { LanguageProvider, useLanguage } from '../shared/LanguageContext';

function LayoutShell({ children }) {
  const pathname = usePathname() || '/';
  const { language, setLanguage, t } = useLanguage();
  const [metrics, setMetrics] = useState({ pendingKyc: 0, openTickets: 0 });

  // Poll for updates to mock database to show live red dots/counts
  useEffect(() => {
    const updateHeaderAlerts = async () => {
      try {
        const profiles = await dataService.getProfiles();
        const tickets = await dataService.getTickets();
        
        const pendingKycCount = profiles.filter(p => p.kyc_status === 'pending').length;
        const openTicketsCount = tickets.filter(t => t.status === 'open').length;
        
        setMetrics({
          pendingKyc: pendingKycCount,
          openTickets: openTicketsCount
        });
      } catch (err) {
        console.error('Error fetching layout header alerts', err);
      }
    };

    updateHeaderAlerts();

    // Set up standard window listener for state synchronization
    if (typeof window !== 'undefined') {
      window.addEventListener('mock-db-update', updateHeaderAlerts);
      // Fallback polling
      const interval = setInterval(updateHeaderAlerts, 2000);
      return () => {
        window.removeEventListener('mock-db-update', updateHeaderAlerts);
        clearInterval(interval);
      };
    }
  }, []);

  const navItems = [
    { label: t.nav_overview, href: '/', icon: BarChart3 },
    { label: t.nav_partners, href: '/partners', icon: Users, alertCount: metrics.pendingKyc },
    { label: t.nav_leads, href: '/leads', icon: ArrowUpRight },
    { label: t.nav_bookings, href: '/bookings', icon: Calendar },
    { label: t.nav_tickets, href: '/tickets', icon: HelpCircle, alertCount: metrics.openTickets }
  ];

  return (
    <div className="layout-wrapper">
      {/* Responsive Sidebar */}
      <aside className="sidebar">
        <div className="logo-container" style={{ display: 'flex', flexDirection: 'column', gap: '12px', alignItems: 'flex-start', borderBottom: '1px solid rgba(0,0,0,0.06)', paddingBottom: '16px', marginBottom: '16px' }}>
          <div style={{ display: 'flex', alignItems: 'center', gap: '8px' }}>
            <div className="logo-dot" />
            <span className="logo-text">ClimAir Admin</span>
          </div>
          
          {/* Elegant FR / EN flag pill selection */}
          <div style={{ display: 'flex', gap: '6px', backgroundColor: 'rgba(0,0,0,0.02)', border: '1px solid rgba(0,0,0,0.06)', borderRadius: '8px', padding: '3px' }}>
            <button 
              onClick={() => setLanguage('FR')} 
              style={{
                border: 'none',
                padding: '4px 8px',
                borderRadius: '6px',
                fontSize: '11px',
                fontWeight: '700',
                cursor: 'pointer',
                backgroundColor: language === 'FR' ? '#0d9488' : 'transparent',
                color: language === 'FR' ? 'white' : '#64748b',
                transition: 'all 0.2s'
              }}
            >
              FR 🇫🇷
            </button>
            <button 
              onClick={() => setLanguage('EN')} 
              style={{
                border: 'none',
                padding: '4px 8px',
                borderRadius: '6px',
                fontSize: '11px',
                fontWeight: '700',
                cursor: 'pointer',
                backgroundColor: language === 'EN' ? '#0d9488' : 'transparent',
                color: language === 'EN' ? 'white' : '#64748b',
                transition: 'all 0.2s'
              }}
            >
              EN 🇬🇧
            </button>
          </div>
        </div>
        
        <nav style={{ flexGrow: 1 }}>
          <ul className="nav-menu">
            {navItems.map((item) => {
              const isActive = pathname === item.href;
              const Icon = item.icon;
              return (
                <li key={item.href}>
                  <Link 
                    href={item.href} 
                    className={`nav-item-link ${isActive ? 'active' : ''}`}
                  >
                    <Icon className="nav-item-icon" />
                    <span>{item.label}</span>
                    {item.alertCount > 0 && (
                      <span style={{
                        marginLeft: 'auto',
                        backgroundColor: '#ef4444',
                        color: 'white',
                        fontSize: '11px',
                        fontWeight: 'bold',
                        padding: '2px 8px',
                        borderRadius: '10px',
                        animation: 'pulseGlow 2s infinite'
                      }}>
                        {item.alertCount}
                      </span>
                    )}
                  </Link>
                </li>
              );
            })}
          </ul>
        </nav>

        <div className="sidebar-footer">
          <div className="profile-card">
            <div className="profile-avatar">AD</div>
            <div className="profile-info" style={{ flexGrow: 1 }}>
              <span className="profile-name">{t.nav_admin}</span>
              <span className="profile-role">{t.nav_super}</span>
            </div>
            <button 
              onClick={() => alert(language === 'FR' ? 'Déconnexion simulée' : 'Simulated Logout')} 
              style={{
                background: 'transparent',
                border: 'none',
                color: '#94a3b8',
                cursor: 'pointer',
                display: 'flex',
                alignItems: 'center'
              }}
              title="Déconnexion"
            >
              <LogOut size={18} />
            </button>
          </div>
        </div>
      </aside>

      {/* Main Dashboard Pages */}
      <main className="main-content">
        {children}
      </main>
    </div>
  );
}

export default function RootLayout({ children }) {
  return (
    <html lang="fr">
      <head>
        <title>ClimAir Partner Ecosystem 2.0 - Administration</title>
        <meta name="description" content="Administration Panel for ClimAir Partner Program" />
      </head>
      <body>
        <LanguageProvider>
          <LayoutShell>
            {children}
          </LayoutShell>
        </LanguageProvider>
      </body>
    </html>
  );
}
