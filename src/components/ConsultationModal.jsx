import React, { useEffect, useRef, useState } from 'react';
import { Calendar, CheckCircle2, Clock, MapPin, Send, X } from 'lucide-react';
import { useSiteContent } from '../context/SiteContentContext';

const CONSULTATION_OFFICES = [
  'Enugu Head Office (KM 8 Enugu–Abakaliki Exp.)',
  'Port Harcourt Regional Hub (234 PH–Aba Exp.)',
  'Abuja Regional Hub (28 Kitwe St, Wuse Zone 4)',
];

const TIME_SLOTS = [
  '09:00 AM',
  '10:00 AM',
  '11:00 AM',
  '12:00 PM',
  '01:00 PM',
  '02:00 PM',
  '03:00 PM',
  '04:00 PM',
];

function getNextWeekdayDate() {
  const d = new Date();
  d.setDate(d.getDate() + 1);
  while (d.getDay() === 0 || d.getDay() === 6) {
    d.setDate(d.getDate() + 1);
  }
  return d.toISOString().slice(0, 10);
}

export default function ConsultationModal({ isOpen, initialReason = '', onClose }) {
  const { submitProjectInquiry } = useSiteContent();
  const dialogRef = useRef(null);

  const [form, setForm] = useState({
    name: '',
    email: '',
    phone: '',
    office: CONSULTATION_OFFICES[0],
    date: getNextWeekdayDate(),
    time: '10:00 AM',
    reason: '',
  });
  const [error, setError] = useState('');
  const [submitting, setSubmitting] = useState(false);
  const [confirmed, setConfirmed] = useState(null);

  useEffect(() => {
    const dialog = dialogRef.current;
    if (!dialog) return;
    if (isOpen) {
      setConfirmed(null);
      setError('');
      setForm((prev) => ({
        ...prev,
        reason: initialReason || prev.reason,
        date: prev.date || getNextWeekdayDate(),
      }));
      if (!dialog.open) dialog.showModal();
    } else if (dialog.open) {
      dialog.close();
    }
  }, [isOpen, initialReason]);

  useEffect(() => {
    const dialog = dialogRef.current;
    if (!dialog) return;
    const onCancel = () => onClose?.();
    dialog.addEventListener('cancel', onCancel);
    return () => dialog.removeEventListener('cancel', onCancel);
  }, [onClose]);

  const handleDateChange = (val) => {
    setError('');
    setForm((prev) => ({ ...prev, date: val }));
    if (val) {
      const picked = new Date(`${val}T12:00:00`);
      const day = picked.getDay();
      if (day === 0 || day === 6) {
        setError('Physical consultations are available Monday to Friday (9:00 AM – 4:00 PM). Please pick a weekday.');
      }
    }
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    setError('');

    if (!form.date) {
      setError('Please select a preferred consultation date.');
      return;
    }
    const picked = new Date(`${form.date}T12:00:00`);
    if (picked.getDay() === 0 || picked.getDay() === 6) {
      setError('Physical consultations are available Monday to Friday (9:00 AM – 4:00 PM). Please choose a weekday.');
      return;
    }

    setSubmitting(true);
    try {
      const hubShort = form.office.startsWith('Port Harcourt')
        ? 'Port Harcourt'
        : form.office.startsWith('Abuja')
          ? 'Abuja'
          : 'Enugu (HQ)';

      await submitProjectInquiry({
        name: form.name.trim(),
        org: 'Physical Consultation Appointment',
        contact: `${form.email.trim()} • ${form.phone.trim()}`,
        discipline: `PHYSICAL CONSULTATION (${form.date} at ${form.time})`,
        terrain: 'In-Office Visit',
        hub: hubShort,
        notes: `Appointment Date: ${form.date}\nAppointment Time: ${form.time}\nOffice: ${form.office}\nReason for Consultation: ${form.reason.trim()}`,
      });

      setConfirmed({ ...form });
      setForm({
        name: '',
        email: '',
        phone: '',
        office: CONSULTATION_OFFICES[0],
        date: getNextWeekdayDate(),
        time: '10:00 AM',
        reason: '',
      });
    } catch {
      setError('Could not submit booking right now. Please try again.');
    } finally {
      setSubmitting(false);
    }
  };

  const todayStr = new Date().toISOString().slice(0, 10);

  return (
    <dialog
      ref={dialogRef}
      className="neo-lightbox consultation-dialog"
      data-lenis-prevent
      onClick={(e) => {
        if (e.target === dialogRef.current) onClose?.();
      }}
    >
      <div className="neo-lightbox-head">
        <span style={{ fontFamily: 'var(--font-mono)', fontSize: 12, fontWeight: 700, color: '#F5C400' }}>
          <Calendar size={13} style={{ verticalAlign: 'middle', marginRight: 6 }} />
          REQUEST CONSULTATION &amp; BOOK APPOINTMENT
        </span>
        <button type="button" className="btn btn-gold btn-sm" onClick={onClose} aria-label="Close modal">
          <X size={15} /> Close
        </button>
      </div>

      <div className="neo-lightbox-scroll" data-lenis-prevent>
        {confirmed ? (
          <div style={{ padding: '28px 24px', display: 'flex', flexDirection: 'column', gap: 16 }}>
            <div
              style={{
                display: 'inline-flex',
                alignItems: 'center',
                gap: 10,
                background: '#10B981',
                color: '#FFFFFF',
                border: '2.5px solid #1E1E1E',
                borderRadius: 14,
                padding: '12px 16px',
                fontWeight: 800,
              }}
            >
              <CheckCircle2 size={20} /> Appointment Request Logged!
            </div>
            <h3 style={{ fontFamily: 'var(--font-display)', fontSize: 24, fontWeight: 800, margin: 0 }}>
              We look forward to hosting you, {confirmed.name}.
            </h3>
            <div
              style={{
                background: '#FFE7A5',
                border: '2.5px solid #1E1E1E',
                borderRadius: 14,
                padding: '14px 16px',
                fontSize: 14,
                lineHeight: 1.7,
              }}
            >
              <div>
                <strong>Office:</strong> {confirmed.office}
              </div>
              <div>
                <strong>Date &amp; Time:</strong> {confirmed.date} at {confirmed.time}
              </div>
              <div>
                <strong>Contact:</strong> {confirmed.email} • {confirmed.phone}
              </div>
            </div>
            <p style={{ margin: 0, fontSize: 14, color: 'var(--muted)' }}>
              Our engineering desk has received your appointment details and will reach out to
              confirm your visit.
            </p>
            <div>
              <button type="button" className="btn btn-gold" onClick={onClose}>
                Done
              </button>
            </div>
          </div>
        ) : (
          <form onSubmit={handleSubmit} style={{ padding: '20px 24px 24px', display: 'flex', flexDirection: 'column', gap: 14 }}>
            <div>
              <h3 style={{ fontFamily: 'var(--font-display)', fontSize: 24, fontWeight: 800, margin: '0 0 4px' }}>
                Book a Physical Consultation
              </h3>
              <p style={{ margin: 0, fontSize: 13.5, color: 'var(--muted)' }}>
                Meet directly with our engineers at Enugu HQ, Port Harcourt, or Abuja (Mon–Fri,
                9:00 AM – 4:00 PM).
              </p>
            </div>

            <div className="admin-form-grid">
              <div className="neo-field">
                <label htmlFor="cb-name">Full Name</label>
                <input
                  id="cb-name"
                  className="neo-input"
                  placeholder="Engr. / Mr. / Ms. Full Name"
                  value={form.name}
                  onChange={(e) => setForm({ ...form, name: e.target.value })}
                  required
                />
              </div>
              <div className="neo-field">
                <label htmlFor="cb-phone">Phone Number</label>
                <input
                  id="cb-phone"
                  type="tel"
                  className="neo-input"
                  placeholder="+234 803 000 0000"
                  value={form.phone}
                  onChange={(e) => setForm({ ...form, phone: e.target.value })}
                  required
                />
              </div>
            </div>

            <div className="neo-field">
              <label htmlFor="cb-email">Email Address</label>
              <input
                id="cb-email"
                type="email"
                className="neo-input"
                placeholder="you@organization.com"
                value={form.email}
                onChange={(e) => setForm({ ...form, email: e.target.value })}
                required
              />
            </div>

            <div className="neo-field">
              <label htmlFor="cb-office">
                <MapPin size={12} style={{ verticalAlign: 'middle', marginRight: 4 }} />
                Preferred Rojel Office
              </label>
              <select
                id="cb-office"
                className="neo-select"
                value={form.office}
                onChange={(e) => setForm({ ...form, office: e.target.value })}
              >
                {CONSULTATION_OFFICES.map((off) => (
                  <option key={off} value={off}>
                    {off}
                  </option>
                ))}
              </select>
            </div>

            <div className="admin-form-grid">
              <div className="neo-field">
                <label htmlFor="cb-date">
                  <Calendar size={12} style={{ verticalAlign: 'middle', marginRight: 4 }} />
                  Preferred Date (Mon–Fri)
                </label>
                <input
                  id="cb-date"
                  type="date"
                  min={todayStr}
                  className="neo-input"
                  value={form.date}
                  onChange={(e) => handleDateChange(e.target.value)}
                  required
                />
              </div>
              <div className="neo-field">
                <label htmlFor="cb-time">
                  <Clock size={12} style={{ verticalAlign: 'middle', marginRight: 4 }} />
                  Preferred Time (9 AM – 4 PM)
                </label>
                <select
                  id="cb-time"
                  className="neo-select"
                  value={form.time}
                  onChange={(e) => setForm({ ...form, time: e.target.value })}
                >
                  {TIME_SLOTS.map((slot) => (
                    <option key={slot} value={slot}>
                      {slot}
                    </option>
                  ))}
                </select>
              </div>
            </div>

            <div className="neo-field">
              <label htmlFor="cb-reason">Brief Reason for Physical Consultation</label>
              <textarea
                id="cb-reason"
                rows={3}
                className="neo-textarea"
                placeholder="Tell us briefly about your project, tender, or engineering consultation needs..."
                value={form.reason}
                onChange={(e) => setForm({ ...form, reason: e.target.value })}
                required
              />
            </div>

            {error && <div style={{ color: '#B91C1C', fontWeight: 700, fontSize: 13 }}>{error}</div>}

            <div style={{ display: 'flex', gap: 10, flexWrap: 'wrap', marginTop: 4 }}>
              <button type="submit" className="btn btn-gold" disabled={submitting}>
                <Send size={15} /> {submitting ? 'Booking Appointment...' : 'Confirm Consultation Booking'}
              </button>
            </div>
          </form>
        )}
      </div>
    </dialog>
  );
}
