import { Link } from 'react-router-dom';

export default function NotFound() {
  return (
    <div className="container-app py-24 text-center">
      <div className="text-[120px] leading-none font-display font-extrabold text-brand-600 opacity-20">
        404
      </div>
      <h1 className="font-display text-3xl font-extrabold mt-4">Page not found</h1>
      <p className="text-slate-500 mt-2 mb-6">
        The page you're looking for might have been moved or deleted.
      </p>
      <Link to="/" className="btn-primary btn-lg">
        Back to homepage
      </Link>
    </div>
  );
}
