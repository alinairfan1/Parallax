import { motion } from "framer-motion"
import { ArrowRightIcon, Bars3Icon, XMarkIcon, EnvelopeIcon, ChatBubbleLeftRightIcon, ArrowUpRightIcon } from "@heroicons/react/24/outline"
import { useState } from "react"
import { useNavigate } from "react-router-dom"
import SEO from "../components/SEO"
import Footer from "../components/Footer"

const NAV_LINKS = [
  { name: "Gallery", path: "/gallery" },
  { name: "Contact", path: "/contact" },
  { name: "About", path: "/about" },
]

const CONTACT_ITEMS = [
  {
    tag: "CHANNEL 01",
    icon: EnvelopeIcon,
    title: "General inquiries",
    copy: "Questions about how Parallax works, feature requests, or anything else.",
    link: "mailto:hello@parallax.app",
    linkLabel: "hello@parallax.app",
  },
  {
    tag: "CHANNEL 02",
    icon: ChatBubbleLeftRightIcon,
    title: "Support & feedback",
    copy: "Something not working right? Found a bug? We want to know.",
    link: "mailto:support@parallax.app",
    linkLabel: "support@parallax.app",
  },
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

const ContactPage = () => {
  const navigate = useNavigate()
  const [isMobileMenuOpen, setIsMobileMenuOpen] = useState(false)

  return (
    <div className="min-h-screen bg-paper text-ink">
      <SEO
        title="Contact - Parallax"
        description="Get in touch with the Parallax team for support, feedback, or general inquiries."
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
                  link.path === "/contact"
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
            <span className="reg-tag text-rubylith-600">Contact</span>
            <h1 className="mt-3 font-display font-semibold text-[clamp(2.2rem,6vw,4rem)] leading-[1.05] tracking-tight text-ink max-w-xl">
              We read every{" "}
              <span className="inline-block bg-rubylith-500 text-paper-50 px-2 -rotate-1">
                message.
              </span>
            </h1>
            <p className="mt-6 text-lg text-ink-500 max-w-lg leading-relaxed">
              Questions, bug reports, feature ideas, or just showing us what
              you made — we genuinely want to hear from you.
            </p>
          </motion.div>
        </div>
      </section>

      {/* Contact cards */}
      <section className="px-4 sm:px-6 py-14 sm:py-20">
        <div className="max-w-7xl mx-auto">
          <div className="grid sm:grid-cols-2 gap-px bg-ink border-2 border-ink">
            {CONTACT_ITEMS.map((item, i) => (
              <motion.div
                key={item.tag}
                initial={{ opacity: 0, y: 18 }}
                animate={{ opacity: 1, y: 0 }}
                transition={{ duration: 0.5, delay: i * 0.1 }}
                className="bg-paper-50 p-8 sm:p-10 flex flex-col gap-5"
              >
                <div className="flex items-start justify-between">
                  <span className="reg-tag text-rubylith-600">{item.tag}</span>
                  <span className="w-8 h-8 border-2 border-ink flex items-center justify-center flex-shrink-0">
                    <item.icon className="w-4 h-4 text-ink" />
                  </span>
                </div>
                <div>
                  <h2 className="font-display text-2xl font-semibold text-ink tracking-tight">
                    {item.title}
                  </h2>
                  <p className="mt-3 text-ink-500 leading-relaxed">{item.copy}</p>
                </div>
                <a
                  href={item.link}
                  className="inline-flex items-center gap-2 font-mono text-sm text-ink hover:text-rubylith-600 transition-colors group"
                >
                  <span className="underline underline-offset-4">{item.linkLabel}</span>
                  <ArrowUpRightIcon className="w-4 h-4 transition-transform duration-150 group-hover:translate-x-0.5 group-hover:-translate-y-0.5" />
                </a>
              </motion.div>
            ))}
          </div>
        </div>
      </section>

      {/* Note strip */}
      <section className="px-4 sm:px-6 py-12 bg-paper-100 border-y-2 border-ink">
        <div className="max-w-7xl mx-auto flex flex-col sm:flex-row gap-6 sm:items-center sm:justify-between">
          <div className="flex items-start gap-4">
            <span className="flex-shrink-0 mt-1 w-5 h-5 bg-rubylith-500 border-2 border-ink" />
            <p className="text-ink-500 max-w-lg leading-relaxed">
              Parallax is a small project. We aim to reply within{" "}
              <strong className="text-ink">48 hours</strong> on weekdays. For
              urgent issues, mention it in your subject line and we will
              prioritise accordingly.
            </p>
          </div>
          <button
            onClick={() => navigate("/editor")}
            className="btn-stamp text-base px-7 py-3.5 group flex-shrink-0"
          >
            <span>Try the editor</span>
            <ArrowRightIcon className="w-4 h-4 transition-transform duration-150 group-hover:translate-x-1" />
          </button>
        </div>
      </section>

      <Footer />
    </div>
  )
}

export default ContactPage
