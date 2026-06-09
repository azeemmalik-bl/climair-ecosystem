// ClimAir Partner Ecosystem 2.0 - Shared Supabase Client & Unified Data Service

import { createClient } from '@supabase/supabase-js';
import { mockDb } from './mockDb';

// 1. Resolve environment variables dynamically across Next.js and Expo React Native
const getEnv = (key) => {
  if (typeof process !== 'undefined' && process.env) {
    return (
      process.env[key] ||
      process.env[`NEXT_PUBLIC_${key}`] ||
      process.env[`EXPO_PUBLIC_${key}`]
    );
  }
  return null;
};

const supabaseUrl = 
  getEnv('SUPABASE_URL') || 
  getEnv('NEXT_PUBLIC_SUPABASE_URL') || 
  getEnv('EXPO_PUBLIC_SUPABASE_URL');

const supabaseAnonKey = 
  getEnv('SUPABASE_ANON_KEY') || 
  getEnv('NEXT_PUBLIC_SUPABASE_ANON_KEY') || 
  getEnv('EXPO_PUBLIC_SUPABASE_ANON_KEY') ||
  getEnv('SUPABASE_PUBLISHABLE_KEY') ||
  getEnv('NEXT_PUBLIC_SUPABASE_PUBLISHABLE_KEY') ||
  getEnv('EXPO_PUBLIC_SUPABASE_PUBLISHABLE_KEY');

export const isRealSupabase = !!(supabaseUrl && supabaseAnonKey);

if (isRealSupabase) {
  console.log('✅ Connection to live Supabase backend detected!');
} else {
  console.log('⚠️ Running in mock mode: Supabase environment variables are missing. Using local mockDb.');
}

// Initialize real client if variables are present
export const supabase = isRealSupabase 
  ? createClient(supabaseUrl, supabaseAnonKey) 
  : null;

// 2. Unified Data Service Wrapper
// Automatically switches between Supabase PostgreSQL operations and localStorage mockDB fallback.
export const dataService = {
  // Profiles (Partners)
  getProfiles: async () => {
    if (isRealSupabase) {
      const { data, error } = await supabase
        .from('profiles')
        .select('*')
        .order('created_at', { ascending: false });
      if (error) throw error;
      return data;
    }
    return mockDb.getProfiles();
  },

  getProfile: async (id) => {
    if (isRealSupabase) {
      const { data, error } = await supabase
        .from('profiles')
        .select('*')
        .eq('id', id)
        .single();
      if (error) throw error;
      return data;
    }
    return mockDb.getProfile(id);
  },

  updateProfile: async (id, updates) => {
    if (isRealSupabase) {
      const { data, error } = await supabase
        .from('profiles')
        .update(updates)
        .eq('id', id)
        .select()
        .single();
      if (error) throw error;
      return data;
    }
    return mockDb.updateProfile(id, updates);
  },

  // Leads (Referrals)
  getLeads: async () => {
    if (isRealSupabase) {
      const { data, error } = await supabase
        .from('leads')
        .select('*')
        .order('created_at', { ascending: false });
      if (error) throw error;
      return data;
    }
    return mockDb.getLeads();
  },

  getLeadsForPartner: async (partnerId) => {
    if (isRealSupabase) {
      const { data, error } = await supabase
        .from('leads')
        .select('*')
        .eq('partner_id', partnerId)
        .order('created_at', { ascending: false });
      if (error) throw error;
      return data;
    }
    return mockDb.getLeadsForPartner(partnerId);
  },

  addLead: async (lead) => {
    if (isRealSupabase) {
      // Calculate project values and commission rates based on installation types
      const commissionRates = { petite: 30, standard: 50, complete: 100, pro: 200 };
      const projectValues = { petite: 1500, standard: 2500, complete: 5000, pro: 10000 };
      const commission_amount = commissionRates[lead.installation_type] || 50;
      const project_value_ht = projectValues[lead.installation_type] || 2500;

      const { data, error } = await supabase
        .from('leads')
        .insert([{
          partner_id: lead.partner_id,
          referee_first_name: lead.referee_first_name,
          referee_last_name: lead.referee_last_name,
          referee_phone: lead.referee_phone,
          referee_email: lead.referee_email || '',
          referee_address: lead.referee_address || '',
          installation_type: lead.installation_type || 'standard',
          status: 'formulaire_envoye',
          project_value_ht,
          commission_amount
        }])
        .select()
        .single();
      if (error) throw error;
      return data;
    }
    return mockDb.addLead(lead);
  },

  updateLead: async (id, updates) => {
    if (isRealSupabase) {
      const { data, error } = await supabase
        .from('leads')
        .update(updates)
        .eq('id', id)
        .select()
        .single();
      if (error) throw error;
      return data;
    }
    return mockDb.updateLead(id, updates);
  },

  // Bookings (Technician visits)
  getBookings: async () => {
    if (isRealSupabase) {
      const { data, error } = await supabase
        .from('bookings')
        .select('*')
        .order('scheduled_at', { ascending: true });
      if (error) throw error;
      return data;
    }
    return mockDb.getBookings();
  },

  addBooking: async (booking) => {
    if (isRealSupabase) {
      const { data, error } = await supabase
        .from('bookings')
        .insert([{
          lead_id: booking.lead_id,
          partner_id: booking.partner_id,
          scheduled_at: booking.scheduled_at,
          notes: booking.notes || '',
          assigned_technician: booking.assigned_technician || '',
          status: 'pending'
        }])
        .select()
        .single();
      if (error) throw error;
      return data;
    }
    return mockDb.addBooking(booking);
  },

  updateBooking: async (id, updates) => {
    if (isRealSupabase) {
      const { data, error } = await supabase
        .from('bookings')
        .update(updates)
        .eq('id', id)
        .select()
        .single();
      if (error) throw error;
      return data;
    }
    return mockDb.updateBooking(id, updates);
  },

  // Support Tickets (SAV)
  getTickets: async () => {
    if (isRealSupabase) {
      const { data, error } = await supabase
        .from('support_tickets')
        .select('*')
        .order('created_at', { ascending: false });
      if (error) throw error;
      return data;
    }
    return mockDb.getTickets();
  },

  getTicketsForPartner: async (partnerId) => {
    if (isRealSupabase) {
      const { data, error } = await supabase
        .from('support_tickets')
        .select('*')
        .eq('partner_id', partnerId)
        .order('created_at', { ascending: false });
      if (error) throw error;
      return data;
    }
    return mockDb.getTicketsForPartner(partnerId);
  },

  addTicket: async (ticket) => {
    if (isRealSupabase) {
      const { data, error } = await supabase
        .from('support_tickets')
        .insert([{
          partner_id: ticket.partner_id,
          subject: ticket.subject,
          category: ticket.category || 'autre',
          description: ticket.description,
          media_url: ticket.media_url || '',
          status: 'open'
        }])
        .select()
        .single();
      if (error) throw error;
      return data;
    }
    return mockDb.addTicket(ticket);
  },

  updateTicket: async (id, updates) => {
    if (isRealSupabase) {
      const { data, error } = await supabase
        .from('support_tickets')
        .update(updates)
        .eq('id', id)
        .select()
        .single();
      if (error) throw error;
      return data;
    }
    return mockDb.updateTicket(id, updates);
  }
};
