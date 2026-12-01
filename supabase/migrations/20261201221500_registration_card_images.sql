-- Images des cartes Inscription (atelier présentiel déposé depuis l'admin).
-- Les sessions 1 et 2 utilisent des fichiers du dépôt tant qu'aucun autre slot n'est ajouté.

create table if not exists public.registration_card_images (
  slot text primary key check (slot in ('workshop')),
  has_image boolean not null default false,
  image_type text not null default '' check (
    image_type in ('', 'image/jpeg', 'image/png', 'image/webp')
  ),
  image_data text not null default '',
  updated_at timestamptz not null default now()
);

insert into public.registration_card_images (slot)
values ('workshop')
on conflict (slot) do nothing;

alter table public.registration_card_images enable row level security;

revoke all on table public.registration_card_images from public, anon, authenticated;
