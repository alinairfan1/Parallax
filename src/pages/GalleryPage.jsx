import { useState } from "react"
import { motion, AnimatePresence } from "framer-motion"
import { ArrowRightIcon, Bars3Icon, XMarkIcon } from "@heroicons/react/24/outline"
import ResponsiveImageGrid from "../components/ResponsiveImageGrid"
import SEO from "../components/SEO"
import Footer from "../components/Footer"
import { useNavigate } from "react-router-dom"

const NAV_LINKS = [
  { name: "Gallery", path: "/gallery" },
  { name: "Contact", path: "/contact" },
  { name: "About", path: "/about" },
]

function BrandMark({ onClick }) {
  return (
    <button onClick={onClick} className="flex items-center gap-3" aria-label="Go to home">
      <span className="relative flex-shrink-0 w-9 h-9 bg-rubylith-500 border-2 border-ink shadow-plate-sm">
        <span className="absolute top-0 right-0 w-0 h-0 border-t-[10px] border-t-paper-50 border-l-[10px] border-l-transparent" />
      </span>
      <span className="font-display text-xl font-semibold text-ink tracking-tight">
        Parallax
      </span>
    </button>
  )
}

const GalleryPage = () => {
  const [isMobileMenuOpen, setIsMobileMenuOpen] = useState(false)
  const navigate = useNavigate()

  const galleryImages = [
    { id: 1,  src: "/images/man-1.webp",                              aspectRatio: 0.643, label: "Text behind subject" },
    { id: 2,  src: "/images/edited-image-2026-08-05T22-32-44.webp",  aspectRatio: 1.5,   label: "Shape behind subject" },
    { id: 3,  src: "/images/cake-1.webp",                             aspectRatio: 1.5,   label: "Text behind subject" },
    { id: 4,  src: "/images/edited-image-2026-08-04T22-00-03.webp",  aspectRatio: 1.0,   label: "Logo behind subject" },
    { id: 5,  src: "/images/MAN-2.webp",                              aspectRatio: 0.643, label: "Text behind subject" },
    { id: 6,  src: "/images/edited-image-2026-08-04T18-41-50.webp",  aspectRatio: 0.75,  label: "Clone effect" },
    { id: 7,  src: "/images/fin-2.webp",                              aspectRatio: 1.778, span: 2, label: "Text behind subject" },
    { id: 8,  src: "/images/man-3.webp",                              aspectRatio: 0.667, label: "Text behind subject" },
    { id: 9,  src: "/images/FINAL-CAN.webp",                          aspectRatio: 1.5,   span: 2, label: "Text behind subject" },
    { id: 10, src: "/images/puppies.webp",                            aspectRatio: 1.4,   label: "Text behind subject" },
    { id: 11, src: "/images/final-swan.webp",                         aspectRatio: 0.668, label: "Text behind subject" },
    { id: 12, src: "/images/DRIFT.webp",                              aspectRatio: 1.5,   label: "Text behind subject" },
    { id: 13, src: "/images/can2.webp",                               aspectRatio: 1.5,   label: "Text behind subject" },
    { id: 14, src: "/images/nature.webp",                             aspectRatio: 1.778, label: "Text behind subject" },
  ]

  return (
    <div className="min-h-screen bg-paper text-ink">
      <SEO
        title="Gallery - Parallax"
        description="Explore sample images created with Parallax text-behind-object effect and modern editor."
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
                  link.path === "/gallery"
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

        <AnimatePresence>
          {isMobileMenuOpen && (
            <motion.div
              initial={{ height: 0, opacity: 0 }}
              animate={{ height: "auto", opacity: 1 }}
              exit={{ height: 0, opacity: 0 }}
              transition={{ duration: 0.2 }}
              className="md:hidden overflow-hidden border-t-2 border-ink bg-paper-50"
            >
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
            </motion.div>
          )}
        </AnimatePresence>
      </header>

      {/* Header */}
      <section className="px-4 sm:px-6 py-14 sm:py-20 border-b-2 border-ink">
        <div className="max-w-7xl mx-auto flex flex-col sm:flex-row sm:items-end sm:justify-between gap-6">
          <motion.div
            initial={{ opacity: 0, y: 18 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.55 }}
          >
            <span className="reg-tag text-rubylith-600">Contact sheet</span>
            <h1 className="mt-3 font-display font-semibold text-[clamp(2.2rem,6vw,4rem)] leading-[1.05] tracking-tight text-ink">
              Made with Parallax.
            </h1>
          </motion.div>
          <motion.p
            initial={{ opacity: 0, y: 18 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.55, delay: 0.1 }}
            className="text-ink-500 max-w-sm sm:text-right leading-relaxed"
          >
            Real exports from the editor — the same mask-and-place
            mechanism, every time.
          </motion.p>
        </div>
      </section>

      {/* Grid */}
      <section className="px-4 sm:px-6 py-12 sm:py-16">
        <div className="max-w-7xl mx-auto">
          <motion.div
            initial={{ opacity: 0, y: 24 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.7, delay: 0.2 }}
          >
            <ResponsiveImageGrid
              images={galleryImages}
              itemClassName="border-2 border-ink shadow-plate-sm overflow-hidden"
            />
          </motion.div>
        </div>
      </section>

      {/* CTA */}
      <section className="px-4 sm:px-6 py-14 sm:py-20 bg-paper-100 border-y-2 border-ink">
        <div className="max-w-7xl mx-auto flex flex-col sm:flex-row items-start sm:items-center justify-between gap-6">
          <div>
            <span className="reg-tag">Your turn</span>
            <p className="mt-2 font-display text-2xl sm:text-3xl font-semibold text-ink tracking-tight max-w-sm">
              Create your own. Free, no signup.
            </p>
          </div>
          <button
            onClick={() => navigate("/editor")}
            className="btn-stamp text-base px-8 py-4 group flex-shrink-0"
          >
            <span>Open editor</span>
            <ArrowRightIcon className="w-4 h-4 transition-transform duration-150 group-hover:translate-x-1" />
          </button>
        </div>
      </section>

      <Footer />
    </div>
  )
}

export default GalleryPage
