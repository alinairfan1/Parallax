import { useNavigate } from 'react-router-dom'

const Footer = () => {
  const navigate = useNavigate()

  const navigationLinks = [
    { name: 'Home', path: '/' },
    { name: 'Gallery', path: '/gallery' },
    { name: 'About', path: '/about' },
    { name: 'Contact', path: '/contact' },
  ]

  const legalLinks = [
    { name: 'Privacy Policy', path: '/privacy' },
    { name: 'Terms & Conditions', path: '/terms' },
  ]

  return (
    <footer className="relative mt-auto border-t-2 border-ink bg-paper-100">
      {/* Oversized background wordmark — editorial device, not decoration-for-its-own-sake.
          Clamped + centered so the full word fits and bleeds evenly at any viewport width,
          instead of running off one edge with nothing to balance it on the other. */}
      <div className="pointer-events-none absolute inset-0 flex items-center justify-center overflow-hidden">
        <div className="select-none whitespace-nowrap font-display font-semibold text-ink/[0.04] text-[clamp(2.5rem,9vw,10rem)] leading-none text-center">
          Parallax
        </div>
      </div>

      <div className="relative z-10 max-w-7xl mx-auto px-4 sm:px-6 py-14 sm:py-16">
        <div className="flex flex-col md:flex-row md:items-start md:justify-between gap-10">
          {/* Logo + tagline */}
          <button
            onClick={() => navigate('/')}
            className="flex items-start gap-3 text-left"
            aria-label="Go to home"
          >
            <span className="relative flex-shrink-0 w-9 h-9 bg-rubylith-500 border-2 border-ink shadow-plate-sm">
              <span className="absolute top-0 right-0 w-0 h-0 border-t-[10px] border-t-paper-100 border-l-[10px] border-l-transparent" />
            </span>
            <span>
              <span className="block font-display text-xl font-semibold text-ink tracking-tight">
                Parallax
              </span>
              <span className="block font-mono text-[11px] uppercase tracking-[0.12em] text-ink-500 mt-1">
                Free · No signup · In your browser
              </span>
            </span>
          </button>

          {/* Nav */}
          <nav className="grid grid-cols-2 sm:flex sm:flex-wrap gap-x-10 gap-y-3">
            {navigationLinks.map((link) => (
              <button
                key={link.name}
                onClick={() => navigate(link.path)}
                className="font-mono text-xs uppercase tracking-[0.1em] text-ink-700 hover:text-rubylith-600 transition-colors text-left"
              >
                {link.name}
              </button>
            ))}
          </nav>
        </div>

        <div className="mt-12 pt-6 border-t border-ink/15 flex flex-col sm:flex-row items-start sm:items-center justify-between gap-4">
          <p className="font-mono text-[11px] text-ink-500">
            © {new Date().getFullYear()} Parallax
          </p>
          <div className="flex items-center gap-6">
            {legalLinks.map((link) => (
              <button
                key={link.name}
                onClick={() => navigate(link.path)}
                className="font-mono text-[11px] uppercase tracking-[0.1em] text-ink-500 hover:text-rubylith-600 transition-colors"
              >
                {link.name}
              </button>
            ))}
          </div>
        </div>
      </div>
    </footer>
  )
}

export default Footer
