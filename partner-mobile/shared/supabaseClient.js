// ClimAir Partner Ecosystem 2.0 - Local Supabase Client & Data Service Wrapper

import { createClient } from '@supabase/supabase-js';
import { mockDb } from './mockDb';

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

export const supabase = isRealSupabase 
  ? createClient(supabaseUrl, supabaseAnonKey) 
  : null;

export const dataService = {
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
      const commissionRates = { petite: 30, standard: 50, complete: 100, pro: 200 };
      const projectValues = { petite: 1500, standard: 2500, complete: 5000, pro: 10000 };
      const commission_amount = commissionRates[lead.installation_type] || 50;
      const project_value_ht = projectValues[lead.installation_type] || 2500;

      // Safety check: ensure partner profile exists in the real Supabase database
      try {
        const { data: profileCheck, error: checkError } = await supabase
          .from('profiles')
          .select('id')
          .eq('id', lead.partner_id);

        if (!checkError && (!profileCheck || profileCheck.length === 0)) {
          console.log(`Partner profile ${lead.partner_id} missing from live database. Creating on the fly...`);
          // Fetch from mockDb or define dummy to satisfy FK
          const mockProfile = mockDb.getProfile(lead.partner_id) || {
            full_name: 'Lucas Martin',
            email: 'lucas.martin@gmail.com',
            phone: '+33 6 12 34 56 78',
            referral_code: 'LUCAS50'
          };

          await supabase.from('profiles').insert([{
            id: lead.partner_id,
            full_name: mockProfile.full_name,
            email: mockProfile.email,
            phone: mockProfile.phone,
            referral_code: mockProfile.referral_code,
            kyc_status: 'none'
          }]);
        }
      } catch (err) {
        console.warn("Safety check for partner profile failed:", err);
      }

      try {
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
            commission_amount,
            source: lead.source || 'referral'
          }])
          .select()
          .single();
        if (error) throw error;
        return data;
      } catch (insertError) {
        console.warn("Supabase insert with source failed, retrying without source column:", insertError);
        // Fallback retry if migration wasn't run yet on the database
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
  },

  signUp: async (email, password, fullName, phone) => {
    if (isRealSupabase) {
      const { data, error } = await supabase.auth.signUp({
        email,
        password,
        options: {
          data: {
            full_name: fullName,
            phone: phone
          }
        }
      });
      if (error) throw error;
      
      if (data.user) {
        // Create user profile in profiles table
        const { error: profileError } = await supabase.from('profiles').insert([{
          id: data.user.id,
          full_name: fullName,
          email,
          phone,
          referral_code: fullName.split(' ')[0].toUpperCase() + Math.floor(10 + Math.random() * 90),
          kyc_status: 'none'
        }]);
        if (profileError) console.error("Error creating profile", profileError);
      }
      return data;
    } else {
      // Mock signup
      const profiles = mockDb.getProfiles();
      const existing = profiles.find(p => p.email.toLowerCase() === email.toLowerCase());
      if (existing) throw new Error("Cet email est déjà enregistré ! / This email is already registered!");
      
      const newProfile = mockDb.addProfile({
        full_name: fullName,
        email,
        phone,
        kyc_status: 'none'
      });
      return { user: { id: newProfile.id, email }, profile: newProfile };
    }
  },

  signIn: async (email, password) => {
    if (isRealSupabase) {
      const { data, error } = await supabase.auth.signInWithPassword({
        email,
        password
      });
      if (error) throw error;
      
      const { data: profiles, error: profileErr } = await supabase
        .from('profiles')
        .select('*')
        .eq('id', data.user.id);
      
      let profile = profiles && profiles[0];
      if (!profile) {
        console.log("Profile missing for user", data.user.id, " - creating one automatically.");
        const fallbackName = data.user.user_metadata?.full_name || email.split('@')[0];
        const fallbackPhone = data.user.user_metadata?.phone || '';
        
        try {
          const { data: newProfile, error: createErr } = await supabase
            .from('profiles')
            .insert([{
              id: data.user.id,
              full_name: fallbackName,
              email: data.user.email,
              phone: fallbackPhone,
              referral_code: fallbackName.split(' ')[0].toUpperCase() + Math.floor(10 + Math.random() * 90),
              kyc_status: 'none'
            }])
            .select();
          
          if (!createErr && newProfile && newProfile[0]) {
            profile = newProfile[0];
          } else {
            throw createErr || new Error("Failed to insert profile row");
          }
        } catch (err) {
          console.warn("Could not insert profile in database, using memory fallback profile", err);
          profile = {
            id: data.user.id,
            full_name: fallbackName,
            email: data.user.email,
            phone: fallbackPhone,
            referral_code: fallbackName.split(' ')[0].toUpperCase() + '50',
            kyc_status: 'none'
          };
        }
      }
      return { user: data.user, session: data.session, profile };
    } else {
      // Mock signin
      const profiles = mockDb.getProfiles();
      const match = profiles.find(p => p.email.toLowerCase() === email.toLowerCase());
      if (!match) throw new Error("Identifiants incorrects ou utilisateur introuvable ! / Invalid credentials or user not found!");
      return { user: { id: match.id, email: match.email }, profile: match };
    }
  },
  
  resetPassword: async (email) => {
    if (isRealSupabase) {
      try {
        const { error } = await supabase.auth.resetPasswordForEmail(email, {
          redirectTo: 'http://localhost:8081/reset-password',
        });
        if (error) throw error;
      } catch (err) {
        if (err.message?.toLowerCase().includes('rate limit') || err.status === 429) {
          throw new Error("Limite d'envoi dépassée (1 email/min max) ! Veuillez patienter 60s ou augmenter la limite dans votre console Supabase (Auth -> Rate Limits -> Email). Vous pouvez aussi tester directement en tapant http://localhost:8081/reset-password dans votre navigateur. / Email rate limit exceeded! Please wait 60s or raise limits in Supabase Console. You can also test directly by navigating to http://localhost:8081/reset-password.");
        }
        throw err;
      }
    } else {
      // Mock reset password
      const profiles = mockDb.getProfiles();
      const match = profiles.find(p => p.email.toLowerCase() === email.toLowerCase());
      if (!match) throw new Error("Cet email n'est pas enregistré ! / This email is not registered!");
    }
  },

  updatePassword: async (newPassword) => {
    if (isRealSupabase) {
      const { error } = await supabase.auth.updateUser({
        password: newPassword
      });
      if (error) throw error;
    } else {
      console.log("Mock updated password to", newPassword);
    }
  },
  
  signOut: async () => {
    if (isRealSupabase) {
      const { error } = await supabase.auth.signOut();
      if (error) throw error;
    }
  }
};
