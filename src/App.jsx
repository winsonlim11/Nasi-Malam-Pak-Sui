import { useEffect, useRef, useState } from 'react';
import { AnimatePresence, motion } from 'framer-motion';
import { useProgress } from '@react-three/drei';
import { HeroScene, HOTSPOT_META } from './HeroScene.jsx';

/* ------------------------------------------------------------------ data */
const ORDER_LINKS = {
  grab: 'https://r.grab.com/g/6-20250824_233846_ff9b7d0915a4493ea16386c53ba536cd_MEXMPS-6-C7JGWFMZEVJEPE',
  go: 'https://gofood.link/a/QoQHdNh',
  whatsapp: 'https://wa.me/6282164876909?text=Halo%20Nasi%20Malam%20Pak%20Sui%2C%20saya%20mau%20pesan',
};

/* NOTE: ganti `price`, `title`, dan `description` sesuai aslinya.
   Foto disimpan di public/menu/ (lihat public/menu/README.txt). */
const dishes = [
  {
    file: '/menu/menu-1.jpg',
    title: 'Nasi Telur Balado',
    badge: 'Pedas',
    price: 'Rp 18.000',
    subtitle: 'Telur disiram sambal balado, ayam bumbu, teri & sambal merah.',
    description: 'Telur rebus disiram sambal balado merah menyala, dipadu ayam bumbu pedas, teri kacang dan beragam lauk di atas nasi hangat.',
    heat: 4,
  },
  {
    file: '/menu/menu-2.jpg',
    title: 'Nasi Telur Ceplok',
    badge: 'Favorit',
    price: 'Rp 18.000',
    subtitle: 'Telur ceplok, ayam bumbu, telur puyuh & bihun goreng.',
    description: 'Klasik yang tak pernah salah — telur ceplok dengan ayam bumbu, telur puyuh, bihun goreng dan sambal merah.',
    heat: 3,
  },
  {
    file: '/menu/menu-3.jpg',
    title: 'Nasi Ikan Kembung',
    badge: 'Seafood',
    price: 'Rp 28.000',
    subtitle: 'Ikan kembung goreng utuh, ayam, udang & bihun.',
    description: 'Ikan kembung goreng utuh yang gurih dan renyah, dilengkapi ayam bumbu, udang, bihun dan sambal merah.',
    heat: 2,
  },
  {
    file: '/menu/menu-4.jpg',
    title: 'Nasi Telur Dadar',
    badge: 'Komplit',
    price: 'Rp 18.000',
    subtitle: 'Telur dadar, ayam bumbu, kentang & bihun goreng.',
    description: 'Telur dadar tebal dengan ayam bumbu merah, kentang, bihun goreng dan sambal — porsi nasi campur yang mengenyangkan.',
    heat: 2,
  },
  {
    file: '/menu/menu-5.jpg',
    title: 'Nasi Ikan Sambal',
    badge: 'Pedas',
    price: 'Rp 30.000',
    subtitle: 'Ikan goreng utuh disiram sambal merah & ayam rendang.',
    description: 'Ikan goreng utuh disiram sambal merah pedas, ditemani ayam rendang, mie dan beragam lauk pelengkap.',
    heat: 4,
  },
  {
    file: '/menu/menu-6.jpg',
    title: 'Nasi Perkedel Ayam',
    badge: 'Komplit',
    price: 'Rp 18.000',
    subtitle: 'Perkedel, ayam bumbu, kentang balado & bihun.',
    description: 'Perkedel kentang gurih dengan ayam bumbu, kentang balado, bihun dan sambal — porsi lengkap mengenyangkan.',
    heat: 3,
  },
  {
    file: '/menu/menu-7.jpg',
    title: 'Lontong Sayur Gulai',
    badge: 'Berkuah',
    price: 'Rp 18.000',
    subtitle: 'Lontong, gulai sayur kuning, kerupuk & sambal.',
    description: 'Semangkuk lontong dengan gulai sayur kuning yang hangat dan gurih, ditaburi kerupuk, mie kering dan sambal.',
    heat: 2,
  },
  {
    file: '/menu/menu-8.jpg',
    title: 'Nasi Udang Balado',
    badge: 'Seafood',
    price: 'Rp 30.000',
    subtitle: 'Udang balado merah, ayam bumbu & telur puyuh.',
    description: 'Udang segar dimasak balado merah pedas, dipadukan ayam bumbu, telur puyuh dan lauk pilihan di atas nasi hangat.',
    heat: 4,
  },
  {
    file: '/menu/menu-9.jpg',
    title: 'Nasi Ayam Rendang',
    badge: 'Best Seller',
    price: 'Rp 25.000',
    subtitle: 'Ayam rendang melimpah, telur puyuh & aneka lauk.',
    description: 'Ayam rendang empuk berbumbu kaya dengan porsi melimpah, telur puyuh dan beragam lauk — favorit sepanjang malam.',
    heat: 3,
  },
  {
    file: '/menu/menu-10.jpg',
    title: 'Nasi Rajungan',
    badge: 'Spesial',
    price: 'Rp 68.000',
    subtitle: 'Rajungan rebus utuh + nasi sayur komplit.',
    description: 'Rajungan rebus segar utuh, disajikan bersama sepiring nasi sayur lengkap dengan ayam, mie dan sambal.',
    heat: 2,
  },
  {
    file: '/menu/menu-11.jpg',
    title: 'Jengkol & Perkedel',
    badge: 'Cemilan',
    price: 'Rp 5.000 / pcs',
    subtitle: 'Jengkol tusuk & perkedel kentang renyah — Rp 5.000 per tusuk / pcs.',
    description: 'Jengkol bumbu pedas manis yang ditusuk dan perkedel kentang renyah — Rp 5.000 per tusuk atau per pcs, cemilan pas atau teman nasi.',
    heat: 2,
  },
  {
    file: '/menu/menu-12.jpg',
    title: 'Nasi Ayam Serundeng',
    badge: 'Aromatic',
    price: 'Rp 25.000',
    subtitle: 'Ayam serundeng, telur puyuh & aneka lauk.',
    description: 'Ayam berbalut serundeng kelapa yang gurih dan harum, dilengkapi telur puyuh, teri kacang dan sambal merah.',
    heat: 3,
  },
];

const RING_C = 2 * Math.PI * 92;

/* Logo image with graceful fallback (until /logo.png is uploaded) */
function LogoImg({ className, fallback }) {
  const [ok, setOk] = useState(true);
  if (!ok) return fallback;
  return <img src="/logo.png" alt="Nasi Malam Pak Sui" className={className} onError={() => setOk(false)} />;
}

/* ------------------------------------------------------------------ App */
export default function App() {
  const [activeMenu, setActiveMenu] = useState(null);
  const [menuListOpen, setMenuListOpen] = useState(false);
  const [orderOpen, setOrderOpen] = useState(false);
  const [locationOpen, setLocationOpen] = useState(false);
  const [loading, setLoading] = useState(true);
  const heroRef = useRef(null);

  /* intro splash — tied to the real 3D model loading progress */
  const { active: loadActive, progress } = useProgress();
  const [minDone, setMinDone] = useState(false);
  useEffect(() => {
    const a = setTimeout(() => setMinDone(true), 1400); // minimum brand time
    const b = setTimeout(() => setLoading(false), 14000); // hard fallback so it never hangs
    return () => { clearTimeout(a); clearTimeout(b); };
  }, []);
  useEffect(() => {
    if (minDone && !loadActive && progress >= 100) setLoading(false);
  }, [minDone, loadActive, progress]);

  const handleHotspot = (id) => {
    if (id === 'menu') setMenuListOpen(true);
    else if (id === 'order') setOrderOpen(true);
    else if (id === 'visit') setLocationOpen(true);
  };

  return (
    <div className="stage">
      {/* ambient layers */}
      <div className="grain" />

      {/* intro splash */}
      <AnimatePresence>
        {loading && (
          <motion.div className="intro" exit={{ opacity: 0, scale: 1.04 }} transition={{ duration: 0.7, ease: [0.16, 1, 0.3, 1] }}>
            <div className="intro-glow" />
            <div className="intro-stage">
              <svg className="intro-ring" viewBox="0 0 200 200">
                <defs>
                  <linearGradient id="ringg" x1="0" y1="0" x2="1" y2="1">
                    <stop offset="0%" stopColor="#f3d79b" />
                    <stop offset="100%" stopColor="#e11d24" />
                  </linearGradient>
                </defs>
                <circle className="ring-track" cx="100" cy="100" r="92" />
                <circle
                  className="ring-prog"
                  cx="100"
                  cy="100"
                  r="92"
                  stroke="url(#ringg)"
                  style={{ strokeDasharray: RING_C, strokeDashoffset: RING_C * (1 - Math.min(progress, 100) / 100) }}
                />
              </svg>
              <div className="intro-logo-wrap">
                <LogoImg
                  className="intro-logo-img"
                  fallback={<div className="intro-logo">Nasi Malam<br />Pak Sui</div>}
                />
              </div>
            </div>
            <div className="intro-pct">{Math.round(progress)}%</div>
            <div className="intro-tag">Indonesian Night Kitchen · Medan</div>
          </motion.div>
        )}
      </AnimatePresence>

      {/* full-screen 3D */}
      <main className="stage-3d">
        <HeroScene
          ref={heroRef}
          onHotspot={handleHotspot}
          paused={menuListOpen || activeMenu !== null || orderOpen || locationOpen}
        />

        {/* HUD */}
        <div className="hud hud-top">
          <div className="brand">
            <LogoImg className="brand-logo" fallback={<span className="logo-dot">PS</span>} />
            <span className="brand-name">Nasi Malam Pak Sui</span>
          </div>
          <div className="hud-top-right">
            <button className="button primary hud-order" onClick={() => setOrderOpen(true)}>
              Order <span className="arrow">→</span>
            </button>
          </div>
        </div>

        <div className="hud hud-bottom">
          <div className="caption">
            <span className="caption-line">Jl. Pabrik Tenun No.6, Medan</span>
            <span className="caption-sub">Open daily · 11:00 – 23:00</span>
          </div>
          <div className="dot-nav">
            {HOTSPOT_META.map((h) => (
              <button key={h.id} className="dot-btn" onClick={() => heroRef.current?.focus(h.id)}>
                <span className="dot-mark" />
                <span className="dot-label">{h.label}</span>
              </button>
            ))}
          </div>
        </div>
      </main>

      {/* overlays */}
      <AnimatePresence>
        {menuListOpen && (
          <MenuListOverlay
            onClose={() => setMenuListOpen(false)}
            onPick={(i) => {
              setMenuListOpen(false);
              setActiveMenu(i);
            }}
          />
        )}
      </AnimatePresence>

      <AnimatePresence>
        {activeMenu !== null && (
          <MenuModal dish={dishes[activeMenu]} onClose={() => setActiveMenu(null)} onOrder={() => { setActiveMenu(null); setOrderOpen(true); }} />
        )}
      </AnimatePresence>

      <AnimatePresence>
        {locationOpen && <LocationSheet onClose={() => setLocationOpen(false)} onOrder={() => { setLocationOpen(false); setOrderOpen(true); }} />}
      </AnimatePresence>

      <AnimatePresence>
        {orderOpen && <OrderSheet onClose={() => setOrderOpen(false)} />}
      </AnimatePresence>
    </div>
  );
}

/* ------------------------------------------------------------------ Menu list overlay */
function MenuListOverlay({ onClose, onPick }) {
  useLockEscape(onClose);
  return (
    <Backdrop onClose={onClose}>
      <motion.div
        className="menu-list"
        initial={{ y: 60, opacity: 0, scale: 0.96 }}
        animate={{ y: 0, opacity: 1, scale: 1 }}
        exit={{ y: 40, opacity: 0, scale: 0.97 }}
        transition={{ type: 'spring', stiffness: 240, damping: 26 }}
        onClick={(e) => e.stopPropagation()}
      >
        <button className="modal-close" onClick={onClose}>×</button>
        <span className="section-label" style={{ marginBottom: '0.6rem' }}>Tonight's Menu</span>
        <h3 className="menu-list-title">Pick your midnight bowl</h3>
        <div className="menu-list-grid">
          {dishes.map((dish, i) => (
            <motion.button
              key={dish.title}
              className="menu-list-item"
              onClick={() => onPick(i)}
              initial={{ opacity: 0, y: 24 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ delay: 0.06 * i }}
              whileHover={{ y: -4 }}
            >
              <Photo src={dish.file.replace('.jpg', '-thumb.jpg')} alt={dish.title} className="mli-photo" />
              <span className="mli-info">
                <span className="mli-top">
                  <span className="mli-name">{dish.title}</span>
                  <span className="price">{dish.price}</span>
                </span>
                <span className="mli-sub">{dish.subtitle}</span>
                <span className="mli-meta">{dish.badge} · Pedas {dish.heat}/5</span>
              </span>
              <span className="arrow">→</span>
            </motion.button>
          ))}
        </div>
      </motion.div>
    </Backdrop>
  );
}

/* ------------------------------------------------------------------ Menu modal */
function MenuModal({ dish, onClose, onOrder }) {
  useLockEscape(onClose, true);
  return (
    <Backdrop onClose={onClose}>
      <motion.div
        className="modal"
        initial={{ y: 60, opacity: 0, scale: 0.96 }}
        animate={{ y: 0, opacity: 1, scale: 1 }}
        exit={{ y: 40, opacity: 0, scale: 0.97 }}
        transition={{ type: 'spring', stiffness: 240, damping: 26 }}
        onClick={(e) => e.stopPropagation()}
      >
        <div className="modal-hero">
          <button className="modal-close" onClick={onClose}>×</button>
          <Photo src={dish.file} alt={dish.title} className="modal-photo" />
        </div>
        <div className="modal-body">
          <div className="modal-head">
            <span className="badge">{dish.badge}</span>
            <span className="price">{dish.price}</span>
          </div>
          <h3 style={{ marginTop: '0.6rem' }}>{dish.title}</h3>
          <p className="modal-desc">{dish.description}</p>
          <div className="modal-spice">
            <span className="label">Level pedas</span>
            <span className="spice-meter">
              {[0, 1, 2, 3, 4].map((n) => <i key={n} className={n < dish.heat ? 'on' : ''} />)}
            </span>
          </div>
          <button className="button primary" style={{ width: '100%', justifyContent: 'center', marginTop: '1.4rem' }} onClick={onOrder}>
            Order this dish <span className="arrow">→</span>
          </button>
        </div>
      </motion.div>
    </Backdrop>
  );
}

/* ------------------------------------------------------------------ Location sheet (Visit hotspot) */
function LocationSheet({ onClose, onOrder }) {
  useLockEscape(onClose);
  return (
    <Backdrop onClose={onClose}>
      <motion.div
        className="order-sheet"
        initial={{ y: 80, opacity: 0, scale: 0.95 }}
        animate={{ y: 0, opacity: 1, scale: 1 }}
        exit={{ y: 60, opacity: 0, scale: 0.96 }}
        transition={{ type: 'spring', stiffness: 250, damping: 26 }}
        onClick={(e) => e.stopPropagation()}
      >
        <button className="modal-close" style={{ position: 'absolute', top: '1rem', right: '1rem' }} onClick={onClose}>×</button>
        <h3>Visit Pak Sui</h3>
        <p>Find us in the heart of Medan's night-food street.</p>
        <div className="map-card" style={{ minHeight: 200, marginTop: '1.4rem' }}>
          <iframe
            title="Nasi Malam Pak Sui location"
            loading="lazy"
            referrerPolicy="no-referrer-when-downgrade"
            src="https://www.google.com/maps?q=Jalan+Pabrik+Tenun+No.6+Medan&output=embed"
          />
          <div className="map-pin"><span className="tag">Pak Sui</span><span className="dot" /></div>
        </div>
        <div className="visit-rows">
          <div className="visit-row"><span className="vr-dot" /><div><div className="label">Address</div><div className="value">Jl. Pabrik Tenun No.6, Medan</div></div></div>
          <div className="visit-row"><span className="vr-dot" /><div><div className="label">Hours</div><div className="value">Every day · 11:00 AM – 11:00 PM</div></div></div>
        </div>
        <button className="button primary" style={{ width: '100%', justifyContent: 'center', marginTop: '0.4rem' }} onClick={onOrder}>
          Order delivery <span className="arrow">→</span>
        </button>
      </motion.div>
    </Backdrop>
  );
}

/* ------------------------------------------------------------------ Order sheet */
function OrderSheet({ onClose }) {
  useLockEscape(onClose);
  const options = [
    { key: 'grab', cls: 'grab', label: 'G', name: 'GrabFood', sub: 'Pesan & antar cepat', href: ORDER_LINKS.grab },
    { key: 'go', cls: 'go', label: 'G', name: 'GoFood', sub: 'Jaringan antar Gojek', href: ORDER_LINKS.go },
    { key: 'wa', cls: 'wa', label: 'W', name: 'WhatsApp', sub: 'Pesan langsung via chat', href: ORDER_LINKS.whatsapp },
  ];
  return (
    <Backdrop onClose={onClose}>
      <motion.div
        className="order-sheet"
        initial={{ y: 80, opacity: 0, scale: 0.95 }}
        animate={{ y: 0, opacity: 1, scale: 1 }}
        exit={{ y: 60, opacity: 0, scale: 0.96 }}
        transition={{ type: 'spring', stiffness: 250, damping: 26 }}
        onClick={(e) => e.stopPropagation()}
      >
        <button className="modal-close" style={{ position: 'absolute', top: '1rem', right: '1rem' }} onClick={onClose}>×</button>
        <h3>Order Nasi Malam Pak Sui</h3>
        <p>Choose your delivery app — your bowl is minutes away.</p>
        <div className="order-options">
          {options.map((o) => (
            <a key={o.key} className={`order-option ${o.cls}`} href={o.href} target="_blank" rel="noreferrer">
              <span className="badge-dot">{o.label}</span>
              <span className="meta"><span className="name">{o.name}</span><br /><span className="sub">{o.sub}</span></span>
              <span className="arrow">→</span>
            </a>
          ))}
        </div>
      </motion.div>
    </Backdrop>
  );
}

/* ------------------------------------------------------------------ shared helpers */
function Photo({ src, alt, className = '' }) {
  const [ok, setOk] = useState(true);
  return (
    <span className={`photo ${className}`}>
      {ok && <img src={src} alt={alt} loading="lazy" onError={() => setOk(false)} />}
    </span>
  );
}

function Backdrop({ onClose, children }) {
  return (
    <motion.div className="modal-backdrop" initial={{ opacity: 0 }} animate={{ opacity: 1 }} exit={{ opacity: 0 }} onClick={onClose}>
      {children}
    </motion.div>
  );
}

function useLockEscape(onClose, lockScroll) {
  useEffect(() => {
    const onKey = (e) => e.key === 'Escape' && onClose();
    addEventListener('keydown', onKey);
    if (lockScroll) document.body.style.overflow = 'hidden';
    return () => {
      removeEventListener('keydown', onKey);
      if (lockScroll) document.body.style.overflow = '';
    };
  }, [onClose, lockScroll]);
}
