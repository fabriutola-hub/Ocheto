-- Current catalogue is versioned so the previous website's products remain intact.
alter table public.products drop constraint if exists products_category_check;
alter table public.products add constraint products_category_check check (category in ('cafe','matcha','specialty','sin_cafe','frio','panaderia','especialidades','beans','merch'));
alter table public.products add column catalog_version text not null default 'legacy' check (catalog_version in ('legacy','current'));
alter table public.gallery_images add column caption text not null default '';

-- A customer must never be able to change their own administrator role.
revoke update on public.profiles from public, anon, authenticated;
grant update (full_name, must_change_password) on public.profiles to authenticated;

create table public.blog_posts (
  id uuid primary key default gen_random_uuid(),
  slug text not null unique check (slug ~ '^[a-z0-9]+(-[a-z0-9]+)*$' and length(slug) <= 100),
  title text not null check (length(trim(title)) between 1 and 180),
  excerpt text not null default '' check (length(excerpt) <= 400),
  content text not null default '' check (length(content) <= 80000),
  cover_image text not null default '/assets/tazas-alfajor.jpg',
  category text not null default 'Cultura cafetera' check (category in ('Cultura cafetera','Recetas','Comunidad','Novedades')),
  author text not null default 'Equipo Ocheto' check (length(trim(author)) between 1 and 100),
  status text not null default 'draft' check (status in ('draft','published')),
  featured boolean not null default false,
  published_at timestamptz,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now(),
  constraint published_post_has_content check (status <> 'published' or (published_at is not null and length(trim(content)) > 0 and length(trim(excerpt)) > 0))
);
create index blog_posts_published_idx on public.blog_posts (published_at desc) where status = 'published';
create trigger blog_posts_updated_at before update on public.blog_posts for each row execute function public.set_updated_at();

create table public.promotions (
  id uuid primary key default gen_random_uuid(),
  title text not null check (length(trim(title)) between 1 and 140),
  description text not null default '' check (length(description) <= 800),
  image_url text not null default '',
  badge text not null default 'Un detalle para ti' check (length(badge) <= 60),
  cta_label text not null default 'Descubrir' check (length(trim(cta_label)) between 1 and 50),
  cta_url text not null default '/menu' check (cta_url ~ '^(/([^/].*)?|https://[^[:space:]]+)$' and cta_url !~ E'\\\\'),
  theme text not null default 'matcha' check (theme in ('matcha','caramel','berry')),
  active boolean not null default false,
  priority integer not null default 0 check (priority between 0 and 100),
  starts_at timestamptz,
  ends_at timestamptz,
  frequency text not null default 'session' check (frequency in ('session','daily','always')),
  delay_seconds integer not null default 2 check (delay_seconds between 0 and 30),
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now(),
  constraint promotion_dates_valid check (starts_at is null or ends_at is null or ends_at > starts_at)
);
create index promotions_active_idx on public.promotions (priority desc, starts_at, ends_at) where active;
create trigger promotions_updated_at before update on public.promotions for each row execute function public.set_updated_at();

create table public.locations (
  id text primary key,
  name text not null check (length(trim(name)) between 1 and 140),
  address text not null,
  city text not null default 'La Paz, Bolivia',
  hours jsonb not null default '[]'::jsonb check (jsonb_typeof(hours) = 'array'),
  phone text not null default '',
  whatsapp text not null default '',
  map_url text not null default '',
  image_url text not null default '',
  features text[] not null default '{}',
  position integer not null default 0,
  active boolean not null default true,
  updated_at timestamptz not null default now()
);
create trigger locations_updated_at before update on public.locations for each row execute function public.set_updated_at();

alter table public.blog_posts enable row level security;
alter table public.promotions enable row level security;
alter table public.locations enable row level security;

grant select on public.blog_posts, public.promotions, public.locations to anon, authenticated;
grant insert, update, delete on public.blog_posts, public.promotions, public.locations to authenticated;

create policy "Published stories are public" on public.blog_posts for select to anon, authenticated using (status = 'published' and published_at <= now());
create policy "Live promotions are public" on public.promotions for select to anon, authenticated using (active and (starts_at is null or starts_at <= now()) and (ends_at is null or ends_at > now()));
create policy "Active locations are public" on public.locations for select to anon, authenticated using (active);

create policy "Administrators manage stories" on public.blog_posts for all to authenticated
  using (exists (select 1 from public.profiles where id = (select auth.uid()) and role = 'admin'))
  with check (exists (select 1 from public.profiles where id = (select auth.uid()) and role = 'admin'));
create policy "Administrators manage promotions" on public.promotions for all to authenticated
  using (exists (select 1 from public.profiles where id = (select auth.uid()) and role = 'admin'))
  with check (exists (select 1 from public.profiles where id = (select auth.uid()) and role = 'admin'));
create policy "Administrators manage locations" on public.locations for all to authenticated
  using (exists (select 1 from public.profiles where id = (select auth.uid()) and role = 'admin'))
  with check (exists (select 1 from public.profiles where id = (select auth.uid()) and role = 'admin'));
-- Generated from the current website. Prices and existing visibility are preserved on conflict.
insert into public.products (slug,name,category,description,long_description,price,image_url,color,tags,origin,roast,notes,caffeine,temperature,bestseller,"new",vegan,active,catalog_version) values
('espresso-simple','Espresso Simple','cafe','Espresso 1 oz, la esencia pura del café','Shot clásico de 1 onza, extraído a la perfección. La forma más pura de disfrutar nuestros granos: concentrado, aromático y con cuerpo.',0,'/assets/vaso-espresso-tirado.png','#3A2415',array['espresso','clásico','intenso']::text[],null,null,array[]::text[],'high','hot',false,false,false,true,'current'),
('espresso-doble','Espresso Doble','cafe','Espresso 2 oz, intensidad al máximo','Doble shot de 2 onzas para los que buscan la intensidad del café en su máxima expresión. Notas a chocolate negro y un crema dorada perfecta.',0,'/assets/vaso-espresso-tirado.png','#3A2415',array['espresso','intenso','doble']::text[],null,null,array[]::text[],'high','hot',true,false,false,true,'current'),
('americano','Americano','cafe','Espresso diluido con agua caliente, suave y aromático','Espresso diluido en agua caliente para un café suave, aromático y de cuerpo ligero. Perfecto para empezar el día con energía.',0,'/assets/vaso-ocheto-full.png','#5C3A1E',array['suave','clásico','caliente']::text[],null,null,array[]::text[],'high','hot',false,false,false,true,'current'),
('capuccino','Capuccino','cafe','Espresso con leche vaporizada y un toque de espuma','El clásico italiano: espresso, leche vaporizada y una capa de espuma cremosa coronando la taza. Equilibrio perfecto entre café y leche.',0,'/assets/vaso-ocheto-full.png','#8B5E3C',array['capuccino','clásico','espuma']::text[],null,null,array[]::text[],'normal','hot',true,false,false,true,'current'),
('capuccino-vienes','Capuccino Vienés','cafe','Capuccino coronado con crema batida','Nuestro capuccino clásico con un toque indulgente: coronado con crema batida suave que se derrite lentamente sobre la espuma.',0,'/assets/vaso-ocheto-full.png','#8B5E3C',array['capuccino','crema','indulgente']::text[],null,null,array[]::text[],'normal','hot',false,false,false,true,'current'),
('flat-white','Flat White','cafe','Bebida con leche, espresso doble y microespuma','Estilo australiano: espresso doble con leche texturizada en microespuma aterciopelada. Para los que prefieren un café con leche más intenso y sedoso.',0,'/assets/vaso-ocheto-full.png','#5C3A1E',array['flat white','microespuma','intenso']::text[],null,null,array[]::text[],'high','hot',false,false,false,true,'current'),
('latte-mocca','Latte Mocca','cafe','Latte con chocolate, dulce y reconfortante','Espresso, leche vaporizada y un toque de chocolate que se funde en cada sorbo. La combinación perfecta de café y chocolate.',0,'/assets/vaso-ocheto-full.png','#5C3A1E',array['mocca','chocolate','dulce']::text[],null,null,array[]::text[],'normal','hot',false,false,false,true,'current'),
('latte-ocheto','Latte Ocheto','specialty','Latte con dulce de leche, nuestra creación insignia','Nuestra creación insignia: espresso, leche vaporizada y abundante dulce de leche. Cremoso, dulce y con todo el cariño de la casa.',0,'/assets/vaso-ocheto-full.png','#D4A574',array['ocheto','dulce de leche','signature','favorito']::text[],null,null,array[]::text[],'normal','hot',true,false,false,true,'current'),
('latte-vainilla','Latte Vainilla','specialty','Latte con sirope de vainilla, suave y aromático','Espresso con leche vaporizada y un delicado sirope de vainilla. Suave, aromático y reconfortante.',0,'/assets/vaso-ocheto-full.png','#D4A574',array['vainilla','suave','aromático']::text[],null,null,array[]::text[],'normal','hot',false,false,false,true,'current'),
('latte-vainilla-canela','Latte Vainilla y Canela','specialty','Latte con vainilla y un toque de canela','La combinación de vainilla y canela sobre nuestro espresso con leche crea un perfil cálido, dulce y especiado que abraza el paladar.',0,'/assets/vaso-ocheto-full.png','#C8893F',array['vainilla','canela','especias']::text[],null,null,array[]::text[],'normal','hot',false,true,false,true,'current'),
('latte-coco','Latte Coco','specialty','Latte con leche de coco, tropical y cremoso','Espresso con cremosa leche de coco. Un viaje tropical en cada sorbo, con la dulzura natural del coco y la intensidad del café.',0,'/assets/vaso-ocheto-full.png','#5C3A1E',array['coco','tropical','cremoso']::text[],null,null,array[]::text[],'normal','hot',false,false,false,true,'current'),
('latte-caramelo','Latte Caramelo','specialty','Latte con caramelo, dulce y aterciopelado','Espresso, leche vaporizada y caramelo dorado que se mezcla con la cremosidad de la leche. Dulce, aterciopelado e irresistible.',0,'/assets/vaso-ocheto-full.png','#D4A574',array['caramelo','dulce','cremoso']::text[],null,null,array[]::text[],'normal','hot',false,false,false,true,'current'),
('latte-baileys','Latte Baileys','specialty','Latte con crema de Baileys, indulgente y festivo','Espresso con leche vaporizada y un generoso toque de crema de Baileys. Para esos momentos que merecen un brindis.',0,'/assets/vaso-ocheto-full.png','#5C3A1E',array['baileys','festivo','indulgente']::text[],null,null,array[]::text[],'normal','hot',false,true,false,true,'current'),
('capuccino-irlandes','Capuccino Irlandés','specialty','Capuccino con crema de whisky, cálido y sofisticado','Capuccino tradicional coronado con una capa de crema de whisky irlandés. Calidez, carácter y un toque sofisticado para tardes especiales.',0,'/assets/vaso-ocheto-full.png','#5C3A1E',array['irlandés','whisky','sofisticado']::text[],null,null,array[]::text[],'normal','hot',false,false,false,true,'current'),
('crema-extra','Crema Extra','specialty','Crema extra para cualquier bebida caliente','Agrega un toque extra de cremosidad a cualquier bebida de nuestro menú. El acompañamiento perfecto para volver cualquier preparación aún más indulgente.',0,'/assets/vaso-ocheto-full.png','#FAF7F0',array['extra','crema','add-on']::text[],null,null,array[]::text[],'none','hot',false,false,false,true,'current'),
('chocolate-caliente','Chocolate Caliente','sin_cafe','Chocolate caliente, cremoso y reconfortante','Chocolate derretido con leche cremosa. Un abrazo cálido en cada sorbo, ideal para los días fríos paceños.',0,'/assets/vaso-ocheto-full.png','#5C3A1E',array['chocolate','cremoso','reconfortante']::text[],null,null,array[]::text[],'low','hot',false,false,false,true,'current'),
('chocolate-con-crema','Chocolate con Crema','sin_cafe','Chocolate caliente coronado con crema batida','Nuestro chocolate caliente coronado con abundante crema batida. Para los que aman el chocolate con todo.',0,'/assets/vaso-ocheto-full.png','#5C3A1E',array['chocolate','crema','indulgente']::text[],null,null,array[]::text[],'low','hot',false,false,false,true,'current'),
('latte-chai-sin-cafe','Latte Chai sin Café','sin_cafe','Mezcla de especias con leche, sin cafeína','Canela, cardamomo, jengibre y clavo de olor infusionados con leche cremosa. Todo el sabor del chai sin la cafeína.',0,'/assets/vaso-ocheto-full.png','#C8893F',array['chai','especias','sin cafeína']::text[],null,null,array[]::text[],'none','hot',false,false,false,true,'current'),
('galleta-chips','Galleta Chips','panaderia','Galleta de masa de vainilla con chispas de chocolate','Nuestra clásica galleta de masa de vainilla, generosamente cargada con chispas de chocolate que se derriten en cada mordisco. Horneada cada mañana.',0,'/assets/tazas-alfajor.jpg','#D4A574',array['galleta','vainilla','chispas']::text[],null,null,array[]::text[],null,'both',true,false,false,true,'current'),
('galleta-red-velvet','Galleta Red Velvet','panaderia','Red velvet con chispas de chocolate blanco y rellena de dulce de leche','Masa de red velvet, chispas de chocolate blanco y un corazón de dulce de leche que se desborda al partirla. Una experiencia.',0,'/assets/tazas-alfajor.jpg','#B83A3A',array['red velvet','chocolate blanco','dulce de leche']::text[],null,null,array[]::text[],null,'both',false,true,false,true,'current'),
('galleta-avena','Galleta de Avena','panaderia','Galleta de avena con chispas de chocolate','Avena crujiente y chispas de chocolate en cada mordisco. Horneada cada mañana, perfecta para acompañar tu café.',0,'/assets/tazas-alfajor.jpg','#C8893F',array['avena','galleta','chispas']::text[],null,null,array[]::text[],null,'both',false,false,false,true,'current'),
('rollo-canela','Rollo de Canela','panaderia','Rollo de canela recién horneado, suave y especiado','Masa brioché enrollada con canela, mantequilla y un toque de azúcar glas. Recién horneado cada mañana.',0,'/assets/tazas-alfajor.jpg','#C8893F',array['canela','especias','recién horneado']::text[],null,null,array[]::text[],null,'both',true,false,false,true,'current'),
('pie-manzana','Pie de Manzana','panaderia','Pie de manzana casero, masa crujiente y relleno dorado','Masa crujiente y dorada envolviendo un relleno de manzana caramelizada con canela. Un clásico de la repostería casera.',0,'/assets/tazas-alfajor.jpg','#D4A574',array['manzana','casero','clásico']::text[],null,null,array[]::text[],null,'both',false,false,false,true,'current'),
('brownie-chocolate','Brownie de Chocolate','panaderia','Brownie húmedo de chocolate, intenso yfudgy','Brownie de chocolate intenso, húmedo por dentro con una costra crujiente por fuera. Para los amantes del chocolate real.',0,'/assets/tazas-alfajor.jpg','#3A2415',array['brownie','chocolate','intenso']::text[],null,null,array[]::text[],null,'both',false,false,false,true,'current'),
('pie-manzana-helado','Pie de Manzana con Helado','panaderia','Pie de manzana servido con helado de vainilla','Nuestro pie de manzana casero coronado con una bola de helado de vainilla. El contraste de caliente y frío que no puedes dejar de probar.',0,'/assets/tazas-alfajor.jpg','#D4A574',array['pie','manzana','helado','postre']::text[],null,null,array[]::text[],null,'both',false,true,false,true,'current'),
('brownie-helado','Brownie de Chocolate con Helado','panaderia','Brownie tibio con helado de vainilla','Nuestro brownie de chocolate tibio con una bola de helado de vainilla. El postre perfecto para compartir.',0,'/assets/tazas-alfajor.jpg','#3A2415',array['brownie','helado','postre','compartir']::text[],null,null,array[]::text[],null,'both',true,false,false,true,'current'),
('croissant-chocolate','Croissant de Chocolate','panaderia','Croissant hojaldrado relleno de chocolate','Croissant de masa hojaldrada y crujiente, relleno de chocolate que se derrite al partirlo. Recién horneado cada mañana.',0,'/assets/tazas-alfajor.jpg','#5C3A1E',array['croissant','chocolate','hojaldrado']::text[],null,null,array[]::text[],null,'both',false,false,false,true,'current'),
('croissant-queso','Croissant de Queso','panaderia','Croissant hojaldrado con queso derretido','Croissant de masa hojaldrada relleno de queso derretido. Salado, crujiente y perfecto para el desayuno.',0,'/assets/tazas-alfajor.jpg','#E8B923',array['croissant','queso','salado']::text[],null,null,array[]::text[],null,'both',false,false,false,true,'current'),
('croissant-jamon-queso','Croissant de Jamón y Queso','panaderia','Croissant hojaldrado relleno de jamón y queso','Croissant de masa hojaldrada con jamón y queso derretido. La combinación clásica para un desayuno completo.',0,'/assets/tazas-alfajor.jpg','#D4A574',array['croissant','jamón','queso','desayuno']::text[],null,null,array[]::text[],null,'both',false,false,false,true,'current'),
('empanada-3-quesos','Empanada 3 Quesos con Albahaca','panaderia','Empanada artesanal de 3 quesos y albahaca','Masa crujiente rellena con la mezcla de tres quesos y un toque fresco de albahaca. Hojaldrada y recién horneada.',0,'/assets/tazas-alfajor.jpg','#4F9B3F',array['empanada','queso','albahaca','vegetariano']::text[],null,null,array[]::text[],null,'both',false,false,false,true,'current'),
('empanada-jamon-queso','Empanada Jamón y Queso','panaderia','Empanada artesanal de jamón y queso','Empanada recién horneada, masa dorada y crujiente con un generoso relleno de jamón y queso derretido.',0,'/assets/tazas-alfajor.jpg','#D4A574',array['empanada','jamón','queso']::text[],null,null,array[]::text[],null,'both',false,false,false,true,'current'),
('frapuccino','Frapuccino','frio','Frapuccino clásico con café, crema batida e hielo picado','La receta clásica: café, leche, hielo picado y crema batida coronando el vaso. Cremoso, refrescante y energizante.',0,'/assets/frappe-frutilla.png','#5C3A1E',array['frapuccino','crema','helado']::text[],null,null,array[]::text[],'normal','iced',true,false,false,true,'current'),
('frapuccino-mocca','Frapuccino Mocca','frio','Frapuccino con chocolate, cremoso y frío','Café, chocolate, leche y hielo batido con crema batida. Para los que aman el chocolate también en frío.',0,'/assets/frappe-frutilla.png','#5C3A1E',array['frapuccino','mocca','chocolate']::text[],null,null,array[]::text[],'normal','iced',false,false,false,true,'current'),
('frapuccino-ocheto','Frapuccino Ocheto','frio','Frapuccino con dulce de leche, nuestro favorito','Café, leche, hielo y abundante dulce de leche batido, coronado con crema batida. El favorito de la casa en versión fría.',0,'/assets/frappe-frutilla.png','#D4A574',array['frapuccino','ocheto','dulce de leche','favorito']::text[],null,null,array[]::text[],'normal','iced',true,false,false,true,'current'),
('frapuccino-oreo','Frapuccino Oreo','frio','Frapuccino con galleta Oreo triturada','Café, leche, hielo batido con galletas Oreo trituradas y coronado con crema batida y más Oreo. Irresistible.',0,'/assets/frapuccino-oreo.png','#3A2415',array['frapuccino','oreo','galleta','cremoso']::text[],null,null,array[]::text[],'low','iced',false,false,false,true,'current'),
('frapuccino-baileys','Frapuccino Baileys','frio','Frapuccino con crema de Baileys, festivo y frío','Café, leche, hielo y un generoso toque de crema de Baileys. Para celebrar cualquier momento del día.',0,'/assets/frapuccino-oreo.png','#5C3A1E',array['frapuccino','baileys','festivo']::text[],null,null,array[]::text[],'normal','iced',false,true,false,true,'current'),
('americano-frio','Americano Frío','frio','Espresso sobre cubos de hielo, refrescado con agua fría','Espresso doble servido sobre hielo con agua fría. Refrescante, aromático y perfecto para días calurosos.',0,'/assets/vaso-ocheto-full.png','#5C3A1E',array['americano','frío','refrescante']::text[],null,null,array[]::text[],'high','iced',false,false,false,true,'current'),
('latte-frio','Latte Frío','frio','Espresso con leche fría y cubos de hielo','El clásico latte servido frío: espresso, leche fría y hielo. Cremoso, suave y refrescado.',0,'/assets/vaso-ocheto-full.png','#659753',array['latte','frío','cremoso']::text[],null,null,array[]::text[],'normal','iced',false,false,false,true,'current'),
('caramel-macchiato-vainilla','Caramel Macchiato Vainilla','frio','Ice latte con vainilla y caramelo, en capas','Leche fría con vainilla, espresso vertido encima y un hilo de caramelo. Presentado en capas, cremoso y dulce.',0,'/assets/vaso-ocheto-full.png','#D4A574',array['macchiato','vainilla','caramelo']::text[],null,null,array[]::text[],'normal','iced',false,false,false,true,'current'),
('latte-frio-mocca','Latte Frío Mocca','frio','Ice latte con chocolate','Espresso, leche fría, hielo y chocolate. Para los amantes del chocolate también en su versión fría.',0,'/assets/vaso-ocheto-full.png','#5C3A1E',array['latte','mocca','chocolate','frío']::text[],null,null,array[]::text[],'normal','iced',false,false,false,true,'current'),
('latte-frio-ocheto','Latte Frío Ocheto','frio','Ice latte con dulce de leche, nuestro favorito','Espresso, leche fría, hielo y nuestro amado dulce de leche. Cremoso, dulce y refrescado.',0,'/assets/vaso-ocheto-full.png','#D4A574',array['latte','ocheto','dulce de leche','frío']::text[],null,null,array[]::text[],'normal','iced',false,false,false,true,'current'),
('latte-frio-vainilla','Latte Frío Vainilla','frio','Ice latte con sirope de vainilla','Espresso, leche fría, hielo y un delicado sirope de vainilla. Refrescante y aromático.',0,'/assets/vaso-ocheto-full.png','#D4A574',array['latte','vainilla','frío']::text[],null,null,array[]::text[],'normal','iced',false,false,false,true,'current'),
('latte-frio-coco','Latte Frío Coco','frio','Ice latte con leche de coco','Espresso con cremosa leche de coco, hielo y todo el sabor tropical del coco. Un viaje al Caribe en La Paz.',0,'/assets/vaso-ocheto-full.png','#5C3A1E',array['latte','coco','tropical','frío']::text[],null,null,array[]::text[],'normal','iced',false,false,false,true,'current'),
('latte-frio-caramelo','Latte Frío Caramelo','frio','Ice latte con caramelo','Espresso, leche fría, hielo y caramelo dorado. Dulce, refrescado y con todo el sabor del caramelo.',0,'/assets/vaso-ocheto-full.png','#D4A574',array['latte','caramelo','frío']::text[],null,null,array[]::text[],'normal','iced',false,false,false,true,'current'),
('frappe-agua','Frappé en Agua','frio','Frappé de fruta de temporada con base de agua','Fruta de temporada batida con hielo y base de agua. Refrescante, ligero y 100% fruta. Sin cafeína.',0,'/assets/frappe-frutilla.png','#B83A3A',array['frappé','fruta','sin café']::text[],null,null,array[]::text[],'none','iced',false,false,false,true,'current'),
('frappe-leche','Frappé con Leche','frio','Frappé de fruta de temporada con leche y crema batida','Fruta de temporada, leche y hielo batido, coronado con crema batida. Cremoso, dulce y refrescante.',0,'/assets/frappe-mango.png','#E8B923',array['frappé','leche','crema']::text[],null,null,array[]::text[],'none','iced',false,false,false,true,'current'),
('smoothie-rojos','Smoothie Frutos Rojos','frio','Smoothie de frutos rojos, yogur, leche y crema batida','Combinación de frutos rojos, yogur natural, leche y hielo batido, coronado con crema batida. Antioxidante y delicioso.',0,'/assets/frappe-frutilla.png','#B83A3A',array['smoothie','frutos rojos','yogur','antioxidante']::text[],null,null,array[]::text[],'none','iced',false,true,false,true,'current'),
('affogato','Affogato','frio','Helado de vainilla cubierto con café espresso caliente','Bola de helado de vainilla "ahogada" en un shot doble de espresso caliente. El contraste térmico que enamora: frío y caliente en una sola cucharada.',0,'/assets/frapuccino-oreo.png','#3A2415',array['affogato','helado','espresso','italiano']::text[],null,null,array[]::text[],'normal','both',true,false,false,true,'current'),
('malteada-cafe','Malteada de Café','frio','Malteada cremosa con base de helado y café','Helado de vainilla batido con café y leche. Cremosa, espumosa y con todo el sabor del café.',0,'/assets/frappe-frutilla.png','#5C3A1E',array['malteada','café','helado']::text[],null,null,array[]::text[],'normal','iced',false,false,false,true,'current'),
('malteada-oreo','Malteada de Oreo','frio','Malteada de Oreo, disponible con o sin café','Helado de vainilla batido con galletas Oreo y leche. Cremosa, espesa y coronada con más Oreo. Disponible con o sin café.',0,'/assets/frapuccino-oreo.png','#3A2415',array['malteada','oreo','galleta','helado']::text[],null,null,array[]::text[],'low','iced',false,false,false,true,'current'),
('oso-misu','Oso-misú','especialidades','Tiramisú al estilo Ocheto, nuestra especialidad','Nuestra versión del clásico tiramisú, reinterpretada con el cariño ocheto: capas de bizcocho, crema mascarpone, café y un toque que nos hace únicos. La especialidad que no puedes dejar de probar.',0,'/assets/tazas-alfajor.jpg','#8B5E3C',array['tiramisú','especialidad','oso']::text[],null,null,array[]::text[],'low','both',true,false,false,true,'current'),
('cunape','Cuñapé','especialidades','Delicioso pan de queso tradicional','Pan de queso tradicional hecho con queso fresco. Crujiente por fuera, suave y elástico por dentro. Un bocado que te transporta a los valles.',0,'/assets/tazas-alfajor.jpg','#E8B923',array['cuñapé','queso','tradicional','pan']::text[],null,null,array[]::text[],null,'both',false,true,false,true,'current'),
('granos-caranavi-250g','Granos Caranavi 250g','beans','Café de especialidad de calidad, tostado en pequeños lotes','Granos seleccionados y tostados en pequeños lotes. Notas a chocolate, caramelo y nuez. Tueste medio. Disponible en grano entero o molido.',8500,'/assets/cafe-bolsa-montana.jpg','#5C3A1E',array['café','grano','boliviano']::text[],'Caranavi, La Paz','medium',array['Chocolate','Caramelo','Nuez']::text[],'high',null,true,false,false,true,'current'),
('granos-apollo-250g','Granos Apolo 250g','beans','Edición limitada, tueste ligero con notas florales','Lote único seleccionado para esta edición. Notas florales y frutales, tueste ligero. Edición limitada.',12000,'/assets/cafe-bolsa-montana.jpg','#8B5E3C',array['edición limitada','premium','tueste ligero']::text[],'Apolo, La Paz','light',array['Floral','Cítricos','Bergamota']::text[],'high',null,false,true,false,true,'current'),
('tumbler-ocheto','Tumbler Ocheto','merch','Vaso térmico reutilizable con logo grabado','Tumbler de acero inoxidable 18/10, doble pared, mantiene tu café caliente por 8 horas o frío por 12. Capacidad 450ml. Logo Ocheto grabado con láser.',9500,'/assets/vaso-ocheto-full.png','#659753',array['merch','reutilizable','sostenible']::text[],null,null,array[]::text[],'none','both',false,false,false,true,'current'),
('camiseta-ocheto','Camiseta Ocheto "Vibes"','merch','Algodón orgánico con el logo Ocheto','Camiseta de algodón 100% orgánico, teñida con pigmentos naturales. Corte unisex, suave al tacto. El verde Ocheto y nuestro logo serigrafiado.',11000,'/assets/delantal-ocheto.jpg','#659753',array['merch','ropa','sostenible']::text[],null,null,array[]::text[],'none',null,false,true,false,true,'current'),
('osito-coleccionable','Osito Ocheto','merch','El compañero que representa la calidez y cercanía de Ocheto','Un pedacito de Ocheto para llevar a casa. Cada osito está hecho a mano con materiales suaves y representa los pequeños detalles, la calidez y la alegría que queremos compartir.',7500,'/assets/delantal-ocheto.jpg','#8B5E3C',array['merch','coleccionable','osito']::text[],null,null,array[]::text[],'none',null,false,true,false,true,'current'),
('alfajor-cacao','Alfajor de Cacao','panaderia','El clásico alfajor Ocheto con cacao y mucho cariño','El inicio de todo. Nuestros alfajores de cacao son elaborados con ingredientes de calidad, con la dedicación y los pequeños detalles que hacen especial cada momento. Dos tapas de masa suave, cacao real y un corazón que se deshace.',1200,'/assets/tazas-alfajor.jpg','#5C3A1E',array['alfajor','cacao','postre','favorito']::text[],null,null,array[]::text[],'none','both',true,false,true,true,'current')
on conflict (slug) do update set catalog_version='current',category=excluded.category,name=excluded.name,description=excluded.description,long_description=excluded.long_description,image_url=excluded.image_url,color=excluded.color,tags=excluded.tags;

insert into public.locations (id,name,address,city,hours,phone,whatsapp,map_url,image_url,features,position) values
('loc1','Ocheto Federico Zuazo','Calle Federico Zuazo, esq. Reyes Ortiz, Edif. Chuquisaca N° 100','Zona Central, La Paz, Bolivia','[{"day":"Lun - Jue","time":"8:45 — 22:00"},{"day":"Vie - Sáb","time":"8:45 — 22:00"},{"day":"Domingo","time":"Cerrado"}]'::jsonb,'+591 2 1234567','+591 70123456','https://maps.app.goo.gl/ydFxoYZ62uN4Ze6X6','/assets/tienda-centro-calle-federico.jpg',array['WiFi','Para llevar','Terraza','Eventos']::text[],0),
('loc2','Ocheto Illampu','Av. Illampu 775, La Paz','La Paz, Bolivia','[{"day":"Lun - Jue","time":"8:45 — 22:00"},{"day":"Vie - Sáb","time":"8:45 — 22:00"},{"day":"Domingo","time":"Cerrado"}]'::jsonb,'+591 2 7654321','+591 70987654','https://maps.app.goo.gl/m4yGhhsWZDpnZ7UG8','/assets/tienda-illampu.png',array['WiFi','Coworking','Catering','Pet-friendly']::text[],1),
('loc3','Ocheto Oruro','C. Oruro, La Paz','A una cuadra del Edificio YPFB · El Prado, La Paz, Bolivia','[{"day":"Lun - Jue","time":"8:45 — 22:00"},{"day":"Vie - Sáb","time":"8:45 — 22:00"},{"day":"Domingo","time":"Cerrado"}]'::jsonb,'+591 2 3456789','+591 70345678','https://maps.app.goo.gl/XgdtJn951fQjiXVS8','/assets/tienda-calle-oruro.jpg',array['WiFi','Para llevar','Terraza','Pet-friendly']::text[],2)
on conflict (id) do nothing;

merge into public.gallery_images target using (values
(0,'/assets/equipo-montana.jpg','Equipo Ocheto en la montaña',true),
(1,'/assets/cafe-bolsa-montana.jpg','Lleva Ocheto a donde vayas',true),
(2,'/assets/vaso-ventana.jpg','Tu pausa favorita',true),
(3,'/assets/tazas-alfajor.jpg','Tazas con cariño',true),
(4,'/assets/espresso-tirando.jpg','El ritual del espresso',true),
(5,'/assets/frappe-frutilla.png','Frappé de frutilla',true),
(6,'/assets/tienda-interior-1.jpg','Te esperamos en nuestras tiendas',true),
(7,'/assets/delantal-ocheto.jpg','Detrás de la barra',true)) source(position,image_url,caption,active) on target.position=source.position when matched then update set image_url=source.image_url,caption=source.caption when not matched then insert (position,image_url,caption,active) values(source.position,source.image_url,source.caption,source.active);

merge into public.team_members target using (values
(0,'Equipo de Barra','Baristas & Cafeteros','Las manos que preparan cada bebida con dedicación. Desde el primer espresso de la mañana hasta el último matcha del atardecer.','/assets/equipo-montana.jpg','Café Helado'),
(1,'Equipo de Pastelería','Reposteros & Alfajoreros','Los guardianes de los alfajores de cacao y cada postre que sale del horno. Detenimiento, cariño y recetas que se perfeccionan con el tiempo.','/assets/delantal-ocheto.jpg','Alfajor de Cacao'),
(2,'Equipo de Atención','Hospitalidad & Experiencia','Las sonrisas que te dan la bienvenida en cada tienda. Porque Ocheto es un lugar donde las personas se sienten bienvenidas.','/assets/tienda-interior-1.jpg','Latte de Caramelo'),
(3,'Equipo de Cocina','Cocina & Preparación','Detrás de cada preparación hay un equipo que cuida la calidad de los ingredientes y los pequeños detalles que hacen especial cada momento.','/assets/espresso-tirando.jpg','Cappuccino Andino')) source(position,name,role,bio,avatar_url,favorite) on target.position=source.position when matched then update set name=source.name,role=source.role,bio=source.bio,avatar_url=source.avatar_url,favorite=source.favorite when not matched then insert (position,name,role,bio,avatar_url,favorite) values(source.position,source.name,source.role,source.bio,source.avatar_url,source.favorite);

insert into public.featured_products (product_id,position,active) select p.id, s.position, true from (values ('oso-misu',1),('frapuccino-ocheto',2),('latte-ocheto',3)) s(slug,position) join public.products p on p.slug=s.slug on conflict (position) do update set product_id=excluded.product_id,active=true;

insert into public.blog_posts (slug,title,excerpt,content,cover_image,category,author,status,featured,published_at) values
('los-pequenos-detalles-que-nos-hacen-ocheto','Los pequeños detalles que nos hacen Ocheto','Una taza servida con cariño, el aroma de algo recién preparado y las ganas de hacerte sentir en casa. Así entendemos cada momento en Ocheto.','Hay días que piden una pausa. No tiene que ser larga ni estar planeada: a veces basta una taza, algo dulce y un lugar donde sentirte bienvenido. En Ocheto nos gusta pensar que los pequeños detalles pueden darle otra forma al día.

## Todo empieza por lo que preparamos

Valoramos los ingredientes de calidad y la dedicación en cada preparación. Detrás de una bebida, un postre o un alfajor hay manos que cuidan los tiempos y las texturas. Ese trabajo es parte de lo que compartimos contigo cada vez que te acercas a la barra.

No todos los momentos saben igual. Hay quienes buscan la intensidad de un espresso y quienes prefieren un latte con dulce de leche. Otros llegan por una galleta o por nuestro oso-misú. Lo bonito está en encontrar eso que hace especial tu propia pausa.

> El detalle final de cada preparación es poder compartirla contigo.

## Un cariño que se nota

Los ositos forman parte de nuestra identidad: nos recuerdan la calidez, la cercanía y esa alegría sencilla de los momentos compartidos. Nos gusta que Ocheto sea un espacio donde puedas conversar, tomar algo rico y sentirte a gusto.

Esta historia la seguimos escribiendo cada día, con nuestro equipo y con quienes nos visitan.

Si te apetece una pausa, [descubre nuestra carta](/menu). Hay un próximo antojo esperándote.','/assets/tazas-alfajor.jpg','Cultura cafetera','Equipo Ocheto','published',true,now()),
('de-los-alfajores-a-nuestros-rincones-en-la-paz','De los alfajores a nuestros rincones en La Paz','La historia de Ocheto comenzó con alfajores de cacao y muchas ganas de crear algo especial. Hoy la seguimos compartiendo, taza a taza.','La historia de Ocheto comenzó de una forma sencilla: con alfajores de cacao y muchas ganas de crear algo especial. Un pequeño emprendimiento dedicado a compartir productos elaborados con dedicación y cariño.

## Una barra, un comienzo

Llegó la primera cafetería: un espacio pequeño, con una barra hacia la calle y el sueño de ofrecer productos de calidad en un ambiente cálido y cercano. Había ilusión por construir un lugar propio, donde cada persona pudiera sentirse bienvenida.

Después llegaron más clientes y más historias. Se incorporaron las primeras mesas, la oferta fue creciendo y nuevas personas empezaron a formar parte de la comunidad.

## El equipo que hace posible cada día

Crecer también ha significado sumar manos, experiencias y talentos. En la barra, en pastelería, en cocina y en atención, hay personas que ponen lo mejor de sí para cuidar cada preparación y cada visita.

Mantener esa visión compartida es una parte esencial de lo que somos. Queremos seguir reconociendo en cada tienda el cariño con el que empezó todo.

## Encuentra tu próximo rincón

Federico Zuazo, Illampu y Oruro son parte de esta historia en La Paz. Cada visita trae una conversación distinta y una nueva razón para volver a encontrarnos.

Consulta las [direcciones y horarios de nuestras tiendas](/contacto) y elige dónde compartir tu próxima pausa.','/assets/tienda-interior-1.jpg','Comunidad','Equipo Ocheto','published',false,now()),
('un-antojo-para-cada-pequena-pausa','Un antojo para cada pequeña pausa','Hay días de café intenso, tardes de algo dulce y momentos para probar una creación de la casa. Tu próximo favorito puede empezar con una pequeña curiosidad.','Elegir qué tomar también puede ser un pequeño ritual. A veces volvemos al sabor de siempre; otras, nos dan ganas de probar algo distinto. En nuestra carta hay espacio para ambas cosas.

## Para los que disfrutan el café

El espresso, el americano y el capuccino tienen ese lugar de los clásicos a los que siempre se puede regresar. Si buscas una creación de la casa, el Latte Ocheto combina espresso, leche y dulce de leche.

La mejor elección es la que acompaña el momento que quieres regalarte: una conversación, una pausa entre tareas o un rato a tu propio ritmo.

## Algo dulce para acompañar

Las galletas, los croissants, los brownies y nuestros alfajores forman parte de esos pequeños detalles que nos gusta compartir. También está el oso-misú, una de las especialidades de la casa.

No hace falta una ocasión especial para disfrutar de algo rico. A veces, compartir el primer bocado ya es una buena ocasión.

## Tu próximo favorito

En el [menú de Ocheto](/menu) puedes explorar las bebidas calientes, las opciones sin café, las bebidas frías y la repostería. Pregunta a nuestro equipo por la disponibilidad y el precio de lo que te llame la atención.

Nos encantará acompañarte a encontrar tu próximo antojo.','/assets/espresso-tirando.jpg','Novedades','Equipo Ocheto','published',false,now())
on conflict (slug) do nothing;

