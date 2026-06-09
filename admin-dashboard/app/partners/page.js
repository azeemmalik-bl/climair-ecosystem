"use client";

import React, { useState, useEffect } from 'react';
import { 
  Search, 
  X, 
  Check, 
  AlertTriangle, 
  ExternalLink,
  Mail,
  Phone,
  CreditCard,
  CalendarDays
} from 'lucide-react';
import { dataService } from '../../shared/supabaseClient';

export default function PartnersPage() {
  const [partners, setPartners] = useState([]);
  const [search, setSearch] = useState('');
  const [selectedPartner, setSelectedPartner] = useState(null);
  const [kycFeedback, setKycFeedback] = useState('');
  const [partnerLeads, setPartnerLeads] = useState([]);

  useEffect(() => {
    loadPartners();
    window.addEventListener('mock-db-update', loadPartners);
    return () => window.removeEventListener('mock-db-update', loadPartners);
  }, []);

  const loadPartners = async () => {
    try {
      const list = await dataService.getProfiles();
      setPartners(list);
      
      // Sync current drawer if open
      if (selectedPartner) {
        const freshPartner = await dataService.getProfile(selectedPartner.id);
        setSelectedPartner(freshPartner);
        if (freshPartner) {
          const leads = await dataService.getLeadsForPartner(freshPartner.id);
          setPartnerLeads(leads);
        }
      }
    } catch (err) {
      console.error('Error loading partners', err);
    }
  };

  const handleSelectPartner = async (partner) => {
    try {
      setSelectedPartner(partner);
      const leads = await dataService.getLeadsForPartner(partner.id);
      setPartnerLeads(leads);
      setKycFeedback(partner.kyc_feedback || '');
    } catch (err) {
      console.error('Error selecting partner', err);
    }
  };

  const handleUpdateKyc = async (status) => {
    if (!selectedPartner) return;
    
    try {
      await dataService.updateProfile(selectedPartner.id, {
        kyc_status: status,
        kyc_feedback: status === 'rejected' ? kycFeedback : ''
      });
      
      alert(`Le statut KYC a été mis à jour: ${status}`);
      loadPartners();
    } catch (err) {
      console.error('Error updating KYC status', err);
    }
  };

  const filteredPartners = partners.filter(p => 
    p.full_name.toLowerCase().includes(search.toLowerCase()) ||
    p.email.toLowerCase().includes(search.toLowerCase()) ||
    p.referral_code.toLowerCase().includes(search.toLowerCase())
  );

  const getKycBadge = (status) => {
    switch (status) {
      case 'approved':
        return <span className="badge badge-approved"><Check size={12} /> Validé</span>;
      case 'pending':
        return <span className="badge badge-pending"><AlertTriangle size={12} /> À valider</span>;
      case 'rejected':
        return <span className="badge badge-rejected"><X size={12} /> Refusé</span>;
      default:
        return <span className="badge badge-secondary" style={{ backgroundColor: 'rgba(255,255,255,0.05)', color: 'var(--text-muted)' }}>Non soumis</span>;
    }
  };

  return (
    <div>
      <div className="page-header">
        <div className="header-title-container">
          <h1 className="page-title">Partenaires</h1>
          <p className="page-subtitle">Gérez les comptes parrains et les approbations KYC</p>
        </div>
      </div>

      {/* Search & Statistics */}
      <div className="glass-card" style={{ marginBottom: '32px', display: 'flex', gap: '16px', alignItems: 'center' }}>
        <div style={{ position: 'relative', flexGrow: 1 }}>
          <Search style={{ position: 'absolute', left: '16px', top: '14px', color: 'var(--text-muted)' }} size={18} />
          <input 
            type="text" 
            placeholder="Rechercher par nom, email, code parrain..."
            className="form-input"
            style={{ width: '100%', paddingLeft: '48px', height: '48px' }}
            value={search}
            onChange={(e) => setSearch(e.target.value)}
          />
        </div>
      </div>

      {/* Partners List */}
      <div className="glass-card">
        <div className="table-container">
          <table className="premium-table">
            <thead>
              <tr>
                <th>Partenaire</th>
                <th>Code Parrain</th>
                <th>Téléphone</th>
                <th>Vérification KYC</th>
                <th>Date d'inscription</th>
                <th style={{ textAlign: 'right' }}>Actions</th>
              </tr>
            </thead>
            <tbody>
              {filteredPartners.map((p) => (
                <tr key={p.id}>
                  <td>
                    <div style={{ display: 'flex', alignItems: 'center', gap: '12px' }}>
                      <div className="profile-avatar" style={{ width: '36px', height: '36px', fontSize: '13px' }}>
                        {p.full_name.split(' ').map(n => n[0]).join('')}
                      </div>
                      <div>
                        <div style={{ fontWeight: '600' }}>{p.full_name}</div>
                        <div style={{ fontSize: '12px', color: 'var(--text-muted)', display: 'flex', alignItems: 'center', gap: '4px' }}>
                          <Mail size={10} /> {p.email}
                        </div>
                      </div>
                    </div>
                  </td>
                  <td>
                    <span style={{ fontFamily: 'monospace', fontWeight: 'bold', color: 'var(--primary-hover)', backgroundColor: 'var(--primary-light)', padding: '4px 8px', borderRadius: '6px' }}>
                      {p.referral_code}
                    </span>
                  </td>
                  <td>
                    <div style={{ fontSize: '13px', display: 'flex', alignItems: 'center', gap: '4px' }}>
                      <Phone size={10} style={{ color: 'var(--text-muted)' }} /> {p.phone || 'Non renseigné'}
                    </div>
                  </td>
                  <td>{getKycBadge(p.kyc_status)}</td>
                  <td>
                    <div style={{ fontSize: '13px', display: 'flex', alignItems: 'center', gap: '4px', color: 'var(--text-muted)' }}>
                      <CalendarDays size={12} /> {new Date(p.created_at).toLocaleDateString('fr-FR')}
                    </div>
                  </td>
                  <td style={{ textAlign: 'right' }}>
                    <button 
                      className="btn btn-secondary" 
                      style={{ padding: '6px 12px', fontSize: '13px' }}
                      onClick={() => handleSelectPartner(p)}
                    >
                      Détails <ExternalLink size={12} style={{ marginLeft: '4px' }} />
                    </button>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </div>

      {/* Slide-out Partner Details & KYC Approval Drawer */}
      {selectedPartner && (
        <>
          <div className="drawer-overlay" onClick={() => setSelectedPartner(null)} />
          <div className="drawer">
            <div className="drawer-header">
              <h2 style={{ fontSize: '24px' }}>Fiche Partenaire</h2>
              <button 
                onClick={() => setSelectedPartner(null)}
                style={{ background: 'transparent', border: 'none', color: 'white', cursor: 'pointer' }}
              >
                <X size={24} />
              </button>
            </div>

            {/* Profile Overview */}
            <div style={{ display: 'flex', alignItems: 'center', gap: '16px', marginBottom: '32px' }}>
              <div className="profile-avatar" style={{ width: '64px', height: '64px', fontSize: '20px' }}>
                {selectedPartner.full_name.split(' ').map(n => n[0]).join('')}
              </div>
              <div>
                <h3 style={{ fontSize: '20px' }}>{selectedPartner.full_name}</h3>
                <p style={{ color: 'var(--text-muted)', fontSize: '14px' }}>{selectedPartner.email}</p>
                <div style={{ marginTop: '8px' }}>{getKycBadge(selectedPartner.kyc_status)}</div>
              </div>
            </div>

            {/* Bank Details (KYC Review) */}
            <div className="glass-card" style={{ marginBottom: '32px', border: '1px solid rgba(255,255,255,0.06)' }}>
              <h4 style={{ fontSize: '16px', marginBottom: '16px', display: 'flex', alignItems: 'center', gap: '8px' }}>
                <CreditCard size={18} style={{ color: 'var(--primary)' }} />
                Informations Bancaires
              </h4>
              <div className="form-group" style={{ marginBottom: '24px' }}>
                <label className="form-label">IBAN du Partenaire</label>
                <input 
                  type="text" 
                  className="form-input" 
                  value={selectedPartner.iban || 'Non fourni'} 
                  readOnly 
                  style={{ backgroundColor: 'rgba(0,0,0,0.2)', cursor: 'default' }}
                />
              </div>

              {selectedPartner.kyc_status === 'pending' && (
                <div style={{ display: 'flex', flexDirection: 'column', gap: '16px' }}>
                  <div className="form-group">
                    <label className="form-label">Feedback de refus (requis si rejeté)</label>
                    <textarea 
                      className="form-textarea" 
                      placeholder="Indiquez la raison du rejet (ex: IBAN invalide, justificatif manquant...)"
                      value={kycFeedback}
                      onChange={(e) => setKycFeedback(e.target.value)}
                    />
                  </div>
                  <div style={{ display: 'flex', gap: '12px' }}>
                    <button 
                      className="btn btn-primary" 
                      style={{ flexGrow: 1, backgroundColor: '#10b981' }}
                      onClick={() => handleUpdateKyc('approved')}
                    >
                      <Check size={16} /> Approuver le KYC
                    </button>
                    <button 
                      className="btn" 
                      style={{ flexGrow: 1, backgroundColor: '#ef4444', color: 'white' }}
                      onClick={() => {
                        if (!kycFeedback.trim()) {
                          alert('Veuillez spécifier un motif de refus.');
                          return;
                        }
                        handleUpdateKyc('rejected');
                      }}
                    >
                      <X size={16} /> Rejeter
                    </button>
                  </div>
                </div>
              )}

              {selectedPartner.kyc_status === 'approved' && (
                <div style={{ color: '#34d399', fontSize: '14px', display: 'flex', alignItems: 'center', gap: '8px' }}>
                  <Check size={16} /> Profil entièrement validé et actif pour les virements.
                </div>
              )}

              {selectedPartner.kyc_status === 'rejected' && (
                <div style={{ color: '#f87171', fontSize: '14px' }}>
                  <strong>Profil Refusé.</strong>
                  {selectedPartner.kyc_feedback && (
                    <div style={{ marginTop: '4px', padding: '10px', background: 'rgba(239, 68, 68, 0.1)', borderRadius: '6px' }}>
                      Raison: {selectedPartner.kyc_feedback}
                    </div>
                  )}
                </div>
              )}
            </div>

            {/* Referred Leads List */}
            <div>
              <h4 style={{ fontSize: '16px', marginBottom: '16px' }}>Recommandations soumises ({partnerLeads.length})</h4>
              {partnerLeads.length === 0 ? (
                <p style={{ color: 'var(--text-muted)', fontSize: '14px' }}>Aucun filleul recommandé pour l'instant.</p>
              ) : (
                <div style={{ display: 'flex', flexDirection: 'column', gap: '12px' }}>
                  {partnerLeads.map((l) => (
                    <div 
                      key={l.id} 
                      style={{ 
                        padding: '16px', 
                        borderRadius: '12px', 
                        backgroundColor: 'rgba(255,255,255,0.03)',
                        border: '1px solid rgba(255,255,255,0.04)',
                        display: 'flex',
                        justifyContent: 'space-between',
                        alignItems: 'center'
                      }}
                    >
                      <div>
                        <div style={{ fontSize: '14px', fontWeight: '600' }}>{l.referee_first_name} {l.referee_last_name}</div>
                        <div style={{ fontSize: '12px', color: 'var(--text-muted)' }}>{l.installation_type} • {l.project_value_ht} € HT</div>
                      </div>
                      <span style={{ fontSize: '11px', fontWeight: 'bold', color: 'var(--primary-hover)', backgroundColor: 'var(--primary-light)', padding: '4px 8px', borderRadius: '12px', textTransform: 'capitalize' }}>
                        {l.status.replace('_', ' ')}
                      </span>
                    </div>
                  ))}
                </div>
              )}
            </div>
          </div>
        </>
      )}
    </div>
  );
}
