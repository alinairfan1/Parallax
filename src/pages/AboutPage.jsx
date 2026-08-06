import { motion } from "framer-motion"
import { ArrowRightIcon, Bars3Icon, XMarkIcon } from "@heroicons/react/24/outline"
import { useState } from "react"
import { useNavigate } from "react-router-dom"
import SEO from "../components/SEO"
import Footer from "../components/Footer"

const NAV_LINKS = [
  { name: "Gallery", path: "/gallery" },
  { name: "Contact", path: "/contact" },
  { name: "About", path: "/about" },
]

const PRINCIPLES = [
  {
    tag: "PRINCIPLE 01",
    title: "Browser-first.",
    copy: "Everything runs in your browser. Your photos never leave your device - no upload to a server, no account, no storage bill on our end.",
  },
  {
    tag: "PRINCIPLE 02",
    title: "No watermarks, ever.",
    copy: "Export at full resolution with zero branding from us. The work is yours - it should look like yours.",
  },
  {
    tag: "PRINCIPLE 03",
    title: "One mechanism, mastered.",
    copy: "We do one thing: place elements behind a cut-out subject. We do not try to be a general-purpose editor. Depth of craft over breadth of features.",
  },
  {
    tag: "PRINCIPLE 04",
    title: "Free, sustainably.",
    copy: "No paywalls on the core tool. We may add optional paid features over time, but the mask-and-place mechanism stays free.",
  },
]

const STATS = [
  { label: "Signup required", value: "None" },
  { label: "Watermark", value: "Never" },
  { label: "Server storage", value: "Zero" },
  { label: "Export quality", value: "Full res" },
  { label: "Install required", value: "No" },
  { label: "Cost", value: "Free" },
]

function BrandMark({ onClick }) {
  return (
    <button onClick={onClick} className="flex items-center gap-3" aria-label="Go to home">
      <span className="relative flex-shrink-0 w-9 h-9 bg-rubylith-500 border-2 border-ink shadow-plate-sm">
        <span className="absolute top-0 right-0 w-0 h-0 border-t-[10px] border-t-paper-50 border-l-[10px] border-l-transparent" />
      </span>
      <span className="font-display text-xl font-semibold text-ink tracking-tight">Parallax</span>
    </button>
  )
}

const AboutPage = () => {
  const navigate = useNavigate()
  const [isMobileMenuOpen, setIsMobileMenuOpen] = useState(false)

  return (
    <div className="min-h-screen bg-paper text-ink">
      <SEO
        title="About - Parallax"
        description="Learn about Parallax, our mission, and how we make professional text-behind-object effects simple for everyone."
      />

      {/* Nav */}
      <header className="sticky top-0 z-30 bg-paper-50/95 backdrop-blur-sm border-b-2 border-ink">
        <div className="px-6 sm:px-10 h-16 sm:h-[68px] flex items-center justify-between">
          <BrandMark onClick={() => navigate("/")} />

          <nav className="hidden md:flex items-center gap-8">
            {NAV_LINKS.map((link) => (
              <button
                key={link.name}
                onClick={() => navigate(link.path)}
                className={`font-mono text-xs uppercase tracking-[0.1em] transition-colors ${
                  link.path === "/about"
                    ? "text-rubylith-600"
                    : "text-ink-700 hover:text-rubylith-600"
                }`}
              >
                {link.name}
              </button>
            ))}
            <button onClick={() => navigate("/editor")} className="btn-plate text-sm px-4 py-2">
              Open editor
            </button>
          </nav>

          <button
            onClick={() => setIsMobileMenuOpen((v) => !v)}
            className="md:hidden p-2 text-ink"
            aria-label={isMobileMenuOpen ? "Close menu" : "Open menu"}
          >
            {isMobileMenuOpen ? <XMarkIcon className="w-6 h-6" /> : <Bars3Icon className="w-6 h-6" />}
          </button>
        </div>

        {isMobileMenuOpen && (
          <div className="md:hidden border-t-2 border-ink bg-paper-50">
            <div className="px-4 py-4 flex flex-col gap-1">
              {NAV_LINKS.map((link) => (
                <button
                  key={link.name}
                  onClick={() => { navigate(link.path); setIsMobileMenuOpen(false) }}
                  className="text-left py-2.5 font-mono text-sm uppercase tracking-[0.1em] text-ink-700"
                >
                  {link.name}
                </button>
              ))}
              <button
                onClick={() => { navigate("/editor"); setIsMobileMenuOpen(false) }}
                className="btn-stamp mt-3 w-full"
              >
                Open editor
              </button>
            </div>
          </div>
        )}
      </header>

      {/* Hero */}
      <section className="px-4 sm:px-6 py-14 sm:py-20 border-b-2 border-ink">
        <div className="max-w-7xl mx-auto">
          <motion.div
            initial={{ opacity: 0, y: 18 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.55 }}
          >
            <span className="reg-tag text-rubylith-600">About</span>
            <h1 className="mt-3 font-display font-semibold text-[clamp(2.2rem,6vw,4rem)] leading-[1.05] tracking-tight text-ink max-w-2xl">
              A tool built around one{" "}
              <span className="inline-block bg-rubylith-500 text-paper-50 px-2 -rotate-1">
                mechanism.
              </span>
            </h1>
            <p className="mt-6 text-lg text-ink-500 max-w-xl leading-relaxed">
              Parallax does exactly one thing: lets you cut a subject out of a photo
              and place text, shapes, or logos behind it - like a hand-cut rubylith
              mask, done in seconds, right in your browser.
            </p>
          </motion.div>
        </div>
      </section>

      {/* Origin */}
      <section className="px-4 sm:px-6 py-14 sm:py-20">
        <div className="max-w-7xl mx-auto grid lg:grid-cols-2 gap-12 lg:gap-20 items-start">
          <motion.div
            initial={{ opacity: 0, y: 18 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.55, delay: 0.1 }}
          >
            <span className="reg-tag">Origin</span>
            <h2 className="mt-3 font-display text-3xl sm:text-4xl font-semibold text-ink tracking-tight">
              Why we built this.
            </h2>
            <div className="mt-6 space-y-5 text-ink-500 leading-relaxed">
              <p>
                The "text behind subject" effect went viral on social media - designers
                loved it, but the workflow was tedious: open Photoshop, remove background,
                rearrange layers, export. A full minute of mechanical steps for a
                five-second idea.
              </p>
              <p>
                We believed it should take ten seconds, not sixty. So we built the
                shortest possible path from photo to finished effect: upload, cut, place,
                export. No install, no account, no watermark. The whole session lives
                in your browser tab.
              </p>
              <p>
                The name <strong className="text-ink font-semibold">Parallax</strong> comes
                from the optical depth you see when two layers - subject in front, text
                behind - separate into distinct planes. That depth is the whole point.
              </p>
            </div>
          </motion.div>

          <motion.div
            initial={{ opacity: 0, y: 18 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.55, delay: 0.2 }}
          >
            <div className="relative card-plate p-8 bg-paper-50">
              <span className="absolute -top-2 -left-2 w-3.5 h-3.5 border-t-2 border-l-2 border-rubylith-500" />
              <span className="absolute -top-2 -right-2 w-3.5 h-3.5 border-t-2 border-r-2 border-rubylith-500" />
              <span className="absolute -bottom-2 -left-2 w-3.5 h-3.5 border-b-2 border-l-2 border-rubylith-500" />
              <span className="absolute -bottom-2 -right-2 w-3.5 h-3.5 border-b-2 border-r-2 border-rubylith-500" />

              <span className="reg-tag text-rubylith-600">Plate 01 / Stats</span>
              <div className="mt-6 grid grid-cols-2 gap-px bg-ink border-t-2 border-b-2 border-ink">
                {STATS.map(({ label, value }) => (
                  <div key={label} className="bg-paper-50 px-4 py-4 flex flex-col gap-1">
                    <span className="font-mono text-[10px] uppercase tracking-[0.12em] text-ink-500">
                      {label}
                    </span>
                    <span className="font-display text-xl font-semibold text-ink">{value}</span>
                  </div>
                ))}
              </div>
            </div>
          </motion.div>
        </div>
      </section>

      {/* Principles */}
      <section className="px-4 sm:px-6 py-14 sm:py-20 bg-paper-100 border-y-2 border-ink">
        <div className="max-w-7xl mx-auto">
          <motion.div
            initial={{ opacity: 0, y: 18 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.55 }}
            className="mb-10 sm:mb-14"
          >
            <h2 className="font-display text-3xl sm:text-4xl font-semibold text-ink tracking-tight max-w-lg">
              How we think about the product.
            </h2>
          </motion.div>

          <div className="grid sm:grid-cols-2 lg:grid-cols-4 gap-px bg-ink border-2 border-ink">
            {PRINCIPLES.map((p, i) => (
              <motion.div
                key={p.tag}
                initial={{ opacity: 0, y: 12 }}
                animate={{ opacity: 1, y: 0 }}
                transition={{ duration: 0.45, delay: 0.1 * i }}
                className="bg-paper-50 p-6 flex flex-col gap-3"
              >
                <span className="reg-tag text-rubylith-600">{p.tag}</span>
                <h3 className="font-display text-xl font-semibold text-ink">{p.title}</h3>
                <p className="text-sm text-ink-500 leading-relaxed">{p.copy}</p>
              </motion.div>
            ))}
          </div>
        </div>
      </section>

      {/* CTA */}
      <section className="px-4 sm:px-6 py-16 sm:py-20">
        <div className="max-w-7xl mx-auto flex flex-col sm:flex-row gap-4 items-start sm:items-center justify-between">
          <div>
            <span className="reg-tag">Ready?</span>
            <p className="mt-2 font-display text-2xl sm:text-3xl font-semibold text-ink tracking-tight">
              Try it - no account needed.
            </p>
          </div>
          <div className="flex gap-3 flex-wrap">
            <button onClick={() => navigate("/editor")} className="btn-stamp text-base px-7 py-3.5 group">
              <span>Open editor</span>
              <ArrowRightIcon className="w-4 h-4 transition-transform duration-150 group-hover:translate-x-1" />
            </button>
            <button onClick={() => navigate("/gallery")} className="btn-plate text-base px-7 py-3.5">
              View gallery
            </button>
          </div>
        </div>
      </section>

      <Footer />
    </div>
  )
}

export default AboutPage
