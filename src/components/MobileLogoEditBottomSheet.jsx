import { useState, useRef, useEffect } from 'react'
import { motion, useDragControls, AnimatePresence } from 'framer-motion'
import {
  XMarkIcon,
  TrashIcon,
  EyeIcon,
  EyeSlashIcon
} from '@heroicons/react/24/outline'
import backgroundRemovalService from '../services/backgroundRemoval'

const MobileLogoEditBottomSheet = ({
  selectedLogoId,
  logoElement,
  onUpdateLogo,
  onDeleteLogo,
  onClose,
  imageDimensions
}) => {
  const [isDragging, setIsDragging] = useState(false)
  const [translateY, setTranslateY] = useState(0)
  const [isRemovingBg, setIsRemovingBg] = useState(false)
  const dragControls = useDragControls()
  const sheetRef = useRef(null)
  const rafMapRef = useRef({})

  useEffect(() => {
    if (selectedLogoId && logoElement) {
      setTranslateY(0)
    }
  }, [selectedLogoId, logoElement])

  useEffect(() => {
    return () => {
      try {
        const map = rafMapRef.current || {}
        Object.values(map).forEach(id => cancelAnimationFrame(id))
      } catch {}
    }
  }, [])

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

  const handleDragStart = () => {
    setIsDragging(true)
  }

  const handleDrag = (event, info) => {
    setTranslateY(info.point.y)
  }

  const handleDragEnd = (event, info) => {
    setIsDragging(false)
    if (info.point.y > 100) {
      onClose()
    } else {
      setTranslateY(0)
    }
  }

  if (!selectedLogoId || !logoElement) return null

  const updateShadow = (patch) => {
    const currentShadow = logoElement.shadow || { enabled: false, blur: 0, offsetX: 0, offsetY: 0, color: '#000000' }
    onUpdateLogo && onUpdateLogo(selectedLogoId, { shadow: { ...currentShadow, ...patch } })
  }

  const handleRemoveBackground = async () => {
    if (!logoElement.src || isRemovingBg) return
    setIsRemovingBg(true)
    const timeoutId = setTimeout(() => {
      setIsRemovingBg(false)
      alert('Background removal timed out. Please try again.')
    }, 30000)

    try {
      const img = new Image()
      img.crossOrigin = 'anonymous'
      await new Promise((resolve, reject) => {
        img.onload = resolve
        img.onerror = reject
        img.src = logoElement.src
      })

      const processedImageDataUrl = await backgroundRemovalService.removeBackground(img)

      onUpdateLogo && onUpdateLogo(selectedLogoId, {
        src: processedImageDataUrl,
        removeBackground: true,
        originalSrc: logoElement.originalSrc || logoElement.src
      })
    } catch (error) {
      console.error('Background removal failed:', error)
      const errorMessage = error.message || 'Failed to remove background'
      alert(`Background removal failed: ${errorMessage}`)
      onUpdateLogo && onUpdateLogo(selectedLogoId, { removeBackground: false })
    } finally {
      clearTimeout(timeoutId)
      setIsRemovingBg(false)
    }
  }

  const handleResetBackground = () => {
    if (logoElement.originalSrc) {
      onUpdateLogo && onUpdateLogo(selectedLogoId, {
        src: logoElement.originalSrc,
        removeBackground: false
      })
    } else {
      onUpdateLogo && onUpdateLogo(selectedLogoId, { removeBackground: false })
    }
  }

  return (
    <div className="fixed inset-0 z-50 pointer-events-none">
      <motion.div
        ref={sheetRef}
        drag="y"
        dragListener={false}
        dragControls={dragControls}
        dragConstraints={{ top: 0, bottom: 0 }}
        onDragStart={handleDragStart}
        onDrag={handleDrag}
        onDragEnd={handleDragEnd}
        initial={{ y: '100%' }}
        animate={{ y: isDragging ? `${translateY}px` : '0%' }}
        transition={{ type: 'spring', damping: 30, stiffness: 300 }}
        className="absolute bottom-0 left-0 right-0 bg-paper-50 border-t-2 border-ink shadow-plate-lg pointer-events-auto pb-safe"
        style={{ maxHeight: '50vh' }}
      >
        {/* Drag Handle */}
        <div className="flex justify-center py-2" onPointerDown={(e) => dragControls.start(e)}>
          <div className="w-12 h-1 bg-ink/20"></div>
        </div>

        {/* Header */}
        <div className="px-6 pb-2 border-b border-ink/15" onPointerDown={(e) => dragControls.start(e)}>
          <div className="flex items-center justify-between">
            <h3 className="font-sans text-lg font-semibold text-ink">Logo Settings</h3>
            <button
              onClick={onClose}
              className="p-2 hover:bg-paper-100 transition-colors duration-150"
            >
              <XMarkIcon className="w-5 h-5 text-ink-500" />
            </button>
          </div>
        </div>

        {/* Content */}
        <div className="px-6 py-3 space-y-5 max-h-[38vh] overflow-y-auto" style={{ touchAction: 'pan-y' }}>
          {/* Show In Front of Text */}
          <div className="flex items-center justify-between">
            <label className="text-sm font-medium text-ink-500">Show In Front of Text</label>
            <button
              onClick={() => onUpdateLogo && onUpdateLogo(selectedLogoId, { inFrontOfText: !logoElement.inFrontOfText })}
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
          <div>
            <label className="block text-sm font-medium text-ink-500 mb-3">Background Options</label>
            <div className="grid grid-cols-2 gap-2">
              <button
                onClick={handleRemoveBackground}
                disabled={isRemovingBg}
                className={`px-3 py-2 text-sm border transition-colors duration-150 flex items-center justify-center gap-2 ${
                  logoElement.removeBackground
                    ? 'bg-rubylith-500 text-paper-50 border-ink'
                    : 'bg-paper-100 text-ink-500 border-ink/20 hover:bg-paper-200'
                } ${isRemovingBg ? 'opacity-50 cursor-not-allowed' : ''}`}
              >
                {isRemovingBg ? (
                  <>
                    <div className="w-4 h-4 border-2 border-ink-500 border-t-transparent rounded-full animate-spin"></div>
                    Removing...
                  </>
                ) : (
                  'Remove BG'
                )}
              </button>
              <button
                onClick={handleResetBackground}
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

          {/* X Position */}
          <div>
            <label className="block text-sm font-medium text-ink-500 mb-3">
              X Position: <span className="text-rubylith-600 font-semibold">{Math.round(logoElement.x || 0)}px</span>
            </label>
            <div className="flex gap-3 items-center">
              <input
                type="range"
                min={-(logoElement.width || 200) / 2}
                max={(imageDimensions?.width || 0) - (logoElement.width || 200) / 2}
                value={logoElement.x || 0}
                onChange={(e) => scheduleUpdateWithRAF(selectedLogoId, 'x', parseInt(e.target.value))}
                className="flex-1 custom-slider"
              />
              <input
                type="number"
                value={Math.round(logoElement.x || 0)}
                onChange={(e) => onUpdateLogo && onUpdateLogo(selectedLogoId, { x: parseInt(e.target.value) || 0 })}
                className="w-20 px-3 py-2 bg-paper-100 border border-ink/30 text-ink placeholder-ink-300 focus:border-rubylith-500 focus:ring-1 focus:ring-rubylith-500/30 transition-colors duration-150 text-center appearance-none"
              />
            </div>
          </div>

          {/* Y Position */}
          <div>
            <label className="block text-sm font-medium text-ink-500 mb-3">
              Y Position: <span className="text-rubylith-600 font-semibold">{Math.round(logoElement.y || 0)}px</span>
            </label>
            <div className="flex gap-3 items-center">
              <input
                type="range"
                min={-(logoElement.height || 150) / 2}
                max={(imageDimensions?.height || 0) - (logoElement.height || 150) / 2}
                value={logoElement.y || 0}
                onChange={(e) => scheduleUpdateWithRAF(selectedLogoId, 'y', parseInt(e.target.value))}
                className="flex-1 custom-slider"
              />
              <input
                type="number"
                value={Math.round(logoElement.y || 0)}
                onChange={(e) => onUpdateLogo && onUpdateLogo(selectedLogoId, { y: parseInt(e.target.value) || 0 })}
                className="w-20 px-3 py-2 bg-paper-100 border border-ink/30 text-ink placeholder-ink-300 focus:border-rubylith-500 focus:ring-1 focus:ring-rubylith-500/30 transition-colors duration-150 text-center appearance-none"
              />
            </div>
          </div>

          {/* Width */}
          <div>
            <label className="block text-sm font-medium text-ink-500 mb-3">
              Width: <span className="text-rubylith-600 font-semibold">{Math.round(logoElement.width || 200)}px</span>
            </label>
            <div className="flex gap-3 items-center">
              <input
                type="range"
                min="10"
                max={imageDimensions?.width || 1000}
                value={logoElement.width || 200}
                onChange={(e) => scheduleUpdateWithRAF(selectedLogoId, 'width', parseInt(e.target.value))}
                className="flex-1 custom-slider"
              />
              <input
                type="number"
                min="10"
                value={Math.round(logoElement.width || 200)}
                onChange={(e) => onUpdateLogo && onUpdateLogo(selectedLogoId, { width: parseInt(e.target.value) || 200 })}
                className="w-20 px-3 py-2 bg-paper-100 border border-ink/30 text-ink placeholder-ink-300 focus:border-rubylith-500 focus:ring-1 focus:ring-rubylith-500/30 transition-colors duration-150 text-center appearance-none"
              />
            </div>
          </div>

          {/* Height */}
          <div>
            <label className="block text-sm font-medium text-ink-500 mb-3">
              Height: <span className="text-rubylith-600 font-semibold">{Math.round(logoElement.height || 150)}px</span>
            </label>
            <div className="flex gap-3 items-center">
              <input
                type="range"
                min="10"
                max={imageDimensions?.height || 1000}
                value={logoElement.height || 150}
                onChange={(e) => scheduleUpdateWithRAF(selectedLogoId, 'height', parseInt(e.target.value))}
                className="flex-1 custom-slider"
              />
              <input
                type="number"
                min="10"
                value={Math.round(logoElement.height || 150)}
                onChange={(e) => onUpdateLogo && onUpdateLogo(selectedLogoId, { height: parseInt(e.target.value) || 150 })}
                className="w-20 px-3 py-2 bg-paper-100 border border-ink/30 text-ink placeholder-ink-300 focus:border-rubylith-500 focus:ring-1 focus:ring-rubylith-500/30 transition-colors duration-150 text-center appearance-none"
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
                onChange={(e) => scheduleUpdateWithRAF(selectedLogoId, 'rotation', parseInt(e.target.value))}
                className="flex-1 custom-slider"
              />
              <input
                type="number"
                min="0"
                max="360"
                value={logoElement.rotation || 0}
                onChange={(e) => onUpdateLogo && onUpdateLogo(selectedLogoId, { rotation: parseInt(e.target.value) || 0 })}
                className="w-20 px-3 py-2 bg-paper-100 border border-ink/30 text-ink placeholder-ink-300 focus:border-rubylith-500 focus:ring-1 focus:ring-rubylith-500/30 transition-colors duration-150 text-center appearance-none"
              />
            </div>
          </div>

          {/* Opacity */}
          <div>
            <label className="block text-sm font-medium text-ink-500 mb-3">
              Opacity: <span className="text-rubylith-600 font-semibold">{Math.round((logoElement.opacity || 1) * 100)}%</span>
            </label>
            <div className="flex gap-3 items-center">
              <input
                type="range"
                min="0"
                max="1"
                step="0.01"
                value={logoElement.opacity || 1}
                onChange={(e) => scheduleUpdateWithRAF(selectedLogoId, 'opacity', parseFloat(e.target.value))}
                className="flex-1 custom-slider"
              />
              <input
                type="number"
                min="0"
                max="100"
                value={Math.round((logoElement.opacity || 1) * 100)}
                onChange={(e) => onUpdateLogo && onUpdateLogo(selectedLogoId, { opacity: (parseInt(e.target.value) || 0) / 100 })}
                className="w-20 px-3 py-2 bg-paper-100 border border-ink/30 text-ink placeholder-ink-300 focus:border-rubylith-500 focus:ring-1 focus:ring-rubylith-500/30 transition-colors duration-150 text-center appearance-none"
              />
            </div>
          </div>

          {/* Border Width */}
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
                onChange={(e) => scheduleUpdateWithRAF(selectedLogoId, 'borderWidth', parseInt(e.target.value))}
                className="flex-1 custom-slider"
              />
              <input
                type="number"
                min="0"
                max="20"
                value={logoElement.borderWidth || 0}
                onChange={(e) => onUpdateLogo && onUpdateLogo(selectedLogoId, { borderWidth: parseInt(e.target.value) || 0 })}
                className="w-20 px-3 py-2 bg-paper-100 border border-ink/30 text-ink placeholder-ink-300 focus:border-rubylith-500 focus:ring-1 focus:ring-rubylith-500/30 transition-colors duration-150 text-center appearance-none"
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
                onChange={(e) => scheduleUpdateWithRAF(selectedLogoId, 'cornerRadius', parseInt(e.target.value))}
                className="flex-1 custom-slider"
              />
              <input
                type="number"
                min="0"
                max="50"
                value={logoElement.cornerRadius || 0}
                onChange={(e) => onUpdateLogo && onUpdateLogo(selectedLogoId, { cornerRadius: parseInt(e.target.value) || 0 })}
                className="w-20 px-3 py-2 bg-paper-100 border border-ink/30 text-ink placeholder-ink-300 focus:border-rubylith-500 focus:ring-1 focus:ring-rubylith-500/30 transition-colors duration-150 text-center appearance-none"
              />
            </div>
          </div>

          {/* Shadow Controls */}
          <div className="space-y-3">
            <div className="flex items-center justify-between">
              <label className="text-sm font-medium text-ink-500">Logo Shadow</label>
              <button
                onClick={() => updateShadow({ enabled: !logoElement.shadow?.enabled })}
                role="switch"
                aria-checked={!!logoElement.shadow?.enabled}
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
                  <div>
                    <label className="block text-sm font-medium text-ink-500 mb-2">Shadow Color</label>
                    <div className="flex gap-3">
                      <input
                        type="color"
                        value={logoElement.shadow?.color || '#000000'}
                        onChange={(e) => updateShadow({ color: e.target.value })}
                        className="w-12 h-10 border border-ink/30 bg-paper-100 cursor-pointer hover:border-rubylith-500 transition-colors duration-150"
                      />
                      <div className="flex-1">
                        <input
                          type="text"
                          value={logoElement.shadow?.color || '#000000'}
                          onChange={(e) => updateShadow({ color: e.target.value })}
                          placeholder="#000000"
                          className="w-full px-3 py-2 bg-paper-100 border border-ink/30 text-ink placeholder-ink-300 focus:border-rubylith-500 focus:ring-1 focus:ring-rubylith-500/30 transition-colors duration-150"
                        />
                      </div>
                    </div>
                  </div>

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
                        onChange={(e) => updateShadow({ blur: parseInt(e.target.value) })}
                        className="flex-1 custom-slider"
                      />
                      <input
                        type="number"
                        min="0"
                        max="50"
                        value={logoElement.shadow?.blur || 0}
                        onChange={(e) => updateShadow({ blur: parseInt(e.target.value) || 0 })}
                        className="w-20 px-3 py-2 bg-paper-100 border border-ink/30 text-ink placeholder-ink-300 focus:border-rubylith-500 focus:ring-1 focus:ring-rubylith-500/30 transition-colors duration-150 text-center appearance-none"
                      />
                    </div>
                  </div>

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
                        onChange={(e) => updateShadow({ offsetX: parseInt(e.target.value) })}
                        className="flex-1 custom-slider"
                      />
                      <input
                        type="number"
                        min="-20"
                        max="20"
                        value={logoElement.shadow?.offsetX || 0}
                        onChange={(e) => updateShadow({ offsetX: parseInt(e.target.value) || 0 })}
                        className="w-20 px-3 py-2 bg-paper-100 border border-ink/30 text-ink placeholder-ink-300 focus:border-rubylith-500 focus:ring-1 focus:ring-rubylith-500/30 transition-colors duration-150 text-center appearance-none"
                      />
                    </div>
                  </div>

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
                        onChange={(e) => updateShadow({ offsetY: parseInt(e.target.value) })}
                        className="flex-1 custom-slider"
                      />
                      <input
                        type="number"
                        min="-20"
                        max="20"
                        value={logoElement.shadow?.offsetY || 0}
                        onChange={(e) => updateShadow({ offsetY: parseInt(e.target.value) || 0 })}
                        className="w-20 px-3 py-2 bg-paper-100 border border-ink/30 text-ink placeholder-ink-300 focus:border-rubylith-500 focus:ring-1 focus:ring-rubylith-500/30 transition-colors duration-150 text-center appearance-none"
                      />
                    </div>
                  </div>
                </motion.div>
              )}
            </AnimatePresence>
          </div>

          {/* Visibility Toggle */}
          <div className="flex items-center justify-between">
            <label className="text-sm font-medium text-ink-500">Visible</label>
            <button
              onClick={() => onUpdateLogo && onUpdateLogo(selectedLogoId, { visible: !logoElement.visible })}
              className={`flex items-center space-x-2 px-3 py-2 border transition-colors duration-150 ${
                logoElement.visible
                  ? 'bg-rubylith-50 text-rubylith-600 border-rubylith-500'
                  : 'bg-paper-100 text-ink-500 border-ink/20'
              }`}
            >
              {logoElement.visible ? (
                <EyeIcon className="w-4 h-4" />
              ) : (
                <EyeSlashIcon className="w-4 h-4" />
              )}
              <span className="text-sm">{logoElement.visible ? 'Visible' : 'Hidden'}</span>
            </button>
          </div>

          {/* Delete Button */}
          <div className="pt-4 border-t border-ink/15">
            <button
              onClick={() => {
                onDeleteLogo && onDeleteLogo(selectedLogoId)
                onClose()
              }}
              className="w-full flex items-center justify-center space-x-2 px-4 py-3 bg-rubylith-50 text-rubylith-600 border border-rubylith-500 hover:bg-rubylith-100 transition-colors duration-150"
            >
              <TrashIcon className="w-4 h-4" />
              <span className="font-medium">Delete Logo</span>
            </button>
          </div>
        </div>
      </motion.div>
    </div>
  )
}

export default MobileLogoEditBottomSheet
