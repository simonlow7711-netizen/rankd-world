alter table public.rankings
add column if not exists hot_take_line text;

alter table public.rankings
add column if not exists hot_take_media_path text;

insert into storage.buckets (
  id,
  name,
  public
)
values (
  'rankd-hot-takes',
  'rankd-hot-takes',
  false
)
on conflict (id) do update
set
  public = false;
