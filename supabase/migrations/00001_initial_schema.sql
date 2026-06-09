-- ClimAir Partner Ecosystem 2.0 - Initial Database Schema

-- Enable UUID generation
CREATE EXTENSION IF NOT EXISTS "uuid-ossp";

-- 1. Profiles Table (Partners)
CREATE TABLE IF NOT EXISTS public.profiles (
    id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    full_name TEXT NOT NULL,
    email TEXT UNIQUE NOT NULL,
    phone TEXT,
    referral_code TEXT UNIQUE NOT NULL,
    iban TEXT,
    kyc_status TEXT DEFAULT 'none' CHECK (kyc_status IN ('none', 'pending', 'approved', 'rejected')),
    kyc_feedback TEXT,
    created_at TIMESTAMP WITH TIME ZONE DEFAULT timezone('utc'::text, now()) NOT NULL
);

-- 2. Leads Table (Referrals)
CREATE TABLE IF NOT EXISTS public.leads (
    id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    partner_id UUID REFERENCES public.profiles(id) ON DELETE CASCADE,
    referee_first_name TEXT NOT NULL,
    referee_last_name TEXT NOT NULL,
    referee_phone TEXT NOT NULL,
    referee_email TEXT,
    referee_address TEXT,
    installation_type TEXT CHECK (installation_type IN ('petite', 'standard', 'complete', 'pro')),
    status TEXT DEFAULT 'formulaire_envoye' CHECK (status IN ('formulaire_envoye', 'contact_etabli', 'visite_planifiee', 'devis_signe', 'installation_en_cours', 'prime_payee')),
    project_value_ht NUMERIC DEFAULT 0,
    commission_amount NUMERIC DEFAULT 0,
    source TEXT DEFAULT 'referral' CHECK (source IN ('referral', 'app_booking')),
    created_at TIMESTAMP WITH TIME ZONE DEFAULT timezone('utc'::text, now()) NOT NULL
);

-- 3. Bookings Table (Technician site visits)
CREATE TABLE IF NOT EXISTS public.bookings (
    id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    lead_id UUID REFERENCES public.leads(id) ON DELETE CASCADE UNIQUE,
    partner_id UUID REFERENCES public.profiles(id) ON DELETE CASCADE,
    scheduled_at TIMESTAMP WITH TIME ZONE NOT NULL,
    notes TEXT,
    assigned_technician TEXT,
    status TEXT DEFAULT 'pending' CHECK (status IN ('pending', 'confirmed', 'completed', 'cancelled')),
    created_at TIMESTAMP WITH TIME ZONE DEFAULT timezone('utc'::text, now()) NOT NULL
);

-- 4. Support Tickets Table (SAV after-sales support)
CREATE TABLE IF NOT EXISTS public.support_tickets (
    id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    partner_id UUID REFERENCES public.profiles(id) ON DELETE CASCADE,
    subject TEXT NOT NULL,
    category TEXT CHECK (category IN ('technique', 'facturation', 'autre')),
    description TEXT NOT NULL,
    media_url TEXT,
    status TEXT DEFAULT 'open' CHECK (status IN ('open', 'resolved')),
    created_at TIMESTAMP WITH TIME ZONE DEFAULT timezone('utc'::text, now()) NOT NULL
);

-- Row Level Security (RLS) Configuration
ALTER TABLE public.profiles ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.leads ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.bookings ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.support_tickets ENABLE ROW LEVEL SECURITY;

-- Note: In production, policies would look like this:
-- CREATE POLICY "Partners can read/write their own profiles" ON public.profiles FOR ALL USING (auth.uid() = id);
-- CREATE POLICY "Partners can read their own referrals" ON public.leads FOR SELECT USING (auth.uid() = partner_id);
