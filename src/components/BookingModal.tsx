'use client';

import { useRouter } from 'next/navigation';
import { useState } from 'react';
import { getPermalink as L } from '@/lib/permalinks';

type FormState = {
  name: string;
  email: string;
  phone: string;
  subject: string;
  message: string;
  personal_data_for_treatment_agreement: boolean;
  personal_data_agreement: boolean;
};

const empty: FormState = {
  name: '', email: '', phone: '', subject: '', message: '',
  personal_data_for_treatment_agreement: false,
  personal_data_agreement: false,
};

export default function BookingModal() {
  const router = useRouter();
  const [form, setForm] = useState<FormState>(empty);
  const [errors, setErrors] = useState<Record<string, string>>({});
  const [submitting, setSubmitting] = useState(false);

  function update<K extends keyof FormState>(key: K, value: FormState[K]) {
    setForm((f) => ({ ...f, [key]: value }));
  }

  function validate(): boolean {
    const e: Record<string, string> = {};
    if (!form.name.trim()) e.name = 'Name is required';
    else if (!/^[a-zA-Z\s\-]{3,40}$/.test(form.name.trim())) e.name = 'Enter a valid name';
    if (!form.email.trim()) e.email = 'Email is required';
    else if (!/^[\w.\-]+@([\w\-]+\.)+[A-Za-z]{2,}$/.test(form.email)) e.email = 'Enter a valid email';
    if (!form.phone.trim()) e.phone = 'Phone is required';
    if (!form.subject) e.subject = 'Please choose an option';
    if (!form.message.trim()) e.message = 'Message is required';
    if (!form.personal_data_for_treatment_agreement) e.personal_data_for_treatment_agreement = 'Required';
    if (!form.personal_data_agreement) e.personal_data_agreement = 'Required';
    setErrors(e);
    return Object.keys(e).length === 0;
  }

  async function onSubmit(ev: React.FormEvent<HTMLFormElement>) {
    ev.preventDefault();
    if (!validate()) return;
    setSubmitting(true);
    try {
      const res = await fetch('/api/contact', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ ...form, source: 'booking-modal' }),
      });
      const data = await res.json().catch(() => ({}));
      if (res.ok && data.status) {
        router.push('/thank-you');
      } else if (res.status === 422 && data.errors) {
        setErrors(data.errors);
      } else {
        setErrors({ form: data.danger || 'Could not send your message. Please try again.' });
      }
    } catch {
      setErrors({ form: 'Network error. Please try again.' });
    } finally {
      setSubmitting(false);
    }
  }

  return (
    <div className="modal appointment-modal fade" id="bookingModal" tabIndex={-1} role="dialog" aria-hidden="true">
      <div className="modal-dialog modal-lg" role="document">
        <div className="modal-content">
          <div className="row no-gutters">
            <div className="col-lg-12">
              <div className="modal-header">
                <h5 className="modal-title" id="popup-pkg-popuplabel">
                  Book A Free Virtual Treatment Coordinator Appointment
                </h5>
                <button type="button" className="close" data-dismiss="modal">×</button>
              </div>
              <div className="modal-body">
                <div className="home-appointment">
                  <form id="popup-contact-form" onSubmit={onSubmit} noValidate>
                    <div className={`form-group ${errors.name ? 'has-error' : ''}`}>
                      <input type="text" className="form-control" placeholder="Full Name"
                        value={form.name} onChange={(e) => update('name', e.target.value)} />
                      {errors.name && <div className="error-message">{errors.name}</div>}
                    </div>
                    <div className={`form-group ${errors.email ? 'has-error' : ''}`}>
                      <input type="email" className="form-control" placeholder="Email ID"
                        value={form.email} onChange={(e) => update('email', e.target.value)} />
                      {errors.email && <div className="error-message">{errors.email}</div>}
                    </div>
                    <div className={`form-group ${errors.phone ? 'has-error' : ''}`}>
                      <input type="text" className="form-control" placeholder="Phone No."
                        value={form.phone} onChange={(e) => update('phone', e.target.value)} />
                      {errors.phone && <div className="error-message">{errors.phone}</div>}
                    </div>
                    <div className={`form-group ${errors.subject ? 'has-error' : ''}`}>
                      <select className="form-control"
                        value={form.subject} onChange={(e) => update('subject', e.target.value)}>
                        <option value="">- I am interested in -</option>
                        <option value="fixed-braces">Fixed Braces</option>
                        <option value="retainers">Retainers</option>
                        <option value="clear-aligners">Clear Aligners</option>
                        <option value="mouthguards">Mouthguards</option>
                        <option value="hygienist-services">Hygienist Services</option>
                        <option value="whitening">Whitening</option>
                        <option value="jaw-problems">Jaw Problems</option>
                      </select>
                      {errors.subject && <div className="error-message">{errors.subject}</div>}
                    </div>
                    <div className={`form-group ${errors.message ? 'has-error' : ''}`}>
                      <textarea placeholder="Message" className="form-control" rows={6}
                        value={form.message} onChange={(e) => update('message', e.target.value)} />
                      {errors.message && <div className="error-message">{errors.message}</div>}
                    </div>
                    <div className="form-group">
                      <label>
                        <input type="checkbox" checked={form.personal_data_for_treatment_agreement}
                          onChange={(e) => update('personal_data_for_treatment_agreement', e.target.checked)} />
                        {' '}I agree to Kingston Orthodontics using my personal data to provide me with information about dental treatment.
                      </label>
                    </div>
                    <div className="form-group">
                      <label>
                        <input type="checkbox" checked={form.personal_data_agreement}
                          onChange={(e) => update('personal_data_agreement', e.target.checked)} />
                        {' '}I agree to Kingston Orthodontics using my personal data to keep me informed about marketing offers and initiatives that may be of interest.
                      </label>
                    </div>
                    {errors.form && <div className="alert alert-danger">{errors.form}</div>}
                    <div className="form-group">
                      <button className="btn theme-btn btn-block" type="submit" disabled={submitting}>
                        <span>{submitting ? 'Sending…' : 'SEND'}</span>
                      </button>
                      <p className="text-center mt-2">
                        Looking for a dentist referral? <a href={L('3')}>click here</a>
                      </p>
                    </div>
                  </form>
                </div>
              </div>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}
