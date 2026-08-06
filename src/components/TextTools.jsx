import { useState, useEffect, useRef } from 'react'
import { motion, AnimatePresence } from 'framer-motion'
import {
  TrashIcon,
  PlusIcon,
  DocumentTextIcon
} from '@heroicons/react/24/outline'

const TextTools = ({ selectedTextId, textElements, onUpdateText, onDeleteText, onSelectText, onAddText, imageDimensions, isMobile = false, hasImage = false }) => {
  // Add custom styles to remove all arrows
  useEffect(() => {
    const style = document.createElement('style')
    style.textContent = `
      /* Remove all arrows from TextTools inputs */
      .text-tools-container input[type="number"]::-webkit-outer-spin-button,
      .text-tools-container input[type="number"]::-webkit-inner-spin-button {
        -webkit-appearance: none !important;
        margin: 0 !important;
        display: none !important;
      }
      
      .text-tools-container input[type="number"] {
        -moz-appearance: textfield !important;
      }
      
      .text-tools-container select {
        -webkit-appearance: none !important;
        -moz-appearance: none !important;
        appearance: none !important;
        background-image: none !important;
      }
      
      .text-tools-container input::-webkit-calendar-picker-indicator {
        display: none !important;
      }
      
      /* Rubylith slider thumb, square corners */
      .text-tools-container .custom-slider::-webkit-slider-thumb {
        background: #D22C0F !important;
        border-radius: 0 !important;
        box-shadow: none !important;
      }

      .text-tools-container .custom-slider::-moz-range-thumb {
        background: #D22C0F !important;
        border-radius: 0 !important;
        box-shadow: none !important;
      }
    `
    document.head.appendChild(style)
    
    return () => {
      document.head.removeChild(style)
    }
  }, [])
  const [isExpanded, setIsExpanded] = useState(textElements.length > 0)
  // Skip the enter animation when this panel mounts already populated (e.g. switching
  // back to a tab that has elements) — it's not new content appearing, just being
  // revealed again. A genuine empty-to-populated transition later still animates.
  const skipEnterAnimRef = useRef(textElements.length > 0)
  const rafMapRef = useRef({})
  
  // Find the selected text element
  const selectedText = textElements.find(text => text.id === selectedTextId)

  // Curated fonts (Google Fonts + system fonts)
  const fonts = [
    'Inter',
    'Poppins',
    'Montserrat',
    'Roboto',
    'Lato',
    'Open Sans',
    'Source Sans 3',
    'DM Sans',
    'Outfit',
    'Manrope',
    'Urbanist',
    'Josefin Sans',
    'Rubik',
    'Kanit',
    'Quicksand',
    'Playfair Display',
    'Merriweather',
    'Libre Baskerville',
    'Dancing Script',
    'Pacifico',
    'Great Vibes',
    'Satisfy',
    'Times New Roman',
    'Arial',
    'Helvetica',
    'Georgia',
    'Verdana',
    'Oswald',
    'Bebas Neue',
    'Anton',
    'Fjalla One',
    'Barlow Condensed',
    'Righteous',
    'Rajdhani',
    'Titillium Web',
    'Orbitron'
  ]

  // Auto-expand when text is selected, collapse when no text is selected
  useEffect(() => {
    if (textElements.length > 0) {
      setIsExpanded(true)
    } else {
      setIsExpanded(false)
    }
  }, [textElements.length])

  // Cleanup any pending RAF callbacks on unmount
  useEffect(() => {
    return () => {
      try {
        const map = rafMapRef.current || {}
        Object.values(map).forEach(id => cancelAnimationFrame(id))
      } catch {}
    }
  }, [])

  const scheduleUpdateWithRAF = (textId, field, value) => {
    if (!onUpdateText) return
    const key = `${textId}:${field}`
    try {
      if (rafMapRef.current[key]) cancelAnimationFrame(rafMapRef.current[key])
    } catch {}
    rafMapRef.current[key] = requestAnimationFrame(() => {
      onUpdateText(textId, { [field]: value })
    })
  }

  // No separate dropdown; selected item expands inline

  const handleAddText = (retryCount = 0) => {
    if (onAddText) {
      // Fixed default font size based on device
      const defaultFontSize = isMobile ? 55 : 100

      // Use fallback dimensions
      const addWithFallbackDimensions = () => {
        const fallbackWidth = isMobile ? 400 : 800
        const fallbackHeight = isMobile ? 300 : 600
        const centerX = fallbackWidth / 2
        const centerY = fallbackHeight * 0.4

        onAddText({
          text: 'AMAZING!',
          x: centerX,
          y: centerY,
          fontSize: defaultFontSize,
          fontFamily: 'Times New Roman',
          fontWeight: '700',
          color: '#DD8225',
          textAlign: 'center',
          rotation: 0,
          opacity: 1,
          gradient: { enabled: false, colors: ['#a855f7', '#0ea5e9'] },
          shadow: { enabled: false, blur: 0, offsetX: 0, offsetY: 0, color: '#000000' }
        })
      }

      // If image dimensions are not available, wait a bit for them to be set
      if (!imageDimensions?.width || !imageDimensions?.height) {
        if (retryCount < 10) {
          setTimeout(() => {
            handleAddText(retryCount + 1)
          }, 100)
          return
        } else {
          addWithFallbackDimensions()
          return
        }
      }

      // Double-check that we have reasonable dimensions for the current device
      const expectedMaxWidth = isMobile ? 400 : 800
      if (imageDimensions.width > expectedMaxWidth) {
        if (retryCount < 10) {
          setTimeout(() => {
            handleAddText(retryCount + 1)
          }, 100)
          return
        } else {
          addWithFallbackDimensions()
          return
        }
      }

      // Use actual image dimensions - these should be the rendered dimensions, not the original
      const imageWidth = imageDimensions.width
      const imageHeight = imageDimensions.height
      
      // For mobile, we need to use the actual mobile canvas dimensions
      // The stored dimensions might be from desktop canvas
      let actualWidth = imageWidth
      let actualHeight = imageHeight
      
      if (isMobile) {
        // On mobile, the canvas is typically smaller, so we need to scale the coordinates
        // Check if these look like desktop dimensions on mobile
        if (imageWidth > 300) {
          // Scale down to mobile proportions
          const scale = 0.5 // Mobile canvas is roughly half the size
          actualWidth = imageWidth * scale
          actualHeight = imageHeight * scale
        }
      }
      
      // Calculate center position based on the ACTUAL rendered image size
      const centerX = actualWidth / 2
      const centerY = actualHeight * 0.4 // 40% from top
      
      
      
      onAddText({
        text: 'AMAZING!',
        x: centerX, // Perfect center of image horizontally
        y: centerY, // Position lower to be more on the object (40% from top)
        fontSize: defaultFontSize,
        fontFamily: 'Times New Roman',
        fontWeight: '700',
        color: '#DD8225',
        textAlign: 'center',
        rotation: 0,
        opacity: 1,
        gradient: { enabled: false, colors: ['#a855f7', '#0ea5e9'] },
        shadow: { enabled: false, blur: 0, offsetX: 0, offsetY: 0, color: '#000000' }
      })
    }
  }

  const handleDeleteText = (textId) => {
    if (onDeleteText) {
      onDeleteText(textId)
    }
  }

  const handleSelectText = (textId) => {
    if (onSelectText) {
      if (selectedTextId === textId) {
        // Toggle selection off on second click
        onSelectText(null)
      } else {
        onSelectText(textId)
      }
    }
  }

  const getTextPreview = (text) => {
    return text.length > 20 ? text.substring(0, 20) + '...' : text
  }

  // Fixed max font size based on device
  const getMaxFontSize = () => {
    // Mobile: max 250px, Desktop: max 500px
    return isMobile ? 250 : 500
  }

  // Get canvas dimensions with fallbacks
  const getCanvasWidth = () => {
    return Math.max(0, imageDimensions?.width || 800)
  }

  const getCanvasHeight = () => {
    return Math.max(0, imageDimensions?.height || 600)
  }

  return (
    <div className="h-full text-tools-container flex flex-col">
      <AnimatePresence>
        {!isExpanded ? (
          // Initial state - Only Add Text button
          <div className="text-center px-6 py-8">
            {/* Add Text Button */}
            <button
              onClick={hasImage ? handleAddText : undefined}
              disabled={!hasImage}
              className={`font-sans font-semibold py-3 px-6 transition-colors duration-150 w-full mb-8 border-2 ${
                hasImage
                  ? 'bg-rubylith-500 hover:bg-rubylith-600 text-paper-50 border-ink shadow-plate-sm cursor-pointer'
                  : 'bg-paper-200 text-ink-300 border-ink/20 cursor-not-allowed'
              }`}
            >
              <div className="flex items-center justify-center space-x-3">
                <PlusIcon className="w-6 h-6" />
                <span className="text-base font-semibold">Add Text</span>
              </div>
            </button>

            <div>
              <DocumentTextIcon className="w-12 h-12 mx-auto text-ink-300 mb-3" />
              <h3 className="font-sans text-lg font-semibold text-ink mb-2">Text Tools</h3>
              <p className="font-mono text-[11px] uppercase tracking-[0.1em] text-ink-500">
                {hasImage ? 'Add text to your image' : 'Add an image to use text tools'}
              </p>
            </div>
          </div>
        ) : (
          // Expanded state - Text list and single dropdown
          <motion.div
            key="expanded"
            initial={skipEnterAnimRef.current ? false : { opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            exit={{ opacity: 0, y: 20 }}
            transition={{ duration: 0.2 }}
            className="flex flex-col h-full px-6 py-6"
          >
            {/* Header */}
            <div className="flex items-center justify-between mb-4">
              <h3 className="font-sans text-base font-semibold text-ink">Text Elements</h3>
              <button
                onClick={handleAddText}
                className="bg-rubylith-500 hover:bg-rubylith-600 text-paper-50 p-2 border-2 border-ink transition-colors duration-150"
                title="Add New Text"
                aria-label="Add New Text"
              >
                <PlusIcon className="w-5 h-5" />
              </button>
            </div>

            {/* Divider Line */}
            <div className="border-b border-ink/15 mb-4"></div>

            {/* Text Elements List */}
            <div
              className="space-y-3 flex-1 min-h-0 overflow-y-auto pr-2 -mr-2"
              style={{ scrollbarGutter: 'stable' }}
            >
              {textElements.map((textElement, index) => {
                const isSelected = selectedTextId === textElement.id
                
                return (
                  <div
                    key={textElement.id}
                    className={`group relative p-3 transition-colors duration-150 cursor-pointer border-2 ${
                      isSelected
                        ? 'bg-rubylith-50 border-rubylith-500'
                        : 'bg-paper-100 hover:bg-paper-200 border-ink/15 hover:border-ink/30'
                    }`}
                    onClick={() => handleSelectText(textElement.id)}
                  >
                    <div className="flex items-center justify-between">
                      <div className="flex items-center space-x-3 flex-1 min-w-0">
                        <div className="flex-shrink-0 w-4 h-4 flex items-center justify-center">
                          {isSelected ? (
                            <div className="w-2.5 h-2.5 bg-rubylith-500"></div>
                          ) : (
                            <div className="w-2.5 h-2.5 bg-ink-300"></div>
                          )}
                        </div>

                        <div className="flex-1 min-w-0">
                          <div className="text-sm font-semibold text-ink truncate mb-1">
                            {getTextPreview(textElement.text)}
                          </div>
                          <div className="font-mono text-[10px] uppercase tracking-[0.06em] text-ink-500 flex items-center space-x-2">
                            <span className="px-1.5 py-0.5 bg-paper-200">
                              {textElement.fontFamily}
                            </span>
                            <span className="px-1.5 py-0.5 bg-paper-200">
                              {textElement.fontSize}px
                            </span>
                          </div>
                        </div>
                      </div>

                      <div className="flex items-center space-x-1">
                        <button
                          onClick={(e) => {
                            e.stopPropagation()
                            handleDeleteText(textElement.id)
                          }}
                          className="opacity-0 group-hover:opacity-100 transition-opacity duration-150 p-2 hover:bg-rubylith-50"
                          title="Delete Text"
                          aria-label="Delete Text"
                        >
                          <TrashIcon className="w-4 h-4 text-rubylith-600" />
                        </button>
                      </div>
                    </div>

                    {/* Inline editing panel for selected item - Hide on mobile */}
                    <AnimatePresence>
                      {isSelected && !isMobile && (
                        <motion.div
                          initial={{ opacity: 0, height: 0, y: 10 }}
                          animate={{ opacity: 1, height: 'auto', y: 0 }}
                          exit={{ opacity: 0, height: 0, y: -10 }}
                          transition={{ duration: 0.2 }}
                          className="mt-3 pt-3 border-t border-ink/15 space-y-4 flex flex-col"
                          onClick={(e) => e.stopPropagation()}
                        >
                          {/* Text Content */}
                          <div>
                            <label className="block text-xs sm:text-sm font-medium text-ink-500 mb-2">Text Content</label>
                            <input
                              type="text"
                              value={textElement.text || ''}
                              onChange={(e) => onUpdateText && onUpdateText(textElement.id, { text: e.target.value })}
                              placeholder="Enter your text..."
                              className="w-full px-2 sm:px-3 py-2 bg-paper-50 border border-ink/30 text-ink placeholder-ink-300 focus:border-rubylith-500 focus:ring-1 focus:ring-rubylith-500/30 transition-colors duration-150 text-sm"
                            />
                          </div>

                          {/* Font Family */}
                          <div className="order-2 lg:order-none">
                            <label className="block text-xs sm:text-sm font-medium text-ink-500 mb-2">Font Family</label>
                            <div className="relative">
                              <select
                                value={textElement.fontFamily || 'Inter'}
                                onChange={(e) => onUpdateText && onUpdateText(textElement.id, { fontFamily: e.target.value })}
                                className="w-full px-2 sm:px-3 py-2 bg-paper-50 border border-ink/30 text-ink focus:border-rubylith-500 focus:ring-1 focus:ring-rubylith-500/30 transition-colors duration-150 appearance-none pr-8 text-sm"
                              >
                                {fonts.map((fname) => (
                                  <option key={fname} value={fname} style={{ fontFamily: fname }}>{fname}</option>
                                ))}
                              </select>
                              <div className="absolute inset-y-0 right-0 flex items-center pr-3 pointer-events-none">
                                <svg className="w-4 h-4 text-ink-500" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                                  <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M19 9l-7 7-7-7" />
                                </svg>
                              </div>
                            </div>
                          </div>

                          {/* Text Color */}
                          <div className="order-3 lg:order-none">
                            <label className="block text-sm font-medium text-ink-500 mb-2">Text Color</label>
                            <div className="flex gap-3">
                              <input
                                type="color"
                                value={textElement.color || '#ffffff'}
                                onChange={(e) => onUpdateText && onUpdateText(textElement.id, { color: e.target.value })}
                                className="w-12 h-10 border border-ink/30 bg-paper-50 cursor-pointer hover:border-rubylith-500 transition-colors duration-150"
                              />
                              <div className="flex-1">
                                <input
                                  type="text"
                                  value={textElement.color || '#ffffff'}
                                  onChange={(e) => onUpdateText && onUpdateText(textElement.id, { color: e.target.value })}
                                  placeholder="#ffffff"
                                  className="w-full px-3 py-2 bg-paper-50 border border-ink/30 text-ink placeholder-ink-300 focus:border-rubylith-500 focus:ring-1 focus:ring-rubylith-500/30 transition-colors duration-150"
                                />
                              </div>
                            </div>
                          </div>

                          {/* Text Size */}
                          <div className="order-1 lg:order-none">
                            <label htmlFor={`fontSize-${textElement.id}`} className="block text-xs sm:text-sm font-medium text-ink-500 mb-2 sm:mb-3">
                              Text Size: <span className="text-rubylith-600 font-semibold">{textElement.fontSize || 24}px</span>
                            </label>
                            <div className="flex gap-2 sm:gap-3 items-center">
                              <input
                                type="range"
                                min="1"
                                max={getMaxFontSize()}
                                value={textElement.fontSize || 24}
                                onChange={(e) => scheduleUpdateWithRAF(textElement.id, 'fontSize', parseInt(e.target.value))}
                                className="flex-1 custom-slider"
                              />
                              <input
                                id={`fontSize-${textElement.id}`}
                                type="number"
                                min="1"
                                max={getMaxFontSize()}
                                value={textElement.fontSize || 24}
                                onChange={(e) => onUpdateText && onUpdateText(textElement.id, { fontSize: Math.max(1, Math.min(500, parseInt(e.target.value) || 24)) })}
                                className="w-16 sm:w-20 px-2 sm:px-3 py-2 bg-paper-50 border border-ink/30 text-ink placeholder-ink-300 focus:border-rubylith-500 focus:ring-1 focus:ring-rubylith-500/30 transition-colors duration-150 text-center appearance-none text-xs sm:text-sm"
                              />
                            </div>
                          </div>

                          {/* X Position */}
                          <div className="order-4 lg:order-none">
                            <label htmlFor={`x-${textElement.id}`} className="block text-sm font-medium text-ink-500 mb-3">
                              X Position: <span className="text-rubylith-600 font-semibold">{textElement.x || 0}px</span>
                            </label>
                            <div className="flex gap-3 items-center">
                              <input
                                type="range"
                                min="-500"
                                max={getCanvasWidth() + 500}
                                value={textElement.x || 0}
                                onChange={(e) => scheduleUpdateWithRAF(textElement.id, 'x', parseInt(e.target.value))}
                                className="flex-1 custom-slider"
                              />
                              <input
                                id={`x-${textElement.id}`}
                                type="number"
                                value={textElement.x || 0}
                                onChange={(e) => onUpdateText && onUpdateText(textElement.id, { x: parseInt(e.target.value) || 0 })}
                                className="w-16 px-3 py-2 bg-paper-50 border border-ink/30 text-ink placeholder-ink-300 focus:border-rubylith-500 focus:ring-1 focus:ring-rubylith-500/30 transition-colors duration-150 text-center appearance-none"
                              />
                            </div>
                          </div>

                          {/* Y Position */}
                          <div className="order-5 lg:order-none">
                            <label htmlFor={`y-${textElement.id}`} className="block text-sm font-medium text-ink-500 mb-3">
                              Y Position: <span className="text-rubylith-600 font-semibold">{textElement.y || 0}px</span>
                            </label>
                            <div className="flex gap-3 items-center">
                              <input
                                type="range"
                                min="-500"
                                max={getCanvasHeight() + 500}
                                value={textElement.y || 0}
                                onChange={(e) => scheduleUpdateWithRAF(textElement.id, 'y', parseInt(e.target.value))}
                                className="flex-1 custom-slider"
                              />
                              <input
                                id={`y-${textElement.id}`}
                                type="number"
                                value={textElement.y || 0}
                                onChange={(e) => onUpdateText && onUpdateText(textElement.id, { y: parseInt(e.target.value) || 0 })}
                                className="w-16 px-3 py-2 bg-paper-50 border border-ink/30 text-ink placeholder-ink-300 focus:border-rubylith-500 focus:ring-1 focus:ring-rubylith-500/30 transition-colors duration-150 text-center appearance-none"
                              />
                            </div>
                          </div>

                          {/* Rotation */}
                          <div className="order-6 lg:order-none">
                            <label htmlFor={`rotation-${textElement.id}`} className="block text-sm font-medium text-ink-500 mb-3">
                              Rotation: <span className="text-rubylith-600 font-semibold">{textElement.rotation || 0}°</span>
                            </label>
                            <div className="flex gap-3 items-center">
                              <input
                                type="range"
                                min="-180"
                                max="180"
                                value={textElement.rotation || 0}
                                onChange={(e) => scheduleUpdateWithRAF(textElement.id, 'rotation', parseInt(e.target.value))}
                                className="flex-1 custom-slider"
                              />
                              <input
                                id={`rotation-${textElement.id}`}
                                type="number"
                                min="-180"
                                max="180"
                                value={textElement.rotation || 0}
                                onChange={(e) => onUpdateText && onUpdateText(textElement.id, { rotation: parseInt(e.target.value) || 0 })}
                                className="w-16 px-3 py-2 bg-paper-50 border border-ink/30 text-ink placeholder-ink-300 focus:border-rubylith-500 focus:ring-1 focus:ring-rubylith-500/30 transition-colors duration-150 text-center appearance-none"
                              />
                            </div>
                          </div>

                          {/* Text Opacity */}
                          <div className="order-7 lg:order-none">
                            <label htmlFor={`opacity-${textElement.id}`} className="block text-sm font-medium text-ink-500 mb-3">
                              Opacity: <span className="text-rubylith-600 font-semibold">{Math.round((textElement.opacity || 1) * 100)}%</span>
                            </label>
                            <div className="flex gap-3 items-center">
                              <input
                                type="range"
                                min="0"
                                max="100"
                                value={Math.round((textElement.opacity || 1) * 100)}
                                onChange={(e) => scheduleUpdateWithRAF(textElement.id, 'opacity', parseInt(e.target.value) / 100)}
                                className="flex-1 custom-slider"
                              />
                              <input
                                id={`opacity-${textElement.id}`}
                                type="number"
                                min="0"
                                max="100"
                                value={Math.round((textElement.opacity || 1) * 100)}
                                onChange={(e) => onUpdateText && onUpdateText(textElement.id, { opacity: (parseInt(e.target.value) || 0) / 100 })}
                                className="w-16 px-3 py-2 bg-paper-50 border border-ink/30 text-ink placeholder-ink-300 focus:border-rubylith-500 focus:ring-1 focus:ring-rubylith-500/30 transition-colors duration-150 text-center appearance-none"
                              />
                            </div>
                          </div>

                          {/* Font Weight */}
                          <div className="order-8 lg:order-none">
                            <label className="block text-sm font-medium text-ink-500 mb-2">Font Weight</label>
                            <div className="relative">
                              <select
                                value={textElement.fontWeight || '400'}
                                onChange={(e) => onUpdateText && onUpdateText(textElement.id, { fontWeight: e.target.value })}
                                className="w-full px-3 py-2 bg-paper-50 border border-ink/30 text-ink focus:border-rubylith-500 focus:ring-1 focus:ring-rubylith-500/30 transition-colors duration-150 appearance-none pr-8"
                              >
                                <option value="400" style={{ fontFamily: 'Inter', fontWeight: '400' }}>Normal (400)</option>
                                <option value="600" style={{ fontFamily: 'Inter', fontWeight: '600' }}>Semi Bold (600)</option>
                                <option value="700" style={{ fontFamily: 'Inter', fontWeight: '700' }}>Bold (700)</option>
                              </select>
                              <div className="absolute inset-y-0 right-0 flex items-center pr-3 pointer-events-none">
                                <svg className="w-4 h-4 text-ink-500" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                                  <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M19 9l-7 7-7-7" />
                                </svg>
                              </div>
                            </div>
                          </div>

                          {/* Shadow Controls */}
                          <div className="order-9 lg:order-none">
                            <div className="flex items-center justify-between mb-3">
                              <label className="block text-sm font-medium text-ink-500">Text Shadow</label>
                              <button
                                onClick={() => {
                                  const currentShadow = textElement.shadow || { enabled: false, blur: 0, offsetX: 0, offsetY: 0, color: '#000000' }
                                  onUpdateText && onUpdateText(textElement.id, { 
                                    shadow: { ...currentShadow, enabled: !currentShadow.enabled }
                                  })
                                }}
                                className={`relative inline-flex h-7 w-12 items-center rounded-full transition-colors duration-200 ease-in-out focus:outline-none ${
                                  textElement.shadow?.enabled ? 'bg-rubylith-500' : 'bg-paper-300'
                                }`}
                              >
                                <span
                                  className={`inline-block h-5 w-5 transform rounded-full bg-white transition-transform duration-200 ease-in-out ${
                                    textElement.shadow?.enabled ? 'translate-x-6' : 'translate-x-1'
                                  }`}
                                />
                              </button>
                            </div>

                            <AnimatePresence>
                              {textElement.shadow?.enabled && (
                                <motion.div
                                  initial={{ opacity: 0, height: 0 }}
                                  animate={{ opacity: 1, height: 'auto' }}
                                  exit={{ opacity: 0, height: 0 }}
                                  transition={{ duration: 0.2 }}
                                  className="space-y-4"
                                >
                                  {/* Shadow Color */}
                                  <div>
                                    <label className="block text-sm font-medium text-ink-500 mb-2">Shadow Color</label>
                                    <div className="flex gap-3">
                                      <input
                                        type="color"
                                        value={textElement.shadow?.color || '#000000'}
                                        onChange={(e) => {
                                          const currentShadow = textElement.shadow || { enabled: true, blur: 0, offsetX: 0, offsetY: 0, color: '#000000' }
                                          onUpdateText && onUpdateText(textElement.id, { 
                                            shadow: { ...currentShadow, color: e.target.value }
                                          })
                                        }}
                                        className="w-12 h-10 border border-ink/30 bg-paper-50 cursor-pointer hover:border-rubylith-500 transition-colors duration-150"
                                      />
                                      <div className="flex-1">
                                        <input
                                          type="text"
                                          value={textElement.shadow?.color || '#000000'}
                                          onChange={(e) => {
                                            const currentShadow = textElement.shadow || { enabled: true, blur: 0, offsetX: 0, offsetY: 0, color: '#000000' }
                                            onUpdateText && onUpdateText(textElement.id, { 
                                              shadow: { ...currentShadow, color: e.target.value }
                                            })
                                          }}
                                          placeholder="#000000"
                                          className="w-full px-3 py-2 bg-paper-50 border border-ink/30 text-ink placeholder-ink-300 focus:border-rubylith-500 focus:ring-1 focus:ring-rubylith-500/30 transition-colors duration-150"
                                        />
                                      </div>
                                    </div>
                                
                                  </div>

                                  {/* Shadow Blur */}
                                  <div>
                                    <label className="block text-sm font-medium text-ink-500 mb-3">
                                      Blur: <span className="text-rubylith-600 font-semibold">{textElement.shadow?.blur || 0}px</span>
                                    </label>
                                    <div className="flex gap-3 items-center">
                                      <input
                                        type="range"
                                        min="0"
                                        max="50"
                                        value={textElement.shadow?.blur || 0}
                                        onChange={(e) => {
                                          const currentShadow = textElement.shadow || { enabled: true, blur: 0, offsetX: 0, offsetY: 0, color: '#000000' }
                                          onUpdateText && onUpdateText(textElement.id, { 
                                            shadow: { ...currentShadow, blur: parseInt(e.target.value) }
                                          })
                                        }}
                                        className="flex-1 custom-slider"
                                      />
                                      <input
                                        type="number"
                                        min="0"
                                        max="50"
                                        value={textElement.shadow?.blur || 0}
                                        onChange={(e) => {
                                          const currentShadow = textElement.shadow || { enabled: true, blur: 0, offsetX: 0, offsetY: 0, color: '#000000' }
                                          onUpdateText && onUpdateText(textElement.id, { 
                                            shadow: { ...currentShadow, blur: parseInt(e.target.value) || 0 }
                                          })
                                        }}
                                        className="w-16 px-3 py-2 bg-paper-50 border border-ink/30 text-ink placeholder-ink-300 focus:border-rubylith-500 focus:ring-1 focus:ring-rubylith-500/30 transition-colors duration-150 text-center appearance-none"
                                      />
                                    </div>
                                  </div>

                                  {/* Shadow Offset X */}
                                  <div>
                                    <label className="block text-sm font-medium text-ink-500 mb-3">
                                      Offset X: <span className="text-rubylith-600 font-semibold">{textElement.shadow?.offsetX || 0}px</span>
                                    </label>
                                    <div className="flex gap-3 items-center">
                                      <input
                                        type="range"
                                        min="-20"
                                        max="20"
                                        value={textElement.shadow?.offsetX || 0}
                                        onChange={(e) => {
                                          const currentShadow = textElement.shadow || { enabled: true, blur: 0, offsetX: 0, offsetY: 0, color: '#000000' }
                                          onUpdateText && onUpdateText(textElement.id, { 
                                            shadow: { ...currentShadow, offsetX: parseInt(e.target.value) }
                                          })
                                        }}
                                        className="flex-1 custom-slider"
                                      />
                                      <input
                                        type="number"
                                        min="-20"
                                        max="20"
                                        value={textElement.shadow?.offsetX || 0}
                                        onChange={(e) => {
                                          const currentShadow = textElement.shadow || { enabled: true, blur: 0, offsetX: 0, offsetY: 0, color: '#000000' }
                                          onUpdateText && onUpdateText(textElement.id, { 
                                            shadow: { ...currentShadow, offsetX: parseInt(e.target.value) || 0 }
                                          })
                                        }}
                                        className="w-16 px-3 py-2 bg-paper-50 border border-ink/30 text-ink placeholder-ink-300 focus:border-rubylith-500 focus:ring-1 focus:ring-rubylith-500/30 transition-colors duration-150 text-center appearance-none"
                                      />
                                    </div>
                                  </div>

                                  {/* Shadow Offset Y */}
                                  <div>
                                    <label className="block text-sm font-medium text-ink-500 mb-3">
                                      Offset Y: <span className="text-rubylith-600 font-semibold">{textElement.shadow?.offsetY || 0}px</span>
                                    </label>
                                    <div className="flex gap-3 items-center">
                                      <input
                                        type="range"
                                        min="-20"
                                        max="20"
                                        value={textElement.shadow?.offsetY || 0}
                                        onChange={(e) => {
                                          const currentShadow = textElement.shadow || { enabled: true, blur: 0, offsetX: 0, offsetY: 0, color: '#000000' }
                                          onUpdateText && onUpdateText(textElement.id, { 
                                            shadow: { ...currentShadow, offsetY: parseInt(e.target.value) }
                                          })
                                        }}
                                        className="flex-1 custom-slider"
                                      />
                                      <input
                                        type="number"
                                        min="-20"
                                        max="20"
                                        value={textElement.shadow?.offsetY || 0}
                                        onChange={(e) => {
                                          const currentShadow = textElement.shadow || { enabled: true, blur: 0, offsetX: 0, offsetY: 0, color: '#000000' }
                                          onUpdateText && onUpdateText(textElement.id, { 
                                            shadow: { ...currentShadow, offsetY: parseInt(e.target.value) || 0 }
                                          })
                                        }}
                                        className="w-16 px-3 py-2 bg-paper-50 border border-ink/30 text-ink placeholder-ink-300 focus:border-rubylith-500 focus:ring-1 focus:ring-rubylith-500/30 transition-colors duration-150 text-center appearance-none"
                                      />
                                    </div>
                                  </div>

                                  {/* Quick Shadow Presets */}
                                  <div>
                                    <label className="block text-sm font-medium text-ink-500 mb-2">Quick Presets</label>
                                    <div className="grid grid-cols-2 gap-2">
                                      <button
                                        onClick={() => {
                                          onUpdateText && onUpdateText(textElement.id, { 
                                            shadow: { enabled: true, blur: 2, offsetX: 1, offsetY: 1, color: '#000000' }
                                          })
                                        }}
                                        className="px-3 py-2 text-sm bg-paper-100 hover:bg-paper-200 text-ink border border-ink/20 transition-colors duration-150"
                                      >
                                        Subtle
                                      </button>
                                      <button
                                        onClick={() => {
                                          onUpdateText && onUpdateText(textElement.id, { 
                                            shadow: { enabled: true, blur: 8, offsetX: 3, offsetY: 3, color: '#000000' }
                                          })
                                        }}
                                        className="px-3 py-2 text-sm bg-paper-100 hover:bg-paper-200 text-ink border border-ink/20 transition-colors duration-150"
                                      >
                                        Strong
                                      </button>
                                      <button
                                        onClick={() => {
                                          onUpdateText && onUpdateText(textElement.id, { 
                                            shadow: { enabled: true, blur: 15, offsetX: 0, offsetY: 0, color: '#000000' }
                                          })
                                        }}
                                        className="px-3 py-2 text-sm bg-paper-100 hover:bg-paper-200 text-ink border border-ink/20 transition-colors duration-150"
                                      >
                                        Glow
                                      </button>
                                      <button
                                        onClick={() => {
                                          onUpdateText && onUpdateText(textElement.id, { 
                                            shadow: { enabled: true, blur: 5, offsetX: -2, offsetY: 2, color: '#000000' }
                                          })
                                        }}
                                        className="px-3 py-2 text-sm bg-paper-100 hover:bg-paper-200 text-ink border border-ink/20 transition-colors duration-150"
                                      >
                                        Drop
                                      </button>
                                    </div>
                                  </div>
                                </motion.div>
                              )}
                            </AnimatePresence>
                          </div>

                   
                          

                          {/* Text Outline */}
                          <div className="order-[10] lg:order-none mt-2">
                            <div className="flex items-center justify-between mb-3">
                              <label className="block text-sm font-medium text-ink-500">Text Outline</label>
                              <button
                                onClick={() => {
                                  const currentOutline = textElement.outline || { enabled: false, color: '#000000', width: 2 }
                                  onUpdateText && onUpdateText(textElement.id, {
                                    outline: { ...currentOutline, enabled: !currentOutline.enabled }
                                  })
                                }}
                                className={`relative inline-flex h-7 w-12 items-center rounded-full transition-colors duration-200 ease-in-out focus:outline-none ${
                                  textElement.outline?.enabled ? 'bg-rubylith-500' : 'bg-paper-300'
                                }`}
                              >
                                <span
                                  className={`inline-block h-5 w-5 transform rounded-full bg-white transition-transform duration-200 ease-in-out ${
                                    textElement.outline?.enabled ? 'translate-x-6' : 'translate-x-1'
                                  }`}
                                />
                              </button>
                            </div>

                            <AnimatePresence>
                              {textElement.outline?.enabled && (
                                <motion.div
                                  initial={{ opacity: 0, height: 0 }}
                                  animate={{ opacity: 1, height: 'auto' }}
                                  exit={{ opacity: 0, height: 0 }}
                                  transition={{ duration: 0.2 }}
                                  className="space-y-4"
                                >
                                  {/* Outline Color */}
                                  <div>
                                    <label className="block text-sm font-medium text-ink-500 mb-2">Outline Color</label>
                                    <div className="flex gap-3">
                                      <input
                                        type="color"
                                        value={textElement.outline?.color || '#000000'}
                                        onChange={(e) => {
                                          const currentOutline = textElement.outline || { enabled: true, color: '#000000', width: 2 }
                                          onUpdateText && onUpdateText(textElement.id, {
                                            outline: { ...currentOutline, color: e.target.value }
                                          })
                                        }}
                                        className="w-12 h-10 border border-ink/30 bg-paper-50 cursor-pointer hover:border-rubylith-500 transition-colors duration-150"
                                      />
                                      <div className="flex-1">
                                        <input
                                          type="text"
                                          value={textElement.outline?.color || '#000000'}
                                          onChange={(e) => {
                                            const currentOutline = textElement.outline || { enabled: true, color: '#000000', width: 2 }
                                            onUpdateText && onUpdateText(textElement.id, {
                                              outline: { ...currentOutline, color: e.target.value }
                                            })
                                          }}
                                          placeholder="#000000"
                                          className="w-full px-3 py-2 bg-paper-50 border border-ink/30 text-ink placeholder-ink-300 focus:border-rubylith-500 focus:ring-1 focus:ring-rubylith-500/30 transition-colors duration-150"
                                        />
                                      </div>
                                    </div>
                                  </div>

                                  {/* Outline Thickness */}
                                  <div>
                                    <label className="block text-sm font-medium text-ink-500 mb-3">
                                      Outline Thickness: <span className="text-rubylith-600 font-semibold">{textElement.outline?.width ?? 2}px</span>
                                    </label>
                                    <div className="flex gap-3 items-center">
                                      <input
                                        type="range"
                                        min="0"
                                        max="40"
                                        value={textElement.outline?.width ?? 2}
                                        onChange={(e) => {
                                          const currentOutline = textElement.outline || { enabled: true, color: textElement.color || '#000000', width: 2 }
                                          scheduleUpdateWithRAF(textElement.id, 'outline', { ...currentOutline, width: parseInt(e.target.value) })
                                        }}
                                        className="flex-1 custom-slider"
                                      />
                                      <input
                                        type="number"
                                        min="0"
                                        max="40"
                                        value={textElement.outline?.width ?? 2}
                                        onChange={(e) => {
                                          const currentOutline = textElement.outline || { enabled: true, color: textElement.color || '#000000', width: 2 }
                                          const v = parseInt(e.target.value)
                                          onUpdateText && onUpdateText(textElement.id, {
                                            outline: { ...currentOutline, width: Number.isNaN(v) ? 0 : v }
                                          })
                                        }}
                                        className="w-16 px-3 py-2 bg-paper-50 border border-ink/30 text-ink placeholder-ink-300 focus:border-rubylith-500 focus:ring-1 focus:ring-rubylith-500/30 transition-colors duration-150 text-center appearance-none"
                                      />
                                    </div>
                                  </div>
                                </motion.div>
                              )}
                            </AnimatePresence>
                          </div>

                          {/* Text Background */}
                          <div className="order-[11] lg:order-none mt-4">
                            <div className="flex items-center justify-between mb-3">
                              <label className="block text-sm font-medium text-ink-500">Text Background</label>
                              <button
                                onClick={() => {
                                  const currentBg = textElement.background || { enabled: false, color: '#000000', padX: 12, padY: 6, radius: 8 }
                                  onUpdateText && onUpdateText(textElement.id, {
                                    background: { ...currentBg, enabled: !currentBg.enabled }
                                  })
                                }}
                                className={`relative inline-flex h-7 w-12 items-center rounded-full transition-colors duration-200 ease-in-out focus:outline-none ${
                                  textElement.background?.enabled ? 'bg-rubylith-500' : 'bg-paper-300'
                                }`}
                              >
                                <span
                                  className={`inline-block h-5 w-5 transform rounded-full bg-white transition-transform duration-200 ease-in-out ${
                                    textElement.background?.enabled ? 'translate-x-6' : 'translate-x-1'
                                  }`}
                                />
                              </button>
                            </div>

                            <AnimatePresence>
                              {textElement.background?.enabled && (
                                <motion.div
                                  initial={{ opacity: 0, height: 0 }}
                                  animate={{ opacity: 1, height: 'auto' }}
                                  exit={{ opacity: 0, height: 0 }}
                                  transition={{ duration: 0.2 }}
                                  className="space-y-4"
                                >
                                  {/* Background Color */}
                                  <div>
                                    <label className="block text-sm font-medium text-ink-500 mb-2">Background Color</label>
                                    <div className="flex gap-3">
                                      <input
                                        type="color"
                                        value={textElement.background?.color || '#000000'}
                                        onChange={(e) => {
                                          const currentBg = textElement.background || { enabled: true, color: '#000000', padX: 12, padY: 6, radius: 8 }
                                          onUpdateText && onUpdateText(textElement.id, {
                                            background: { ...currentBg, color: e.target.value }
                                          })
                                        }}
                                        className="w-12 h-10 border border-ink/30 bg-paper-50 cursor-pointer hover:border-rubylith-500 transition-colors duration-150"
                                      />
                                      <div className="flex-1">
                                        <input
                                          type="text"
                                          value={textElement.background?.color || '#000000'}
                                          onChange={(e) => {
                                            const currentBg = textElement.background || { enabled: true, color: '#000000', padX: 12, padY: 6, radius: 8 }
                                            onUpdateText && onUpdateText(textElement.id, {
                                              background: { ...currentBg, color: e.target.value }
                                            })
                                          }}
                                          placeholder="#000000"
                                          className="w-full px-3 py-2 bg-paper-50 border border-ink/30 text-ink placeholder-ink-300 focus:border-rubylith-500 focus:ring-1 focus:ring-rubylith-500/30 transition-colors duration-150"
                                        />
                                      </div>
                                    </div>
                                  </div>

                                  {/* Width (Horizontal Padding) */}
                                  <div>
                                    <label className="block text-sm font-medium text-ink-500 mb-3">
                                      Width Padding: <span className="text-rubylith-600 font-semibold">{textElement.background?.padX ?? 12}px</span>
                                    </label>
                                    <div className="flex gap-3 items-center">
                                      <input
                                        type="range"
                                        min="-200"
                                        max="200"
                                        value={textElement.background?.padX ?? 12}
                                        onChange={(e) => {
                                          const currentBg = textElement.background || { enabled: true, color: '#000000', padX: 12, padY: 6, radius: 8 }
                                          scheduleUpdateWithRAF(textElement.id, 'background', { ...currentBg, padX: parseInt(e.target.value) })
                                        }}
                                        className="flex-1 custom-slider"
                                      />
                                      <input
                                        type="number"
                                        min="-200"
                                        max="200"
                                        value={textElement.background?.padX ?? 12}
                                        onChange={(e) => {
                                          const currentBg = textElement.background || { enabled: true, color: '#000000', padX: 12, padY: 6, radius: 8 }
                                          const v = parseInt(e.target.value)
                                          onUpdateText && onUpdateText(textElement.id, {
                                            background: { ...currentBg, padX: Number.isNaN(v) ? 0 : v }
                                          })
                                        }}
                                        className="w-20 px-3 py-2 bg-paper-50 border border-ink/30 text-ink placeholder-ink-300 focus:border-rubylith-500 focus:ring-1 focus:ring-rubylith-500/30 transition-colors duration-150 text-center appearance-none"
                                      />
                                    </div>
                                  </div>

                                  {/* Height (Vertical Padding) */}
                                  <div>
                                    <label className="block text-sm font-medium text-ink-500 mb-3">
                                      Height Padding: <span className="text-rubylith-600 font-semibold">{textElement.background?.padY ?? 6}px</span>
                                    </label>
                                    <div className="flex gap-3 items-center">
                                      <input
                                        type="range"
                                        min="-200"
                                        max="200"
                                        value={textElement.background?.padY ?? 6}
                                        onChange={(e) => {
                                          const currentBg = textElement.background || { enabled: true, color: '#000000', padX: 12, padY: 6, radius: 8 }
                                          scheduleUpdateWithRAF(textElement.id, 'background', { ...currentBg, padY: parseInt(e.target.value) })
                                        }}
                                        className="flex-1 custom-slider"
                                      />
                                      <input
                                        type="number"
                                        min="-200"
                                        max="200"
                                        value={textElement.background?.padY ?? 6}
                                        onChange={(e) => {
                                          const currentBg = textElement.background || { enabled: true, color: '#000000', padX: 12, padY: 6, radius: 8 }
                                          const v = parseInt(e.target.value)
                                          onUpdateText && onUpdateText(textElement.id, {
                                            background: { ...currentBg, padY: Number.isNaN(v) ? 0 : v }
                                          })
                                        }}
                                        className="w-20 px-3 py-2 bg-paper-50 border border-ink/30 text-ink placeholder-ink-300 focus:border-rubylith-500 focus:ring-1 focus:ring-rubylith-500/30 transition-colors duration-150 text-center appearance-none"
                                      />
                                    </div>
                                  </div>

                                  {/* Corner Radius */}
                                  <div>
                                    <label className="block text-sm font-medium text-ink-500 mb-3">
                                      Corner Radius: <span className="text-rubylith-600 font-semibold">{textElement.background?.radius ?? 8}px</span>
                                    </label>
                                    <div className="flex gap-3 items-center">
                                      <input
                                        type="range"
                                        min="0"
                                        max="200"
                                        value={textElement.background?.radius ?? 8}
                                        onChange={(e) => {
                                          const currentBg = textElement.background || { enabled: true, color: '#000000', padX: 12, padY: 6, radius: 8 }
                                          scheduleUpdateWithRAF(textElement.id, 'background', { ...currentBg, radius: parseInt(e.target.value) })
                                        }}
                                        className="flex-1 custom-slider"
                                      />
                                      <input
                                        type="number"
                                        min="0"
                                        max="200"
                                        value={textElement.background?.radius ?? 8}
                                        onChange={(e) => {
                                          const currentBg = textElement.background || { enabled: true, color: '#000000', padX: 12, padY: 6, radius: 8 }
                                          const v = parseInt(e.target.value)
                                          onUpdateText && onUpdateText(textElement.id, {
                                            background: { ...currentBg, radius: Number.isNaN(v) ? 0 : v }
                                          })
                                        }}
                                        className="w-20 px-3 py-2 bg-paper-50 border border-ink/30 text-ink placeholder-ink-300 focus:border-rubylith-500 focus:ring-1 focus:ring-rubylith-500/30 transition-colors duration-150 text-center appearance-none"
                                      />
                                    </div>
                                  </div>
                                </motion.div>
                              )}
                            </AnimatePresence>
                          </div>
                        </motion.div>
                      )}
                    </AnimatePresence>
                  </div>
                )
              })}
            </div>

            {/* Inline editors are rendered inside each selected list item */}
          </motion.div>
        )}
      </AnimatePresence>
    </div>
  )
}

export default TextTools