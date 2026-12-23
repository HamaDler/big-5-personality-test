import { ReactNode, useEffect, useState } from 'react';
import { Link, NavLink, useLocation } from 'react-router-dom';
import { Menu, X } from 'lucide-react';
import { useTest } from '../context/TestContext';

const NAV_ITEMS = [
  { path: '/results', label: 'Results' },
  { path: '/about', label: 'How it works' },
];

export default function Layout({ children }: { children: ReactNode }) {
  const { pathname } = useLocation();
  const { state } = useTest();
  const [menuOpen, setMenuOpen] = useState(false);

  useEffect(() => setMenuOpen(false), [pathname]);

  const links = NAV_ITEMS.map(({ path, label }) => (
    <NavLink
      key={path}
      to={path}
      className={({ isActive }) =>
        `flex min-h-[44px] items-center px-3 underline-offset-8 hover:underline ${
          isActive ? 'font-semibold underline decoration-primary decoration-2' : ''
        }`
      }
    >
      {label}
    </NavLink>
  ));

  const testLink = pathname !== '/test' && (
    <Link to="/test" className="btn-primary !min-h-[44px] !px-5 !py-2">
      {state.session ? 'Continue test' : 'Take the test'}
    </Link>
  );

  return (
    <div className="flex min-h-screen flex-col">
      <header className="sticky top-0 z-40 bg-canvas">
        <div className="container-content flex items-center justify-between py-4">
          <Link
            to="/"
            className="flex min-h-[44px] items-center gap-3 font-display text-body-lg font-bold"
          >
            <img src="/favicon.svg" alt="" className="h-8 w-8" />
            Big Five
          </Link>
          <nav aria-label="Main" className="hidden items-center gap-3 md:flex">
            {links}
            {testLink}
          </nav>
          <button
            type="button"
            className="flex h-11 w-11 items-center justify-center rounded-full md:hidden"
            aria-expanded={menuOpen}
            aria-controls="mobile-menu"
            aria-label={menuOpen ? 'Close menu' : 'Open menu'}
            onClick={() => setMenuOpen((open) => !open)}
          >
            {menuOpen ? <X /> : <Menu />}
          </button>
        </div>
        {menuOpen && (
          <nav
            id="mobile-menu"
            aria-label="Main"
            className="container-content flex flex-col gap-2 pb-6 md:hidden"
          >
            {links}
            {testLink}
          </nav>
        )}
      </header>

      <main className="flex-1">{children}</main>

      <footer className="container-content mt-20 text-body-sm text-muted">
        <div className="flex flex-col justify-between gap-8 border-t border-hairline py-10 md:flex-row">
          <p className="max-w-md">
            For learning about yourself, not for diagnosis or for decisions
            about health, work or law.
          </p>
          <ul className="flex flex-wrap gap-x-8 gap-y-3">
            <li>
              <Link to="/about" className="hover:underline">
                How it works
              </Link>
            </li>
            <li>
              <a
                href="https://ipip.ori.org/"
                target="_blank"
                rel="noopener noreferrer"
                className="hover:underline"
              >
                IPIP item pool
              </a>
            </li>
            <li>
              <a
                href="https://hamadler.xyz"
                target="_blank"
                rel="noopener noreferrer"
                className="hover:underline"
              >
                Developed by Hama Dler
              </a>
            </li>
          </ul>
        </div>
      </footer>
    </div>
  );
}
