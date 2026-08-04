import { useState } from 'react'
import { AnimatePresence, motion } from 'framer-motion'
import { ArrowRightIcon, Bars3Icon, XMarkIcon, ArrowUpTrayIcon } from '@heroicons/react/24/outline'
import { useDropzone } from 'react-dropzone'
import { useNavigate } from 'react-router-dom'
import ShowcaseGallery from '../components/ShowcaseGallery'
import SEO from '../components/SEO'
import Footer from '../components/Footer'

const NAV_LINKS = [
  { name: 'Gallery', path: '/gallery' },
  { name: 'Contact', path: '/contact' },
  { name: 'About', path: '/about' },
]

const STEPS = [
  { tag: 'MASK 01', title: 'Upload', copy: 'Drop in any photo. Stays in your browser — nothing to install.' },
  { tag: 'MASK 02', title: 'Cut', copy: 'AI separates your subject from its background in seconds.' },
  { tag: 'MASK 03', title: 'Place', copy: 'Slide text, shapes, or logos behind the cut-out layer.' },
  { tag: 'MASK 04', title: 'Export', copy: 'Download the finished image at full quality. No watermark.' },
]

function CropMarks() {
  // Offset outward from the card's own border — real print crop marks sit
  // outside the trim line, not on top of it, or they read as invisible.
  return (
    <>
      <span className="crop-mark -top-2 -left-2 border-t-2 border-l-2 text-rubylith-600" />
      <span className="crop-mark -top-2 -right-2 border-t-2 border-r-2 text-rubylith-600" />
      <span className="crop-mark -bottom-2 -left-2 border-b-2 border-l-2 text-rubylith-600" />
      <span className="crop-mark -bottom-2 -right-2 border-b-2 border-r-2 text-rubylith-600" />
    </>
  )
}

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

const LandingPage = () => {
  const [selectedFiles, setSelectedFiles] = useState([])
  const [isMobileMenuOpen, setIsMobileMenuOpen] = useState(false)
  const navigate = useNavigate()

  const handleFileUpload = (files) => {
    if (files && files.length > 0) {
      const newFiles = Array.from(files).map(file => ({
        id: Date.now() + Math.random(),
        file: file,
        name: file.name,
        preview: URL.createObjectURL(file)
      }))
      setSelectedFiles(prev => [...prev, ...newFiles])
    }
  }

  const removeFile = (fileId) => {
    setSelectedFiles(prev => {
      const fileToRemove = prev.find(f => f.id === fileId)
      if (fileToRemove) {
        URL.revokeObjectURL(fileToRemove.preview)
      }
      return prev.filter(f => f.id !== fileId)
    })
  }

  const processFiles = () => {
    if (selectedFiles.length > 0) {
      navigate('/editor', { state: { files: selectedFiles } })
    }
  }

  const { getRootProps, getInputProps, isDragActive } = useDropzone({
    onDrop: handleFileUpload,
    accept: { 'image/*': ['.jpeg', '.jpg', '.png', '.gif', '.webp'] },
    multiple: true
  })

  return (
    <div className="min-h-screen bg-paper text-ink">
      <SEO
        title="Parallax - Free AI Tool to Put Text Behind Photos"
        description="Free AI tool to place text behind objects in photos. Remove background, add text behind people or products, and export high‑quality images—right in your browser."
      />

      {/* Nav */}
      <header className="sticky top-0 z-30 bg-paper-50/95 backdrop-blur-sm border-b-2 border-ink">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 h-16 sm:h-[68px] flex items-center justify-between">
          <BrandMark onClick={() => navigate('/')} />

          <nav className="hidden md:flex items-center gap-8">
            {NAV_LINKS.map((link) => (
              <button
                key={link.name}
                onClick={() => navigate(link.path)}
                className="font-mono text-xs uppercase tracking-[0.1em] text-ink-700 hover:text-rubylith-600 transition-colors"
              >
                {link.name}
              </button>
            ))}
            <button onClick={() => navigate('/editor')} className="btn-plate text-sm px-4 py-2">
              Open editor
            </button>
          </nav>

          <button
            onClick={() => setIsMobileMenuOpen((v) => !v)}
            className="md:hidden p-2 text-ink"
            aria-label={isMobileMenuOpen ? 'Close menu' : 'Open menu'}
          >
            {isMobileMenuOpen ? <XMarkIcon className="w-6 h-6" /> : <Bars3Icon className="w-6 h-6" />}
          </button>
        </div>

        <AnimatePresence>
          {isMobileMenuOpen && (
            <motion.div
              initial={{ height: 0, opacity: 0 }}
              animate={{ height: 'auto', opacity: 1 }}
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
                  onClick={() => { navigate('/editor'); setIsMobileMenuOpen(false) }}
                  className="btn-stamp mt-3 w-full"
                >
                  Open editor
                </button>
              </div>
            </motion.div>
          )}
        </AnimatePresence>
      </header>

      {/* Hero */}
      <section className="px-4 sm:px-6 py-12 sm:py-16">
        <div className="max-w-7xl mx-auto grid lg:grid-cols-2 gap-12 lg:gap-16 items-start">
          <div className="animate-rise">
            <div className="flex flex-wrap gap-x-7 gap-y-2 mb-8">
              <span className="reg-tag"><span className="text-rubylith-600 font-bold">⊕</span> Free</span>
              <span className="reg-tag"><span className="text-rubylith-600 font-bold">⊕</span> No signup</span>
              <span className="reg-tag"><span className="text-rubylith-600 font-bold">⊕</span> In your browser</span>
            </div>

            <h1 className="font-display font-semibold text-[clamp(2.5rem,7vw,4.5rem)] leading-[1.05] tracking-tight text-ink">
              Put your text{' '}
              <span className="inline-block bg-rubylith-500 text-paper-50 px-2 -rotate-1">behind</span>{' '}
              the photo.
            </h1>

            <p className="mt-6 text-lg text-ink-500 max-w-md leading-relaxed">
              Cut your subject out with AI, then stack text, shapes, or logos behind it —
              like a hand-cut print mask, done in seconds, right in your browser.
            </p>

            <div className="mt-8 flex flex-col sm:flex-row gap-3">
              <button onClick={() => navigate('/editor')} className="btn-stamp text-base px-7 py-3.5 group">
                <span>Try it now</span>
                <ArrowRightIcon className="w-4 h-4 transition-transform duration-150 group-hover:translate-x-1" />
              </button>
              <button onClick={() => navigate('/gallery')} className="btn-plate text-base px-7 py-3.5">
                View gallery
              </button>
            </div>
          </div>

          {/* Light-table upload card */}
          <div className="animate-stamp [animation-delay:150ms]">
            <div className="relative card-plate p-5 sm:p-6 max-w-md w-full mx-auto">
              <CropMarks />
              <div className="flex items-center justify-between mb-4">
                <span className="reg-tag">Mask 01</span>
                <span className="reg-tag">{selectedFiles.length || 0} file{selectedFiles.length === 1 ? '' : 's'}</span>
              </div>

              <div
                {...getRootProps()}
                className={`relative cursor-pointer border-2 border-dashed transition-colors ${
                  isDragActive ? 'border-rubylith-500 bg-rubylith-50' : 'border-ink/30 hover:border-ink'
                } ${selectedFiles.length > 0 ? 'h-40' : 'aspect-[4/3]'}`}
              >
                <input {...getInputProps()} />
                {selectedFiles.length === 0 ? (
                  <div className="h-full flex flex-col items-center justify-center gap-3 p-6 text-center">
                    <ArrowUpTrayIcon className="w-7 h-7 text-ink-500" />
                    <div>
                      <p className="font-sans font-semibold text-ink">
                        {isDragActive ? 'Drop it here' : 'Drop a photo, or click'}
                      </p>
                      <p className="font-mono text-[11px] uppercase tracking-[0.1em] text-ink-500 mt-1">
                        JPG · PNG · WEBP
                      </p>
                    </div>
                  </div>
                ) : (
                  <div className="h-full overflow-y-auto p-2 space-y-1.5">
                    {selectedFiles.map((file) => (
                      <div key={file.id} className="flex items-center gap-3 bg-paper-100 border border-ink/20 px-2.5 py-2">
                        <img src={file.preview} alt={file.name} className="w-9 h-9 object-cover border border-ink/20 flex-shrink-0" />
                        <span className="font-mono text-xs text-ink-700 truncate flex-1">{file.name}</span>
                        <button
                          onClick={(e) => { e.stopPropagation(); removeFile(file.id) }}
                          className="p-1 text-ink-500 hover:text-rubylith-600 flex-shrink-0"
                          aria-label={`Remove ${file.name}`}
                        >
                          <XMarkIcon className="w-4 h-4" />
                        </button>
                      </div>
                    ))}
                  </div>
                )}
              </div>

              <button
                onClick={processFiles}
                disabled={selectedFiles.length === 0}
                className={`w-full mt-4 py-3.5 font-sans font-semibold flex items-center justify-center gap-2 border-2 border-ink transition-all duration-150 ${
                  selectedFiles.length > 0
                    ? 'bg-rubylith-500 text-paper-50 shadow-plate hover:-translate-x-0.5 hover:-translate-y-0.5 hover:shadow-plate-lg active:translate-x-0 active:translate-y-0 active:shadow-plate-sm'
                    : 'bg-paper-200 text-ink-300 border-ink/20 cursor-not-allowed'
                }`}
              >
                <span>Start creating</span>
                <ArrowRightIcon className="w-4 h-4" />
              </button>
            </div>
          </div>
        </div>
      </section>

      {/* Process */}
      <section className="px-4 sm:px-6 py-16 sm:py-20 bg-paper-100 border-y-2 border-ink">
        <div className="max-w-7xl mx-auto">
          <h2 className="font-display text-3xl sm:text-4xl font-semibold text-ink tracking-tight mb-10 sm:mb-14 max-w-lg">
            Four steps, no learning curve.
          </h2>
          <div className="grid sm:grid-cols-2 lg:grid-cols-4 gap-px bg-ink border-2 border-ink">
            {STEPS.map((step) => (
              <div key={step.tag} className="bg-paper-50 p-6 flex flex-col gap-3">
                <span className="reg-tag text-rubylith-600">{step.tag}</span>
                <h3 className="font-display text-xl font-semibold text-ink">{step.title}</h3>
                <p className="text-sm text-ink-500 leading-relaxed">{step.copy}</p>
              </div>
            ))}
          </div>
        </div>
      </section>

      <ShowcaseGallery />

      <Footer />
    </div>
  )
}

export default LandingPage
