-- Supabase-specific hardening after applying initial Prisma SQL to a fresh database.
ALTER TABLE public."Category" ENABLE ROW LEVEL SECURITY;
ALTER TABLE public."Product" ENABLE ROW LEVEL SECURITY;
ALTER TABLE public."StockMovement" ENABLE ROW LEVEL SECURITY;
REVOKE ALL ON TABLE public."Category", public."Product", public."StockMovement" FROM anon, authenticated, PUBLIC;
CREATE ROLE inventory_demo_reader NOLOGIN NOINHERIT NOSUPERUSER NOCREATEDB NOCREATEROLE NOREPLICATION NOBYPASSRLS;
GRANT CONNECT ON DATABASE postgres TO inventory_demo_reader;
GRANT USAGE ON SCHEMA public TO inventory_demo_reader;
GRANT USAGE ON TYPE public."MovementType" TO inventory_demo_reader;
GRANT SELECT ON TABLE public."Category", public."Product", public."StockMovement" TO inventory_demo_reader;
CREATE POLICY inventory_reader_select ON public."Category" FOR SELECT TO inventory_demo_reader USING (true);
CREATE POLICY inventory_reader_select ON public."Product" FOR SELECT TO inventory_demo_reader USING (true);
CREATE POLICY inventory_reader_select ON public."StockMovement" FOR SELECT TO inventory_demo_reader USING (true);
-- Configure a strong password and enable LOGIN securely outside source control.
