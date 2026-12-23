import { useCallback, useEffect, useState } from 'react';
import { supabase } from '../lib/supabase';
import { CAPTION_MAX, addGalleryPhotos, removeGalleryPhoto, updateGalleryCaption } from '../utils/galleryPhotos';

/** Admin tab: add many photos at once to the public Photo gallery, or remove them. */
export default function AdminGallery() {
  const [photos, setPhotos] = useState([]);
  const [busy, setBusy] = useState('');
  const [error, setError] = useState('');
  const [notice, setNotice] = useState('');
  const [caption, setCaption] = useState('');

  const load = useCallback(async () => {
    const { data, error: err } = await supabase.from('gallery_photos').select('id, url, caption').order('created_at', { ascending: false });
    if (err) setError(err.message);
    else setPhotos(data);
  }, []);

  useEffect(() => {
    load();
  }, [load]);

  const onFiles = async (e) => {
    const files = Array.from(e.target.files || []);
    e.target.value = '';
    if (!files.length) return;
    setError('');
    setNotice('');
    const { added, error: failure } = await addGalleryPhotos(files, {
      caption,
      onProgress: (n, total) => setBusy(`Uploading ${n} of ${total}…`),
      onAdded: (photo) => setPhotos((list) => [photo, ...list]),
    });
    setBusy('');
    if (failure) setError(failure);
    if (added) {
      setCaption('');
      setNotice(`Added ${added} photo${added === 1 ? '' : 's'}.`);
    }
  };

  const saveCaption = async (photo, value) => {
    if (value.trim() === (photo.caption || '')) return;
    setError('');
    setNotice('');
    try {
      const saved = await updateGalleryCaption(photo, value);
      setPhotos((list) => list.map((p) => (p.id === photo.id ? { ...p, caption: saved } : p)));
      setNotice('Caption saved.');
    } catch (err) {
      setError(err.message);
    }
  };

  const remove = async (photo) => {
    if (!window.confirm('Delete this photo from the gallery?')) return;
    setError('');
    setNotice('');
    try {
      await removeGalleryPhoto(photo);
      setPhotos((list) => list.filter((p) => p.id !== photo.id));
      setNotice('Photo deleted.');
    } catch (err) {
      setError(err.message);
    }
  };

  return (
    <div className="panel">
      <h3 className="panel-title">Photo gallery ({photos.length})</h3>
      <div className="panel-pad">
        <label className="field">
          Caption (optional, used for every photo you pick next)
          <input type="text" value={caption} maxLength={CAPTION_MAX} onChange={(e) => setCaption(e.target.value)} />
        </label>
        <label className="field">
          Add photos (you can pick many at once)
          <input type="file" accept="image/*" multiple onChange={onFiles} disabled={!!busy} />
        </label>
        <p className="muted small">Photos appear on the Gallery page straight away, newest first.</p>
        {busy && <p className="muted small" role="status">{busy}</p>}
        {notice && <p className="admin-notice" role="status">{notice}</p>}
        {error && <p className="error" role="alert">{error}</p>}
      </div>
      {photos.length === 0 && !error && <p className="panel-pad muted">No photos yet.</p>}
      <ul className="plain gallery-admin-grid panel-pad">
        {photos.map((p) => (
          <li key={p.id} className="gallery-admin-item">
            <img src={p.url} alt="" loading="lazy" />
            <input
              type="text"
              className="gallery-admin-caption"
              defaultValue={p.caption || ''}
              maxLength={CAPTION_MAX}
              placeholder="Add a caption"
              aria-label="Photo caption"
              onBlur={(e) => saveCaption(p, e.target.value)}
              disabled={!!busy}
            />
            <button type="button" className="btn btn-outline btn-small" onClick={() => remove(p)} disabled={!!busy}>Delete</button>
          </li>
        ))}
      </ul>
    </div>
  );
}
