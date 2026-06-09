"use client";

import React, { useState, useEffect } from 'react';
import { 
  BarChart3, 
  Users, 
  ArrowUpRight, 
  Calendar, 
  CheckCircle2, 
  Clock, 
  AlertCircle,
  TrendingUp,
  Coins
} from 'lucide-react';
import { dataService } from '../shared/supabaseClient';
import { useLanguage } from '../shared/LanguageContext';
import { mockDb } from '../shared/mockDb';

export default function OverviewPage() {
  const { language, t } = useLanguage();
  const [stats, setStats] = useState({
    totalLeads: 0,
    totalCommissionPaid: 0,
    totalCommissionPending: 0,
    activePartners: 0,
    leadsByStatus: {}
  });

  const [recentLeads, setRecentLeads] = useState([]);

  useEffect(() => {
    const loadStats = async () => {
      try {
        const leads = await dataService.getLeads();
        const profiles = await dataService.getProfiles();

        // Commission calculations
        let paid = 0;
        let pending = 0;
        leads.forEach(l => {
          if (l.status === 'prime_payee') {
            paid += Number(l.commission_amount);
          } else {
            pending += Number(l.commission_amount);
          }
        });

        // Group leads by status
        const grouped = {};
        leads.forEach(l => {
          grouped[l.status] = (grouped[l.status] || 0) + 1;
        });

        setStats({
          totalLeads: leads.length,
          totalCommissionPaid: paid,
          totalCommissionPending: pending,
          activePartners: profiles.length,
          leadsByStatus: grouped
        });

        // Get 4 most recent leads
        const sorted = [...leads].sort((a, b) => new Date(b.created_at) - new Date(a.created_at));
        setRecentLeads(sorted.slice(0, 4));
      } catch (err) {
        console.error('Error loading dashboard stats', err);
      }
    };

    loadStats();

    window.addEventListener('mock-db-update', loadStats);
    return () => window.removeEventListener('mock-db-update', loadStats);
  }, []);

  const leadStatusLabels = {
    formulaire_envoye: t.status_formulaire_envoye || 'Formulaire envoyé',
    contact_etabli: t.status_contact_etabli || 'Contact établi',
    visite_planifiee: t.status_visite_planifiee || 'Visite planifiée',
    devis_signe: t.status_devis_signe || 'Devis signé',
    installation_en_cours: t.status_installation_en_cours || 'Installation en cours',
    prime_payee: t.status_prime_payee || 'Prime payée'
  };

  const getStatusBadgeClass = (status) => {
    switch (status) {
      case 'prime_payee': return 'badge-approved';
      case 'formulaire_envoye': return 'badge-pending';
      default: return 'badge-pending';
    }
  };

  const formatInstallationType = (type) => {
    const key = `installation_${type}`;
    return t[key] || type;
  };

  return (
    <div>
      <div className="page-header">
        <div className="header-title-container">
          <h1 className="page-title">{t.overview_title}</h1>
          <p className="page-subtitle">{t.overview_subtitle}</p>
        </div>
        <div className="header-actions">
          <button className="btn btn-secondary" onClick={() => mockDb.reset()}>
            {t.overview_reset_db}
          </button>
        </div>
      </div>

      {/* Metrics Grid */}
      <div className="metrics-grid">
        <div className="glass-card metric-card">
          <div className="metric-details">
            <span className="metric-label">{t.metric_leads}</span>
            <span className="metric-value">{stats.totalLeads}</span>
          </div>
          <div className="metric-icon-wrapper" style={{ backgroundColor: 'rgba(99, 102, 241, 0.15)', color: '#818cf8' }}>
            <ArrowUpRight size={24} />
          </div>
        </div>

        <div className="glass-card metric-card">
          <div className="metric-details">
            <span className="metric-label">{t.metric_paid}</span>
            <span className="metric-value">{stats.totalCommissionPaid} €</span>
          </div>
          <div className="metric-icon-wrapper" style={{ backgroundColor: 'rgba(16, 185, 129, 0.15)', color: '#34d399' }}>
            <Coins size={24} />
          </div>
        </div>

        <div className="glass-card metric-card">
          <div className="metric-details">
            <span className="metric-label">{t.metric_pending}</span>
            <span className="metric-value">{stats.totalCommissionPending} €</span>
          </div>
          <div className="metric-icon-wrapper" style={{ backgroundColor: 'rgba(217, 119, 6, 0.15)', color: '#f59e0b' }}>
            <Clock size={24} />
          </div>
        </div>

        <div className="glass-card metric-card">
          <div className="metric-details">
            <span className="metric-label">{t.metric_partners}</span>
            <span className="metric-value">{stats.activePartners}</span>
          </div>
          <div className="metric-icon-wrapper">
            <Users size={24} />
          </div>
        </div>
      </div>

      <div style={{ display: 'grid', gridTemplateColumns: '3fr 2fr', gap: '32px' }}>
        {/* Recent Submissions */}
        <div className="glass-card">
          <h2 style={{ fontSize: '20px', marginBottom: '24px', display: 'flex', alignItems: 'center', gap: '10px' }}>
            <TrendingUp size={20} style={{ color: 'var(--primary)' }} />
            {t.recent_leads}
          </h2>
          
          <div className="table-container">
            <table className="premium-table">
              <thead>
                <tr>
                  <th>{t.table_referee}</th>
                  <th>{t.table_type}</th>
                  <th>{t.table_value}</th>
                  <th>{t.table_status}</th>
                </tr>
              </thead>
              <tbody>
                {recentLeads.map((l) => (
                  <tr key={l.id}>
                    <td>
                      <div style={{ fontWeight: '600' }}>{l.referee_first_name} {l.referee_last_name}</div>
                      <div style={{ fontSize: '12px', color: 'var(--text-muted)' }}>{l.referee_phone}</div>
                    </td>
                    <td style={{ textTransform: 'capitalize' }}>{formatInstallationType(l.installation_type)}</td>
                    <td>{l.project_value_ht} €</td>
                    <td>
                      <span className={`badge ${getStatusBadgeClass(l.status)}`}>
                        {leadStatusLabels[l.status] || l.status}
                      </span>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </div>

        {/* Lead Funnel Pipeline visual progress */}
        <div className="glass-card" style={{ display: 'flex', flexDirection: 'column' }}>
          <h2 style={{ fontSize: '20px', marginBottom: '24px' }}>{t.conversion_pipeline}</h2>
          
          <div style={{ display: 'flex', flexDirection: 'column', gap: '20px', flexGrow: 1, justifyContent: 'center' }}>
            {Object.entries(leadStatusLabels).map(([statusKey, label]) => {
              const count = stats.leadsByStatus[statusKey] || 0;
              const percent = stats.totalLeads ? (count / stats.totalLeads) * 100 : 0;
              
              let barColor = 'var(--primary)';
              if (statusKey === 'prime_payee') barColor = '#10b981';
              if (statusKey === 'formulaire_envoye') barColor = '#6366f1';
              if (statusKey === 'visite_planifiee') barColor = '#0ea5e9';

              return (
                <div key={statusKey} style={{ display: 'flex', flexDirection: 'column', gap: '8px' }}>
                  <div style={{ display: 'flex', justifyContent: 'space-between', fontSize: '13px' }}>
                    <span style={{ fontWeight: '500' }}>{label}</span>
                    <span style={{ fontWeight: '600', color: 'var(--text-muted)' }}>
                      {count} ({Math.round(percent)}%)
                    </span>
                  </div>
                  <div style={{ height: '8px', backgroundColor: 'rgba(255,255,255,0.05)', borderRadius: '4px', overflow: 'hidden' }}>
                    <div 
                      style={{ 
                        height: '100%', 
                        width: `${percent}%`, 
                        backgroundColor: barColor, 
                        borderRadius: '4px',
                        transition: 'width 1s cubic-bezier(0.4, 0, 0.2, 1)'
                      }} 
                    />
                  </div>
                </div>
              );
            })}
          </div>
        </div>
      </div>
    </div>
  );
}
