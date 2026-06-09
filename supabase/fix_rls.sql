-- ClimAir Ecosystem - SQL script to fix RLS Policies
-- Copy and paste this script into your Supabase Dashboard SQL Editor (https://supabase.com -> your project -> SQL Editor -> New Query) and click Run.

-- Option A: Disable RLS entirely for seamless local/demo testing
ALTER TABLE profiles DISABLE ROW LEVEL SECURITY;
ALTER TABLE leads DISABLE ROW LEVEL SECURITY;
ALTER TABLE bookings DISABLE ROW LEVEL SECURITY;
ALTER TABLE support_tickets DISABLE ROW LEVEL SECURITY;

-- Option B (Alternative): If you prefer to keep RLS active but grant open access for testing, run these:
-- DROP POLICY IF EXISTS "Public access" ON profiles;
-- CREATE POLICY "Public access" ON profiles FOR ALL USING (true) WITH CHECK (true);
-- DROP POLICY IF EXISTS "Public access" ON leads;
-- CREATE POLICY "Public access" ON leads FOR ALL USING (true) WITH CHECK (true);
-- DROP POLICY IF EXISTS "Public access" ON bookings;
-- CREATE POLICY "Public access" ON bookings FOR ALL USING (true) WITH CHECK (true);
-- DROP POLICY IF EXISTS "Public access" ON support_tickets;
-- CREATE POLICY "Public access" ON support_tickets FOR ALL USING (true) WITH CHECK (true);
