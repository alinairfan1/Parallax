import { useState, useCallback, useEffect, useRef } from 'react'
import { motion, AnimatePresence } from 'framer-motion'
import {
  PlusIcon,
  TrashIcon,
  EyeIcon,
  EyeSlashIcon,
  PhotoIcon
} from '@heroicons/react/24/outline'
import backgroundRemovalService from '../services/backgroundRemoval'

const LogoTools = ({
  selectedLogoId,
  logoElements,
  onUpdateLogo,
  onDeleteLogo,
  onSelectLogo,
  onAddLogo,
  imageDimensions,
  isMobile = false,
  hasImage = true
}) => {
  const [isExpanded, setIsExpanded] = useState(logoElements.length > 0)
  const [expandedLogoId, setExpandedLogoId] = useState(null)
  const [loadingLogos, setLoadingLogos] = useState(new Set())
  // Skip the enter animation when this panel mounts already populated (e.g. switching
  // back to a tab that has elements) — it's not new content appearing, just being
  // revealed again. A genuine empty-to-populated transition later still animates.
  const skipEnterAnimRef = useRef(logoElements.length > 0)
  const rafMapRef = useRef({})

  // Smooth update function using requestAnimationFrame
  const scheduleUpdateWithRAF = (logoId, field, value) => {
    if (!onUpdateLogo) return
    const key = `${logoId}:${field}`
    try {
      if (rafMapRef.current[key]) cancelAnimationFrame(rafMapRef.current[key])
    } catch {}
    rafMapRef.current[key] = requestAnimationFrame(() => {
      onUpdateLogo(logoId, { [field]: value })
    })
  }

  // Cleanup any pending RAF callbacks on unmount
  useEffect(() => {
    return () => {
      try {
        const map = rafMapRef.current || {}
        Object.values(map).forEach(id => cancelAnimationFrame(id))
      } catch {}
    }
  }, [])

  // Auto-expand when logos exist, collapse when no logos exist
  useEffect(() => {
    if (logoElements.length > 0) {
      setIsExpanded(true)
    } else {
      setIsExpanded(false)
      setExpandedLogoId(null)
    }
  }, [logoElements.length])

  // Auto-open/expand dropdown to follow the selected logo; collapse when deselected
  useEffect(() => {
    if (selectedLogoId) {
      setIsExpanded(true)
      setExpandedLogoId(selectedLogoId)
    } else if (expandedLogoId) {
      setExpandedLogoId(null)
    }
  }, [selectedLogoId, expandedLogoId])

  const handleAddLogo = useCallback(() => {
    if (!hasImage) return

    // Create file input for logo upload
    const input = document.createElement('input')
    input.type = 'file'
    input.accept = 'image/*'
    input.multiple = true
    input.onchange = (e) => {
      const files = Array.from(e.target.files)
      const maxFileSize = 10 * 1024 * 1024 // 10MB
      files.forEach(file => {
        if (file.size > maxFileSize) {
          alert(`"${file.name}" is too large. Please choose an image under 10MB.`)
          return
        }

        const reader = new FileReader()
        reader.onerror = () => {
          alert(`Failed to read "${file.name}". Please try again.`)
        }
        reader.onload = (event) => {
          const newLogo = {
            id: Date.now() + Math.random(),
            src: event.target.result,
            x: Math.floor(imageDimensions.width / 2),
            y: Math.floor(imageDimensions.height / 2),
            width: 200,
            height: 150,
            rotation: 0,
            opacity: 1,
            cornerRadius: 0,
            shadow: {
              enabled: false,
              blur: 10,
              offsetX: 0,
              offsetY: 0,
              color: '#000000'
            },
            visible: true,
            zIndex: Date.now(),
            removeBackground: false
          }
          onAddLogo(newLogo)
        }
        reader.readAsDataURL(file)
      })
    }
    input.click()
  }, [hasImage, imageDimensions, onAddLogo])

  const handleSelectLogo = useCallback((logoId) => {
    if (onSelectLogo) {
      if (selectedLogoId === logoId) {
        // Toggle selection off on second click
        onSelectLogo(null)
      } else {
        onSelectLogo(logoId)
      }
    }
  }, [onSelectLogo, selectedLogoId])

  const handleDeleteLogo = useCallback((logoId) => {
    onDeleteLogo(logoId)
  }, [onDeleteLogo])

  const handleToggleVisibility = useCallback((logoId, visible) => {
    onUpdateLogo(logoId, { visible })
  }, [onUpdateLogo])

  const handleRemoveBackground = useCallback(async (logoId) => {
    const logo = logoElements.find(l => l.id === logoId)
    if (!logo || !logo.src) return

    // Add to loading state
    setLoadingLogos(prev => new Set([...prev, logoId]))

    // Set a timeout to prevent stuck loading state
    const timeoutId = setTimeout(() => {
      setLoadingLogos(prev => {
        const newSet = new Set(prev)
        newSet.delete(logoId)
        return newSet
      })
      alert('Background removal timed out. Please try again.')
    }, 30000) // 30 second timeout

    try {
      // Create an image element from the logo src
      const img = new Image()
      img.crossOrigin = 'anonymous'
      
      await new Promise((resolve, reject) => {
        img.onload = resolve
        img.onerror = reject
        img.src = logo.src
      })

      // Call background removal service
      const processedImageDataUrl = await backgroundRemovalService.removeBackground(img)
      
      // Update logo with processed image, storing original if not already stored
      onUpdateLogo(logoId, { 
        src: processedImageDataUrl,
        removeBackground: true,
        originalSrc: logo.originalSrc || logo.src // Store original only if not already stored
      })

    } catch (error) {
      console.error('Background removal failed:', error)
      
      // Show user-friendly error message
      const errorMessage = error.message || 'Failed to remove background'
      alert(`Background removal failed: ${errorMessage}`)
      
      // Reset the removeBackground flag on error
      onUpdateLogo(logoId, { removeBackground: false })
    } finally {
      // Clear timeout
      clearTimeout(timeoutId)
      
      // Remove from loading state
      setLoadingLogos(prev => {
        const newSet = new Set(prev)
        newSet.delete(logoId)
        return newSet
      })
    }
  }, [logoElements, onUpdateLogo])

  const handleResetBackground = useCallback((logoId) => {
    const logo = logoElements.find(l => l.id === logoId)
    if (!logo) return

    // If we have an originalSrc, restore it, otherwise just set removeBackground to false
    if (logo.originalSrc) {
      onUpdateLogo(logoId, { 
        src: logo.originalSrc,
        removeBackground: false 
      })
    } else {
      onUpdateLogo(logoId, { removeBackground: false })
    }
  }, [logoElements, onUpdateLogo])

  return (
    <div className="h-full logo-tools-container flex flex-col">
      <AnimatePresence>
        {!isExpanded ? (
          // Initial state - Only Add Logo button
          <div className="text-center px-6 py-8">
            <button
              onClick={handleAddLogo}
              disabled={!hasImage}
              className={`font-sans font-semibold py-3 px-6 transition-colors duration-150 w-full mb-8 border-2 ${
                hasImage
                  ? 'bg-rubylith-500 hover:bg-rubylith-600 text-paper-50 border-ink shadow-plate-sm cursor-pointer'
                  : 'bg-paper-200 text-ink-300 border-ink/20 cursor-not-allowed'
              }`}
            >
              <div className="flex items-center justify-center space-x-3">
                <PlusIcon className="w-6 h-6" />
                <span className="text-base font-semibold">Add Image</span>
              </div>
            </button>

            <div className="mt-6">
              <PhotoIcon className="w-12 h-12 mx-auto text-ink-300 mb-3" />
              <h3 className="font-sans text-lg font-semibold text-ink mb-2">Logo Tools</h3>
              <p className="font-mono text-[11px] uppercase tracking-[0.1em] text-ink-500">
                {hasImage ? 'Place logos and images behind objects' : 'Add an image to use logo tools'}
              </p>
            </div>
          </div>
        ) : (
          // Expanded state - Logo list and editing panels
          <motion.div
            key="expanded"
            initial={skipEnterAnimRef.current ? false : { opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            exit={{ opacity: 0, y: 20 }}
            transition={{ duration: 0.2 }}
            className="flex flex-col h-full px-6 py-6"
          >
            {/* Header with Add Button */}
            <div className="flex items-center justify-between mb-4">
              <h3 className="font-sans text-base font-semibold text-ink">Logo/Image Layers</h3>
              <button
                onClick={handleAddLogo}
                disabled={!hasImage}
                className="bg-rubylith-500 hover:bg-rubylith-600 disabled:bg-paper-200 disabled:text-ink-300 disabled:cursor-not-allowed text-paper-50 p-2 border-2 border-ink transition-colors duration-150"
                title="Add New Logo/Image"
              >
                <PlusIcon className="w-5 h-5" />
              </button>
            </div>

            {/* Divider Line */}
            <div className="border-b border-ink/15 mb-4"></div>

            {/* Logo List */}
            <div className="space-y-3 flex-1 min-h-0 overflow-y-auto pr-2 -mr-2">
              {logoElements.map((logoElement, index) => {
                const isSelected = selectedLogoId === logoElement.id
                const isExpanded = expandedLogoId === logoElement.id

                return (
                  <div
                    key={logoElement.id}
                    className={`group relative p-3 transition-colors duration-150 cursor-pointer border-2 ${
                      isSelected
                        ? 'bg-rubylith-50 border-rubylith-500'
                        : 'bg-paper-100 hover:bg-paper-200 border-ink/15 hover:border-ink/30'
                    }`}
                    onClick={() => {
                      handleSelectLogo(logoElement.id)
                      // Toggle dropdown on click - open if closed, close if open
                      if (selectedLogoId === logoElement.id && isExpanded) {
                        // If clicking on the same selected logo and it's expanded, close it
                        setExpandedLogoId(null)
                      } else if (selectedLogoId === logoElement.id) {
                        // If clicking on the same selected logo but it's not expanded, open it
                        setExpandedLogoId(logoElement.id)
                      } else {
                        // If clicking on a different logo, open it
                        setExpandedLogoId(logoElement.id)
                      }
                    }}
                  >
                    <div className="flex items-center justify-between">
                      <div className="flex items-center space-x-3 flex-1 min-w-0">
                        {/* Thumbnail */}
                        <div className="w-12 h-12 border border-ink/20 overflow-hidden bg-paper-100 flex-shrink-0">
                          <img
                            src={logoElement.src}
                            alt="Logo"
                            className="w-full h-full object-cover"
                          />
                        </div>

                        {/* Logo Info */}
                        <div className="flex-1 min-w-0">
                          <div className="flex items-center space-x-2">
                            <div className="w-2.5 h-2.5 bg-rubylith-500"></div>
                            <span className="text-sm font-medium text-ink truncate">
                              Logo {index + 1}
                            </span>
                          </div>
                          <div className="font-mono text-[10px] uppercase tracking-[0.06em] text-ink-500 mt-1 flex items-center gap-2">
                            <span>{Math.round(logoElement.width)} × {Math.round(logoElement.height)}</span>
                            {logoElement.removeBackground && (
                              <div className="w-1.5 h-1.5 bg-rubylith-500" title="Background Removed"></div>
                            )}
                          </div>
                        </div>
                      </div>

                      <div className="flex items-center space-x-1">
                        {/* Visibility Toggle */}
                        <button
                          onClick={(e) => {
                            e.stopPropagation()
                            handleToggleVisibility(logoElement.id, !logoElement.visible)
                          }}
                          className="p-1.5 text-ink-500 hover:text-ink hover:bg-paper-200 transition-colors duration-150"
                          title={logoElement.visible ? "Hide" : "Show"}
                        >
                          {logoElement.visible ? (
                            <EyeIcon className="w-4 h-4" />
                          ) : (
                            <EyeSlashIcon className="w-4 h-4" />
                          )}
                        </button>

                        {/* Delete Button */}
                        <button
                          onClick={(e) => {
                            e.stopPropagation()
                            handleDeleteLogo(logoElement.id)
                          }}
                          className="p-1.5 text-rubylith-600 hover:bg-rubylith-50 transition-colors duration-150"
                          title="Delete"
                        >
                          <TrashIcon className="w-4 h-4" />
                        </button>
                      </div>
                    </div>

                    {/* Expanded editing panel */}
                    <AnimatePresence>
                      {isExpanded && (
                        <motion.div
                          initial={{ opacity: 0, height: 0 }}
                          animate={{ opacity: 1, height: 'auto' }}
                          exit={{ opacity: 0, height: 0 }}
                          transition={{ duration: 0.2 }}
                          className="mt-4 space-y-4"
                          onClick={(e) => e.stopPropagation()}
                          onMouseDown={(e) => e.stopPropagation()}
                        >
                          {/* In Front of Text */}
                          <div className="flex items-center justify-between">
                            <label className="text-sm font-medium text-ink-500">Show In Front of Text</label>
                            <button
                              onClick={() => onUpdateLogo(logoElement.id, { inFrontOfText: !logoElement.inFrontOfText })}
                              role="switch"
                              aria-checked={!!logoElement.inFrontOfText}
                              className={`relative inline-flex h-7 w-12 items-center rounded-full transition-colors duration-200 ease-in-out focus:outline-none ${
                                logoElement.inFrontOfText ? 'bg-rubylith-500' : 'bg-paper-300'
                              }`}
                            >
                              <span
                                className={`inline-block h-5 w-5 transform rounded-full bg-white transition-transform duration-200 ease-in-out ${
                                  logoElement.inFrontOfText ? 'translate-x-6' : 'translate-x-1'
                                }`}
                              />
                            </button>
                          </div>

                          {/* Background Options */}
                          <div className="space-y-3">
                            <h4 className="text-sm font-medium text-ink-500">Background Options</h4>
                            <div className="grid grid-cols-2 gap-2">
                              <button
                                onClick={(e) => {
                                  e.stopPropagation()
                                  handleRemoveBackground(logoElement.id)
                                }}
                                disabled={loadingLogos.has(logoElement.id)}
                                className={`px-3 py-2 text-sm border transition-colors duration-150 flex items-center justify-center gap-2 ${
                                  logoElement.removeBackground
                                    ? 'bg-rubylith-500 text-paper-50 border-ink'
                                    : 'bg-paper-100 text-ink-500 border-ink/20 hover:bg-paper-200'
                                } ${loadingLogos.has(logoElement.id) ? 'opacity-50 cursor-not-allowed' : ''}`}
                              >
                                {loadingLogos.has(logoElement.id) ? (
                                  <>
                                    <div className="w-4 h-4 border-2 border-paper-50 border-t-transparent rounded-full animate-spin"></div>
                                    Removing...
                                  </>
                                ) : (
                                  'Remove BG'
                                )}
                              </button>
                              <button
                                onClick={(e) => {
                                  e.stopPropagation()
                                  handleResetBackground(logoElement.id)
                                }}
                                className={`px-3 py-2 text-sm border transition-colors duration-150 ${
                                  !logoElement.removeBackground
                                    ? 'bg-rubylith-500 text-paper-50 border-ink'
                                    : 'bg-paper-100 text-ink-500 border-ink/20 hover:bg-paper-200'
                                }`}
                              >
                                Reset BG
                              </button>
                            </div>
                          </div>

                          {/* Transform Controls */}
                          <div className="space-y-3">
                            
                            {/* Position X */}
                            <div>
                              <label className="block text-sm font-medium text-ink-500 mb-3">
                                X Position: <span className="text-rubylith-600 font-semibold">{logoElement.x || 0}px</span>
                              </label>
                              <div className="flex gap-3 items-center">
                                <input
                                  type="range"
                                  min={-logoElement.width / 2}
                                  max={(imageDimensions?.width || 0) - logoElement.width / 2}
                                  value={logoElement.x || 0}
                                  onChange={(e) => scheduleUpdateWithRAF(logoElement.id, 'x', parseInt(e.target.value))}
                                  onClick={(e) => e.stopPropagation()}
                                  onMouseDown={(e) => e.stopPropagation()}
                                  className="flex-1 custom-slider"
                                />
                                <input
                                  type="number"
                                  min={-logoElement.width / 2}
                                  max={(imageDimensions?.width || 0) - logoElement.width / 2}
                                  value={logoElement.x || 0}
                                  onChange={(e) => onUpdateLogo(logoElement.id, { x: parseInt(e.target.value) || 0 })}
                                  onClick={(e) => e.stopPropagation()}
                                  onMouseDown={(e) => e.stopPropagation()}
                                  className="w-16 px-3 py-2 bg-paper-50 border border-ink/30 text-ink placeholder-ink-300 focus:border-rubylith-500 focus:ring-1 focus:ring-rubylith-500/30 transition-colors duration-150 text-center appearance-none"
                                />
                              </div>
                            </div>

                            {/* Position Y */}
                            <div>
                              <label className="block text-sm font-medium text-ink-500 mb-3">
                                Y Position: <span className="text-rubylith-600 font-semibold">{logoElement.y || 0}px</span>
                              </label>
                              <div className="flex gap-3 items-center">
                                <input
                                  type="range"
                                  min={-logoElement.height / 2}
                                  max={(imageDimensions?.height || 0) - logoElement.height / 2}
                                  value={logoElement.y || 0}
                                  onChange={(e) => scheduleUpdateWithRAF(logoElement.id, 'y', parseInt(e.target.value))}
                                  className="flex-1 custom-slider"
                                />
                                <input
                                  type="number"
                                  min={-logoElement.height / 2}
                                  max={(imageDimensions?.height || 0) - logoElement.height / 2}
                                  value={logoElement.y || 0}
                                  onChange={(e) => onUpdateLogo(logoElement.id, { y: parseInt(e.target.value) || 0 })}
                                  className="w-16 px-3 py-2 bg-paper-50 border border-ink/30 text-ink placeholder-ink-300 focus:border-rubylith-500 focus:ring-1 focus:ring-rubylith-500/30 transition-colors duration-150 text-center appearance-none"
                                />
                              </div>
                            </div>

                            {/* Width */}
                            <div>
                              <label className="block text-sm font-medium text-ink-500 mb-3">
                                Width: <span className="text-rubylith-600 font-semibold">{logoElement.width || 200}px</span>
                              </label>
                              <div className="flex gap-3 items-center">
                                <input
                                  type="range"
                                  min="10"
                                  max={imageDimensions?.width || 0}
                                  value={logoElement.width || 200}
                                  onChange={(e) => scheduleUpdateWithRAF(logoElement.id, 'width', parseInt(e.target.value))}
                                  className="flex-1 custom-slider"
                                />
                                <input
                                  type="number"
                                  min="10"
                                  max={imageDimensions?.width || 0}
                                  value={logoElement.width || 200}
                                  onChange={(e) => onUpdateLogo(logoElement.id, { width: parseInt(e.target.value) || 200 })}
                                  className="w-16 px-3 py-2 bg-paper-50 border border-ink/30 text-ink placeholder-ink-300 focus:border-rubylith-500 focus:ring-1 focus:ring-rubylith-500/30 transition-colors duration-150 text-center appearance-none"
                                />
                              </div>
                            </div>

                            {/* Height */}
                            <div>
                              <label className="block text-sm font-medium text-ink-500 mb-3">
                                Height: <span className="text-rubylith-600 font-semibold">{logoElement.height || 150}px</span>
                              </label>
                              <div className="flex gap-3 items-center">
                                <input
                                  type="range"
                                  min="10"
                                  max={imageDimensions?.height || 0}
                                  value={logoElement.height || 150}
                                  onChange={(e) => scheduleUpdateWithRAF(logoElement.id, 'height', parseInt(e.target.value))}
                                  className="flex-1 custom-slider"
                                />
                                <input
                                  type="number"
                                  min="10"
                                  max={imageDimensions?.height || 0}
                                  value={logoElement.height || 150}
                                  onChange={(e) => onUpdateLogo(logoElement.id, { height: parseInt(e.target.value) || 150 })}
                                  className="w-16 px-3 py-2 bg-paper-50 border border-ink/30 text-ink placeholder-ink-300 focus:border-rubylith-500 focus:ring-1 focus:ring-rubylith-500/30 transition-colors duration-150 text-center appearance-none"
                                />
                              </div>
                            </div>

                            {/* Rotation */}
                            <div>
                              <label className="block text-sm font-medium text-ink-500 mb-3">
                                Rotation: <span className="text-rubylith-600 font-semibold">{logoElement.rotation || 0}°</span>
                              </label>
                              <div className="flex gap-3 items-center">
                                <input
                                  type="range"
                                  min="0"
                                  max="360"
                                  value={logoElement.rotation || 0}
                                  onChange={(e) => scheduleUpdateWithRAF(logoElement.id, 'rotation', parseInt(e.target.value))}
                                  className="flex-1 custom-slider"
                                />
                                <input
                                  type="number"
                                  min="0"
                                  max="360"
                                  value={logoElement.rotation || 0}
                                  onChange={(e) => onUpdateLogo(logoElement.id, { rotation: parseInt(e.target.value) || 0 })}
                                  className="w-16 px-3 py-2 bg-paper-50 border border-ink/30 text-ink placeholder-ink-300 focus:border-rubylith-500 focus:ring-1 focus:ring-rubylith-500/30 transition-colors duration-150 text-center appearance-none"
                                />
                              </div>
                            </div>
                          </div>

                          {/* Style Controls */}
                          <div className="space-y-3">
                            
                            {/* Opacity */}
                            <div>
                              <label className="block text-sm font-medium text-ink-500 mb-3">
                                Opacity: <span className="text-rubylith-600 font-semibold">{Math.round((logoElement.opacity || 1) * 100)}%</span>
                              </label>
                              <div className="flex gap-3 items-center">
                                <input
                                  type="range"
                                  min="0"
                                  max="100"
                                  step="1"
                                  value={Math.round((logoElement.opacity || 1) * 100)}
                                  onChange={(e) => scheduleUpdateWithRAF(logoElement.id, 'opacity', parseInt(e.target.value) / 100)}
                                  className="flex-1 custom-slider"
                                />
                                <input
                                  type="number"
                                  min="0"
                                  max="100"
                                  value={Math.round((logoElement.opacity || 1) * 100)}
                                  onChange={(e) => onUpdateLogo(logoElement.id, { opacity: (parseInt(e.target.value) || 0) / 100 })}
                                  className="w-16 px-3 py-2 bg-paper-50 border border-ink/30 text-ink placeholder-ink-300 focus:border-rubylith-500 focus:ring-1 focus:ring-rubylith-500/30 transition-colors duration-150 text-center appearance-none"
                                />
                              </div>
                            </div>

                            

                            {/* Border */}
                            <div>
                              <label className="block text-sm font-medium text-ink-500 mb-3">
                                Border Width: <span className="text-rubylith-600 font-semibold">{logoElement.borderWidth || 0}px</span>
                              </label>
                              <div className="flex gap-3 items-center">
                                <input
                                  type="range"
                                  min="0"
                                  max="20"
                                  value={logoElement.borderWidth || 0}
                                  onChange={(e) => scheduleUpdateWithRAF(logoElement.id, 'borderWidth', parseInt(e.target.value))}
                                  className="flex-1 custom-slider"
                                />
                                <input
                                  type="number"
                                  min="0"
                                  max="20"
                                  value={logoElement.borderWidth || 0}
                                  onChange={(e) => onUpdateLogo(logoElement.id, { borderWidth: parseInt(e.target.value) || 0 })}
                                  className="w-16 px-3 py-2 bg-paper-50 border border-ink/30 text-ink placeholder-ink-300 focus:border-rubylith-500 focus:ring-1 focus:ring-rubylith-500/30 transition-colors duration-150 text-center appearance-none"
                                />
                              </div>
                            </div>

                            {/* Corner Radius */}
                            <div>
                              <label className="block text-sm font-medium text-ink-500 mb-3">
                                Corner Radius: <span className="text-rubylith-600 font-semibold">{logoElement.cornerRadius || 0}px</span>
                              </label>
                              <div className="flex gap-3 items-center">
                                <input
                                  type="range"
                                  min="0"
                                  max="50"
                                  value={logoElement.cornerRadius || 0}
                                  onChange={(e) => scheduleUpdateWithRAF(logoElement.id, 'cornerRadius', parseInt(e.target.value))}
                                  className="flex-1 custom-slider"
                                />
                                <input
                                  type="number"
                                  min="0"
                                  max="50"
                                  value={logoElement.cornerRadius || 0}
                                  onChange={(e) => onUpdateLogo(logoElement.id, { cornerRadius: parseInt(e.target.value) || 0 })}
                                  className="w-16 px-3 py-2 bg-paper-50 border border-ink/30 text-ink placeholder-ink-300 focus:border-rubylith-500 focus:ring-1 focus:ring-rubylith-500/30 transition-colors duration-150 text-center appearance-none"
                                />
                              </div>
                            </div>

                            {/* Shadow Controls - moved to end */}
                            <div className="space-y-3 mt-5">
                              <div className="flex items-center justify-between mb-3">
                                <label className="block text-sm font-medium text-ink-500">Logo Shadow</label>
                                <button
                                  onClick={() => {
                                    const currentShadow = logoElement.shadow || { enabled: false, blur: 0, offsetX: 0, offsetY: 0, color: '#000000' }
                                    onUpdateLogo(logoElement.id, { 
                                      shadow: { ...currentShadow, enabled: !currentShadow.enabled }
                                    })
                                  }}
                                  className={`relative inline-flex h-7 w-12 items-center rounded-full transition-colors duration-200 ease-in-out focus:outline-none ${
                                    logoElement.shadow?.enabled ? 'bg-rubylith-500' : 'bg-paper-300'
                                  }`}
                                >
                                  <span
                                    className={`inline-block h-5 w-5 transform rounded-full bg-white transition-transform duration-200 ease-in-out ${
                                      logoElement.shadow?.enabled ? 'translate-x-6' : 'translate-x-1'
                                    }`}
                                  />
                                </button>
                              </div>

                              <AnimatePresence>
                                {logoElement.shadow?.enabled && (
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
                                          value={logoElement.shadow?.color || '#000000'}
                                          onChange={(e) => {
                                            const currentShadow = logoElement.shadow || { enabled: true, blur: 0, offsetX: 0, offsetY: 0, color: '#000000' }
                                            onUpdateLogo(logoElement.id, { 
                                              shadow: { ...currentShadow, color: e.target.value }
                                            })
                                          }}
                                          className="w-12 h-10 border border-ink/30 bg-paper-50 cursor-pointer hover:border-rubylith-500 transition-colors duration-150"
                                        />
                                        <div className="flex-1">
                                          <input
                                            type="text"
                                            value={logoElement.shadow?.color || '#000000'}
                                            onChange={(e) => {
                                              const currentShadow = logoElement.shadow || { enabled: true, blur: 0, offsetX: 0, offsetY: 0, color: '#000000' }
                                              onUpdateLogo(logoElement.id, { 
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
                                        Blur: <span className="text-rubylith-600 font-semibold">{logoElement.shadow?.blur || 0}px</span>
                                      </label>
                                      <div className="flex gap-3 items-center">
                                        <input
                                          type="range"
                                          min="0"
                                          max="50"
                                          value={logoElement.shadow?.blur || 0}
                                          onChange={(e) => {
                                            const currentShadow = logoElement.shadow || { enabled: true, blur: 0, offsetX: 0, offsetY: 0, color: '#000000' }
                                            onUpdateLogo(logoElement.id, { 
                                              shadow: { ...currentShadow, blur: parseInt(e.target.value) }
                                            })
                                          }}
                                          className="flex-1 custom-slider"
                                        />
                                        <input
                                          type="number"
                                          min="0"
                                          max="50"
                                          value={logoElement.shadow?.blur || 0}
                                          onChange={(e) => {
                                            const currentShadow = logoElement.shadow || { enabled: true, blur: 0, offsetX: 0, offsetY: 0, color: '#000000' }
                                            onUpdateLogo(logoElement.id, { 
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
                                        Offset X: <span className="text-rubylith-600 font-semibold">{logoElement.shadow?.offsetX || 0}px</span>
                                      </label>
                                      <div className="flex gap-3 items-center">
                                        <input
                                          type="range"
                                          min="-20"
                                          max="20"
                                          value={logoElement.shadow?.offsetX || 0}
                                          onChange={(e) => {
                                            const currentShadow = logoElement.shadow || { enabled: true, blur: 0, offsetX: 0, offsetY: 0, color: '#000000' }
                                            onUpdateLogo(logoElement.id, { 
                                              shadow: { ...currentShadow, offsetX: parseInt(e.target.value) }
                                            })
                                          }}
                                          className="flex-1 custom-slider"
                                        />
                                        <input
                                          type="number"
                                          min="-20"
                                          max="20"
                                          value={logoElement.shadow?.offsetX || 0}
                                          onChange={(e) => {
                                            const currentShadow = logoElement.shadow || { enabled: true, blur: 0, offsetX: 0, offsetY: 0, color: '#000000' }
                                            onUpdateLogo(logoElement.id, { 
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
                                        Offset Y: <span className="text-rubylith-600 font-semibold">{logoElement.shadow?.offsetY || 0}px</span>
                                      </label>
                                      <div className="flex gap-3 items-center">
                                        <input
                                          type="range"
                                          min="-20"
                                          max="20"
                                          value={logoElement.shadow?.offsetY || 0}
                                          onChange={(e) => {
                                            const currentShadow = logoElement.shadow || { enabled: true, blur: 0, offsetX: 0, offsetY: 0, color: '#000000' }
                                            onUpdateLogo(logoElement.id, { 
                                              shadow: { ...currentShadow, offsetY: parseInt(e.target.value) }
                                            })
                                          }}
                                          className="flex-1 custom-slider"
                                        />
                                        <input
                                          type="number"
                                          min="-20"
                                          max="20"
                                          value={logoElement.shadow?.offsetY || 0}
                                          onChange={(e) => {
                                            const currentShadow = logoElement.shadow || { enabled: true, blur: 0, offsetX: 0, offsetY: 0, color: '#000000' }
                                            onUpdateLogo(logoElement.id, { 
                                              shadow: { ...currentShadow, offsetY: parseInt(e.target.value) || 0 }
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
                          </div>
                        </motion.div>
                      )}
                    </AnimatePresence>
                  </div>
                )
              })}
            </div>
          </motion.div>
        )}
      </AnimatePresence>
    </div>
  )
}

export default LogoTools
