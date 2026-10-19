import { readFile, writeFile } from "node:fs/promises";
import { transform } from "esbuild";

// Run from app/. Generates a repeatable seed from the actual website catalogue.
const source = await readFile("src/data/index.ts", "utf8");
const { code } = await transform(source, { loader: "ts", format: "esm" });
const { PRODUCTS, LOCATIONS, GALLERY_IMAGES, TEAM } = await import(
  `data:text/javascript;base64,${Buffer.from(code).toString("base64")}`
);
const quote = (value) =>
  value === undefined || value === null
    ? "null"
    : typeof value === "boolean" || typeof value === "number"
      ? String(value)
      : `'${String(value).replaceAll("'", "''")}'`;
const array = (value) => `array[${(value ?? []).map(quote).join(",")}]::text[]`;
const captions = [
  "Equipo Ocheto en la montaña",
  "Lleva Ocheto a donde vayas",
  "Tu pausa favorita",
  "Tazas con cariño",
  "El ritual del espresso",
  "Frappé de frutilla",
  "Te esperamos en nuestras tiendas",
  "Detrás de la barra",
];
let seed =
  "-- Generated from the current website. Prices and existing visibility are preserved on conflict.\n";
seed += `insert into public.products (slug,name,category,description,long_description,price,image_url,color,tags,origin,roast,notes,caffeine,temperature,bestseller,"new",vegan,active,catalog_version) values\n${PRODUCTS.map((product) => `(${[product.slug, product.name, product.category, product.description, product.longDescription, Math.round(product.price * 100), product.image, product.color].map(quote).join(",")},${array(product.tags)},${[product.origin, product.roast].map(quote).join(",")},${array(product.notes)},${[product.caffeine, product.temperature, !!product.bestseller, !!product.new, !!product.vegan, true, "current"].map(quote).join(",")})`).join(",\n")}\non conflict (slug) do update set catalog_version='current',category=excluded.category,name=excluded.name,description=excluded.description,long_description=excluded.long_description,image_url=excluded.image_url,color=excluded.color,tags=excluded.tags;\n\n`;
seed += `insert into public.locations (id,name,address,city,hours,phone,whatsapp,map_url,image_url,features,position) values\n${LOCATIONS.map((location, position) => `(${[location.id, location.name, location.address, location.city].map(quote).join(",")},${quote(JSON.stringify(location.hours))}::jsonb,${[location.phone, location.whatsapp ?? "", location.mapUrl, location.image].map(quote).join(",")},${array(location.features)},${position})`).join(",\n")}\non conflict (id) do nothing;\n\n`;
seed += `merge into public.gallery_images target using (values\n${GALLERY_IMAGES.map((image, position) => `(${position},${quote(image)},${quote(captions[position])},true)`).join(",\n")}) source(position,image_url,caption,active) on target.position=source.position when matched then update set image_url=source.image_url,caption=source.caption when not matched then insert (position,image_url,caption,active) values(source.position,source.image_url,source.caption,source.active);\n\n`;
seed += `merge into public.team_members target using (values\n${TEAM.map((member, position) => `(${position},${[member.name, member.role, member.bio, member.avatar, member.favorite].map(quote).join(",")})`).join(",\n")}) source(position,name,role,bio,avatar_url,favorite) on target.position=source.position when matched then update set name=source.name,role=source.role,bio=source.bio,avatar_url=source.avatar_url,favorite=source.favorite when not matched then insert (position,name,role,bio,avatar_url,favorite) values(source.position,source.name,source.role,source.bio,source.avatar_url,source.favorite);\n\n`;
seed += `insert into public.featured_products (product_id,position,active) select p.id, s.position, true from (values ('oso-misu',1),('frapuccino-ocheto',2),('latte-ocheto',3)) s(slug,position) join public.products p on p.slug=s.slug on conflict (position) do update set product_id=excluded.product_id,active=true;\n\n`;
const posts = [
  {
    slug: "los-pequenos-detalles-que-nos-hacen-ocheto",
    title: "Los pequeños detalles que nos hacen Ocheto",
    excerpt:
      "Una taza servida con cariño, el aroma de algo recién preparado y las ganas de hacerte sentir en casa. Así entendemos cada momento en Ocheto.",
    cover: "/assets/tazas-alfajor.jpg",
    category: "Cultura cafetera",
    featured: true,
    content: `Hay días que piden una pausa. No tiene que ser larga ni estar planeada: a veces basta una taza, algo dulce y un lugar donde sentirte bienvenido. En Ocheto nos gusta pensar que los pequeños detalles pueden darle otra forma al día.

## Todo empieza por lo que preparamos

Valoramos los ingredientes de calidad y la dedicación en cada preparación. Detrás de una bebida, un postre o un alfajor hay manos que cuidan los tiempos y las texturas. Ese trabajo es parte de lo que compartimos contigo cada vez que te acercas a la barra.

No todos los momentos saben igual. Hay quienes buscan la intensidad de un espresso y quienes prefieren un latte con dulce de leche. Otros llegan por una galleta o por nuestro oso-misú. Lo bonito está en encontrar eso que hace especial tu propia pausa.

> El detalle final de cada preparación es poder compartirla contigo.

## Un cariño que se nota

Los ositos forman parte de nuestra identidad: nos recuerdan la calidez, la cercanía y esa alegría sencilla de los momentos compartidos. Nos gusta que Ocheto sea un espacio donde puedas conversar, tomar algo rico y sentirte a gusto.

Esta historia la seguimos escribiendo cada día, con nuestro equipo y con quienes nos visitan.

Si te apetece una pausa, [descubre nuestra carta](/menu). Hay un próximo antojo esperándote.`,
  },
  {
    slug: "de-los-alfajores-a-nuestros-rincones-en-la-paz",
    title: "De los alfajores a nuestros rincones en La Paz",
    excerpt:
      "La historia de Ocheto comenzó con alfajores de cacao y muchas ganas de crear algo especial. Hoy la seguimos compartiendo, taza a taza.",
    cover: "/assets/tienda-interior-1.jpg",
    category: "Comunidad",
    featured: false,
    content: `La historia de Ocheto comenzó de una forma sencilla: con alfajores de cacao y muchas ganas de crear algo especial. Un pequeño emprendimiento dedicado a compartir productos elaborados con dedicación y cariño.

## Una barra, un comienzo

Llegó la primera cafetería: un espacio pequeño, con una barra hacia la calle y el sueño de ofrecer productos de calidad en un ambiente cálido y cercano. Había ilusión por construir un lugar propio, donde cada persona pudiera sentirse bienvenida.

Después llegaron más clientes y más historias. Se incorporaron las primeras mesas, la oferta fue creciendo y nuevas personas empezaron a formar parte de la comunidad.

## El equipo que hace posible cada día

Crecer también ha significado sumar manos, experiencias y talentos. En la barra, en pastelería, en cocina y en atención, hay personas que ponen lo mejor de sí para cuidar cada preparación y cada visita.

Mantener esa visión compartida es una parte esencial de lo que somos. Queremos seguir reconociendo en cada tienda el cariño con el que empezó todo.

## Encuentra tu próximo rincón

Federico Zuazo, Illampu y Oruro son parte de esta historia en La Paz. Cada visita trae una conversación distinta y una nueva razón para volver a encontrarnos.

Consulta las [direcciones y horarios de nuestras tiendas](/contacto) y elige dónde compartir tu próxima pausa.`,
  },
  {
    slug: "un-antojo-para-cada-pequena-pausa",
    title: "Un antojo para cada pequeña pausa",
    excerpt:
      "Hay días de café intenso, tardes de algo dulce y momentos para probar una creación de la casa. Tu próximo favorito puede empezar con una pequeña curiosidad.",
    cover: "/assets/espresso-tirando.jpg",
    category: "Novedades",
    featured: false,
    content: `Elegir qué tomar también puede ser un pequeño ritual. A veces volvemos al sabor de siempre; otras, nos dan ganas de probar algo distinto. En nuestra carta hay espacio para ambas cosas.

## Para los que disfrutan el café

El espresso, el americano y el capuccino tienen ese lugar de los clásicos a los que siempre se puede regresar. Si buscas una creación de la casa, el Latte Ocheto combina espresso, leche y dulce de leche.

La mejor elección es la que acompaña el momento que quieres regalarte: una conversación, una pausa entre tareas o un rato a tu propio ritmo.

## Algo dulce para acompañar

Las galletas, los croissants, los brownies y nuestros alfajores forman parte de esos pequeños detalles que nos gusta compartir. También está el oso-misú, una de las especialidades de la casa.

No hace falta una ocasión especial para disfrutar de algo rico. A veces, compartir el primer bocado ya es una buena ocasión.

## Tu próximo favorito

En el [menú de Ocheto](/menu) puedes explorar las bebidas calientes, las opciones sin café, las bebidas frías y la repostería. Pregunta a nuestro equipo por la disponibilidad y el precio de lo que te llame la atención.

Nos encantará acompañarte a encontrar tu próximo antojo.`,
  },
];
seed += `insert into public.blog_posts (slug,title,excerpt,content,cover_image,category,author,status,featured,published_at) values\n${posts.map((post) => `(${[post.slug, post.title, post.excerpt, post.content, post.cover, post.category, "Equipo Ocheto", "published", post.featured].map(quote).join(",")},now())`).join(",\n")}\non conflict (slug) do nothing;\n`;
await writeFile("supabase/current-content-seed.sql", seed);
console.log(
  `Seed prepared: ${PRODUCTS.length} current products, ${LOCATIONS.length} locations, ${posts.length} stories.`,
);
