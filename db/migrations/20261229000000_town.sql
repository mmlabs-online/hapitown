-- The whole town is one JSON document. `json`, not `jsonb`: jsonb reorders keys.
create table town_state (
  id smallint primary key default 1 check (id = 1),
  revision bigint not null,
  writer uuid not null,            -- which server process wrote last
  state json not null,
  saved_at timestamptz not null default now()
);

create table town_history (
  day date primary key,            -- Vietnam date of saved_at
  revision bigint not null,
  state json not null,
  saved_at timestamptz not null
);
