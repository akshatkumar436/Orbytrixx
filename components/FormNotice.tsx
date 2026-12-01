import React from 'react';
import { Link } from 'react-router-dom';
import { RETENTION } from './forms';

/**
 * Short privacy notice shown directly under each form: which fields are
 * collected, why, who delivers them, how long they are kept, and that the
 * form does not sign anyone up for marketing. The full policy is /privacy.
 */
const copy = {
  enquiry: {
    fields: 'your name, email, phone number, company and project details',
    purpose: 'to reply to this enquiry and discuss your project',
    retention: `If it doesn't become a project, we delete it after ${RETENTION.enquiries}, or sooner if you ask.`,
  },
  application: {
    fields: 'your name, email, phone number, company, the role you chose, your link and your project description',
    purpose: 'to review your application and contact you about it',
    retention: `If you're not hired, we delete your application after ${RETENTION.applications}, or sooner if you ask.`,
  },
} as const;

const FormNotice: React.FC<{ kind: keyof typeof copy }> = ({ kind }) => {
  const c = copy[kind];
  return (
    <div className="pt-5 border-t border-brand-line t-meta space-y-2" id={`${kind}-privacy-notice`}>
      <p className="text-brand-secondary font-medium">How we use these details</p>
      <p>
        We use {c.fields} only {c.purpose}. The form is delivered to our inbox by Web3Forms. Sending it doesn't sign
        you up for marketing. {c.retention}{' '}
        <Link to="/privacy" className="underline underline-offset-4 hover:text-brand-text">
          Read the privacy policy
        </Link>
        .
      </p>
    </div>
  );
};

export default FormNotice;
