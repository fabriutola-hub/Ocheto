-- Immediate publication uses the database clock. Scheduled dates remain explicit.
create function public.set_blog_publication_time()
returns trigger language plpgsql set search_path = '' as $$
begin
  if new.status = 'published' and new.published_at is null then
    new.published_at = now();
  end if;
  return new;
end;
$$;
create trigger blog_posts_publication_time
  before insert or update on public.blog_posts
  for each row execute function public.set_blog_publication_time();
