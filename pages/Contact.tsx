import React, { useState, useMemo, useEffect, useRef } from 'react';
import { Link, useLocation } from 'react-router-dom';
import { CheckCircle2, AlertCircle, Loader2 } from 'lucide-react';
import CountryCodeSelector from '../components/CountryCodeSelector';
import { EMAIL_RE, PRIVACY_NOTICE_VERSION, dialCode, phoneError, submitToWeb3Forms } from '../components/forms';
import FormNotice from '../components/FormNotice';

type Field = 'name' | 'email' | 'phone' | 'company' | 'message';

const initialFormData = {
  name: '',
  email: '',
  countryIso: 'IN',
  phone: '',
  company: '',
  message: '',
};

const FieldError: React.FC<{ id: string; message?: string }> = ({ id, message }) =>
  message ? (
    <p id={`${id}-error`} role="alert" className="mt-2 text-sm text-red-300 flex items-center gap-1.5">
      <AlertCircle size={12} aria-hidden="true" /> {message}
    </p>
  ) : null;

const Contact: React.FC = () => {
  const location = useLocation();
  const preselectedService = new URLSearchParams(location.search).get('service');

  const [formData, setFormData] = useState(initialFormData);
  const [touched, setTouched] = useState<Partial<Record<Field, boolean>>>({});
  const [status, setStatus] = useState<'idle' | 'sending' | 'sent'>('idle');
  const [submitError, setSubmitError] = useState<string | null>(null);
  const formRef = useRef<HTMLFormElement>(null);

  useEffect(() => {
    if (preselectedService) {
      setFormData((prev) => ({
        ...prev,
        message: prev.message || `I'm interested in ${preselectedService}. `,
      }));
    }
  }, [preselectedService]);

  const errors = useMemo(() => {
    const errs: Partial<Record<Field, string>> = {};
    if (!formData.name.trim()) errs.name = 'Please enter your name.';
    if (!formData.email.trim()) errs.email = 'Please enter your email address.';
    else if (!EMAIL_RE.test(formData.email.trim())) errs.email = 'Please enter a valid email address, e.g. name@company.com.';
    const pErr = phoneError(formData.phone, formData.countryIso);
    if (pErr) errs.phone = pErr;
    if (formData.message.trim().length < 10) errs.message = 'Please tell us a little about your project (at least 10 characters).';
    return errs;
  }, [formData]);

  const showError = (f: Field) => (touched[f] ? errors[f] : undefined);

  const handleSubmit = async (e: React.FormEvent<HTMLFormElement>) => {
    e.preventDefault();
    if (status === 'sending') return;

    // Honeypot: real users never fill this hidden field.
    const honeypot = new FormData(e.currentTarget).get('botcheck');
    if (honeypot) return;

    if (Object.keys(errors).length > 0) {
      setTouched({ name: true, email: true, phone: true, message: true });
      const first = (['name', 'email', 'phone', 'message'] as Field[]).find((f) => errors[f]);
      if (first) formRef.current?.querySelector<HTMLElement>(`#${first}`)?.focus();
      return;
    }

    setStatus('sending');
    setSubmitError(null);
    const result = await submitToWeb3Forms({
      subject: `New project inquiry from ${formData.name.trim()}`,
      from_name: 'Orbytrixx Website',
      replyto: formData.email.trim(),
      name: formData.name.trim(),
      email: formData.email.trim(),
      phone: `${dialCode(formData.countryIso)} ${formData.phone}`,
      company: formData.company.trim(),
      service: preselectedService ?? '',
      message: formData.message.trim(),
      purpose: 'Reply to a project enquiry',
      privacy_notice_version: PRIVACY_NOTICE_VERSION,
    });

    if (result.ok) {
      setStatus('sent');
    } else {
      setStatus('idle');
      setSubmitError(result.message ?? "Something went wrong. Please try again.");
    }
  };

  const handleReset = () => {
    setFormData(initialFormData);
    setTouched({});
    setStatus('idle');
    setSubmitError(null);
  };

  const handleChange = (e: React.ChangeEvent<HTMLInputElement | HTMLTextAreaElement>) => {
    const { id, value } = e.target;
    if (id === 'phone') {
      setFormData((prev) => ({ ...prev, phone: value.replace(/\D/g, '').slice(0, 14) }));
    } else {
      setFormData((prev) => ({ ...prev, [id]: value }));
    }
  };

  const handleBlur = (e: React.FocusEvent<HTMLInputElement | HTMLTextAreaElement>) => {
    setTouched((prev) => ({ ...prev, [e.target.id]: true }));
  };

  const socialLinks = [
    { name: 'X (Twitter)', url: 'https://x.com/orbytrixx' },
    { name: 'Instagram', url: 'https://www.instagram.com/orbytrixx/' },
    { name: 'LinkedIn', url: 'https://www.linkedin.com/company/144041057/' },
    { name: 'GitHub', url: 'https://github.com/orbytrixx' },
  ];

  const fieldClass = (f: Field) => `form-field ${showError(f) ? 'form-field-error' : ''}`;
  const describedBy = (f: Field) => (showError(f) ? `${f}-error` : undefined);

  return (
    <div className="max-w-7xl mx-auto px-6 lg:px-10 pt-16 md:pt-24 pb-24 md:pb-32">
      <div className="grid lg:grid-cols-12 gap-x-16 gap-y-14">
        <div className="lg:col-span-5 scrim">
          <h1 className="t-h1 text-brand-text">Start a project</h1>
          <p className="mt-6 t-lede max-w-[40ch]">
            Tell us what you're building. We'll review it and reply by email with next steps and an estimate.
          </p>

          <dl className="mt-12 border-t border-brand-line">
            <div className="py-5 border-b border-brand-line">
              <dt className="t-meta">Email</dt>
              <dd className="mt-1 text-lg">
                <a href="mailto:contact@orbytrixx.com" className="text-brand-text hover:text-brand-link transition-colors">contact@orbytrixx.com</a>
              </dd>
            </div>
            <div className="py-5 border-b border-brand-line">
              <dt className="t-meta">Phone</dt>
              <dd className="mt-1 text-lg tabular-nums">
                <a href="tel:+917488932243" className="text-brand-text hover:text-brand-link transition-colors">+91 74889 32243</a>
              </dd>
            </div>
            <div className="py-5 border-b border-brand-line">
              <dt className="t-meta">Office</dt>
              <dd className="mt-1 text-lg text-brand-text">Greater Noida, Uttar Pradesh, India</dd>
            </div>
          </dl>

          <ul className="mt-8 flex flex-wrap gap-x-6 gap-y-2 text-brand-secondary">
            {socialLinks.map((social) => (
              <li key={social.name}>
                <a href={social.url} target="_blank" rel="noopener noreferrer" className="hover:text-brand-text transition-colors">
                  {social.name}
                </a>
              </li>
            ))}
          </ul>
        </div>

        <div className="lg:col-span-7">
          <div className="panel p-6 sm:p-8 md:p-10">
            {status === 'sent' ? (
              <div className="py-10" role="status">
                <CheckCircle2 className="w-8 h-8 text-brand-primary mb-6" aria-hidden="true" />
                <h2 className="t-h2 text-brand-text">Thanks, {formData.name.trim().split(' ')[0]}. Your message is in.</h2>
                <p className="mt-4 text-brand-secondary max-w-[48ch]">
                  We'll reply to <span className="text-brand-text">{formData.email.trim()}</span> with next steps and an estimate.
                </p>
                <button type="button" onClick={handleReset} className="link mt-8">
                  Send another message
                </button>
              </div>
            ) : (
              <form ref={formRef} onSubmit={handleSubmit} noValidate className="space-y-6" aria-labelledby="contact-form-title">
                <h2 id="contact-form-title" className="t-h3 text-brand-text">Tell us about the project</h2>


                <div className="grid sm:grid-cols-2 gap-6">
                  <div>
                    <label htmlFor="name" className="form-label">Full name</label>
                    <input
                      id="name"
                      name="name"
                      autoComplete="name"
                      placeholder="Jane Doe"
                      value={formData.name}
                      onChange={handleChange}
                      onBlur={handleBlur}
                      aria-required="true"
                      aria-invalid={!!showError('name')}
                      aria-describedby={describedBy('name')}
                      className={fieldClass('name')}
                    />
                    <FieldError id="name" message={showError('name')} />
                  </div>
                  <div>
                    <label htmlFor="email" className="form-label">Email</label>
                    <input
                      id="email"
                      name="email"
                      type="email"
                      autoComplete="email"
                      spellCheck={false}
                      placeholder="jane@example.com"
                      value={formData.email}
                      onChange={handleChange}
                      onBlur={handleBlur}
                      aria-required="true"
                      aria-invalid={!!showError('email')}
                      aria-describedby={describedBy('email')}
                      className={fieldClass('email')}
                    />
                    <FieldError id="email" message={showError('email')} />
                  </div>
                </div>
                <div className="grid sm:grid-cols-2 lg:grid-cols-1 xl:grid-cols-2 gap-6">
                  <div>
                    <label htmlFor="phone" className="form-label">Phone</label>
                    <div
                      className={`relative flex bg-brand-bg border ${showError('phone') ? 'border-red-400/80' : 'border-brand-line hover:border-[#2a3756]'} rounded-lg transition-[border-color,box-shadow] focus-within:border-brand-primary focus-within:ring-2 focus-within:ring-brand-primary/25`}
                    >
                      <CountryCodeSelector
                        value={formData.countryIso}
                        onChange={(iso) => {
                          setFormData((prev) => ({ ...prev, countryIso: iso }));
                          setTouched((prev) => ({ ...prev, phone: !!formData.phone }));
                        }}
                      />
                      <input
                        id="phone"
                        name="phone"
                        type="tel"
                        autoComplete="tel-national"
                        inputMode="numeric"
                        placeholder={formData.countryIso === 'IN' ? '98765 43210' : 'Phone number'}
                        value={formData.phone}
                        onChange={handleChange}
                        onBlur={handleBlur}
                        maxLength={14}
                        aria-required="true"
                        aria-invalid={!!showError('phone')}
                        aria-describedby={describedBy('phone')}
                        className="w-full min-w-0 bg-transparent px-4 py-3.5 text-[0.9375rem] text-brand-text outline-none placeholder:text-brand-muted tabular-nums"
                      />
                    </div>
                    <FieldError id="phone" message={showError('phone')} />
                  </div>
                  <div>
                    <label htmlFor="company" className="form-label">
                      Company <span className="font-normal text-brand-muted">(optional)</span>
                    </label>
                    <input
                      id="company"
                      name="company"
                      autoComplete="organization"
                      placeholder="Company name"
                      value={formData.company}
                      onChange={handleChange}
                      className="form-field"
                    />
                  </div>
                </div>
                <div>
                  <label htmlFor="message" className="form-label">Project details</label>
                  <textarea
                    id="message"
                    name="message"
                    rows={6}
                    placeholder="What are you looking to build? Include goals, timeline and budget if you have them."
                    value={formData.message}
                    onChange={handleChange}
                    onBlur={handleBlur}
                    aria-required="true"
                    aria-invalid={!!showError('message')}
                    aria-describedby={describedBy('message')}
                    className={`${fieldClass('message')} resize-y`}
                  />
                  <FieldError id="message" message={showError('message')} />
                </div>

                {submitError && (
                  <p role="alert" className="text-sm text-red-300 flex items-start gap-2 bg-red-500/10 border border-red-400/30 rounded-lg px-4 py-3">
                    <AlertCircle size={16} className="mt-0.5 shrink-0" aria-hidden="true" /> {submitError}
                  </p>
                )}

                <button
                  type="submit"
                  disabled={status === 'sending'}
                  className="btn btn-primary w-full sm:w-auto disabled:opacity-60 disabled:cursor-wait"
                >
                  {status === 'sending' ? (
                    <>
                      <Loader2 className="w-4 h-4 animate-spin" aria-hidden="true" /> Sending…
                    </>
                  ) : (
                    'Send message'
                  )}
                </button>
                <FormNotice kind="enquiry" />
                {/* Spam honeypot, hidden from people and screen readers */}
                <input type="checkbox" name="botcheck" className="hidden" tabIndex={-1} autoComplete="off" aria-hidden="true" />
              </form>
            )}
          </div>
        </div>
      </div>
    </div>
  );
};

export default Contact;
