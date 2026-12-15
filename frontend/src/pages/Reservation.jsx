// src/pages/Reservation.jsx
// Table reservation (standard / VIP / family) + every way to order online.
// The reservation request goes to the restaurant on WhatsApp (and, best effort, to the existing
// /api/contact/send-email endpoint, which notifies the owner).
import { useMemo, useState } from 'react';
import { useTranslation } from 'react-i18next';
import { Link } from 'react-router-dom';
import axios from 'axios';
import {
  FiPhone, FiMessageCircle, FiMapPin, FiClock, FiCalendar, FiUsers, FiMinus, FiPlus,
  FiExternalLink, FiShoppingBag, FiAlertCircle, FiCheckCircle, FiStar, FiSend,
} from 'react-icons/fi';
import { MdTableRestaurant, MdFamilyRestroom } from 'react-icons/md';
import { useTheme } from '../context/ThemeContext';
import { siteSettings } from '../config/siteSettings';
import DeliveryApps from '../components/home/DeliveryApps';

const API_URL = import.meta.env.VITE_API_URL || '';

const DELIVERY_APPS = [
  { id: 'snoonu', name: { fa: 'اسنونو', en: 'Snoonu', ar: 'سنونو' }, url: 'https://snoonu.com/restaurants/kabab-dagh-nan-dagh-restaurant', color: '#e2231a', letter: 'S' },
  { id: 'talabat', name: { fa: 'طلبات', en: 'Talabat', ar: 'طلبات' }, url: 'https://www.talabat.com/qatar/kabab-dagh-reasturant', color: '#ff5a00', letter: 'T', dark: true },
  { id: 'keeta', name: { fa: 'کیتا', en: 'Keeta', ar: 'كيتا' }, url: 'https://courier.keeta-global.com/', color: '#ffcc00', letter: 'K', dark: true },
];

// Opening hours (same as Google Maps): Sat-Thu 10:00-01:00, Friday 08:00-01:00. Last booking 00:30.
const timesFor = (dateStr) => {
  const isFriday = dateStr ? new Date(`${dateStr}T12:00:00`).getDay() === 5 : false;
  const out = [];
  for (let m = (isFriday ? 8 : 10) * 60; m <= 24 * 60 + 30; m += 30) {
    const h = Math.floor(m / 60) % 24;
    out.push(`${String(h).padStart(2, '0')}:${String(m % 60).padStart(2, '0')}`);
  }
  return out;
};

const todayISO = () => {
  const d = new Date();
  d.setMinutes(d.getMinutes() - d.getTimezoneOffset());
  return d.toISOString().slice(0, 10);
};

export default function Reservation() {
  const { t, i18n } = useTranslation();
  const { theme } = useTheme();
  const isDark = theme === 'dark';
  const lang = (i18n.language || 'en').slice(0, 2);

  const [form, setForm] = useState({ name: '', phone: '', date: '', time: '', guests: 2, seating: 'standard', notes: '' });
  const [status, setStatus] = useState(null); // { type: 'error' | 'success', msg }
  const min = useMemo(todayISO, []);
  const times = useMemo(() => timesFor(form.date), [form.date]);

  const set = (key) => (e) => setForm((f) => {
    const next = { ...f, [key]: e.target.value };
    if (key === 'date' && next.time && !timesFor(next.date).includes(next.time)) next.time = '';
    return next;
  });
  const setGuests = (n) => setForm((f) => ({ ...f, guests: Math.min(20, Math.max(1, n)) }));

  const phoneHref = `tel:${siteSettings.phoneNumber.replace(/\s/g, '')}`;
  const waBase = `https://wa.me/${siteSettings.whatsappNumber}`;

  const seatingLabel = (k) => t(`reservationPage.${k}`);

  const submit = (e) => {
    e.preventDefault();
    if (!form.name.trim() || !form.phone.trim() || !form.date || !form.time) {
      setStatus({ type: 'error', msg: t('reservationPage.required') });
      return;
    }
    const lines = [
      `*${t('reservationPage.waTitle')}* 🍽️`,
      '----------------------------',
      `👤 ${t('reservationPage.name')}: ${form.name.trim()}`,
      `📞 ${t('reservationPage.phone')}: ${form.phone.trim()}`,
      `📅 ${t('reservationPage.date')}: ${form.date}`,
      `🕐 ${t('reservationPage.time')}: ${form.time}`,
      `👥 ${t('reservationPage.guests')}: ${form.guests}`,
      `${form.seating === 'vip' ? '⭐' : '🪑'} ${t('reservationPage.seating')}: ${seatingLabel(form.seating)}`,
    ];
    if (form.notes.trim()) lines.push('----------------------------', `📝 ${form.notes.trim()}`);
    const text = lines.join('\n');

    // notify the owner too (best effort, never blocks the WhatsApp message)
    axios.post(`${API_URL}/api/contact/send-email`, {
      name: form.name.trim(), phone: form.phone.trim(), email: '-', message: text, locationLink: '',
    }).catch(() => {});

    window.open(`${waBase}?text=${encodeURIComponent(text)}`, '_blank', 'noopener');
    setStatus({ type: 'success', msg: t('reservationPage.sent') });
  };

  // ---- look ----
  const bg = isDark ? 'bg-[#1C1C1C]' : 'bg-[#FFF8F0]';
  const card = isDark ? 'bg-[#2D2D2D] border-[#3E2723]' : 'bg-white border-[#E8DDD0]';
  const text = isDark ? 'text-white' : 'text-[#111111]';
  const muted = isDark ? 'text-gray-300' : 'text-[#3A3A3A]';
  const accent = isDark ? 'text-[#FFD700]' : 'text-[#D32F2F]';
  const accentBg = isDark ? 'bg-[#FFD700] text-black hover:bg-[#F9A825]' : 'bg-[#D32F2F] text-white hover:bg-[#B71C1C]';
  const field = isDark
    ? 'bg-white/5 border-white/10 text-white placeholder:text-gray-500 focus:border-[#FFD700]'
    : 'bg-[#FFF8F0] border-[#E8DDD0] text-gray-900 placeholder:text-gray-400 focus:border-[#D32F2F]';
  const inputCls = `w-full px-3.5 py-3 rounded-xl border text-base outline-none transition-colors ${field}`;
  const labelCls = `block text-xs font-bold mb-1.5 ${muted}`;

  const seatingOptions = [
    { key: 'standard', icon: MdTableRestaurant, hint: null },
    { key: 'vip', icon: FiStar, hint: t('reservationPage.vipHint') },
    { key: 'family', icon: MdFamilyRestroom, hint: null },
  ];

  const ways = [
    { key: 'website', icon: FiShoppingBag, to: '/' },
    { key: 'whatsapp', icon: FiMessageCircle, href: waBase, color: '#25D366' },
    { key: 'call', icon: FiPhone, href: phoneHref, color: '#007EE5' },
  ];

  return (
    <div className={`${bg} ${text} transition-colors duration-300`}>
      <div className="max-w-5xl mx-auto px-4 py-8 md:py-12">
        <header className="text-center mb-8 md:mb-10">
          <h1 className="text-2xl md:text-4xl font-black leading-tight">{t('reservationPage.title')}</h1>
          <p className={`mt-2 text-sm md:text-base ${muted}`}>{t('reservationPage.subtitle')}</p>
          <p className={`mt-3 inline-flex items-center gap-2 text-sm font-medium ${accent}`}>
            <FiClock size={16} /> {t('reservationPage.hours')}
          </p>
        </header>

        {/* VIP rooms (real photos) */}
        <section aria-labelledby="vip-rooms" className={`mb-6 rounded-3xl overflow-hidden border grid sm:grid-cols-[1fr_1.2fr] ${card}`}>
          <div className="grid grid-cols-2 gap-0.5">
            {['vip-1', 'vip-2'].map((id) => (
              <img key={id} src={`/images/gallery/restaurant/${id}-360.webp`} alt={t(`galleryPage.items.${id}`)} width="360" height="640" loading="lazy" decoding="async" className="w-full h-full object-cover aspect-[3/4] sm:aspect-auto" />
            ))}
          </div>
          <div className="p-5 md:p-7 flex flex-col justify-center gap-2">
            <h2 id="vip-rooms" className="text-xl md:text-2xl font-black flex items-center gap-2"><FiStar className={accent} /> {t('reservationPage.vipRooms')}</h2>
            <p className={`text-base font-semibold ${muted}`}>{t('reservationPage.vipRoomsText')}</p>
            <Link to="/gallery" className={`self-start mt-1 text-sm font-bold underline underline-offset-4 ${accent}`}>{t('nav.gallery')}</Link>
          </div>
        </section>

        <div className="grid lg:grid-cols-2 gap-6 items-start">
          {/* ===== reservation form ===== */}
          <section aria-labelledby="reserve-title" className={`rounded-3xl border p-5 md:p-6 shadow-sm ${card}`}>
            <h2 id="reserve-title" className="text-xl font-extrabold mb-1 flex items-center gap-2">
              <FiCalendar className={accent} /> {t('reservationPage.reserveTitle')}
            </h2>
            <p className={`text-sm mb-5 ${muted}`}>{t('reservationPage.reserveHint')}</p>

            <form onSubmit={submit} noValidate className="space-y-4">
              <div>
                <label htmlFor="rs-name" className={labelCls}>{t('reservationPage.name')}</label>
                <input id="rs-name" autoComplete="name" value={form.name} onChange={set('name')} className={inputCls} />
              </div>
              <div>
                <label htmlFor="rs-phone" className={labelCls}>{t('reservationPage.phone')}</label>
                <input id="rs-phone" type="tel" inputMode="tel" autoComplete="tel" dir="ltr" value={form.phone} onChange={set('phone')} className={`${inputCls} text-start`} />
              </div>

              <div className="grid grid-cols-2 gap-3">
                <div>
                  <label htmlFor="rs-date" className={labelCls}>{t('reservationPage.date')}</label>
                  <input id="rs-date" type="date" min={min} value={form.date} onChange={set('date')} className={inputCls} />
                </div>
                <div>
                  <label htmlFor="rs-time" className={labelCls}>{t('reservationPage.time')}</label>
                  <select id="rs-time" value={form.time} onChange={set('time')} className={inputCls}>
                    <option value="">--:--</option>
                    {times.map((x) => <option key={x} value={x}>{x}</option>)}
                  </select>
                </div>
              </div>

              <div>
                <span className={labelCls}>{t('reservationPage.guests')}</span>
                <div className={`inline-flex items-center gap-3 rounded-xl border px-2 py-1.5 ${field}`}>
                  <button type="button" onClick={() => setGuests(form.guests - 1)} aria-label="-" className="w-9 h-9 rounded-lg flex items-center justify-center hover:bg-black/10"><FiMinus /></button>
                  <span className="min-w-[2.5rem] text-center font-bold text-lg tabular-nums flex items-center justify-center gap-1"><FiUsers size={15} className={muted} />{form.guests}</span>
                  <button type="button" onClick={() => setGuests(form.guests + 1)} aria-label="+" className="w-9 h-9 rounded-lg flex items-center justify-center hover:bg-black/10"><FiPlus /></button>
                </div>
                <p className={`text-xs mt-1.5 ${muted}`}>{t('reservationPage.seatsNote')}</p>
              </div>

              <fieldset>
                <legend className={labelCls}>{t('reservationPage.seating')}</legend>
                <div className="grid grid-cols-3 gap-2">
                  {seatingOptions.map(({ key, icon: Icon, hint }) => {
                    const on = form.seating === key;
                    return (
                      <label
                        key={key}
                        className={`cursor-pointer rounded-xl border p-3 text-center transition-all ${
                          on
                            ? (isDark ? 'border-[#FFD700] bg-[#FFD700]/10 ring-1 ring-[#FFD700]/50' : 'border-[#D32F2F] bg-[#D32F2F]/5 ring-1 ring-[#D32F2F]/40')
                            : (isDark ? 'border-white/10 hover:bg-white/5' : 'border-[#E8DDD0] hover:bg-gray-50')
                        }`}
                      >
                        <input type="radio" name="seating" value={key} checked={on} onChange={set('seating')} className="sr-only" />
                        <Icon size={22} className={`mx-auto mb-1 ${on ? accent : muted}`} />
                        <span className="block text-xs font-bold leading-tight">{seatingLabel(key)}</span>
                        {hint && on && <span className={`block text-[10px] mt-1 leading-tight ${muted}`}>{hint}</span>}
                      </label>
                    );
                  })}
                </div>
              </fieldset>

              <div>
                <label htmlFor="rs-notes" className={labelCls}>{t('reservationPage.notes')}</label>
                <textarea id="rs-notes" rows={3} value={form.notes} onChange={set('notes')} className={`${inputCls} resize-none`} />
              </div>

              {status && (
                <div role="status" className={`flex items-start gap-2 rounded-xl p-3 text-sm ${
                  status.type === 'error' ? 'bg-red-500/10 text-red-500' : 'bg-green-500/10 text-green-600 dark:text-green-400'
                }`}>
                  {status.type === 'error' ? <FiAlertCircle className="mt-0.5 shrink-0" /> : <FiCheckCircle className="mt-0.5 shrink-0" />}
                  <span>{status.msg}</span>
                </div>
              )}

              <div className="flex flex-col sm:flex-row gap-2.5">
                <button type="submit" className={`flex-1 flex items-center justify-center gap-2 px-5 py-3.5 rounded-xl font-bold transition-all hover:scale-[1.02] ${accentBg}`}>
                  <FiSend size={18} /> {t('reservationPage.submit')}
                </button>
                <a href={phoneHref} className={`flex items-center justify-center gap-2 px-5 py-3.5 rounded-xl font-bold border-2 transition-colors ${isDark ? 'border-white/30 hover:bg-white/10' : 'border-[#D32F2F] text-[#D32F2F] hover:bg-[#D32F2F]/5'}`}>
                  <FiPhone size={18} /> {t('reservationPage.callToReserve')}
                </a>
              </div>
            </form>
          </section>

          {/* ===== online order ===== */}
          <div className="space-y-6">
            <section aria-labelledby="order-title" className={`rounded-3xl border p-5 md:p-6 shadow-sm ${card}`}>
              <h2 id="order-title" className="text-xl font-extrabold mb-1">{t('reservationPage.orderTitle')}</h2>
              <p className={`text-sm mb-4 ${muted}`}>{t('reservationPage.orderSubtitle')}</p>

              <ol className="space-y-2 mb-5">
                {['s1', 's2', 's3'].map((k, i) => (
                  <li key={k} className="flex items-start gap-3 text-sm">
                    <span className={`shrink-0 w-6 h-6 rounded-full flex items-center justify-center text-xs font-black ${accentBg}`}>{i + 1}</span>
                    <span className="pt-0.5">{t(`reservationPage.steps.${k}`)}</span>
                  </li>
                ))}
              </ol>

              <div className="grid gap-2.5">
                {ways.map(({ key, icon: Icon, to, href, color }) => {
                  const inner = (
                    <>
                      <span className="w-11 h-11 rounded-full flex items-center justify-center shrink-0 text-white" style={{ backgroundColor: color || (isDark ? '#D32F2F' : '#D32F2F') }}>
                        <Icon size={20} />
                      </span>
                      <span className="flex-1 min-w-0 text-start">
                        <span className="block font-bold text-sm">{t(`reservationPage.ways.${key}`)}</span>
                        <span className={`block text-xs ${muted}`}>{t(`reservationPage.ways.${key}Desc`)}</span>
                      </span>
                      <FiExternalLink size={16} className={muted} />
                    </>
                  );
                  const cls = `flex items-center gap-3 p-3 rounded-2xl border transition-colors ${isDark ? 'border-white/10 hover:bg-white/5' : 'border-[#E8DDD0] hover:bg-gray-50'}`;
                  return to ? (
                    <Link key={key} to={to} className={cls}>{inner}</Link>
                  ) : (
                    <a key={key} href={href} target={href.startsWith('http') ? '_blank' : undefined} rel="noopener noreferrer" className={cls}>{inner}</a>
                  );
                })}
              </div>

              <h3 className={`text-xs font-bold mt-5 mb-2 ${muted}`}>{t('reservationPage.appsTitle')}</h3>
              <div className="grid grid-cols-3 gap-2">
                {DELIVERY_APPS.map((app) => (
                  <a
                    key={app.id}
                    href={app.url}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="flex flex-col items-center gap-1.5 py-3 rounded-2xl font-bold text-sm transition-transform hover:scale-105 shadow-md"
                    style={{ backgroundColor: app.color, color: app.dark ? '#1A1A1A' : '#fff', boxShadow: `0 6px 18px ${app.color}40` }}
                  >
                    <span className="w-7 h-7 rounded-full flex items-center justify-center text-xs font-black" style={{ backgroundColor: 'rgba(255,255,255,0.28)' }}>{app.letter}</span>
                    {app.name[lang] || app.name.en}
                  </a>
                ))}
              </div>
            </section>

            <section aria-labelledby="visit-title" className={`rounded-3xl border p-5 md:p-6 shadow-sm ${card}`}>
              <h2 id="visit-title" className="text-lg font-extrabold mb-3 flex items-center gap-2"><FiMapPin className={accent} /> {t('reservationPage.visitTitle')}</h2>
              <p className="text-sm">{siteSettings.address}</p>
              <p className={`text-sm mt-1 ${muted}`}>{t('reservationPage.hours')}</p>
              <a href={siteSettings.mapLink} target="_blank" rel="noopener noreferrer" className={`mt-3 inline-flex items-center gap-1.5 text-sm font-bold underline underline-offset-4 ${accent}`}>
                {t('reservationPage.directions')} <FiExternalLink size={14} />
              </a>
            </section>
          </div>
        </div>
      </div>

      {/* Snoonu / Talabat / Keeta strip */}
      <DeliveryApps />
    </div>
  );
}
