create table if not exists public.saved_skins (
    visitor_id text not null
        check (visitor_id ~ '^[A-Za-z0-9-]{1,64}$'),
    skin_uuid uuid not null,
    created_at timestamptz not null default now(),
    primary key (visitor_id, skin_uuid)
);

alter table public.saved_skins enable row level security;

grant select, insert, delete on public.saved_skins to service_role;
