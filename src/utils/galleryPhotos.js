import { supabase } from '../lib/supabase';
import { shrinkToJpeg } from './reviewImages';

const BUCKET = 'gallery-images';

export const CAPTION_MAX = 140;

/** Shrinks a photo, uploads it to the gallery bucket and adds it to the gallery, with an optional caption. Admin only. */
export async function addGalleryPhoto(file, caption = '') {
  const blob = await shrinkToJpeg(file, 1600);
  const path = `${crypto.randomUUID()}.jpg`;
  const { error: uploadError } = await supabase.storage.from(BUCKET).upload(path, blob, {
    contentType: 'image/jpeg',
    cacheControl: '31536000',
  });
  if (uploadError) throw new Error(uploadError.message);
  const url = supabase.storage.from(BUCKET).getPublicUrl(path).data.publicUrl;
  const { data, error } = await supabase
    .from('gallery_photos')
    .insert({ url, caption: caption.trim() || null })
    .select()
    .single();
  if (error) {
    await supabase.storage.from(BUCKET).remove([path]);
    throw new Error(error.message);
  }
  return data;
}

/**
 * Uploads several photos one after another (all with the same optional `caption`). `onProgress(n, total)` runs before
 * each one and `onAdded(photo)` after each. Stops at the first failure. Returns how many were added and an error
 * message ('' if all went well).
 */
export async function addGalleryPhotos(files, { caption = '', onProgress, onAdded } = {}) {
  const images = files.filter((f) => f.type.startsWith('image/'));
  let added = 0;
  for (const [i, file] of images.entries()) {
    onProgress?.(i + 1, images.length);
    try {
      onAdded?.(await addGalleryPhoto(file, caption));
      added += 1;
    } catch (err) {
      return { added, error: `${file.name}: ${err.message}` };
    }
  }
  return { added, error: '' };
}

/** Changes (or clears, with '') a photo's caption. Returns the saved caption. Admin only. */
export async function updateGalleryCaption(photo, caption) {
  const value = caption.trim() || null;
  const { data, error } = await supabase.from('gallery_photos').update({ caption: value }).eq('id', photo.id).select('caption');
  if (error) throw new Error(error.message);
  if (!data?.length) throw new Error('The caption was not saved. Check that you are signed in as an admin.');
  return value;
}

/** Removes a photo from the gallery and deletes its file. Admin only. */
export async function removeGalleryPhoto(photo) {
  const { error } = await supabase.from('gallery_photos').delete().eq('id', photo.id);
  if (error) throw new Error(error.message);
  await supabase.storage.from(BUCKET).remove([photo.url.split('/').pop()]);
}
