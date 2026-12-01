import React from 'react';
import { Link } from 'react-router-dom';

const NotFound: React.FC = () => (
  <section className="max-w-7xl mx-auto px-6 lg:px-10 pt-24 md:pt-32 pb-32 min-h-[70vh]">
    <div className="scrim max-w-3xl">
    <p className="t-meta">404</p>
    <h1 className="t-h1 text-brand-text mt-4">This page doesn't exist.</h1>
    <p className="mt-6 t-lede max-w-[44ch]">
      It may have moved, or the link may be wrong. Try the home page or the services list.
    </p>
    <div className="mt-10 flex flex-col sm:flex-row gap-3">
      <Link to="/" className="btn btn-primary w-full sm:w-auto">Go to the home page</Link>
      <Link to="/services" className="btn btn-secondary w-full sm:w-auto">See our services</Link>
    </div>
    </div>
  </section>
);

export default NotFound;
