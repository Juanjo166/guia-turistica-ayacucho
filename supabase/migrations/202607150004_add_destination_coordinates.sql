do $$
begin
  if to_regclass('public.destinations') is null then
    raise exception 'public.destinations must exist before adding map coordinates';
  end if;
end;
$$;

alter table public.destinations
  add column latitude double precision,
  add column longitude double precision;

update public.destinations
set latitude = coordinates.latitude,
    longitude = coordinates.longitude
from (values
  ('millpu', -13.7503005::double precision, -74.1318805::double precision),
  ('quinua', -13.0343079::double precision, -74.1157342::double precision),
  ('wari', -13.0613056::double precision, -74.1980323::double precision),
  ('vilcashuaman', -13.6530968::double precision, -73.9538315::double precision),
  ('catedral', -13.1608340::double precision, -74.2248705::double precision),
  ('boza-solis', -13.1601079::double precision, -74.2264090::double precision),
  ('santo-domingo', -13.1584657::double precision, -74.2254353::double precision),
  ('acuchimay', -13.1716642::double precision, -74.2219156::double precision)
) as coordinates(id, latitude, longitude)
where destinations.id = coordinates.id;

do $$
begin
  if exists (
    select 1 from public.destinations
    where latitude is null or longitude is null
  ) then
    raise exception 'Every existing destination must have a complete coordinate pair';
  end if;
end;
$$;

alter table public.destinations
  add constraint destinations_latitude_range check (latitude between -90 and 90),
  add constraint destinations_longitude_range check (longitude between -180 and 180),
  add constraint destinations_coordinate_pair check ((latitude is null) = (longitude is null)),
  alter column latitude set not null,
  alter column longitude set not null;

comment on column public.destinations.latitude is 'Latitud pública WGS84 verificada con OpenStreetMap/Nominatim.';
comment on column public.destinations.longitude is 'Longitud pública WGS84 verificada con OpenStreetMap/Nominatim.';
