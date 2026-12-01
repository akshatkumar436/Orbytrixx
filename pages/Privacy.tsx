import React from 'react';
import { Link } from 'react-router-dom';
import { PRIVACY_NOTICE_VERSION, RETENTION } from '../components/forms';

const LAST_UPDATED = '29 November 2026';

const Section: React.FC<{ id: string; title: string; children: React.ReactNode }> = ({ id, title, children }) => (
  <section id={id} aria-labelledby={`${id}-title`} className="pt-10 border-t border-brand-line">
    <h2 id={`${id}-title`} className="t-h3 text-brand-text">{title}</h2>
    <div className="mt-4 space-y-3 text-brand-secondary">{children}</div>
  </section>
);

const Th: React.FC<{ children: React.ReactNode }> = ({ children }) => (
  <th scope="col" className="py-3 pr-6 text-left text-sm font-medium text-brand-text">{children}</th>
);
const Td: React.FC<{ children: React.ReactNode }> = ({ children }) => (
  <td className="py-3 pr-6 align-top text-[0.9375rem]">{children}</td>
);

const Privacy: React.FC = () => (
  <div className="max-w-7xl mx-auto px-6 lg:px-10 pt-16 md:pt-24 pb-24 md:pb-32">
    <article className="max-w-prose space-y-10">
      <header>
        <h1 className="t-h1 text-brand-text">Privacy policy</h1>
        <p className="t-meta mt-4">
          Last updated {LAST_UPDATED}. Notice version {PRIVACY_NOTICE_VERSION}.
        </p>
      </header>

      <p className="t-lede">
        This policy explains what personal information Orbytrixx ("we", "us") collects through www.orbytrixx.com, why,
        who we share it with, how long we keep it, and how to exercise your rights. It is written to follow India's
        Digital Personal Data Protection Act, 2023 and the rules made under it.
      </p>

      <Section id="what-we-collect" title="What we collect and why">
        <p>We only collect what you type into our two forms. Each form shows a short notice explaining this.</p>
        <dl className="sm:hidden border-y border-brand-line divide-y divide-brand-line">
          <div className="py-4">
            <dt><Link to="/contact" className="link">Start a project</Link> form</dt>
            <dd className="mt-2">Name, email, phone number, company (optional), project details.</dd>
            <dd className="mt-1 text-brand-muted">Used to reply to your enquiry, discuss the project and send an estimate.</dd>
          </div>
          <div className="py-4">
            <dt><Link to="/careers" className="link">Job application</Link> form</dt>
            <dd className="mt-2">
              Name, email, phone number, current or previous company (optional), role, a portfolio, GitHub, LinkedIn or
              CV link, and the project you describe.
            </dd>
            <dd className="mt-1 text-brand-muted">Used to review your application and contact you about it.</dd>
          </div>
        </dl>
        <table className="hidden sm:table w-full border-y border-brand-line">
          <thead className="border-b border-brand-line">
            <tr>
              <Th>Form</Th>
              <Th>Details</Th>
              <Th>Purpose</Th>
            </tr>
          </thead>
          <tbody className="divide-y divide-brand-line">
            <tr>
              <Td><Link to="/contact" className="link whitespace-nowrap">Start a project</Link></Td>
              <Td>Name, email, phone number, company (optional), project details</Td>
              <Td>To reply to your enquiry, discuss the project and send an estimate</Td>
            </tr>
            <tr>
              <Td><Link to="/careers" className="link whitespace-nowrap">Job application</Link></Td>
              <Td>
                Name, email, phone number, current or previous company (optional), role, a portfolio, GitHub,
                LinkedIn or CV link, and the project you describe
              </Td>
              <Td>To review your application and contact you about it</Td>
            </tr>
          </tbody>
        </table>
        <p>
          With each form we also record the purpose above and the version of this notice you saw, so we can show what
          you were told when you sent your details.
        </p>
        <p>
          We don't ask for sensitive information such as passwords, financial details or health data. Please don't
          include it in your message.
        </p>
      </Section>

      <Section id="marketing" title="Marketing">
        <p>
          Sending a form doesn't sign you up for a newsletter or marketing emails. We only contact you about the
          enquiry or application you sent.
        </p>
      </Section>

      <Section id="cookies" title="Cookies and tracking">
        <p>
          This website sets no cookies and uses no analytics, advertising pixels or third-party trackers. Our fonts
          and images are served from our own domain, so browsing the site doesn't send your information to other
          companies.
        </p>
        <p>
          The site saves one setting in your browser's session storage to remember that you've already seen the
          opening animation. It contains no personal information, and your browser deletes it when you close the tab.
        </p>
        <p>
          Like every website host, Vercel keeps short-lived server logs (such as IP address, browser type and the
          page requested) to deliver the site and protect it from abuse.
        </p>
      </Section>

      <Section id="sharing" title="Who we share it with">
        <p>We don't sell your information or share it for advertising. These providers handle it on our behalf:</p>
        <ul className="list-disc pl-5 space-y-2 marker:text-brand-muted">
          <li>
            <strong className="font-medium text-brand-text">Web3Forms</strong> receives each form submission and
            delivers it to our email inbox.
          </li>
          <li>
            <strong className="font-medium text-brand-text">Our business email provider</strong> stores the messages
            in our inbox.
          </li>
          <li>
            <strong className="font-medium text-brand-text">Vercel</strong> hosts the website.
          </li>
        </ul>
        <p>They process your information only to provide these services to us.</p>
      </Section>

      <Section id="retention" title="How long we keep it">
        <ul className="list-disc pl-5 space-y-2 marker:text-brand-muted">
          <li>
            <strong className="font-medium text-brand-text">Project enquiries</strong> that don't become a project:
            deleted {RETENTION.enquiries} after your last message.
          </li>
          <li>
            <strong className="font-medium text-brand-text">Enquiries that become a project:</strong> kept for as
            long as we work together, and afterwards only as long as the law requires us to keep business records.
          </li>
          <li>
            <strong className="font-medium text-brand-text">Job applications</strong> from people we don't hire:
            deleted {RETENTION.applications} after the decision.
          </li>
        </ul>
        <p>You can ask us to delete your details sooner at any time.</p>
      </Section>

      <Section id="rights" title="Your rights">
        <p>You can ask us to:</p>
        <ul className="list-disc pl-5 space-y-2 marker:text-brand-muted">
          <li>tell you what personal information we hold about you and how we use it;</li>
          <li>correct, complete or update it;</li>
          <li>delete it, or stop using it if you withdraw your consent;</li>
          <li>record someone you nominate to exercise these rights for you if you die or are unable to.</li>
        </ul>
        <p>
          Email <a href="mailto:contact@orbytrixx.com?subject=Privacy%20request" className="link">contact@orbytrixx.com</a>{' '}
          with the subject "Privacy request". Withdrawing consent is as easy as giving it: one email is enough.
        </p>
      </Section>

      <Section id="complaints" title="Questions and complaints">
        <p>Contact our privacy contact:</p>
        <dl className="grid grid-cols-[6rem_1fr] gap-y-2">
          <dt className="text-brand-muted">Email</dt>
          <dd><a href="mailto:contact@orbytrixx.com?subject=Privacy%20request" className="link">contact@orbytrixx.com</a></dd>
          <dt className="text-brand-muted">Phone</dt>
          <dd><a href="tel:+917488932243" className="link tabular-nums">+91 74889 32243</a></dd>
          <dt className="text-brand-muted">Address</dt>
          <dd>Orbytrixx, Greater Noida, Uttar Pradesh, India</dd>
        </dl>
        <p>
          We acknowledge every privacy request or complaint within 48 hours and resolve it within 30 days. If you're
          not satisfied with our answer, you can complain to the Data Protection Board of India.
        </p>
      </Section>

      <Section id="children" title="Children">
        <p>
          Our services and job openings are for adults. We don't knowingly collect personal information from anyone
          under 18. If you believe a child has sent us their details, contact us and we will delete them.
        </p>
      </Section>

      <Section id="security" title="Security">
        <p>
          The site and its forms use an encrypted (HTTPS) connection. Access to the messages we receive is limited to
          the people who handle enquiries and hiring. If a security incident affects your information, we will tell
          you and the authorities as the law requires.
        </p>
      </Section>

      <Section id="changes" title="Changes to this policy">
        <p>
          When we change this policy, we update the date and notice version at the top of this page. The forms record
          the version in force when you sent your details.
        </p>
      </Section>
    </article>
  </div>
);

export default Privacy;
