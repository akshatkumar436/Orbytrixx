import React, { useState, useMemo, useRef } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { Link } from 'react-router-dom';
import { CheckCircle2, AlertCircle, Loader2, ChevronDown } from 'lucide-react';
import CountryCodeSelector from '../components/CountryCodeSelector';
import { EMAIL_RE, PRIVACY_NOTICE_VERSION, dialCode, isValidUrl, phoneError, submitToWeb3Forms } from '../components/forms';
import FormNotice from '../components/FormNotice';
import StepRail from '../components/StepRail';

type Field = 'name' | 'email' | 'phone' | 'company' | 'role' | 'portfolio' | 'summary';

const openRoles = [
  {
    id: 'fe-01',
    title: 'Senior Frontend Engineer',
    team: 'Engineering',
    location: 'Remote',
    type: 'Contract / freelance',
    desc: 'Build fast, accessible React interfaces for client websites and web apps, with a strong focus on performance.',
  },
  {
    id: 'ai-01',
    title: 'AI Solutions Architect',
    team: 'AI',
    location: 'Remote',
    type: 'Contract / freelance',
    desc: 'Design and ship AI chat and voice assistants that integrate LLMs into real business workflows.',
  },
  {
    id: 'ux-01',
    title: 'UI/UX Motion Designer',
    team: 'Design',
    location: 'Remote',
    type: 'Contract / freelance',
    desc: 'Create interface designs, prototypes and motion that make our clients’ products clear and easy to use.',
  },
  {
    id: 'cc-01',
    title: 'Content Specialist',
    team: 'Marketing',
    location: 'Remote',
    type: 'Opening soon',
    desc: 'Turn technical topics into clear, engaging content for websites, social media and campaigns.',
    isFuture: true,
  },
];

const roleOptions = [...openRoles.filter((r) => !r.isFuture).map((r) => r.title), 'Other / General application'];

const benefits = [
  { title: 'Focused time', desc: 'Few meetings and long stretches of uninterrupted time to do your best work.' },
  { title: 'Real ownership', desc: 'Work directly with the founders on live client projects from day one.' },
  { title: 'Current AI tools', desc: 'Use today\'s AI tools as part of your everyday workflow.' },
  { title: 'Room to grow', desc: 'Take on responsibility quickly in a small, ambitious team.' },
];

const hiringSteps = [
  { title: 'Apply', desc: 'Send your details and a link to your portfolio, GitHub or CV.' },
  { title: 'Skills conversation', desc: 'A practical talk about your past work and how you solve problems.' },
  { title: 'Team fit', desc: 'Meet the founders and talk about how we work together.' },
  { title: 'Offer and onboarding', desc: 'Get your offer and start on your first project.' },
];

const initialFormData = {
  name: '',
  email: '',
  countryIso: 'IN',
  phone: '',
  company: '',
  role: '',
  portfolio: '',
  summary: '',
};

const FieldError: React.FC<{ id: string; message?: string }> = ({ id, message }) =>
  message ? (
    <p id={`${id}-error`} role="alert" className="mt-2 text-sm text-red-300 flex items-center gap-1.5">
      <AlertCircle size={12} aria-hidden="true" /> {message}
    </p>
  ) : null;

const Careers: React.FC = () => {
  const [formData, setFormData] = useState(initialFormData);
  const [touched, setTouched] = useState<Partial<Record<Field, boolean>>>({});
  const [status, setStatus] = useState<'idle' | 'sending' | 'sent'>('idle');
  const [submitError, setSubmitError] = useState<string | null>(null);
  const formRef = useRef<HTMLFormElement>(null);

  const errors = useMemo(() => {
    const errs: Partial<Record<Field, string>> = {};
    if (!formData.name.trim()) errs.name = 'Please enter your name.';
    if (!formData.email.trim()) errs.email = 'Please enter your email address.';
    else if (!EMAIL_RE.test(formData.email.trim())) errs.email = 'Please enter a valid email address.';
    const pErr = phoneError(formData.phone, formData.countryIso);
    if (pErr) errs.phone = pErr;
    if (!formData.role) errs.role = 'Please select a role.';
    if (!formData.portfolio.trim()) errs.portfolio = 'Please add a link to your portfolio, GitHub, LinkedIn or CV.';
    else if (!isValidUrl(formData.portfolio.trim())) errs.portfolio = 'Please enter a valid link, e.g. https://github.com/yourname.';
    if (formData.summary.trim().length < 20) errs.summary = 'Please tell us a bit more (at least 20 characters).';
    return errs;
  }, [formData]);

  const showError = (f: Field) => (touched[f] ? errors[f] : undefined);
  const fieldClass = (f: Field) => `form-field ${showError(f) ? 'form-field-error' : ''}`;
  const describedBy = (f: Field) => (showError(f) ? `${f}-error` : undefined);

  const handleChange = (e: React.ChangeEvent<HTMLInputElement | HTMLTextAreaElement | HTMLSelectElement>) => {
    const { id, value } = e.target;
    if (id === 'phone') {
      setFormData((prev) => ({ ...prev, phone: value.replace(/\D/g, '').slice(0, 14) }));
    } else {
      setFormData((prev) => ({ ...prev, [id]: value }));
    }
  };

  const handleBlur = (e: React.FocusEvent<HTMLInputElement | HTMLTextAreaElement | HTMLSelectElement>) => {
    setTouched((prev) => ({ ...prev, [e.target.id]: true }));
  };

  const applyFor = (title: string) => {
    setFormData((prev) => ({ ...prev, role: title }));
    document.getElementById('apply-form')?.scrollIntoView({ behavior: 'smooth' });
  };

  const handleSubmit = async (e: React.FormEvent<HTMLFormElement>) => {
    e.preventDefault();
    if (status === 'sending') return;
    if (new FormData(e.currentTarget).get('botcheck')) return;

    const order: Field[] = ['name', 'email', 'phone', 'role', 'portfolio', 'summary'];
    if (Object.keys(errors).length > 0) {
      setTouched(Object.fromEntries(order.map((f) => [f, true])));
      const first = order.find((f) => errors[f]);
      if (first) formRef.current?.querySelector<HTMLElement>(`#${first}`)?.focus();
      return;
    }

    setStatus('sending');
    setSubmitError(null);
    const portfolio = formData.portfolio.trim();
    const result = await submitToWeb3Forms({
      subject: `Job application: ${formData.role} — ${formData.name.trim()}`,
      from_name: 'Orbytrixx Careers',
      replyto: formData.email.trim(),
      name: formData.name.trim(),
      email: formData.email.trim(),
      phone: `${dialCode(formData.countryIso)} ${formData.phone}`,
      current_company: formData.company.trim(),
      role: formData.role,
      portfolio: /^https?:\/\//i.test(portfolio) ? portfolio : `https://${portfolio}`,
      message: formData.summary.trim(),
      purpose: 'Review a job application',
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

  return (
    <div className="max-w-7xl mx-auto px-6 lg:px-10">
      <header className="pt-16 md:pt-24 pb-16 md:pb-24 max-w-4xl scrim">
        <h1 className="t-h1 text-brand-text">Careers at Orbytrixx</h1>
        <p className="mt-6 t-lede max-w-[54ch]">
          We're a small, engineering-first team building websites, AI systems and digital campaigns for growing
          businesses. If you care about doing great work, we'd like to hear from you.
        </p>
      </header>

      <section className="border-t border-brand-line py-16 md:py-24" aria-labelledby="working-heading">
        <h2 id="working-heading" className="t-h2 text-brand-text">Working here</h2>
        <ul className="mt-12 grid sm:grid-cols-2 lg:grid-cols-4 gap-x-10 gap-y-10 scrim">
          {benefits.map((b) => (
            <li key={b.title}>
              <h3 className="t-h3 text-brand-text">{b.title}</h3>
              <p className="mt-3 text-brand-secondary">{b.desc}</p>
            </li>
          ))}
        </ul>
      </section>

      <section className="border-t border-brand-line py-16 md:py-24" aria-labelledby="roles-heading">
        <div className="flex flex-col md:flex-row md:items-end justify-between gap-4">
          <h2 id="roles-heading" className="t-h2 text-brand-text">Open roles</h2>
          <p className="text-brand-secondary">All roles are remote. Don't see a fit? Send a general application.</p>
        </div>
        <ul className="mt-12 scrim">
          {openRoles.map((role) => (
            <li key={role.id} className="grid md:grid-cols-12 gap-x-10 gap-y-3 py-8 border-b border-brand-line first:border-t last:border-b-0">
              <div className="md:col-span-4">
                <h3 className={`t-h3 ${role.isFuture ? 'text-brand-secondary' : 'text-brand-text'}`}>{role.title}</h3>
                <p className="t-meta mt-1">{[role.team, role.location, role.isFuture ? null : role.type].filter(Boolean).join(", ")}</p>
              </div>
              <p className="md:col-span-6 text-brand-secondary max-w-[56ch]">{role.desc}</p>
              <div className="md:col-span-2 md:text-right">
                {role.isFuture ? (
                  <span className="t-meta">Opening soon</span>
                ) : (
                  <button type="button" onClick={() => applyFor(role.title)} className="btn btn-secondary">
                    Apply
                  </button>
                )}
              </div>
            </li>
          ))}
        </ul>
      </section>

      <section className="border-t border-brand-line py-16 md:py-24" aria-labelledby="hire-heading">
        <h2 id="hire-heading" className="t-h2 text-brand-text">How we hire</h2>
        <div className="mt-12 scrim">
          <StepRail steps={hiringSteps} />
        </div>
      </section>

      <section id="apply-form" className="border-t border-brand-line py-16 md:py-24 grid lg:grid-cols-12 gap-x-16 gap-y-10" aria-labelledby="apply-heading">
        <div className="lg:col-span-4 scrim">
          <h2 id="apply-heading" className="t-h2 text-brand-text">Apply</h2>
          <p className="mt-4 text-brand-secondary max-w-[36ch]">
            We read every application and reply by email.
          </p>
        </div>
        <div className="lg:col-span-8 panel p-6 sm:p-8 md:p-10">
          <AnimatePresence mode="wait">
            {status === 'sent' ? (
              <motion.div key="done" initial={{ opacity: 0 }} animate={{ opacity: 1 }} className="py-10" role="status">
                <CheckCircle2 className="w-8 h-8 text-brand-primary mb-6" aria-hidden="true" />
                <h3 className="t-h2 text-brand-text">Application received</h3>
                <p className="mt-4 text-brand-secondary max-w-[48ch]">
                  Thanks for applying for <span className="text-brand-text">{formData.role}</span>. We'll review your profile and reply by email.
                </p>
                <button type="button" onClick={handleReset} className="link mt-8">
                  Apply for another role
                </button>
              </motion.div>
            ) : (
              <motion.div key="form" initial={{ opacity: 1 }} exit={{ opacity: 0 }}>
                <form ref={formRef} onSubmit={handleSubmit} noValidate className="space-y-6" aria-labelledby="apply-heading">
                    <h3 className="t-h3 text-brand-text">Your application</h3>

                    <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                      <div>
                        <label htmlFor="name" className="form-label">Full name</label>
                        <input id="name" autoComplete="name" placeholder="Jane Doe" value={formData.name} onChange={handleChange} onBlur={handleBlur}
                          aria-invalid={!!showError('name')} aria-describedby={describedBy('name')} className={fieldClass('name')} />
                        <FieldError id="name" message={showError('name')} />
                      </div>
                      <div>
                        <label htmlFor="email" className="form-label">Email</label>
                        <input id="email" type="email" autoComplete="email" spellCheck={false} placeholder="jane@example.com" value={formData.email} onChange={handleChange} onBlur={handleBlur}
                          aria-invalid={!!showError('email')} aria-describedby={describedBy('email')} className={fieldClass('email')} />
                        <FieldError id="email" message={showError('email')} />
                      </div>
                    </div>

                    <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-1 xl:grid-cols-2 gap-6">
                      <div>
                        <label htmlFor="phone" className="form-label">Phone</label>
                        <div className={`relative flex bg-brand-bg border ${showError('phone') ? 'border-red-400/80' : 'border-brand-line hover:border-[#2a3756]'} rounded-lg transition-[border-color,box-shadow] focus-within:border-brand-primary focus-within:ring-2 focus-within:ring-brand-primary/25`}>
                          <CountryCodeSelector
                            value={formData.countryIso}
                            onChange={(iso) => {
                              setFormData((prev) => ({ ...prev, countryIso: iso }));
                              setTouched((prev) => ({ ...prev, phone: !!formData.phone }));
                            }}
                          />
                          <input id="phone" type="tel" autoComplete="tel-national" inputMode="numeric" maxLength={14}
                            placeholder={formData.countryIso === 'IN' ? '98765 43210' : 'Phone number'}
                            value={formData.phone} onChange={handleChange} onBlur={handleBlur}
                            aria-invalid={!!showError('phone')} aria-describedby={describedBy('phone')}
                            className="w-full min-w-0 bg-transparent px-4 py-3.5 text-[0.9375rem] text-brand-text outline-none placeholder:text-brand-muted tabular-nums" />
                        </div>
                        <FieldError id="phone" message={showError('phone')} />
                      </div>
                      <div>
                        <label htmlFor="company" className="form-label">Current or previous company <span className="font-normal text-brand-muted">(optional)</span></label>
                        <input id="company" autoComplete="organization" placeholder="Company name" value={formData.company} onChange={handleChange} className="form-field" />
                      </div>
                    </div>

                    <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                      <div>
                        <label htmlFor="role" className="form-label">Role</label>
                        <div className="relative">
                          <select id="role" value={formData.role} onChange={handleChange} onBlur={handleBlur}
                            aria-invalid={!!showError('role')} aria-describedby={describedBy('role')}
                            className={`${fieldClass('role')} appearance-none pr-10 ${formData.role ? '' : 'text-brand-muted'}`}>
                            <option value="" disabled>Select a role</option>
                            {roleOptions.map((r) => (
                              <option key={r} value={r} className="text-brand-text bg-brand-bg">{r}</option>
                            ))}
                          </select>
                          <ChevronDown className="pointer-events-none absolute right-4 top-1/2 -translate-y-1/2 w-4 h-4 text-brand-muted" aria-hidden="true" />
                        </div>
                        <FieldError id="role" message={showError('role')} />
                      </div>
                      <div>
                        <label htmlFor="portfolio" className="form-label">Portfolio, GitHub, LinkedIn or CV link</label>
                        <input id="portfolio" type="url" inputMode="url" placeholder="https://" value={formData.portfolio} onChange={handleChange} onBlur={handleBlur}
                          aria-invalid={!!showError('portfolio')} aria-describedby={describedBy('portfolio')} className={fieldClass('portfolio')} />
                        <FieldError id="portfolio" message={showError('portfolio')} />
                      </div>
                    </div>

                    <div>
                      <label htmlFor="summary" className="form-label">Tell us about a project you're proud of</label>
                      <textarea id="summary" rows={5} placeholder="What did you build, what was your role, and what was the result?"
                        value={formData.summary} onChange={handleChange} onBlur={handleBlur}
                        aria-invalid={!!showError('summary')} aria-describedby={describedBy('summary')} className={`${fieldClass('summary')} resize-y`} />
                      <FieldError id="summary" message={showError('summary')} />
                    </div>

                    {submitError && (
                      <p role="alert" className="text-sm text-red-300 flex items-start gap-2 bg-red-500/10 border border-red-400/30 rounded-lg px-4 py-3">
                        <AlertCircle size={16} className="mt-0.5 shrink-0" aria-hidden="true" /> {submitError}
                      </p>
                    )}

                    <button type="submit" disabled={status === 'sending'} className="btn btn-primary w-full sm:w-auto disabled:opacity-60 disabled:cursor-wait">
                      {status === 'sending' ? (<><Loader2 className="w-4 h-4 animate-spin" aria-hidden="true" /> Sending…</>) : 'Send application'}
                    </button>
                    <FormNotice kind="application" />
                      {/* Spam honeypot, hidden from people and screen readers */}
                    <input type="checkbox" name="botcheck" className="hidden" tabIndex={-1} autoComplete="off" aria-hidden="true" />
                </form>
              </motion.div>
            )}
          </AnimatePresence>
        </div>
      </section>
    </div>
  );
};

export default Careers;
