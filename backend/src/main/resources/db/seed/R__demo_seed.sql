-- Demo seed (Spring profile "demo" only). Runs after all migrations and does nothing if an arena already
-- exists, so it never touches a database created through the setup wizard.
-- All demo accounts use the password: Demo@1234

CREATE EXTENSION IF NOT EXISTS pgcrypto;

DO $$
DECLARE
    arena_uuid uuid := '00000000-0000-0000-0000-00000000a001';
BEGIN
    IF EXISTS (SELECT 1 FROM arena) THEN
        RETURN;
    END IF;

    INSERT INTO arena (id, name, address, phone, timezone)
    VALUES (arena_uuid, 'Colombo Sports Arena', '42 Havelock Road, Colombo 05', '0112 581 234', 'Asia/Colombo');

    INSERT INTO app_user (id, arena_id, full_name, username, password_hash, role) VALUES
        (gen_random_uuid(), arena_uuid, 'Nuwan Perera',      'owner',      crypt('Demo@1234', gen_salt('bf', 10)), 'OWNER'),
        (gen_random_uuid(), arena_uuid, 'Dilani Fernando',   'dilani',     crypt('Demo@1234', gen_salt('bf', 10)), 'FRONT_DESK'),
        (gen_random_uuid(), arena_uuid, 'Kasun Jayasinghe',  'kasun',      crypt('Demo@1234', gen_salt('bf', 10)), 'LIFEGUARD'),
        (gen_random_uuid(), arena_uuid, 'Poolside TV',       'poolside-tv', crypt('Demo@1234', gen_salt('bf', 10)), 'DISPLAY');
END $$;
