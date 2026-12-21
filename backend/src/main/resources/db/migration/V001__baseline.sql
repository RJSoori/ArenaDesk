-- Step 01 baseline: arena, staff users, refresh tokens.

-- Needed from Step 03 for exclusion constraints on time ranges.
CREATE EXTENSION IF NOT EXISTS btree_gist;

CREATE TABLE arena (
    id          uuid PRIMARY KEY,
    name        varchar(120) NOT NULL,
    address     varchar(255),
    phone       varchar(20),
    timezone    varchar(64)  NOT NULL DEFAULT 'Asia/Colombo',
    created_at  timestamptz  NOT NULL DEFAULT now()
);

-- One arena per installation for now. The setup wizard relies on this to stay one-time even under
-- concurrent requests. Drop this index when multi-arena support is added.
CREATE UNIQUE INDEX arena_single_installation ON arena ((true));

CREATE TABLE app_user (
    id               uuid PRIMARY KEY,
    arena_id         uuid         NOT NULL REFERENCES arena (id),
    full_name        varchar(120) NOT NULL,
    username         varchar(40)  NOT NULL,
    password_hash    varchar(100) NOT NULL,
    role             varchar(20)  NOT NULL CHECK (role IN ('OWNER', 'FRONT_DESK', 'LIFEGUARD', 'DISPLAY')),
    active           boolean      NOT NULL DEFAULT true,
    failed_attempts  integer      NOT NULL DEFAULT 0,
    locked_until     timestamptz,
    last_login_at    timestamptz,
    created_at       timestamptz  NOT NULL DEFAULT now(),
    CONSTRAINT app_user_username_lowercase CHECK (username = lower(username))
);

CREATE UNIQUE INDEX app_user_username_uq ON app_user (username);
CREATE INDEX app_user_arena_idx ON app_user (arena_id);

CREATE TABLE refresh_token (
    id           uuid PRIMARY KEY,
    user_id      uuid        NOT NULL REFERENCES app_user (id),
    token_hash   varchar(64) NOT NULL,
    expires_at   timestamptz NOT NULL,
    revoked_at   timestamptz,
    replaced_by  uuid REFERENCES refresh_token (id),
    created_at   timestamptz NOT NULL DEFAULT now()
);

CREATE UNIQUE INDEX refresh_token_hash_uq ON refresh_token (token_hash);
CREATE INDEX refresh_token_user_idx ON refresh_token (user_id);
