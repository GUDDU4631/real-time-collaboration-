import { Link } from 'react-router-dom';
import { Boxes } from 'lucide-react';

export default function Logo({ to = '/', showText = true }) {
  return (
    <Link to={to} className="flex items-center gap-2 rounded-lg shrink-0" aria-label="CollabSandbox home">
      <span className="w-8 h-8 rounded-lg bg-primary text-on-primary flex items-center justify-center">
        <Boxes className="w-4 h-4" aria-hidden="true" />
      </span>
      {showText && <span className="text-title-md hidden sm:inline">CollabSandbox</span>}
    </Link>
  );
}
