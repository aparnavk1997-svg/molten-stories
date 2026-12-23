-- Optional caption on gallery photos (shown under the photo on /gallery and on the home page polaroids).
-- Run in the Supabase dashboard: SQL Editor -> New query -> paste -> Run.
-- Requires 0012_photo_gallery.sql. Run it BEFORE deploying the code that reads `caption`.

alter table public.gallery_photos add column if not exists caption text;

alter table public.gallery_photos drop constraint if exists gallery_photos_caption_length;
alter table public.gallery_photos add constraint gallery_photos_caption_length check (caption is null or char_length(caption) <= 140);

notify pgrst, 'reload schema';
