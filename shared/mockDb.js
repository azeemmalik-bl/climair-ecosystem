// ClimAir Partner Ecosystem 2.0 - Shared Mock Database & Supabase Wrapper

const MOCK_PROFILES = [
  {
    id: 'd3b07384-d113-49c3-a3d8-55a79668470a',
    full_name: 'Lucas Martin',
    email: 'lucas.martin@gmail.com',
    phone: '+33 6 12 34 56 78',
    referral_code: 'LUCAS50',
    iban: 'FR76 3000 1007 9000 0000 1234 567',
    kyc_status: 'pending',
    kyc_feedback: '',
    created_at: new Date(Date.now() - 30 * 24 * 60 * 60 * 1000).toISOString()
  },
  {
    id: 'e5d89345-c113-49c3-b3d8-55a79668470b',
    full_name: 'Chloé Dubois',
    email: 'chloe.dubois@yahoo.fr',
    phone: '+33 7 98 76 54 32',
    referral_code: 'CHLOE50',
    iban: 'FR76 1000 2000 3000 0000 9876 543',
    kyc_status: 'approved',
    kyc_feedback: '',
    created_at: new Date(Date.now() - 15 * 24 * 60 * 60 * 1000).toISOString()
  }
];

const MOCK_LEADS = [
  {
    id: 'a0eebc99-9c0b-4ef8-bb6d-6bb9bd380a11',
    partner_id: 'd3b07384-d113-49c3-a3d8-55a79668470a',
    referee_first_name: 'Jean',
    referee_last_name: 'Dupont',
    referee_phone: '+33 6 22 33 44 55',
    referee_email: 'jean.dupont@orange.fr',
    referee_address: '12 Rue de la Paix, Paris',
    installation_type: 'standard',
    status: 'formulaire_envoye',
    project_value_ht: 2500,
    commission_amount: 50,
    created_at: new Date(Date.now() - 2 * 24 * 60 * 60 * 1000).toISOString()
  },
  {
    id: 'a0eebc99-9c0b-4ef8-bb6d-6bb9bd380a22',
    partner_id: 'd3b07384-d113-49c3-a3d8-55a79668470a',
    referee_first_name: 'Sophie',
    referee_last_name: 'Lefebvre',
    referee_phone: '+33 6 44 55 66 77',
    referee_email: 'sophie.lefe@gmail.com',
    referee_address: '45 Avenue de la République, Lyon',
    installation_type: 'petite',
    status: 'visite_planifiee',
    project_value_ht: 1500,
    commission_amount: 30,
    created_at: new Date(Date.now() - 5 * 24 * 60 * 60 * 1000).toISOString()
  },
  {
    id: 'a0eebc99-9c0b-4ef8-bb6d-6bb9bd380a33',
    partner_id: 'd3b07384-d113-49c3-a3d8-55a79668470a',
    referee_first_name: 'Marc',
    referee_last_name: 'Moreau',
    referee_phone: '+33 7 11 22 33 44',
    referee_email: 'marc.moreau@outlook.fr',
    referee_address: '88 Boulevard Haussmann, Paris',
    installation_type: 'complete',
    status: 'devis_signe',
    project_value_ht: 5000,
    commission_amount: 100,
    created_at: new Date(Date.now() - 10 * 24 * 60 * 60 * 1000).toISOString()
  },
  {
    id: 'a0eebc99-9c0b-4ef8-bb6d-6bb9bd380a44',
    partner_id: 'e5d89345-c113-49c3-b3d8-55a79668470b',
    referee_first_name: 'Thomas',
    referee_last_name: 'Bernard',
    referee_phone: '+33 6 77 88 99 00',
    referee_email: 'thomas.bernard@sfr.fr',
    referee_address: '15 Rue des Fleurs, Marseille',
    installation_type: 'pro',
    status: 'prime_payee',
    project_value_ht: 10000,
    commission_amount: 200,
    created_at: new Date(Date.now() - 20 * 24 * 60 * 60 * 1000).toISOString()
  }
];

const MOCK_BOOKINGS = [
  {
    id: 'b0eebc99-9c0b-4ef8-bb6d-6bb9bd380b11',
    lead_id: 'a0eebc99-9c0b-4ef8-bb6d-6bb9bd380a22',
    partner_id: 'd3b07384-d113-49c3-a3d8-55a79668470a',
    scheduled_at: new Date(Date.now() + 3 * 24 * 60 * 60 * 1000 + 4 * 60 * 60 * 1000).toISOString(),
    notes: 'Client souhaite une installation dans le salon et la chambre parentale.',
    assigned_technician: 'Cédric Dumont (ClimAir)',
    status: 'confirmed',
    created_at: new Date(Date.now() - 5 * 24 * 60 * 60 * 1000).toISOString()
  }
];

const MOCK_TICKETS = [
  {
    id: 'c0eebc99-9c0b-4ef8-bb6d-6bb9bd380c11',
    partner_id: 'd3b07384-d113-49c3-a3d8-55a79668470a',
    subject: 'Climatiseur fait un bruit anormal',
    category: 'technique',
    description: 'Depuis l installation hier chez mon parrainé Sophie, l unité intérieure émet un cliquetis régulier à haute vitesse. Voir la vidéo jointe pour diagnostic.',
    media_url: 'https://assets.mixkit.co/videos/preview/mixkit-air-conditioner-in-an-office-space-41712-large.mp4',
    status: 'open',
    created_at: new Date(Date.now() - 1 * 24 * 60 * 60 * 1000).toISOString()
  }
];

// Helper to determine active memory space (browser vs node/react-native)
const isBrowser = typeof window !== 'undefined';

const getStorageItem = (key, fallback) => {
  if (isBrowser) {
    try {
      const item = window.localStorage.getItem(key);
      return item ? JSON.parse(item) : fallback;
    } catch (e) {
      console.warn('localStorage error', e);
      return fallback;
    }
  }
  return fallback;
};

const setStorageItem = (key, val) => {
  if (isBrowser) {
    try {
      window.localStorage.setItem(key, JSON.stringify(val));
      // Dispatch custom storage event for sync
      window.dispatchEvent(new Event('mock-db-update'));
    } catch (e) {
      console.warn('localStorage error', e);
    }
  }
};

// Global memory fallbacks if local storage isn't available
let globalDb = {
  profiles: MOCK_PROFILES,
  leads: MOCK_LEADS,
  bookings: MOCK_BOOKINGS,
  tickets: MOCK_TICKETS
};

const getDb = () => {
  if (isBrowser) {
    return {
      profiles: getStorageItem('climair_profiles', MOCK_PROFILES),
      leads: getStorageItem('climair_leads', MOCK_LEADS),
      bookings: getStorageItem('climair_bookings', MOCK_BOOKINGS),
      tickets: getStorageItem('climair_tickets', MOCK_TICKETS)
    };
  }
  return globalDb;
};

const saveDb = (db) => {
  if (isBrowser) {
    setStorageItem('climair_profiles', db.profiles);
    setStorageItem('climair_leads', db.leads);
    setStorageItem('climair_bookings', db.bookings);
    setStorageItem('climair_tickets', db.tickets);
  } else {
    globalDb = db;
  }
};

export const mockDb = {
  reset: () => {
    const db = {
      profiles: MOCK_PROFILES,
      leads: MOCK_LEADS,
      bookings: MOCK_BOOKINGS,
      tickets: MOCK_TICKETS
    };
    saveDb(db);
    return db;
  },

  // 1. Profiles CRUD
  getProfiles: () => {
    return getDb().profiles;
  },

  getProfile: (id) => {
    return getDb().profiles.find(p => p.id === id) || null;
  },

  updateProfile: (id, updates) => {
    const db = getDb();
    const idx = db.profiles.findIndex(p => p.id === id);
    if (idx !== -1) {
      db.profiles[idx] = { ...db.profiles[idx], ...updates };
      saveDb(db);
      return db.profiles[idx];
    }
    return null;
  },

  addProfile: (profile) => {
    const db = getDb();
    const newProfile = {
      id: profile.id || Math.random().toString(36).substr(2, 9),
      full_name: profile.full_name,
      email: profile.email,
      phone: profile.phone || '',
      referral_code: profile.referral_code || profile.full_name.split(' ')[0].toUpperCase() + '50',
      iban: profile.iban || '',
      kyc_status: profile.kyc_status || 'none',
      kyc_feedback: profile.kyc_feedback || '',
      created_at: new Date().toISOString(),
      ...profile
    };
    db.profiles.push(newProfile);
    saveDb(db);
    return newProfile;
  },

  // 2. Leads CRUD
  getLeads: () => {
    return getDb().leads;
  },

  getLeadsForPartner: (partnerId) => {
    return getDb().leads.filter(l => l.partner_id === partnerId);
  },

  getLead: (id) => {
    return getDb().leads.find(l => l.id === id) || null;
  },

  addLead: (lead) => {
    const db = getDb();
    const commissionRates = { petite: 30, standard: 50, complete: 100, pro: 200 };
    const projectValues = { petite: 1500, standard: 2500, complete: 5000, pro: 10000 };

    const rate = commissionRates[lead.installation_type] || 50;
    const value = projectValues[lead.installation_type] || 2500;

    const newLead = {
      id: Math.random().toString(36).substr(2, 9),
      partner_id: lead.partner_id,
      referee_first_name: lead.referee_first_name,
      referee_last_name: lead.referee_last_name,
      referee_phone: lead.referee_phone,
      referee_email: lead.referee_email || '',
      referee_address: lead.referee_address || '',
      installation_type: lead.installation_type || 'standard',
      status: 'formulaire_envoye',
      project_value_ht: value,
      commission_amount: rate,
      created_at: new Date().toISOString()
    };

    db.leads.push(newLead);
    saveDb(db);
    return newLead;
  },

  updateLead: (id, updates) => {
    const db = getDb();
    const idx = db.leads.findIndex(l => l.id === id);
    if (idx !== -1) {
      // Recompute commission rate if installation_type changes
      if (updates.installation_type && updates.installation_type !== db.leads[idx].installation_type) {
        const commissionRates = { petite: 30, standard: 50, complete: 100, pro: 200 };
        const projectValues = { petite: 1500, standard: 2500, complete: 5000, pro: 10000 };
        updates.commission_amount = commissionRates[updates.installation_type] || 50;
        updates.project_value_ht = projectValues[updates.installation_type] || 2500;
      }
      db.leads[idx] = { ...db.leads[idx], ...updates };
      saveDb(db);
      return db.leads[idx];
    }
    return null;
  },

  // 3. Bookings CRUD
  getBookings: () => {
    return getDb().bookings;
  },

  getBookingForLead: (leadId) => {
    return getDb().bookings.find(b => b.lead_id === leadId) || null;
  },

  addBooking: (booking) => {
    const db = getDb();
    const newBooking = {
      id: Math.random().toString(36).substr(2, 9),
      lead_id: booking.lead_id,
      partner_id: booking.partner_id,
      scheduled_at: booking.scheduled_at,
      notes: booking.notes || '',
      assigned_technician: booking.assigned_technician || '',
      status: 'pending',
      created_at: new Date().toISOString()
    };
    db.bookings.push(newBooking);
    saveDb(db);
    return newBooking;
  },

  updateBooking: (id, updates) => {
    const db = getDb();
    const idx = db.bookings.findIndex(b => b.id === id);
    if (idx !== -1) {
      db.bookings[idx] = { ...db.bookings[idx], ...updates };
      saveDb(db);
      return db.bookings[idx];
    }
    return null;
  },

  // 4. Tickets CRUD
  getTickets: () => {
    return getDb().tickets;
  },

  getTicketsForPartner: (partnerId) => {
    return getDb().tickets.filter(t => t.partner_id === partnerId);
  },

  addTicket: (ticket) => {
    const db = getDb();
    const newTicket = {
      id: Math.random().toString(36).substr(2, 9),
      partner_id: ticket.partner_id,
      subject: ticket.subject,
      category: ticket.category || 'autre',
      description: ticket.description,
      media_url: ticket.media_url || '',
      status: 'open',
      created_at: new Date().toISOString()
    };
    db.tickets.push(newTicket);
    saveDb(db);
    return newTicket;
  },

  updateTicket: (id, updates) => {
    const db = getDb();
    const idx = db.tickets.findIndex(t => t.id === id);
    if (idx !== -1) {
      db.tickets[idx] = { ...db.tickets[idx], ...updates };
      saveDb(db);
      return db.tickets[idx];
    }
    return null;
  }
};
