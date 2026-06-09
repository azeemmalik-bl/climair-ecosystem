-- Seed Data for ClimAir Partner Ecosystem 2.0

-- 1. Insert Mock Partner Profiles
INSERT INTO public.profiles (id, full_name, email, phone, referral_code, iban, kyc_status, created_at)
VALUES 
('d3b07384-d113-49c3-a3d8-55a79668470a', 'Lucas Martin', 'lucas.martin@gmail.com', '+33 6 12 34 56 78', 'LUCAS50', 'FR76 3000 1007 9000 0000 1234 567', 'pending', now() - INTERVAL '30 days')
ON CONFLICT (id) DO NOTHING;

INSERT INTO public.profiles (id, full_name, email, phone, referral_code, iban, kyc_status, created_at)
VALUES 
('e5d89345-c113-49c3-b3d8-55a79668470b', 'Chloé Dubois', 'chloe.dubois@yahoo.fr', '+33 7 98 76 54 32', 'CHLOE50', 'FR76 1000 2000 3000 0000 9876 543', 'approved', now() - INTERVAL '15 days')
ON CONFLICT (id) DO NOTHING;

-- 2. Insert Leads (Referrals) linked to partners
-- Lead for Lucas Martin (Formulaire Envoyé)
INSERT INTO public.leads (id, partner_id, referee_first_name, referee_last_name, referee_phone, referee_email, referee_address, installation_type, status, project_value_ht, commission_amount, source, created_at)
VALUES
('a0eebc99-9c0b-4ef8-bb6d-6bb9bd380a11', 'd3b07384-d113-49c3-a3d8-55a79668470a', 'Jean', 'Dupont', '+33 6 22 33 44 55', 'jean.dupont@orange.fr', '12 Rue de la Paix, Paris', 'standard', 'formulaire_envoye', 2500, 50, 'referral', now() - INTERVAL '2 days')
ON CONFLICT (id) DO NOTHING;

-- Lead for Lucas Martin (Visite Planifiée + Booking)
INSERT INTO public.leads (id, partner_id, referee_first_name, referee_last_name, referee_phone, referee_email, referee_address, installation_type, status, project_value_ht, commission_amount, source, created_at)
VALUES
('a0eebc99-9c0b-4ef8-bb6d-6bb9bd380a22', 'd3b07384-d113-49c3-a3d8-55a79668470a', 'Sophie', 'Lefebvre', '+33 6 44 55 66 77', 'sophie.lefe@gmail.com', '45 Avenue de la République, Lyon', 'petite', 'visite_planifiee', 1500, 30, 'app_booking', now() - INTERVAL '5 days')
ON CONFLICT (id) DO NOTHING;

-- Lead for Lucas Martin (Devis Signé / Commission Pending)
INSERT INTO public.leads (id, partner_id, referee_first_name, referee_last_name, referee_phone, referee_email, referee_address, installation_type, status, project_value_ht, commission_amount, source, created_at)
VALUES
('a0eebc99-9c0b-4ef8-bb6d-6bb9bd380a33', 'd3b07384-d113-49c3-a3d8-55a79668470a', 'Marc', 'Moreau', '+33 7 11 22 33 44', 'marc.moreau@outlook.fr', '88 Boulevard Haussmann, Paris', 'complete', 'devis_signe', 5000, 100, 'referral', now() - INTERVAL '10 days')
ON CONFLICT (id) DO NOTHING;

-- Lead for Chloé Dubois (Prime Payée / Installation Terminée)
INSERT INTO public.leads (id, partner_id, referee_first_name, referee_last_name, referee_phone, referee_email, referee_address, installation_type, status, project_value_ht, commission_amount, source, created_at)
VALUES
('a0eebc99-9c0b-4ef8-bb6d-6bb9bd380a44', 'e5d89345-c113-49c3-b3d8-55a79668470b', 'Thomas', 'Bernard', '+33 6 77 88 99 00', 'thomas.bernard@sfr.fr', '15 Rue des Fleurs, Marseille', 'pro', 'prime_payee', 10000, 200, 'referral', now() - INTERVAL '20 days')
ON CONFLICT (id) DO NOTHING;

-- 3. Insert Bookings linked to leads
-- Booking for Sophie Lefebvre (Visite Planifiée)
INSERT INTO public.bookings (id, lead_id, partner_id, scheduled_at, notes, assigned_technician, status, created_at)
VALUES
('b0eebc99-9c0b-4ef8-bb6d-6bb9bd380b11', 'a0eebc99-9c0b-4ef8-bb6d-6bb9bd380a22', 'd3b07384-d113-49c3-a3d8-55a79668470a', now() + INTERVAL '3 days 4 hours', 'Client souhaite une installation dans le salon et la chambre parentale.', 'Cédric Dumont (ClimAir)', 'confirmed', now() - INTERVAL '5 days')
ON CONFLICT (id) DO NOTHING;

-- 4. Insert Support Tickets (SAV)
INSERT INTO public.support_tickets (id, partner_id, subject, category, description, media_url, status, created_at)
VALUES
('c0eebc99-9c0b-4ef8-bb6d-6bb9bd380c11', 'd3b07384-d113-49c3-a3d8-55a79668470a', 'Climatiseur fait un bruit anormal', 'technique', 'Depuis l installation hier chez mon parrainé Sophie, l unité intérieure émet un cliquetis régulier à haute vitesse. Voir la vidéo jointe pour diagnostic.', 'https://assets.mixkit.co/videos/preview/mixkit-air-conditioner-in-an-office-space-41712-large.mp4', 'open', now() - INTERVAL '1 day')
ON CONFLICT (id) DO NOTHING;
