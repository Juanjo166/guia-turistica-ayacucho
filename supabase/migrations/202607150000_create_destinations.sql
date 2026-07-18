create table public.destinations (
  id text primary key,
  slug text not null unique,
  name text not null,
  category text not null,
  category_id text not null,
  short_description text not null,
  full_description text not null,
  image_url text not null,
  image_alt text not null,
  gallery_urls text[] not null default '{}',
  gallery jsonb not null default '[]'::jsonb check (jsonb_typeof(gallery) = 'array'),
  location text not null,
  distance_km numeric(7, 1) not null check (distance_km >= 0),
  altitude_m integer not null check (altitude_m >= 0),
  entry_fee text not null,
  recommended_season text not null,
  climate text not null,
  travel_time text not null,
  rating numeric(2, 1) not null check (rating between 0 and 5),
  reviews_count integer not null default 0 check (reviews_count >= 0),
  is_featured boolean not null default false,
  what_to_bring text[] not null default '{}',
  reviews jsonb not null default '[]'::jsonb check (jsonb_typeof(reviews) = 'array'),
  created_at timestamptz not null default timezone('utc', now()),
  updated_at timestamptz not null default timezone('utc', now())
);

comment on table public.destinations is 'Catálogo público de destinos turísticos de Ayacucho.';
comment on column public.destinations.id is 'Identificador textual estable usado por el catálogo y los favoritos.';

create index destinations_category_id_idx on public.destinations (category_id);
create index destinations_featured_idx on public.destinations (is_featured) where is_featured;

alter table public.destinations enable row level security;

revoke all on table public.destinations from anon;
revoke all on table public.destinations from authenticated;
grant select on table public.destinations to anon;
grant select on table public.destinations to authenticated;

create policy "Destinations are publicly readable"
on public.destinations
for select
to anon, authenticated
using (true);

insert into public.destinations (
  id, slug, name, category, category_id, short_description, full_description,
  image_url, image_alt, gallery_urls, gallery, location, distance_km, altitude_m,
  entry_fee, recommended_season, climate, travel_time, rating, reviews_count,
  is_featured, what_to_bring, reviews
)
values
  (
    'millpu', 'aguas-turquesas-de-millpu', 'Aguas Turquesas de Millpu',
    'Naturaleza & Aventura', 'naturaleza',
    'Pozas naturales de intenso color turquesa encajadas entre formaciones de piedra caliza.',
    'En la comunidad de Circamarca, el río Millpu forma una sucesión de pozas cristalinas y cascadas. El recorrido combina paisaje altoandino, senderos de roca y el acompañamiento de guías de la comunidad local.',
    '/images/destinations/aguas-turquesas-millpu/cover.webp',
    'Pozas turquesas de Millpu encajadas entre paredes rocosas',
    array['/images/destinations/aguas-turquesas-millpu/gallery-01.webp', '/images/destinations/aguas-turquesas-millpu/gallery-02.webp'],
    '[{"url":"/images/destinations/aguas-turquesas-millpu/gallery-01.webp","alt":"Cascadas escalonadas entre las pozas naturales de Millpu"},{"url":"/images/destinations/aguas-turquesas-millpu/gallery-02.webp","alt":"Cauce turquesa de Millpu rodeado por formaciones de piedra"}]'::jsonb,
    'Circamarca, Huancaraylla · 124 km de Huamanga', 124, 3536,
    'S/ 10.00 aprox.', 'Mayo a septiembre', 'Frío y seco, 8 °C–18 °C', '3 h 30 min en auto',
    4.9, 328, true,
    array['Zapatillas de trekking', 'Bloqueador solar', 'Agua y abrigo'],
    '[{"author":"María P.","rating":5,"comment":"El color del agua y el paisaje superaron todas mis expectativas."}]'::jsonb
  ),
  (
    'quinua', 'pampa-de-ayacucho', 'Pampa de Ayacucho',
    'Arqueología & Historia', 'arqueologia',
    'Santuario histórico donde se selló la independencia sudamericana en 1824.',
    'La extensa pampa de Quinua alberga el obelisco conmemorativo de la Batalla de Ayacucho. Sus miradores naturales y cercanía al pueblo alfarero de Quinua permiten una visita histórica y cultural completa.',
    '/images/destinations/pampa-ayacucho/cover.webp',
    'Obelisco de la Batalla de Ayacucho sobre la Pampa de Quinua',
    array['/images/destinations/pampa-ayacucho/gallery-01.webp', '/images/destinations/pampa-ayacucho/gallery-02.webp'],
    '[{"url":"/images/destinations/pampa-ayacucho/gallery-01.webp","alt":"Obelisco de la Pampa de Quinua visto desde la explanada"},{"url":"/images/destinations/pampa-ayacucho/gallery-02.webp","alt":"Monumento de la Batalla de Ayacucho bajo el cielo andino"}]'::jsonb,
    'Quinua · 37 km de Huamanga', 37, 3396,
    'Gratuito', 'Todo el año', 'Templado y seco, 10 °C–20 °C', '50 min en auto',
    4.8, 241, true,
    array['Sombrero', 'Agua', 'Casaca ligera'],
    '[{"author":"Carlos R.","rating":5,"comment":"Una visita imprescindible para comprender nuestra historia."}]'::jsonb
  ),
  (
    'wari', 'complejo-arqueologico-wari', 'Complejo Arqueológico Wari',
    'Arqueología & Historia', 'arqueologia',
    'Vestigios de la capital del primer gran imperio andino, anterior al Tahuantinsuyo.',
    'La antigua ciudad Wari conserva sectores ceremoniales, recintos de piedra, galerías subterráneas y un museo de sitio. Fue el centro de una civilización que se expandió por gran parte de los Andes entre los siglos VII y XIII.',
    '/images/destinations/complejo-wari/cover.webp',
    'Muros de piedra del Complejo Arqueológico Wari en Ayacucho',
    array['/images/destinations/complejo-wari/gallery-01.webp', '/images/destinations/complejo-wari/gallery-02.webp'],
    '[{"url":"/images/destinations/complejo-wari/gallery-01.webp","alt":"Recintos de piedra de la antigua ciudad Wari"},{"url":"/images/destinations/complejo-wari/gallery-02.webp","alt":"Galería funeraria de piedra en el sitio arqueológico Wari"}]'::jsonb,
    'Quinua · 22 km de Huamanga', 22, 2750,
    'S/ 5.00 aprox.', 'Abril a noviembre', 'Templado seco, 12 °C–23 °C', '35 min en auto',
    4.7, 187, true,
    array['Protector solar', 'Calzado cómodo', 'Agua'],
    '[{"author":"Ana L.","rating":5,"comment":"El museo y las galerías cuentan una historia fascinante."}]'::jsonb
  ),
  (
    'vilcashuaman', 'vilcashuaman', 'Vilcashuamán',
    'Arqueología & Historia', 'arqueologia',
    'Centro administrativo inca donde arquitectura prehispánica y colonial conviven.',
    'Vilcashuamán destaca por el Ushnu ceremonial, el Templo del Sol y la Luna y la iglesia colonial construida sobre basamentos incas. Su plaza resume siglos de historia andina en un solo conjunto monumental.',
    '/images/destinations/vilcashuaman/cover.webp',
    'Templo colonial de Vilcashuamán levantado sobre muros incas',
    array['/images/destinations/vilcashuaman/gallery-01.webp', '/images/destinations/vilcashuaman/gallery-02.webp'],
    '[{"url":"/images/destinations/vilcashuaman/gallery-01.webp","alt":"Gradas y muros de piedra del ushnu de Vilcashuamán"},{"url":"/images/destinations/vilcashuaman/gallery-02.webp","alt":"Arquitectura inca del complejo ceremonial de Vilcashuamán"}]'::jsonb,
    'Vilcashuamán · 118 km de Huamanga', 118, 3490,
    'S/ 3.00 aprox.', 'Abril a octubre', 'Frío seco, 7 °C–18 °C', '3 h en auto',
    4.8, 156, true,
    array['Abrigo', 'Sombrero', 'Calzado cómodo'],
    '[{"author":"Luis V.","rating":5,"comment":"La convivencia de lo inca y lo colonial es impresionante."}]'::jsonb
  ),
  (
    'catedral', 'catedral-de-huamanga', 'Catedral de Huamanga',
    'Arquitectura Colonial & Iglesias', 'colonial',
    'La gran basílica barroca que preside la Plaza Mayor de Ayacucho.',
    'Construida durante el siglo XVII, la Catedral Basílica Santa María exhibe una sobria fachada de piedra y valiosos retablos dorados. Es uno de los principales escenarios de la célebre Semana Santa ayacuchana.',
    '/images/destinations/catedral-huamanga/cover.webp',
    'Tejados de Ayacucho y torre de la Catedral de Huamanga al anochecer',
    array['/images/destinations/catedral-huamanga/gallery-01.webp', '/images/destinations/catedral-huamanga/gallery-02.webp'],
    '[{"url":"/images/destinations/catedral-huamanga/gallery-01.webp","alt":"Catedral de Huamanga frente a la Plaza Mayor de Ayacucho"},{"url":"/images/destinations/catedral-huamanga/gallery-02.webp","alt":"Nave y retablos dorados del interior de la Catedral de Huamanga"}]'::jsonb,
    'Plaza Mayor de Huamanga · 0 km', 0, 2761,
    'Ingreso libre', 'Todo el año', 'Templado seco, 11 °C–23 °C', 'En el centro histórico',
    4.8, 412, true,
    array['Ropa respetuosa', 'Cámara sin flash'],
    '[{"author":"Elena S.","rating":5,"comment":"Los retablos interiores son magníficos."}]'::jsonb
  ),
  (
    'boza-solis', 'casona-boza-y-solis', 'Casona Boza y Solís',
    'Arquitectura Colonial & Iglesias', 'colonial',
    'Casona colonial de patios, arquerías de piedra y memoria republicana.',
    'Esta casona del siglo XVII conserva un notable zaguán, patios empedrados y arquerías. También es recordada por haber alojado a figuras vinculadas con la campaña de la independencia.',
    '/images/destinations/casona-boza-solis/cover.webp',
    'Patio colonial con arquerías de piedra de la Casona Boza y Solís',
    array['/images/destinations/casona-boza-solis/gallery-01.webp', '/images/destinations/casona-boza-solis/gallery-02.webp'],
    '[{"url":"/images/destinations/casona-boza-solis/gallery-01.webp","alt":"Arcos de piedra y corredor del patio de la Casona Boza y Solís"},{"url":"/images/destinations/casona-boza-solis/gallery-02.webp","alt":"Detalle del patio empedrado de la Casona Boza y Solís"}]'::jsonb,
    'Centro histórico de Huamanga · 0.4 km', 0.4, 2760,
    'Consultar acceso', 'Todo el año', 'Templado seco, 11 °C–23 °C', '5 min a pie desde la plaza',
    4.5, 79, false,
    array['Calzado cómodo', 'Cámara'],
    '[{"author":"Jorge M.","rating":4,"comment":"Un rincón elegante y tranquilo del centro histórico."}]'::jsonb
  ),
  (
    'santo-domingo', 'templo-de-santo-domingo', 'Templo de Santo Domingo',
    'Arquitectura Colonial & Iglesias', 'colonial',
    'Templo del siglo XVI reconocido por su espadaña y tradición de Semana Santa.',
    'Su fachada combina piedra y cal, con una singular espadaña de tres arcos. Desde aquí parte la procesión del Señor del Santo Sepulcro, una de las expresiones religiosas más importantes de Ayacucho.',
    '/images/destinations/templo-santo-domingo/cover.webp',
    'Fachada y espadaña de piedra del Templo de Santo Domingo en Ayacucho',
    array['/images/destinations/templo-santo-domingo/gallery-01.webp', '/images/destinations/templo-santo-domingo/gallery-02.webp'],
    '[{"url":"/images/destinations/templo-santo-domingo/gallery-01.webp","alt":"San Martín de Porres en una hornacina del Templo de Santo Domingo"},{"url":"/images/destinations/templo-santo-domingo/gallery-02.webp","alt":"Flores junto a la hornacina de San Martín de Porres en Santo Domingo"}]'::jsonb,
    'Jr. 9 de Diciembre, Huamanga · 0.5 km', 0.5, 2760,
    'Ingreso libre', 'Todo el año', 'Templado seco, 11 °C–23 °C', '7 min a pie desde la plaza',
    4.6, 124, false,
    array['Ropa respetuosa', 'Cámara sin flash'],
    '[{"author":"Patricia G.","rating":5,"comment":"Hermosa arquitectura y mucha serenidad."}]'::jsonb
  ),
  (
    'acuchimay', 'mirador-de-acuchimay', 'Mirador de Acuchimay',
    'Naturaleza & Aventura', 'naturaleza',
    'Vista panorámica de los tejados, campanarios y montañas que rodean Huamanga.',
    'En la cima del cerro Acuchimay se obtiene una panorámica completa de la ciudad. El lugar cuenta con plazoleta, monumentos y espacios para apreciar el atardecer sobre el valle ayacuchano.',
    '/images/destinations/mirador-acuchimay/cover.webp',
    'Mirador del cerro Acuchimay sobre la ciudad de Ayacucho',
    array['/images/destinations/mirador-acuchimay/gallery-01.webp', '/images/destinations/mirador-acuchimay/gallery-02.webp'],
    '[{"url":"/images/destinations/mirador-acuchimay/gallery-01.webp","alt":"Plazoleta y monumento del Mirador de Acuchimay"},{"url":"/images/destinations/mirador-acuchimay/gallery-02.webp","alt":"Panorama urbano de Ayacucho desde el cerro Acuchimay"}]'::jsonb,
    'Cerro Acuchimay, Huamanga · 3 km', 3, 2850,
    'Gratuito', 'Abril a noviembre', 'Templado y ventoso, 10 °C–21 °C', '15 min en auto',
    4.6, 203, false,
    array['Casaca ligera', 'Cámara', 'Protector solar'],
    '[{"author":"Diego A.","rating":5,"comment":"El mejor lugar para ver caer la tarde sobre Ayacucho."}]'::jsonb
  );
