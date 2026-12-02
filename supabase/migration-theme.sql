-- ============================================
-- OCEAN PRODUS — Migrare: temă / stil configurabil din admin
-- Rulează în Supabase: SQL Editor > New query > lipești tot > Run
-- Valori acceptate: 'default' (clasic) sau 'christmas' (Crăciun)
-- ============================================

alter table settings add column if not exists theme text default 'default';
update settings set theme = 'default' where theme is null;
