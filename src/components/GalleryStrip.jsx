import { useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import { supabase, supabaseEnabled } from '../lib/supabase';
import Reveal from './Reveal';

const LIMIT = 5;
// A slight tilt and drop for each print, so they look casually scattered on a table.
const TILTS = [
  { '--r': '-5deg', '--y': '0px' },
  { '--r': '3deg', '--y': '16px' },
  { '--r': '-2deg', '--y': '-6px' },
  { '--r': '5deg', '--y': '14px' },
  { '--r': '-4deg', '--y': '2px' },
];

const monthYear = (iso) => new Date(iso).toLocaleDateString('en-IN', { month: 'short', year: 'numeric' });

/** Home page preview of the photo gallery: the latest photos as scattered polaroids, each linking to /gallery. Hidden until there are photos. */
export default function GalleryStrip() {
  const [photos, setPhotos] = useState([]);

  useEffect(() => {
    if (!supabaseEnabled) return;
    supabase
      .from('gallery_photos')
      .select('id, url, created_at, caption')
      .order('created_at', { ascending: false })
      .limit(LIMIT)
      .then(({ data }) => setPhotos(data || []));
  }, []);

  if (photos.length === 0) return null;

  return (
    <section className="container section">
      <Reveal className="section-head">
        <div>
          <p className="eyebrow">Behind the scenes</p>
          <h2>Photo gallery</h2>
        </div>
        <Link to="/gallery" className="link">View all →</Link>
      </Reveal>
      <div className="polaroids">
        {photos.map((p, i) => (
          <Reveal key={p.id} className="polaroid-slot" style={{ '--d': `${i * 0.08}s` }}>
            <Link to="/gallery" className="polaroid" style={TILTS[i % TILTS.length]} aria-label={`Open the photo gallery (${p.caption || `photo from ${monthYear(p.created_at)}`})`}>
              <img src={p.url} alt="" loading="lazy" />
              <span className="polaroid-caption">{p.caption || monthYear(p.created_at)}</span>
            </Link>
          </Reveal>
        ))}
      </div>
    </section>
  );
}
