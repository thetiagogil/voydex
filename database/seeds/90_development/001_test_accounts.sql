-- ============================================================================
-- Source
-- ============================================================================
-- Primary: Voydex local test accounts (README.md in this folder).
-- ============================================================================
-- File Scope
-- ============================================================================
-- The local test accounts, each one there for one kind of check. Every one
-- logs in with the password 123456. Local Supabase only: never apply this
-- file to a hosted project.
-- ============================================================================

WITH test_accounts (account_key, email) AS (
  VALUES
    ('new', 'new@voydex.test'),
    ('journey', 'journey@voydex.test'),
    ('every', 'every@voydex.test'),
    ('plans', 'plans@voydex.test'),
    ('specialist', 'specialist@voydex.test'),
    ('trainer', 'trainer@voydex.test'),
    ('long', 'long@voydex.test')
)
INSERT INTO auth.users (
  instance_id,
  id,
  aud,
  role,
  email,
  encrypted_password,
  email_confirmed_at,
  confirmation_token,
  recovery_token,
  email_change_token_new,
  email_change,
  raw_app_meta_data,
  raw_user_meta_data,
  is_super_admin,
  created_at,
  updated_at,
  phone,
  phone_change,
  phone_change_token,
  reauthentication_token,
  is_sso_user,
  is_anonymous
)
SELECT
  '00000000-0000-0000-0000-000000000000',
  md5('voydex-test:account:' || account_key)::uuid,
  'authenticated',
  'authenticated',
  email,
  crypt('123456', gen_salt('bf')),
  '2026-07-01 09:00:00+00',
  '',
  '',
  '',
  '',
  '{"provider":"email","providers":["email"]}',
  '{}',
  false,
  '2026-07-01 09:00:00+00',
  '2026-07-01 09:00:00+00',
  NULL,
  '',
  '',
  '',
  false,
  false
FROM test_accounts;

WITH test_accounts (account_key, email) AS (
  VALUES
    ('new', 'new@voydex.test'),
    ('journey', 'journey@voydex.test'),
    ('every', 'every@voydex.test'),
    ('plans', 'plans@voydex.test'),
    ('specialist', 'specialist@voydex.test'),
    ('trainer', 'trainer@voydex.test'),
    ('long', 'long@voydex.test')
)
INSERT INTO auth.identities (
  id,
  provider_id,
  user_id,
  identity_data,
  provider,
  last_sign_in_at,
  created_at,
  updated_at
)
SELECT
  md5('voydex-test:account:' || account_key)::uuid,
  md5('voydex-test:account:' || account_key)::uuid,
  md5('voydex-test:account:' || account_key)::uuid,
  jsonb_build_object(
    'sub', md5('voydex-test:account:' || account_key)::uuid,
    'email', email,
    'email_verified', true,
    'phone_verified', false
  ),
  'email',
  '2026-07-01 09:00:00+00',
  '2026-07-01 09:00:00+00',
  '2026-07-01 09:00:00+00'
FROM test_accounts;

-- What each trainer is called. New trainer keeps an empty profile, so Log in
-- asks for a trainer and Welcome shows. Icons come from the app's own list
-- (src/config/profile-icons.ts).
WITH test_profiles (account_key, display_name, default_trainer_name, icon_slug) AS (
  VALUES
    ('journey', 'Ana', 'Ana', 'totodile'),
    ('every', 'Kai', 'Kai', 'pikachu'),
    ('plans', 'Pat', 'Pat', 'chespin'),
    ('specialist', 'Marina', 'Marina', 'squirtle'),
    ('trainer', 'Theo', 'Theo', 'eevee'),
    -- The longest names the app takes: 24 and 12 characters.
    ('long', 'Maximiliana Featherstone', 'Christabelle', 'fennekin')
)
UPDATE public.profiles AS profile
SET
  display_name = test_profiles.display_name,
  default_trainer_name = test_profiles.default_trainer_name,
  icon_form_id = form.id,
  welcome_completed_at = '2026-07-01 09:05:00+00'
FROM test_profiles
JOIN reference.pokemon_forms AS form ON form.slug = test_profiles.icon_slug
WHERE profile.id = md5('voydex-test:account:' || test_profiles.account_key)::uuid;
