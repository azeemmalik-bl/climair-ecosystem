import React, { createContext, useContext, useState, useEffect } from 'react';

const LanguageContext = createContext();

export const translations = {
  FR: {
    // Sidebar
    nav_overview: "Vue d'ensemble",
    nav_partners: 'Partenaires',
    nav_leads: 'Recommandations',
    nav_bookings: 'Rendez-vous',
    nav_tickets: 'Support client',
    nav_admin: 'Admin ClimAir',
    nav_super: 'Super Administrateur',
    
    // Overview Page
    overview_title: "Vue d'ensemble",
    overview_subtitle: "Pilotez le programme de parrainage ClimAir 2.0",
    overview_reset_db: "Réinitialiser BDD Démo",
    metric_leads: "Recommandations Totales",
    metric_paid: "Commissions Versées",
    metric_pending: "Commissions en Attente",
    metric_partners: "Partenaires Actifs",
    recent_leads: "Recommandations Récentes",
    table_referee: "Filleul",
    table_type: "Type d'installation",
    table_value: "Valeur HT",
    table_status: "Statut",
    conversion_pipeline: "Pipeline de conversion",
    
    // Partners Page
    partners_title: "Gestion des Partenaires",
    partners_subtitle: "Validez les comptes IBAN et suivez l'activité des parrains",
    table_partner: "Partenaire",
    table_referral_code: "Code Parrain",
    table_kyc_status: "Statut KYC",
    table_date: "Date d'inscription",
    table_actions: "Actions",
    kyc_approved: "Approuvé",
    kyc_pending: "En attente",
    kyc_rejected: "Rejeté",
    kyc_none: "Aucun IBAN",
    kyc_modal_title: "Validation KYC - Partenaire",
    kyc_modal_desc: "Veuillez vérifier les informations IBAN avant d'approuver ou de rejeter la demande de retrait.",
    kyc_modal_approve: "Approuver l'IBAN",
    kyc_modal_reject: "Rejeter l'IBAN",
    kyc_modal_feedback_label: "Motif du rejet (optionnel) :",
    kyc_modal_close: "Fermer",
    
    // Leads Page
    leads_title: "Suivi des Recommandations",
    leads_subtitle: "Mettez à jour le statut des opportunités et déclenchez les primes",
    table_partner_source: "Parrain / Source",
    table_referee_details: "Filleul & Contacts",
    table_commission: "Commission",
    installation_petite: "Petite",
    installation_standard: "Standard",
    installation_complete: "Maison",
    installation_pro: "Pro",
    status_formulaire_envoye: "Formulaire envoyé",
    status_contact_etabli: "Contact établi",
    status_visite_planifiee: "Visite planifiée",
    status_devis_signe: "Devis signé",
    status_installation_en_cours: "Installation en cours",
    status_prime_payee: "Prime payée",
    
    // Bookings Page
    bookings_title: "Rendez-vous & Techniques",
    bookings_subtitle: "Planifiez les visites techniques chez les clients parrainés",
    table_booking_date: "Date de visite",
    table_technician: "Technicien assigné",
    table_notes: "Notes / Instructions",
    booking_status_pending: "Planifié",
    booking_status_confirmed: "Confirmé",
    booking_status_completed: "Terminé",
    booking_modal_title: "Planification d'une visite",
    booking_modal_tech_label: "Technicien :",
    booking_modal_notes_label: "Notes additionnelles :",
    booking_modal_save: "Enregistrer le rendez-vous",
    
    // Tickets Page
    tickets_title: "Support & SAV Partenaires",
    tickets_subtitle: "Répondez aux demandes d'assistance technique et commerciale",
    table_subject: "Sujet / Problème",
    table_category: "Catégorie",
    table_attachment: "Pièce jointe",
    ticket_category_technique: "Technique",
    ticket_category_commission: "Commission / IBAN",
    ticket_category_autre: "Autre",
    ticket_status_open: "Ouvert",
    ticket_status_resolved: "Résolu",
    ticket_action_resolve: "Marquer comme résolu",
    ticket_view_video: "Voir la vidéo"
  },
  EN: {
    // Sidebar
    nav_overview: "Overview",
    nav_partners: 'Partners',
    nav_leads: 'Referrals',
    nav_bookings: 'Appointments',
    nav_tickets: 'Customer Support',
    nav_admin: 'ClimAir Admin',
    nav_super: 'Super Administrator',
    
    // Overview Page
    overview_title: "Overview",
    overview_subtitle: "Manage the ClimAir 2.0 Referral Program",
    overview_reset_db: "Reset Demo DB",
    metric_leads: "Total Referrals",
    metric_paid: "Commissions Paid",
    metric_pending: "Commissions Pending",
    metric_partners: "Active Partners",
    recent_leads: "Recent Referrals",
    table_referee: "Referee",
    table_type: "Installation Type",
    table_value: "Value (ex. VAT)",
    table_status: "Status",
    conversion_pipeline: "Conversion Pipeline",
    
    // Partners Page
    partners_title: "Partner Management",
    partners_subtitle: "Validate IBAN accounts and monitor referral activity",
    table_partner: "Partner",
    table_referral_code: "Referral Code",
    table_kyc_status: "KYC Status",
    table_date: "Registration Date",
    table_actions: "Actions",
    kyc_approved: "Approved",
    kyc_pending: "Pending",
    kyc_rejected: "Rejected",
    kyc_none: "No IBAN",
    kyc_modal_title: "KYC Validation - Partner",
    kyc_modal_desc: "Please review the IBAN information before approving or rejecting this withdrawal request.",
    kyc_modal_approve: "Approve IBAN",
    kyc_modal_reject: "Reject IBAN",
    kyc_modal_feedback_label: "Rejection Reason (optional):",
    kyc_modal_close: "Close",
    
    // Leads Page
    leads_title: "Referral Tracking",
    leads_subtitle: "Update opportunity status and trigger commissions",
    table_partner_source: "Partner / Source",
    table_referee_details: "Referee & Contact",
    table_commission: "Commission",
    installation_petite: "Small",
    installation_standard: "Standard",
    installation_complete: "Home",
    installation_pro: "Pro",
    status_formulaire_envoye: "Form Submitted",
    status_contact_etabli: "Contact Established",
    status_visite_planifiee: "Visit Scheduled",
    status_devis_signe: "Quote Signed",
    status_installation_en_cours: "Installation in Progress",
    status_prime_payee: "Commission Paid",
    
    // Bookings Page
    bookings_title: "Appointments & Tech Visits",
    bookings_subtitle: "Schedule technician visits at referred clients' homes",
    table_booking_date: "Visit Date",
    table_technician: "Assigned Technician",
    table_notes: "Notes / Instructions",
    booking_status_pending: "Scheduled",
    booking_status_confirmed: "Confirmed",
    booking_status_completed: "Completed",
    booking_modal_title: "Schedule a Visit",
    booking_modal_tech_label: "Technician:",
    booking_modal_notes_label: "Additional Notes:",
    booking_modal_save: "Save Appointment",
    
    // Tickets Page
    tickets_title: "Support & Partner Service",
    tickets_subtitle: "Resolve technical and commercial assistance requests",
    table_subject: "Subject / Issue",
    table_category: "Category",
    table_attachment: "Attachment",
    ticket_category_technique: "Technical",
    ticket_category_commission: "Commission / IBAN",
    ticket_category_autre: "Other",
    ticket_status_open: "Open",
    ticket_status_resolved: "Resolved",
    ticket_action_resolve: "Mark as Resolved",
    ticket_view_video: "Watch Video"
  }
};

export function LanguageProvider({ children }) {
  const [language, setLanguage] = useState('FR');

  useEffect(() => {
    if (typeof window !== 'undefined') {
      const stored = window.localStorage.getItem('climair_admin_lang');
      if (stored) {
        setLanguage(stored);
      }
    }
  }, []);

  const changeLanguage = (lang) => {
    setLanguage(lang);
    if (typeof window !== 'undefined') {
      window.localStorage.setItem('climair_admin_lang', lang);
      window.dispatchEvent(new Event('admin-lang-update'));
    }
  };

  const t = translations[language] || translations.FR;

  return (
    <LanguageContext.Provider value={{ language, setLanguage: changeLanguage, t }}>
      {children}
    </LanguageContext.Provider>
  );
}

export function useLanguage() {
  return useContext(LanguageContext);
}
