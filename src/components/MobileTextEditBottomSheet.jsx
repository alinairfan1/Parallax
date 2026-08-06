import { useState, useEffect, useRef } from 'react'
import { motion } from 'framer-motion'
// No icons needed for simplified header

const MobileTextEditBottomSheet = ({ 
  selectedTextId, 
  textElement, 
  onUpdateText, 
  onDeleteText, 
  onClose,
  imageDimensions 
}) => {
  const [isDragging, setIsDragging] = useState(false)
  const [startY, setStartY] = useState(0)
  const [currentY, setCurrentY] = useState(0)
  const [isOpen, setIsOpen] = useState(false)
  const [hasMoved, setHasMoved] = useState(false)
  const [dragThreshold] = useState(10) // Minimum movement to start dragging
  const sheetRef = useRef(null)
  const rafMapRef = useRef({})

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

  // Show sheet when text is selected, close when no text selected
  useEffect(() => {
    if (selectedTextId && textElement) {
      setIsOpen(true)
    } else {
      setIsOpen(false)
    }
  }, [selectedTextId, textElement])

  // Handle click outside to close
  useEffect(() => {
    const handleClickOutside = (event) => {
      if (isOpen && sheetRef.current && !sheetRef.current.contains(event.target)) {
        onClose()
      }
    }

    if (isOpen) {
      // Add a small delay to prevent immediate closing when opening
      const timeoutId = setTimeout(() => {
        document.addEventListener('mousedown', handleClickOutside)
        document.addEventListener('touchstart', handleClickOutside, { passive: false })
      }, 100)

      return () => {
        clearTimeout(timeoutId)
        document.removeEventListener('mousedown', handleClickOutside)
        document.removeEventListener('touchstart', handleClickOutside)
      }
    }
  }, [isOpen, onClose])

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

  const handleTouchStart = (e) => {
    // Only handle single touch
    if (e.touches.length !== 1) return
    
    // Check if touch is on the drag handle area
    const target = e.target
    const isDragHandle = target.closest('[data-drag-handle]')
    
    if (!isDragHandle) {
      // Not on drag handle, don't interfere
      return
    }
    
    e.stopPropagation()
    // Don't prevent default on touch start to allow normal touch behavior
    setStartY(e.touches[0].clientY)
    setCurrentY(e.touches[0].clientY)
    setHasMoved(false)
  }

  const handleTouchMove = (e) => {
    // Only handle single touch
    if (e.touches.length !== 1) return
    
    // Check if touch is on the drag handle area
    const target = e.target
    const isDragHandle = target.closest('[data-drag-handle]')
    
    if (!isDragHandle) {
      // Not on drag handle, don't interfere
      return
    }
    
    const currentTouchY = e.touches[0].clientY
    const deltaY = Math.abs(currentTouchY - startY)
    
    // Only start dragging if moved enough and moving down
    if (!isDragging && deltaY > dragThreshold && currentTouchY > startY) {
      setIsDragging(true)
      setHasMoved(true)
      e.preventDefault()
      e.stopPropagation()
    }
    
    if (isDragging) {
      // Always prevent default to stop scrolling and refresh
      e.preventDefault()
      e.stopPropagation()
      setCurrentY(currentTouchY)
    }
  }

  const handleTouchEnd = (e) => {
    // Check if touch is on the drag handle area
    const target = e.target
    const isDragHandle = target.closest('[data-drag-handle]')
    
    if (!isDragHandle) {
      // Not on drag handle, don't interfere
      return
    }
    
    if (!isDragging && !hasMoved) {
      // Just a tap, don't do anything
      return
    }
    
    if (isDragging) {
      e.preventDefault()
      e.stopPropagation()
      setIsDragging(false)
      
      const deltaY = currentY - startY
      const threshold = 100 // pixels to close sheet
      
      if (deltaY > threshold) {
        // Close sheet if dragged down enough
        onClose()
      } else {
        // Snap back to original position
        setCurrentY(startY)
      }
    }
    
    setHasMoved(false)
  }

  const handleMouseDown = (e) => {
    // Only start a sheet-dismiss drag when the gesture begins on the drag
    // handle/header — otherwise any mousedown inside the sheet (sliders,
    // inputs, buttons) gets hijacked as a "drag to close" gesture instead of
    // reaching the control the user actually meant to interact with.
    if (!e.target.closest('[data-drag-handle]')) return
    e.stopPropagation()
    setIsDragging(true)
    setStartY(e.clientY)
    setCurrentY(e.clientY)
  }

  const handleMouseMove = (e) => {
    if (!isDragging) return
    e.preventDefault()
    e.stopPropagation()
    setCurrentY(e.clientY)
  }

  const handleMouseUp = (e) => {
    if (!isDragging) return
    e.stopPropagation()
    setIsDragging(false)
    
    const deltaY = currentY - startY
    const threshold = 100 // pixels to close sheet
    
    if (deltaY > threshold) {
      // Close sheet if dragged down enough
      onClose()
    } else {
      // Snap back to original position
      setCurrentY(startY)
    }
  }

  // Fixed max font size based on device
  const getMaxFontSize = () => {
    // Mobile: max 250px, Desktop: max 500px
    const isMobile = window.innerWidth < 768
    return isMobile ? 250 : 500
  }

  // Get canvas dimensions with fallbacks
  const getCanvasWidth = () => {
    return Math.max(0, imageDimensions?.width || 800)
  }

  const getCanvasHeight = () => {
    return Math.max(0, imageDimensions?.height || 600)
  }

  if (!isOpen || !textElement) return null

  const deltaY = isDragging ? currentY - startY : 0
  const translateY = Math.max(0, deltaY)

  return (
    <div className="fixed inset-0 z-50 pointer-events-none">
      <motion.div
        ref={sheetRef}
        initial={{ y: '100%' }}
        animate={{ y: isDragging ? `${translateY}px` : '0%' }}
        transition={{ type: 'spring', damping: 30, stiffness: 300 }}
        className="absolute bottom-0 left-0 right-0 bg-paper-50 border-t-2 border-ink shadow-plate-lg pointer-events-auto"
        style={{ maxHeight: '50vh' }}
        onMouseDown={handleMouseDown}
        onMouseMove={handleMouseMove}
        onMouseUp={handleMouseUp}
      >
        {/* Drag Handle */}
        <div
          data-drag-handle
          className="flex justify-center py-2 cursor-grab active:cursor-grabbing"
          style={{ touchAction: 'none' }}
          onTouchStart={handleTouchStart}
          onTouchMove={handleTouchMove}
          onTouchEnd={handleTouchEnd}
        >
          <div className="w-12 h-1 bg-ink/20"></div>
        </div>

        {/* Header */}
        <div
          data-drag-handle
          className="px-4 py-1 cursor-grab active:cursor-grabbing"
          style={{ touchAction: 'none' }}
          onTouchStart={handleTouchStart}
          onTouchMove={handleTouchMove}
          onTouchEnd={handleTouchEnd}
        >
          <h3 className="font-sans text-lg font-semibold text-ink text-center truncate">
            {textElement?.text || 'Edit Text'}
          </h3>
        </div>

        {/* Content */}
        <div 
          className="px-6 py-1 space-y-6 max-h-80 overflow-y-auto"
          style={{ touchAction: 'pan-y' }}
          onClick={(e) => e.stopPropagation()}
        >
          {/* Text Content */}
          <div>
            <label className="block text-sm font-medium text-ink-500 mb-2">Text Content</label>
            <input
              type="text"
              value={textElement.text || ''}
              onChange={(e) => onUpdateText && onUpdateText(textElement.id, { text: e.target.value })}
              placeholder="Enter your text..."
              className="w-full px-3 py-2 bg-paper-100 border border-ink/30 text-ink placeholder-ink-300 focus:border-rubylith-500 focus:ring-1 focus:ring-rubylith-500/30 transition-colors duration-150 text-sm"
            />
          </div>

          {/* Text Size */}
          <div>
            <label className="block text-sm font-medium text-ink-500 mb-3">
              Text Size: <span className="text-rubylith-600 font-semibold">{textElement.fontSize || 24}px</span>
            </label>
            <div className="flex gap-3 items-center">
              <input
                type="range"
                min="1"
                max={getMaxFontSize()}
                value={textElement.fontSize || 24}
                onChange={(e) => scheduleUpdateWithRAF(textElement.id, 'fontSize', parseInt(e.target.value))}
                className="flex-1 custom-slider"
              />
              <input
                type="number"
                min="1"
                max={getMaxFontSize()}
                value={textElement.fontSize || 24}
                onChange={(e) => onUpdateText && onUpdateText(textElement.id, { fontSize: parseInt(e.target.value) || 24 })}
                className="w-20 px-3 py-2 bg-paper-100 border border-ink/30 text-ink placeholder-ink-300 focus:border-rubylith-500 focus:ring-1 focus:ring-rubylith-500/30 transition-colors duration-150 text-center appearance-none text-sm"
              />
            </div>
          </div>

          {/* Font Family */}
          <div>
            <label className="block text-sm font-medium text-ink-500 mb-2">Font Family</label>
            <div className="relative">
              <select
                value={textElement.fontFamily || 'Inter'}
                onChange={(e) => onUpdateText && onUpdateText(textElement.id, { fontFamily: e.target.value })}
                className="w-full px-3 py-2 bg-paper-100 border border-ink/30 text-ink focus:border-rubylith-500 focus:ring-1 focus:ring-rubylith-500/30 transition-colors duration-150 appearance-none pr-8 text-sm"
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
          <div>
            <label className="block text-sm font-medium text-ink-500 mb-2">Text Color</label>
            <div className="flex gap-3">
              <input
                type="color"
                value={textElement.color || '#ffffff'}
                onChange={(e) => onUpdateText && onUpdateText(textElement.id, { color: e.target.value })}
                className="w-12 h-10 border border-ink/30 bg-paper-100 cursor-pointer hover:border-rubylith-500 transition-colors duration-150"
              />
              <div className="flex-1">
                <input
                  type="text"
                  value={textElement.color || '#ffffff'}
                  onChange={(e) => onUpdateText && onUpdateText(textElement.id, { color: e.target.value })}
                  placeholder="#ffffff"
                  className="w-full px-3 py-2 bg-paper-100 border border-ink/30 text-ink placeholder-ink-300 focus:border-rubylith-500 focus:ring-1 focus:ring-rubylith-500/30 transition-colors duration-150"
                />
              </div>
            </div>
          </div>


          {/* X Position */}
          <div>
            <label className="block text-sm font-medium text-ink-500 mb-3">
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
                type="number"
                value={textElement.x || 0}
                onChange={(e) => onUpdateText && onUpdateText(textElement.id, { x: parseInt(e.target.value) || 0 })}
                className="w-20 px-3 py-2 bg-paper-100 border border-ink/30 text-ink placeholder-ink-300 focus:border-rubylith-500 focus:ring-1 focus:ring-rubylith-500/30 transition-colors duration-150 text-center appearance-none"
              />
            </div>
          </div>

          {/* Y Position */}
          <div>
            <label className="block text-sm font-medium text-ink-500 mb-3">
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
                type="number"
                value={textElement.y || 0}
                onChange={(e) => onUpdateText && onUpdateText(textElement.id, { y: parseInt(e.target.value) || 0 })}
                className="w-20 px-3 py-2 bg-paper-100 border border-ink/30 text-ink placeholder-ink-300 focus:border-rubylith-500 focus:ring-1 focus:ring-rubylith-500/30 transition-colors duration-150 text-center appearance-none"
              />
            </div>
          </div>

          {/* Rotation */}
          <div>
            <label className="block text-sm font-medium text-ink-500 mb-3">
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
                type="number"
                min="-180"
                max="180"
                value={textElement.rotation || 0}
                onChange={(e) => onUpdateText && onUpdateText(textElement.id, { rotation: parseInt(e.target.value) || 0 })}
                className="w-20 px-3 py-2 bg-paper-100 border border-ink/30 text-ink placeholder-ink-300 focus:border-rubylith-500 focus:ring-1 focus:ring-rubylith-500/30 transition-colors duration-150 text-center appearance-none"
              />
            </div>
          </div>

          {/* Text Opacity */}
          <div>
            <label className="block text-sm font-medium text-ink-500 mb-3">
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
                type="number"
                min="0"
                max="100"
                value={Math.round((textElement.opacity || 1) * 100)}
                onChange={(e) => onUpdateText && onUpdateText(textElement.id, { opacity: parseInt(e.target.value) / 100 })}
                className="w-20 px-3 py-2 bg-paper-100 border border-ink/30 text-ink placeholder-ink-300 focus:border-rubylith-500 focus:ring-1 focus:ring-rubylith-500/30 transition-colors duration-150 text-center appearance-none"
              />
            </div>
          </div>

          {/* Font Weight */}
          <div>
            <label className="block text-sm font-medium text-ink-500 mb-2">Font Weight</label>
            <div className="relative">
              <select
                value={textElement.fontWeight || '400'}
                onChange={(e) => onUpdateText && onUpdateText(textElement.id, { fontWeight: e.target.value })}
                className="w-full px-3 py-2 bg-paper-100 border border-ink/30 text-ink focus:border-rubylith-500 focus:ring-1 focus:ring-rubylith-500/30 transition-colors duration-150 appearance-none pr-8"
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
          <div>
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
                  className={`inline-block h-5 w-5 transform rounded-full bg-paper-50 transition-transform duration-200 ease-in-out ${
                    textElement.shadow?.enabled ? 'translate-x-6' : 'translate-x-1'
                  }`}
                />
              </button>
            </div>

            {textElement.shadow?.enabled && (
              <div className="space-y-4">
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
                      className="w-12 h-10 border border-ink/30 bg-paper-100 cursor-pointer hover:border-rubylith-500 transition-colors duration-150"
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
                        className="w-full px-3 py-2 bg-paper-100 border border-ink/30 text-ink placeholder-ink-300 focus:border-rubylith-500 focus:ring-1 focus:ring-rubylith-500/30 transition-colors duration-150"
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
                      className="w-20 px-3 py-2 bg-paper-100 border border-ink/30 text-ink placeholder-ink-300 focus:border-rubylith-500 focus:ring-1 focus:ring-rubylith-500/30 transition-colors duration-150 text-center appearance-none"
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
                      className="w-20 px-3 py-2 bg-paper-100 border border-ink/30 text-ink placeholder-ink-300 focus:border-rubylith-500 focus:ring-1 focus:ring-rubylith-500/30 transition-colors duration-150 text-center appearance-none"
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
                      className="w-20 px-3 py-2 bg-paper-100 border border-ink/30 text-ink placeholder-ink-300 focus:border-rubylith-500 focus:ring-1 focus:ring-rubylith-500/30 transition-colors duration-150 text-center appearance-none"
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
              </div>
            )}
          </div>

          {/* Text Outline */}
          <div>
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
                  className={`inline-block h-5 w-5 transform rounded-full bg-paper-50 transition-transform duration-200 ease-in-out ${
                    textElement.outline?.enabled ? 'translate-x-6' : 'translate-x-1'
                  }`}
                />
              </button>
            </div>

            {textElement.outline?.enabled && (
              <div className="space-y-4">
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
                      className="w-12 h-10 border border-ink/30 bg-paper-100 cursor-pointer hover:border-rubylith-500 transition-colors duration-150"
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
                        className="w-full px-3 py-2 bg-paper-100 border border-ink/30 text-ink placeholder-ink-300 focus:border-rubylith-500 focus:ring-1 focus:ring-rubylith-500/30 transition-colors duration-150"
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
                      className="w-16 px-3 py-2 bg-paper-100 border border-ink/30 text-ink placeholder-ink-300 focus:border-rubylith-500 focus:ring-1 focus:ring-rubylith-500/30 transition-colors duration-150 text-center appearance-none"
                    />
                  </div>
                </div>
              </div>
            )}
          </div>

          {/* Text Background */}
          <div>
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
                  className={`inline-block h-5 w-5 transform rounded-full bg-paper-50 transition-transform duration-200 ease-in-out ${
                    textElement.background?.enabled ? 'translate-x-6' : 'translate-x-1'
                  }`}
                />
              </button>
            </div>

            {textElement.background?.enabled && (
              <div className="space-y-4">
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
                      className="w-12 h-10 border border-ink/30 bg-paper-100 cursor-pointer hover:border-rubylith-500 transition-colors duration-150"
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
                        className="w-full px-3 py-2 bg-paper-100 border border-ink/30 text-ink placeholder-ink-300 focus:border-rubylith-500 focus:ring-1 focus:ring-rubylith-500/30 transition-colors duration-150"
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
                      className="w-20 px-3 py-2 bg-paper-100 border border-ink/30 text-ink placeholder-ink-300 focus:border-rubylith-500 focus:ring-1 focus:ring-rubylith-500/30 transition-colors duration-150 text-center appearance-none"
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
                      className="w-20 px-3 py-2 bg-paper-100 border border-ink/30 text-ink placeholder-ink-300 focus:border-rubylith-500 focus:ring-1 focus:ring-rubylith-500/30 transition-colors duration-150 text-center appearance-none"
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
                      className="w-20 px-3 py-2 bg-paper-100 border border-ink/30 text-ink placeholder-ink-300 focus:border-rubylith-500 focus:ring-1 focus:ring-rubylith-500/30 transition-colors duration-150 text-center appearance-none"
                    />
                  </div>
                </div>
              </div>
            )}
          </div>
        </div>
      </motion.div>
    </div>
  )
}

export default MobileTextEditBottomSheet
