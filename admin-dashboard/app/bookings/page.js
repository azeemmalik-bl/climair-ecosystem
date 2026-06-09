"use client";

import React, { useState, useEffect } from 'react';
import { 
  Calendar, 
  User, 
  MapPin, 
  Clock, 
  Check, 
  X, 
  Edit,
  Clipboard,
  Phone
} from 'lucide-react';
import { dataService } from '../../shared/supabaseClient';

export default function BookingsPage() {
  const [bookings, setBookings] = useState([]);
  const [leads, setLeads] = useState({});
  const [selectedBooking, setSelectedBooking] = useState(null);
  
  // Edit form state
  const [technician, setTechnician] = useState('');
  const [scheduleDate, setScheduleDate] = useState('');
  const [notes, setNotes] = useState('');
  const [status, setStatus] = useState('pending');

  useEffect(() => {
    loadBookings();
    window.addEventListener('mock-db-update', loadBookings);
    return () => window.removeEventListener('mock-db-update', loadBookings);
  }, []);

  const loadBookings = async () => {
    try {
      const bookingList = await dataService.getBookings();
      const leadList = await dataService.getLeads();
      
      const leadMap = {};
      leadList.forEach(l => {
        leadMap[l.id] = l;
      });

      setBookings(bookingList);
      setLeads(leadMap);

      // Sync selected booking if editing
      if (selectedBooking) {
        const freshBooking = bookingList.find(b => b.id === selectedBooking.id);
        if (freshBooking) {
          setSelectedBooking(freshBooking);
        }
      }
    } catch (err) {
      console.error('Error loading bookings', err);
    }
  };

  const handleEditClick = (booking) => {
    setSelectedBooking(booking);
    setTechnician(booking.assigned_technician || '');
    setScheduleDate(booking.scheduled_at ? booking.scheduled_at.substring(0, 16) : '');
    setNotes(booking.notes || '');
    setStatus(booking.status || 'pending');
  };

  const handleSave = async (e) => {
    e.preventDefault();
    if (!selectedBooking) return;

    try {
      await dataService.updateBooking(selectedBooking.id, {
        assigned_technician: technician,
        scheduled_at: new Date(scheduleDate).toISOString(),
        notes,
        status
      });

      alert('Visite technique mise à jour avec succès.');
      setSelectedBooking(null);
      loadBookings();
    } catch (err) {
      console.error('Error saving booking', err);
    }
  };

  const getBookingStatusBadge = (status) => {
    switch (status) {
      case 'completed': return <span className="badge badge-approved">Complété</span>;
      case 'confirmed': return <span className="badge badge-approved" style={{ backgroundColor: 'rgba(14, 165, 233, 0.15)', color: '#38bdf8' }}>Confirmé</span>;
      case 'cancelled': return <span className="badge badge-rejected">Annulé</span>;
      default: return <span className="badge badge-pending">En attente</span>;
    }
  };

  return (
    <div>
      <div className="page-header">
        <div className="header-title-container">
          <h1 className="page-title">Rendez-vous</h1>
          <p className="page-subtitle">Coordonnez les visites techniques d'évaluation RGE à domicile</p>
        </div>
      </div>

      <div style={{ display: 'grid', gridTemplateColumns: selectedBooking ? '3fr 2fr' : '1fr', gap: '32px' }}>
        {/* Bookings List */}
        <div className="glass-card">
          <div className="table-container">
            <table className="premium-table">
              <thead>
                <tr>
                  <th>Filleul / Adresse</th>
                  <th>Date & Heure</th>
                  <th>Technicien Assigné</th>
                  <th>Statut</th>
                  <th style={{ textAlign: 'right' }}>Actions</th>
                </tr>
              </thead>
              <tbody>
                {bookings.map((b) => {
                  const lead = leads[b.lead_id] || { referee_first_name: 'Filleul', referee_last_name: 'Supprimé' };
                  return (
                    <tr key={b.id}>
                      <td>
                        <div style={{ fontWeight: '600' }}>{lead.referee_first_name} {lead.referee_last_name}</div>
                        <div style={{ fontSize: '12px', color: 'var(--text-muted)', display: 'flex', alignItems: 'center', gap: '4px', marginTop: '4px' }}>
                          <MapPin size={12} /> {lead.referee_address || 'Non renseignée'}
                        </div>
                        {b.notes && (
                          <div style={{ fontSize: '11px', color: 'var(--primary-hover)', marginTop: '4px', fontStyle: 'italic' }}>
                            Note: {b.notes}
                          </div>
                        )}
                      </td>
                      <td>
                        <div style={{ display: 'flex', alignItems: 'center', gap: '6px', fontSize: '13px', fontWeight: '500' }}>
                          <Calendar size={14} style={{ color: 'var(--primary)' }} />
                          {new Date(b.scheduled_at).toLocaleDateString('fr-FR')} à {new Date(b.scheduled_at).toLocaleTimeString('fr-FR', { hour: '2-digit', minute: '2-digit' })}
                        </div>
                      </td>
                      <td>
                        <div style={{ display: 'flex', alignItems: 'center', gap: '6px', fontSize: '13px' }}>
                          <User size={14} style={{ color: 'var(--text-muted)' }} />
                          {b.assigned_technician || <span style={{ color: 'var(--status-pending-text)', fontWeight: '600' }}>Non attribué</span>}
                        </div>
                      </td>
                      <td>{getBookingStatusBadge(b.status)}</td>
                      <td style={{ textAlign: 'right' }}>
                        <button 
                          className="btn btn-secondary" 
                          style={{ padding: '6px 12px', fontSize: '13px' }}
                          onClick={() => handleEditClick(b)}
                        >
                          Gérer <Edit size={12} style={{ marginLeft: '4px' }} />
                        </button>
                      </td>
                    </tr>
                  );
                })}
              </tbody>
            </table>
          </div>
        </div>

        {/* Edit Booking sidebar card */}
        {selectedBooking && (
          <div className="glass-card">
            <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '24px' }}>
              <h3 style={{ fontSize: '20px' }}>Planifier la visite</h3>
              <button 
                onClick={() => setSelectedBooking(null)}
                style={{ background: 'transparent', border: 'none', color: '#94a3b8', cursor: 'pointer' }}
              >
                <X size={20} />
              </button>
            </div>

            <form onSubmit={handleSave}>
              <div className="form-group">
                <label className="form-label">Technicien Assigné</label>
                <input 
                  type="text" 
                  className="form-input" 
                  placeholder="Nom du technicien (ex: Cedric Dumont)"
                  value={technician}
                  onChange={(e) => setTechnician(e.target.value)}
                  required
                />
              </div>

              <div className="form-group">
                <label className="form-label">Date & Heure de Visite</label>
                <input 
                  type="datetime-local" 
                  className="form-input" 
                  value={scheduleDate}
                  onChange={(e) => setScheduleDate(e.target.value)}
                  required
                />
              </div>

              <div className="form-group">
                <label className="form-label">Notes d'intervention</label>
                <textarea 
                  className="form-textarea" 
                  rows={4}
                  placeholder="Indications pour le technicien, souhaits du client..."
                  value={notes}
                  onChange={(e) => setNotes(e.target.value)}
                />
              </div>

              <div className="form-group">
                <label className="form-label">Statut du rendez-vous</label>
                <select 
                  className="form-select"
                  value={status}
                  onChange={(e) => setStatus(e.target.value)}
                >
                  <option value="pending">En attente d'attribution</option>
                  <option value="confirmed">Confirmé</option>
                  <option value="completed">Complété</option>
                  <option value="cancelled">Annulé</option>
                </select>
              </div>

              <div style={{ display: 'flex', gap: '12px', marginTop: '24px' }}>
                <button type="submit" className="btn btn-primary" style={{ flexGrow: 1 }}>
                  Enregistrer
                </button>
                <button 
                  type="button" 
                  className="btn btn-secondary" 
                  onClick={() => setSelectedBooking(null)}
                >
                  Annuler
                </button>
              </div>
            </form>
          </div>
        )}
      </div>
    </div>
  );
}
