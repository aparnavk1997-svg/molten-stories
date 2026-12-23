import { useEffect, useRef, useState } from 'react';
import { supabase, supabaseEnabled } from '../lib/supabase';
import { useAuth } from '../context/AuthContext';
import { CAPTION_MAX, addGalleryPhotos, removeGalleryPhoto } from '../utils/galleryPhotos';

/** Photos of our candle-making journey, newest first. Photos are added from /admin -> Gallery. */
export default function Gallery() {
  const [photos, setPhotos] = useState(null); // null = still loading
  const [error, setError] = useState('');
  const [open, setOpen] = useState(null); // the photo shown large
  const dialogRef = useRef(null);
  const { isAdmin } = useAuth();
  const fileRef = useRef(null);
  const [uploading, setUploading] = useState('');
  const [uploadError, setUploadError] = useState('');
  const [caption, setCaption] = useState('');

  // Admin only: add photos straight from this page; the database rules also block anyone who isn't an admin.
  const onFiles = async (e) => {
    const files = Array.from(e.target.files || []);
    e.target.value = '';
    if (!files.length) return;
    setUploadError('');
    const { added, error: failure } = await addGalleryPhotos(files, {
      caption,
      onProgress: (n, total) => setUploading(`Uploading ${n} of ${total}…`),
      onAdded: (photo) => setPhotos((list) => [photo, ...(list || [])]),
    });
    setUploading('');
    if (failure) setUploadError(failure);
    if (added) setCaption('');
  };

  // Admin only: delete a photo from the gallery (the database rules also block anyone who isn't an admin).
  const remove = async (photo) => {
    if (!window.confirm('Delete this photo from the gallery?')) return;
    setUploadError('');
    try {
      await removeGalleryPhoto(photo);
      setPhotos((list) => list.filter((p) => p.id !== photo.id));
    } catch (err) {
      setUploadError(err.message);
    }
  };

  useEffect(() => {
    if (!supabaseEnabled) {
      setPhotos([]);
      return;
    }
    supabase
      .from('gallery_photos')
      .select('id, url, caption')
      .order('created_at', { ascending: false })
      .then(({ data, error: err }) => {
        if (err) setError('Could not load the photos.');
        setPhotos(data || []);
      });
  }, []);

  useEffect(() => {
    if (open && !dialogRef.current.open) dialogRef.current.showModal();
  }, [open]);

  return (
    <div className="container page">
      <p className="eyebrow">Behind the scenes</p>
      <h1 className="h1-small">Photo gallery</h1>
      <p className="muted">A few moments from our candle-making journey.</p>

      {isAdmin && (
        <div className="gallery-upload">
          <input
            type="text"
            className="gallery-caption-input"
            value={caption}
            maxLength={CAPTION_MAX}
            onChange={(e) => setCaption(e.target.value)}
            placeholder="Caption (optional)"
            aria-label="Caption for the photos you upload (optional)"
          />
          <button type="button" className="btn btn-small" onClick={() => fileRef.current.click()} disabled={!!uploading}>
            {uploading || 'Upload photos'}
          </button>
          <input ref={fileRef} type="file" accept="image/*" multiple hidden onChange={onFiles} />
          {uploadError && <span className="error" role="alert">{uploadError}</span>}
        </div>
      )}

      {error && <p className="error" role="alert">{error}</p>}
      {photos === null && <p className="muted">Loading…</p>}
      {photos?.length === 0 && !error && <p className="muted">New photos are on the way. Check back soon.</p>}

      {photos?.length > 0 && (
        <ul className="plain gallery-grid">
          {photos.map((p) => (
            <li key={p.id} className="gallery-cell">
              <button type="button" className="gallery-item" onClick={() => setOpen(p)} aria-label="View photo larger">
                <img src={p.url} alt={p.caption || 'Candle making moment'} loading="lazy" />
              </button>
              {p.caption && <p className="gallery-caption">{p.caption}</p>}
              {isAdmin && (
                <button type="button" className="gallery-delete" onClick={() => remove(p)} aria-label="Delete this photo" title="Delete photo">
                  Delete
                </button>
              )}
            </li>
          ))}
        </ul>
      )}

      <dialog
        ref={dialogRef}
        className="gallery-dialog"
        aria-label="Photo"
        onClose={() => setOpen(null)}
        onClick={(e) => e.target === dialogRef.current && dialogRef.current.close()}
      >
        <button type="button" className="drawer-close quickview-close" onClick={() => dialogRef.current.close()} aria-label="Close photo">×</button>
        {open && <img src={open.url} alt={open.caption || 'Candle making moment'} />}
        {open?.caption && <p className="gallery-dialog-caption">{open.caption}</p>}
      </dialog>
    </div>
  );
}
