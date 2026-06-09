"use client";

import React, { useState, useEffect } from 'react';
import { 
  ArrowUpRight,
  User,
  MapPin,
  Mail,
  Phone,
  Layers,
  Sparkles,
  RefreshCw,
  Coins
} from 'lucide-react';
import { dataService } from '../../shared/supabaseClient';

export default function LeadsPage() {
  const [leads, setLeads] = useState([]);
  const [partners, setPartners] = useState({});
  const [activeFilter, setActiveFilter] = useState('all');

  useEffect(() => {
    loadLeads();
    window.addEventListener('mock-db-update', loadLeads);
    return () => window.removeEventListener('mock-db-update', loadLeads);
  }, []);

  const loadLeads = async () => {
    try {
      const leadList = await dataService.getLeads();
      const partnerList = await dataService.getProfiles();
      
      // Map partners for quick O(1) lookup
      const partnerMap = {};
      partnerList.forEach(p => {
        partnerMap[p.id] = p;
      });
      
      setLeads(leadList);
      setPartners(partnerMap);
    } catch (err) {
      console.error('Error loading leads', err);
    }
  };

  const handleStatusChange = async (leadId, newStatus) => {
    try {
      // Determine if state triggers a Booking automatically (e.g. Visite Planifiée)
      await dataService.updateLead(leadId, { status: newStatus });
      
      const lead = await dataService.getLeads().then(list => list.find(l => l.id === leadId));
      
      // If status transitioned to 'visite_planifiee', check if booking exists. If not, auto-create a mock booking!
      if (newStatus === 'visite_planifiee') {
        const bookingsList = await dataService.getBookings();
        const existingBooking = bookingsList.find(b => b.lead_id === leadId);
        if (!existingBooking && lead) {
          await dataService.addBooking({
            lead_id: leadId,
            partner_id: lead.partner_id,
            scheduled_at: new Date(Date.now() + 5 * 24 * 60 * 60 * 1000).toISOString(), // 5 days out
            notes: 'Généré automatiquement suite au changement de statut en visite planifiée.',
            assigned_technician: 'À attribuer'
          });
        }
      }

      loadLeads();
      alert(`Le statut de la recommandation a été mis à jour: ${newStatus}`);
    } catch (err) {
      console.error('Error changing lead status', err);
    }
  };

  const leadStatuses = [
    { key: 'formulaire_envoye', label: 'Formulaire envoyé' },
    { key: 'contact_etabli', label: 'Contact établi' },
    { key: 'visite_planifiee', label: 'Visite planifiée' },
    { key: 'devis_signe', label: 'Devis signé' },
    { key: 'installation_en_cours', label: 'Installation en cours' },
    { key: 'prime_payee', label: 'Prime payée' }
  ];

  const filteredLeads = leads.filter(l => {
    if (activeFilter === 'referral') return l.source !== 'app_booking';
    if (activeFilter === 'app_booking') return l.source === 'app_booking';
    return true;
  });

  return (
    <div>
      <div className="page-header">
        <div className="header-title-container">
          <h1 className="page-title">Recommandations & Réservations</h1>
          <p className="page-subtitle">Suivez et validez le cycle de vie des filleuls parrains et des réservations app client</p>
        </div>
      </div>

      {/* Filter Tabs Segmented Toggle */}
      <div style={{ display: 'flex', gap: '12px', marginBottom: '24px' }}>
        <button 
          onClick={() => setActiveFilter('all')}
          style={{
            padding: '10px 18px',
            borderRadius: '8px',
            border: '1px solid ' + (activeFilter === 'all' ? '#0d9488' : 'rgba(255,255,255,0.08)'),
            backgroundColor: activeFilter === 'all' ? 'rgba(13, 148, 136, 0.15)' : 'rgba(15,21,36,0.5)',
            color: activeFilter === 'all' ? '#0d9488' : '#94a3b8',
            fontWeight: '600',
            cursor: 'pointer',
            transition: 'all 0.2s'
          }}
        >
          Toutes ({leads.length})
        </button>
        <button 
          onClick={() => setActiveFilter('referral')}
          style={{
            padding: '10px 18px',
            borderRadius: '8px',
            border: '1px solid ' + (activeFilter === 'referral' ? '#0d9488' : 'rgba(255,255,255,0.08)'),
            backgroundColor: activeFilter === 'referral' ? 'rgba(13, 148, 136, 0.15)' : 'rgba(15,21,36,0.5)',
            color: activeFilter === 'referral' ? '#0d9488' : '#94a3b8',
            fontWeight: '600',
            cursor: 'pointer',
            transition: 'all 0.2s'
          }}
        >
          Parrainages Directs ({leads.filter(l => l.source !== 'app_booking').length})
        </button>
        <button 
          onClick={() => setActiveFilter('app_booking')}
          style={{
            padding: '10px 18px',
            borderRadius: '8px',
            border: '1px solid ' + (activeFilter === 'app_booking' ? '#0d9488' : 'rgba(255,255,255,0.08)'),
            backgroundColor: activeFilter === 'app_booking' ? 'rgba(13, 148, 136, 0.15)' : 'rgba(15,21,36,0.5)',
            color: activeFilter === 'app_booking' ? '#0d9488' : '#94a3b8',
            fontWeight: '600',
            cursor: 'pointer',
            transition: 'all 0.2s'
          }}
        >
          Réservations Directes (App) ({leads.filter(l => l.source === 'app_booking').length})
        </button>
      </div>

      {/* Leads Pipeline Grid */}
      <div className="glass-card">
        <div className="table-container">
          <table className="premium-table">
            <thead>
              <tr>
                <th>Filleul / Client</th>
                <th>Parrainé Par</th>
                <th>Détails Projet</th>
                <th>Commission Parrain</th>
                <th>Statut / Changement</th>
              </tr>
            </thead>
            <tbody>
              {filteredLeads.map((l) => {
                const partner = partners[l.partner_id] || { full_name: 'Client Direct (Aucun)', referral_code: 'SANS_LIEN' };
                const isAppBooking = l.source === 'app_booking';
                return (
                  <tr key={l.id}>
                    <td>
                      <div>
                        <div style={{ display: 'flex', alignItems: 'center', gap: '8px' }}>
                          <span style={{ fontWeight: '600', fontSize: '15px' }}>{l.referee_first_name} {l.referee_last_name}</span>
                          <span style={{
                            fontSize: '10px',
                            fontWeight: '700',
                            padding: '3px 8px',
                            borderRadius: '12px',
                            backgroundColor: isAppBooking ? 'rgba(14, 165, 233, 0.15)' : 'rgba(245, 158, 11, 0.15)',
                            color: isAppBooking ? '#0ea5e9' : '#f59e0b',
                            border: '1px solid ' + (isAppBooking ? 'rgba(14, 165, 233, 0.3)' : 'rgba(245, 158, 11, 0.3)')
                          }}>
                            {isAppBooking ? 'Réservation App' : 'Parrainage direct'}
                          </span>
                        </div>
                        <div style={{ fontSize: '12px', color: 'var(--text-muted)', display: 'flex', flexDirection: 'column', gap: '2px', marginTop: '4px' }}>
                          <span style={{ display: 'flex', alignItems: 'center', gap: '4px' }}>
                            <Phone size={10} /> {l.referee_phone}
                          </span>
                          {l.referee_email && (
                            <span style={{ display: 'flex', alignItems: 'center', gap: '4px' }}>
                              <Mail size={10} /> {l.referee_email}
                            </span>
                          )}
                          <span style={{ display: 'flex', alignItems: 'center', gap: '4px' }}>
                            <MapPin size={10} /> {l.referee_address || 'Non spécifiée'}
                          </span>
                        </div>
                      </div>
                    </td>
                    <td>
                      <div style={{ fontWeight: '500' }}>{partner.full_name}</div>
                      <div style={{ fontSize: '12px', fontFamily: 'monospace', color: partner.referral_code === 'SANS_LIEN' ? 'var(--text-muted)' : 'var(--primary-hover)' }}>{partner.referral_code}</div>
                    </td>
                    <td>
                      <div style={{ textTransform: 'capitalize', fontWeight: '500' }}>{l.installation_type}</div>
                      <div style={{ fontSize: '12px', color: 'var(--text-muted)' }}>Projet: {l.project_value_ht} € HT</div>
                    </td>
                    <td>
                      <div style={{ display: 'flex', alignItems: 'center', gap: '6px', color: 'var(--primary-hover)', fontWeight: 'bold' }}>
                        <Coins size={14} /> {l.commission_amount} €
                      </div>
                      <div style={{ fontSize: '11px', color: 'var(--text-muted)' }}>
                        {l.status === 'prime_payee' ? 'Versé' : 'En attente'}
                      </div>
                    </td>
                    <td>
                      <div style={{ display: 'flex', flexDirection: 'column', gap: '8px' }}>
                        <select
                          className="form-select"
                          style={{ 
                            fontSize: '13px', 
                            padding: '6px 12px',
                            backgroundColor: l.status === 'prime_payee' ? 'rgba(52, 211, 153, 0.1)' : 'rgba(15,21,36,0.8)',
                            borderColor: l.status === 'prime_payee' ? '#34d399' : 'var(--border-color)',
                            color: l.status === 'prime_payee' ? '#34d399' : 'white',
                            fontWeight: '600'
                          }}
                          value={l.status}
                          onChange={(e) => handleStatusChange(l.id, e.target.value)}
                        >
                          {leadStatuses.map(s => (
                            <option key={s.key} value={s.key}>{s.label}</option>
                          ))}
                        </select>
                        <div style={{ fontSize: '11px', color: 'var(--text-muted)' }}>
                          Créé le: {new Date(l.created_at).toLocaleDateString('fr-FR')}
                        </div>
                      </div>
                    </td>
                  </tr>
                );
              })}
            </tbody>
          </table>
        </div>
      </div>
    </div>
  );
}
