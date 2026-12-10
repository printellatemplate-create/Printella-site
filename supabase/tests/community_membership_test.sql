-- ============================================================
--  Test for the Community membership / identity changes.
--  Runs everything inside one transaction and ROLLS BACK at the
--  end, so it leaves no data behind. Stops at the first failure.
--  Run with psql (as the database owner):  psql -f this-file
-- ============================================================
begin;
set local client_min_messages = warning;

create temp table t_ok (n serial, what text);
create or replace function pg_temp.ok(cond boolean, what text) returns void language plpgsql as $$
begin
  if cond is not true then raise exception 'FAILED: %', what; end if;
  insert into t_ok (what) values (what);
end $$;
-- Run a call that must fail with a circle:<reason> error.
create or replace function pg_temp.fails(sql text, reason text) returns void language plpgsql as $$
begin
  execute sql;
  raise exception 'FAILED: expected circle:% from %', reason, sql;
exception when others then
  if sqlerrm not like 'circle:' || reason || '%' then raise exception 'FAILED: expected circle:%, got % (from %)', reason, sqlerrm, sql; end if;
  insert into t_ok (what) values ('fails with ' || reason || ': ' || left(sql, 60));
end $$;
create temp table t_v (k text primary key, v text);
create or replace function pg_temp.v(k text) returns text language sql as $$ select v from t_v where t_v.k = $1 $$;
grant all on t_ok, t_v, t_ok_n_seq to anon, authenticated;

-- Act as the admin.
set local role authenticated;
select set_config('request.jwt.claims', '{"email":"admin@example.com"}', true);

-- 1. Old template exists before anyone joins.
reset role;
insert into public.circle_items (kind, title, canva_link, created_at) values ('template', 'Old template', 'https://www.canva.com/x', now() - interval '60 days');
set local role authenticated;

-- 2. Admin adds Ana (active for a month) and gets a code.
insert into t_v select 'ana', public.circle_admin_add_member('Ana Santos', 'ana.crafts', 'paid', 2, now() + interval '30 days')::text;
insert into t_v select 'ana_id', (pg_temp.v('ana')::jsonb ->> 'id');
insert into t_v select 'ana_code1', (pg_temp.v('ana')::jsonb ->> 'code');
select pg_temp.ok(pg_temp.v('ana_code1') ~ '^[A-Z0-9]{4}-[A-Z0-9]{4}-[A-Z0-9]{4}$', 'admin add member returns a code');

-- Visitors (anon) can't use admin functions or read the tables.
set local role anon;
select pg_temp.ok(not has_function_privilege('anon', 'public.circle_admin_renew(uuid,integer)', 'execute'), 'anon cannot run admin renew');
select pg_temp.ok(not has_table_privilege('anon', 'private.circle_pins', 'select'), 'anon cannot read PINs');
select pg_temp.ok((select count(*) from public.circle_memberships) = 0, 'anon sees no memberships (RLS)');
select pg_temp.ok((select count(*) from public.circle_renewal_requests) = 0, 'anon sees no renewal requests (RLS)');

-- 3. Ana logs in with her code, sets a PIN and posts.
select pg_temp.ok((public.circle_load(pg_temp.v('ana_code1'), 'device-ana-phone-0001') -> 'member' ->> 'username') = 'ana.crafts', 'Ana can load with her code');
select pg_temp.ok((public.circle_load(pg_temp.v('ana_code1'), 'device-ana-phone-0001') -> 'member' ->> 'has_pin') = 'false', 'no PIN yet');
select pg_temp.fails($$select public.circle_set_pin('$$ || pg_temp.v('ana_code1') || $$', 'device-ana-phone-0001', '12ab')$$, 'bad_pin');
select pg_temp.ok(public.circle_set_pin(pg_temp.v('ana_code1'), 'device-ana-phone-0001', '246810'), 'Ana sets PIN');
insert into t_v select 'post', public.circle_post(pg_temp.v('ana_code1'), 'device-ana-phone-0001', 'Share my work', 'My first post')::text;
reset role;
update public.circle_posts set approved = true where id = pg_temp.v('post')::uuid;
set local role anon;
insert into t_v select 'cmt', public.circle_comment(pg_temp.v('ana_code1'), 'device-ana-phone-0001', pg_temp.v('post')::uuid, 'A reply by Ana')::text;

-- Username + PIN login gives back the same code. Wrong PIN fails.
select pg_temp.ok((public.circle_login('ana.crafts', '246810', 'device-ana-laptop-002') ->> 'code') = pg_temp.v('ana_code1'), 'username + PIN login returns her code');
select pg_temp.ok((public.circle_login('ana.crafts', '000000', 'device-ana-laptop-002') ->> 'error') = 'bad_login', 'wrong PIN fails');
select pg_temp.ok((public.circle_login('nobody.here', '246810', 'device-ana-laptop-002') ->> 'error') = 'bad_login', 'unknown username fails the same way');
select pg_temp.ok((public.circle_login('ana.crafts', '246810', 'device-ana-tablet-003') ->> 'error') = 'device_limit', 'PIN login still respects the 2-device limit');
-- Active members cannot file a renewal request.
select pg_temp.ok((public.circle_renewal('request', pg_temp.v('ana_code1'), '', '', '', '') ->> 'error') = 'still_active', 'active member cannot request renewal');

-- 4. Bea (another member) also active, will read Ana's post later.
set local role authenticated;
insert into t_v select 'bea', public.circle_admin_add_member('Bea Cruz', 'bea', '', 2, now() + interval '30 days')::text;
insert into t_v select 'bea_code', (pg_temp.v('bea')::jsonb ->> 'code');

-- 5. EXPIRE Ana (her end date passes).
reset role;
update public.circle_memberships set starts_at = now() - interval '40 days', expires_at = now() - interval '1 day'
where profile_id = pg_temp.v('ana_id')::uuid;
insert into public.circle_items (kind, title, canva_link) values ('template', 'New A', 'https://www.canva.com/a'), ('template', 'New B', 'https://www.canva.com/b');
insert into public.circle_items (kind, title, canva_link, hidden) values ('template', 'Hidden one', 'https://www.canva.com/h', true);
set local role anon;
select pg_temp.fails($$select public.circle_load('$$ || pg_temp.v('ana_code1') || $$', 'device-ana-phone-0001')$$, 'expired');
reset role;
select private.circle_expire_due(null);  -- the 15-minute auto-kick job
select pg_temp.ok((select status from public.circle_memberships where profile_id = pg_temp.v('ana_id')::uuid) = 'expired', 'auto-kick set status = expired');
select pg_temp.ok(exists (select 1 from public.circle_members where id = pg_temp.v('ana_id')::uuid), 'profile kept after expiry');
select pg_temp.ok(exists (select 1 from public.circle_posts where id = pg_temp.v('post')::uuid and member_id = pg_temp.v('ana_id')::uuid), 'post kept after expiry');
select pg_temp.ok(exists (select 1 from public.circle_comments where id = pg_temp.v('cmt')::uuid), 'reply kept after expiry');
select pg_temp.ok(exists (select 1 from public.circle_devices where member_id = pg_temp.v('ana_id')::uuid), 'devices kept after expiry (for "Is this you?")');
set local role anon;

-- 6. Active member Bea still sees Ana's post, with her name, marked former.
insert into t_v select 'bea_view', public.circle_load(pg_temp.v('bea_code'), 'device-bea-phone-0001')::text;
select pg_temp.ok(exists (select 1 from jsonb_array_elements(pg_temp.v('bea_view')::jsonb -> 'posts') p
                          where p ->> 'body' = 'My first post' and p ->> 'author' = 'ana.crafts' and (p ->> 'former')::boolean), 'Bea sees Ana''s post, author name kept, former = true');
select pg_temp.ok(exists (select 1 from jsonb_array_elements(pg_temp.v('bea_view')::jsonb -> 'comments') c where c ->> 'body' = 'A reply by Ana'), 'Bea sees Ana''s reply');

-- 7. Ana asks to renew: by device (Is this you?), and the status says pending.
select pg_temp.ok((public.circle_renewal('status', '', 'ana.crafts', '', 'device-somebody-else-99', '') ->> 'error') = 'not_recognized', 'unknown device is not recognized');
select pg_temp.ok((public.circle_renewal('status', '', 'ana.crafts', '', 'device-ana-phone-0001', '') ->> 'active') = 'false', 'device recognized, membership not active');
select pg_temp.ok((public.circle_renewal('request', '', 'ana.crafts', '', 'device-ana-phone-0001', 'Paid by GCash') -> 'request' ->> 'status') = 'pending', 'renewal request sent');
select pg_temp.ok((public.circle_renewal('request', '', 'ana.crafts', '246810', '', '') -> 'request' ->> 'status') = 'pending', 'second request (PIN) does not duplicate');
reset role;
select pg_temp.ok((select count(*) from public.circle_renewal_requests where profile_id = pg_temp.v('ana_id')::uuid) = 1, 'only one pending request');

-- 8. Admin approves: new code, SAME profile, active again, old code invalid.
set local role authenticated;
insert into t_v select 'rq', (select id::text from public.circle_renewal_requests where profile_id = pg_temp.v('ana_id')::uuid);
insert into t_v select 'approve', public.circle_admin_approve_renewal(pg_temp.v('rq')::uuid, 1)::text;
insert into t_v select 'ana_code2', pg_temp.v('approve')::jsonb ->> 'code';
select pg_temp.ok(pg_temp.v('ana_code2') <> pg_temp.v('ana_code1'), 'approval made a new code');
select pg_temp.ok((pg_temp.v('approve')::jsonb ->> 'new_templates')::int = 2, '"2 new templates since you left" (hidden one not counted)');
reset role;
select pg_temp.ok((select count(*) from public.circle_members where username = 'ana.crafts') = 1, 'no new profile was created');
select pg_temp.ok((select code from public.circle_members where id = pg_temp.v('ana_id')::uuid) = pg_temp.v('ana_code2'), 'new code is on the EXISTING profile');
select pg_temp.ok((select status from public.circle_renewal_requests where id = pg_temp.v('rq')::uuid) = 'approved', 'request marked approved');
select pg_temp.ok((select count(*) from public.circle_memberships where profile_id = pg_temp.v('ana_id')::uuid) = 2, 'membership history: old expired + new active');
set local role anon;
select pg_temp.fails($$select public.circle_load('$$ || pg_temp.v('ana_code1') || $$', 'device-ana-phone-0001')$$, 'old_code');
insert into t_v select 'ana_view', public.circle_load(pg_temp.v('ana_code2'), 'device-ana-phone-0001')::text;
select pg_temp.ok(exists (select 1 from jsonb_array_elements(pg_temp.v('ana_view')::jsonb -> 'posts') p where p ->> 'body' = 'My first post' and (p ->> 'mine')::boolean and not (p ->> 'former')::boolean), 'Ana is back: same post, still hers, not former');
select pg_temp.ok((pg_temp.v('ana_view')::jsonb -> 'member' -> 'welcome_back' ->> 'new_templates')::int = 2, 'Ana sees "2 new templates since you left"');
select pg_temp.ok((pg_temp.v('ana_view')::jsonb -> 'member' ->> 'has_pin') = 'true', 'Ana''s PIN survived the renewal');
select pg_temp.ok((public.circle_login('ana.crafts', '246810', 'device-ana-phone-0001') ->> 'code') = pg_temp.v('ana_code2'), 'PIN login now gives the new code');

-- 9. A brand-new member sees ALL old templates and old posts, and gets a NEW profile.
set local role authenticated;
insert into t_v select 'cora', public.circle_admin_add_member('Cora Reyes', 'cora', '', 2, now() + interval '30 days')::text;
set local role anon;
insert into t_v select 'cora_view', public.circle_load(pg_temp.v('cora')::jsonb ->> 'code', 'device-cora-phone-001')::text;
select pg_temp.ok((select count(*) from jsonb_array_elements(pg_temp.v('cora_view')::jsonb -> 'items') i where i ->> 'kind' = 'template') = 3, 'new member sees all 3 visible templates, old ones included');
select pg_temp.ok(exists (select 1 from jsonb_array_elements(pg_temp.v('cora_view')::jsonb -> 'posts') p where p ->> 'body' = 'My first post'), 'new member sees old posts');
select pg_temp.ok(pg_temp.v('cora_view')::jsonb -> 'member' -> 'welcome_back' = 'null'::jsonb, 'new member gets no welcome-back');
reset role;
select pg_temp.ok((select count(*) from public.circle_members) = 3, 'new person = new profile (3 profiles)');

-- 10. Admin turns Bea off, then on; edit date; reset PIN; renew while active keeps code.
set local role authenticated;
select pg_temp.ok((public.circle_admin_set_access((select id from public.circle_members where username = 'bea'), null, false) ->> 'status') = 'expired', 'turn off = expired');
set local role anon;
select pg_temp.fails($$select public.circle_load('$$ || pg_temp.v('bea_code') || $$', 'device-bea-phone-0001')$$, 'expired');
set local role authenticated;
select pg_temp.ok((public.circle_admin_set_access((select id from public.circle_members where username = 'bea'), null, true) ->> 'status') = 'active', 'turn on = active again');
select pg_temp.ok((public.circle_admin_renew((select id from public.circle_members where username = 'bea'), 1) ->> 'code') = pg_temp.v('bea_code'), 'renew while active keeps the same code');
select pg_temp.ok(pg_temp.v('ana_id')::uuid = any(public.circle_admin_pins()), 'admin sees who has a PIN');
select pg_temp.ok(public.circle_admin_reset_pin(pg_temp.v('ana_id')::uuid), 'admin resets PIN');
set local role anon;
select pg_temp.ok((public.circle_login('ana.crafts', '246810', 'device-ana-phone-0001') ->> 'error') = 'bad_login', 'after reset the old PIN no longer works');

-- 11. Wrong PIN 5 times locks the username (and the counter survives the failed calls).
set local role authenticated;
reset role;
insert into private.circle_pins (member_id, pin_hash) values ((select id from public.circle_members where username = 'cora'), extensions.crypt('111111', extensions.gen_salt('bf', 8)));
set local role anon;
select public.circle_login('cora', '999999', 'device-cora-phone-001') from generate_series(1, 5);
select pg_temp.ok((public.circle_login('cora', '111111', 'device-cora-phone-001') ->> 'error') = 'locked', 'locked after 5 wrong PINs, even with the right PIN');

-- 12. Admin deletes Ana's profile on purpose: her post and reply STAY, shown as "Former member".
set local role authenticated;
select pg_temp.ok(public.circle_admin_delete_profile(pg_temp.v('ana_id')::uuid), 'admin deletes profile');
reset role;
select pg_temp.ok(exists (select 1 from public.circle_posts where id = pg_temp.v('post')::uuid and member_id is null), 'post kept after profile delete (member_id set null)');
select pg_temp.ok(exists (select 1 from public.circle_comments where id = pg_temp.v('cmt')::uuid), 'reply kept after profile delete');
set local role anon;
select pg_temp.ok(exists (select 1 from jsonb_array_elements(public.circle_load(pg_temp.v('cora')::jsonb ->> 'code', 'device-cora-phone-001') -> 'posts') p
                          where p ->> 'body' = 'My first post' and p ->> 'author' = 'Former member'), 'deleted author shows as "Former member"');

-- 13. No cascade from profiles to content anywhere.
reset role;
select pg_temp.ok(not exists (select 1 from pg_constraint where contype = 'f' and confrelid = 'public.circle_members'::regclass
                                and confdeltype = 'c' and conrelid::regclass::text in ('circle_posts','circle_comments','circle_reactions','circle_items')),
                  'no ON DELETE CASCADE from profiles to posts/replies/reactions/templates');

select count(*) || ' checks passed' as result from t_ok;
rollback;
