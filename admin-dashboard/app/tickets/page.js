"use client";

import React, { useState, useEffect } from 'react';
import { 
  HelpCircle, 
  User, 
  Clock, 
  CheckCircle, 
  Video, 
  X,
  ChevronRight,
  ExternalLink,
  MessageSquare
} from 'lucide-react';
import { dataService } from '../../shared/supabaseClient';

export default function TicketsPage() {
  const [tickets, setTickets] = useState([]);
  const [partners, setPartners] = useState({});
  const [activeMediaUrl, setActiveMediaUrl] = useState(null);

  useEffect(() => {
    loadTickets();
    window.addEventListener('mock-db-update', loadTickets);
    return () => window.removeEventListener('mock-db-update', loadTickets);
  }, []);

  const loadTickets = async () => {
    try {
      const ticketList = await dataService.getTickets();
      const partnerList = await dataService.getProfiles();
      
      const partnerMap = {};
      partnerList.forEach(p => {
        partnerMap[p.id] = p;
      });

      setTickets(ticketList);
      setPartners(partnerMap);
    } catch (err) {
      console.error('Error loading support tickets', err);
    }
  };

  const handleResolveTicket = async (ticketId, currentStatus) => {
    const nextStatus = currentStatus === 'open' ? 'resolved' : 'open';
    try {
      await dataService.updateTicket(ticketId, { status: nextStatus });
      loadTickets();
      alert(`Le statut du ticket a été modifié en: ${nextStatus === 'resolved' ? 'Résolu' : 'Ouvert'}`);
    } catch (err) {
      console.error('Error resolving support ticket', err);
    }
  };

  const getCategoryLabel = (category) => {
    switch (category) {
      case 'technique': return 'Problème Technique';
      case 'facturation': return 'Question Facturation';
      default: return 'Autre demande';
    }
  };

  return (
    <div>
      <div className="page-header">
        <div className="header-title-container">
          <h1 className="page-title">Support client (SAV)</h1>
          <p className="page-subtitle">Répondez aux réclamations et visualisez les diagnostics vidéos des parrains</p>
        </div>
      </div>

      <div className="glass-card">
        <div className="table-container">
          <table className="premium-table">
            <thead>
              <tr>
                <th>Partenaire</th>
                <th>Sujet / Demande</th>
                <th>Catégorie</th>
                <th>Média Joint</th>
                <th>Date d'ouverture</th>
                <th>Statut</th>
                <th style={{ textAlign: 'right' }}>Actions</th>
              </tr>
            </thead>
            <tbody>
              {tickets.map((t) => {
                const partner = partners[t.partner_id] || { full_name: 'Partenaire ClimAir' };
                return (
                  <tr key={t.id}>
                    <td>
                      <div style={{ display: 'flex', alignItems: 'center', gap: '10px' }}>
                        <div className="profile-avatar" style={{ width: '32px', height: '32px', fontSize: '12px' }}>
                          {partner.full_name.split(' ').map(n => n[0]).join('')}
                        </div>
                        <div>
                          <div style={{ fontWeight: '600' }}>{partner.full_name}</div>
                          <div style={{ fontSize: '12px', color: 'var(--text-muted)' }}>{partner.email}</div>
                        </div>
                      </div>
                    </td>
                    <td>
                      <div style={{ maxWidth: '350px' }}>
                        <div style={{ fontWeight: '600', fontSize: '14px', marginBottom: '4px' }}>{t.subject}</div>
                        <div style={{ fontSize: '13px', color: 'var(--text-muted)', lineHeight: '1.4' }}>
                          {t.description}
                        </div>
                      </div>
                    </td>
                    <td>
                      <span style={{ fontSize: '12px', fontWeight: '500', color: 'var(--primary-hover)', backgroundColor: 'var(--primary-light)', padding: '4px 8px', borderRadius: '6px' }}>
                        {getCategoryLabel(t.category)}
                      </span>
                    </td>
                    <td>
                      {t.media_url ? (
                        <button 
                          className="btn btn-secondary"
                          style={{ padding: '6px 12px', fontSize: '12px', display: 'flex', alignItems: 'center', gap: '6px', borderColor: 'var(--primary-accent)', color: 'var(--primary-hover)' }}
                          onClick={() => setActiveMediaUrl(t.media_url)}
                        >
                          <Video size={14} /> Diagnostic Vidéo
                        </button>
                      ) : (
                        <span style={{ fontSize: '12px', color: 'var(--text-muted)' }}>Aucun média</span>
                      )}
                    </td>
                    <td>
                      <div style={{ fontSize: '13px', display: 'flex', alignItems: 'center', gap: '4px', color: 'var(--text-muted)' }}>
                        <Clock size={12} /> {new Date(t.created_at).toLocaleDateString('fr-FR')}
                      </div>
                    </td>
                    <td>
                      <span className={`badge ${t.status === 'resolved' ? 'badge-approved' : 'badge-pending'}`}>
                        {t.status === 'resolved' ? 'Résolu' : 'En cours'}
                      </span>
                    </td>
                    <td style={{ textAlign: 'right' }}>
                      <button 
                        className="btn" 
                        style={{ 
                          padding: '6px 12px', 
                          fontSize: '13px', 
                          backgroundColor: t.status === 'resolved' ? 'rgba(255,255,255,0.06)' : 'var(--primary-light)', 
                          color: t.status === 'resolved' ? 'var(--text-muted)' : 'white'
                        }}
                        onClick={() => handleResolveTicket(t.id, t.status)}
                      >
                        {t.status === 'resolved' ? 'Réouvrir' : 'Marquer Résolu'}
                      </button>
                    </td>
                  </tr>
                );
              })}
            </tbody>
          </table>
        </div>
      </div>

      {/* Video Diagnostic Viewer Modal */}
      {activeMediaUrl && (
        <div className="modal-overlay" onClick={() => setActiveMediaUrl(null)}>
          <div className="modal-content" onClick={(e) => e.stopPropagation()}>
            <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '16px' }}>
              <h3 style={{ fontSize: '18px', display: 'flex', alignItems: 'center', gap: '8px' }}>
                <Video size={20} style={{ color: 'var(--primary)' }} />
                Visualisation Diagnostic SAV ClimAir
              </h3>
              <button className="modal-close" onClick={() => setActiveMediaUrl(null)}>
                <X size={20} />
              </button>
            </div>
            
            <div style={{ width: '100%', height: '400px', backgroundColor: 'black', borderRadius: '12px', overflow: 'hidden', display: 'flex', alignItems: 'center', justifyContent: 'center' }}>
              <video 
                src={activeMediaUrl} 
                controls 
                autoPlay 
                style={{ width: '100%', height: '100%', objectFit: 'contain' }}
              />
            </div>
            
            <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginTop: '16px' }}>
              <span style={{ fontSize: '12px', color: 'var(--text-muted)' }}>Média hébergé en toute sécurité sur Supabase Storage</span>
              <button className="btn btn-secondary" onClick={() => setActiveMediaUrl(null)}>Fermer</button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
