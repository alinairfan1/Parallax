import { useState, useRef, useEffect } from 'react'
import { motion, AnimatePresence } from 'framer-motion'
import { ArrowDownTrayIcon, ChevronDownIcon } from '@heroicons/react/24/outline'

const ExportDropdown = ({ onExport, isExporting, disabled, fullWidth = false }) => {
  const [isOpen, setIsOpen] = useState(false)
  const dropdownRef = useRef(null)

  const exportFormats = [
    { label: 'WEBP', value: 'webp', mimeType: 'image/webp', extension: '.webp' },
    { label: 'JPG', value: 'jpeg', mimeType: 'image/jpeg', extension: '.jpg' },
    { label: 'PNG', value: 'png', mimeType: 'image/png', extension: '.png' }
  ]

  const handleExport = (format) => {
    onExport(format)
    setIsOpen(false)
  }

  // Close dropdown when clicking outside
  useEffect(() => {
    const handleClickOutside = (event) => {
      if (dropdownRef.current && !dropdownRef.current.contains(event.target)) {
        setIsOpen(false)
      }
    }

    document.addEventListener('mousedown', handleClickOutside)
    return () => {
      document.removeEventListener('mousedown', handleClickOutside)
    }
  }, [])

  return (
    <div className="relative" ref={dropdownRef}>
      {/* Export Button */}
      <button
        onClick={() => setIsOpen(!isOpen)}
        disabled={disabled || isExporting}
        aria-haspopup="true"
        aria-expanded={isOpen}
        className={`btn-stamp text-sm px-5 py-2.5 ${fullWidth ? 'w-full' : ''}`}
      >
        {isExporting ? (
          <>
            <span className="w-4 h-4 border-2 border-paper-50 border-t-transparent rounded-full animate-spin" />
            <span>Downloading…</span>
          </>
        ) : (
          <>
            <ArrowDownTrayIcon className="w-4 h-4" />
            <span>Download</span>
            <ChevronDownIcon className={`w-4 h-4 transition-transform duration-150 ${isOpen ? 'rotate-180' : ''}`} />
          </>
        )}
      </button>

      {/* Dropdown Menu - opens upward */}
      <AnimatePresence>
        {isOpen && (
          <motion.div
            initial={{ opacity: 0, y: 6 }}
            animate={{ opacity: 1, y: 0 }}
            exit={{ opacity: 0, y: 6 }}
            transition={{ duration: 0.15 }}
            role="menu"
            className="absolute right-0 w-32 bg-paper-50 border-2 border-ink shadow-plate z-[9999] bottom-full mb-2"
          >
            {exportFormats.map((format) => (
              <button
                key={format.value}
                onClick={() => handleExport(format)}
                role="menuitem"
                className="w-full px-3 py-2 text-left hover:bg-paper-100 transition-colors duration-150 flex items-center justify-between"
              >
                <span className="font-sans text-sm font-semibold text-ink">{format.label}</span>
                <span className="font-mono text-[11px] text-ink-500">{format.extension}</span>
              </button>
            ))}
          </motion.div>
        )}
      </AnimatePresence>
    </div>
  )
}

export default ExportDropdown
