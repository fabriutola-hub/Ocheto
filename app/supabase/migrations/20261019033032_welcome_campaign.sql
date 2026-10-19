-- A real catalogue invitation demonstrates the window without inventing discounts.
insert into public.promotions (title, description, image_url, badge, cta_label, cta_url, theme, active, priority, frequency, delay_seconds)
select 'Un cafecito. Un momento para ti.',
  'Hay días que solo necesitan una buena taza y algo dulce. Descubre nuestros cafés, postres y pequeños detalles hechos con cariño.',
  '/assets/vaso-ocheto-full.png', 'La pausa de la casa', 'Encuentra tu próximo antojo', '/menu', 'matcha', true, 0, 'session', 2
where not exists (select 1 from public.promotions where title = 'Un cafecito. Un momento para ti.');
