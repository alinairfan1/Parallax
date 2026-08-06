import { useState, useRef, useEffect } from 'react'
import { motion, useDragControls, AnimatePresence } from 'framer-motion'
import {
  XMarkIcon,
  ArrowPathIcon
} from '@heroicons/react/24/outline'

const MobileTuneBottomSheet = ({
  imageTuningSettings,
  onUpdateTuningSettings,
  onResetTuningSettings,
  onClose
}) => {
  const [isDragging, setIsDragging] = useState(false)
  const [translateY, setTranslateY] = useState(0)
  const [activeTab, setActiveTab] = useState('background')
  const dragControls = useDragControls()
  const sheetRef = useRef(null)
  const rafMapRef = useRef({})

  useEffect(() => {
    return () => {
      try {
        const map = rafMapRef.current || {}
        Object.values(map).forEach(id => cancelAnimationFrame(id))
      } catch {}
    }
  }, [])

  const scheduleUpdateWithRAF = (field, value) => {
    if (!onUpdateTuningSettings) return
    try {
      if (rafMapRef.current[field]) cancelAnimationFrame(rafMapRef.current[field])
    } catch {}
    rafMapRef.current[field] = requestAnimationFrame(() => {
      onUpdateTuningSettings({ [field]: value })
      delete rafMapRef.current[field]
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

  // Matches desktop TuneImageTools.jsx exactly: background has no shadow control,
  // foreground's shadow is a real {enabled, blur, offsetX, offsetY, color} object,
  // not a plain number — so it can't be represented as a simple slider here.
  const backgroundSliders = [
    { key: 'backgroundBrightness', label: 'Brightness', min: -100, max: 100, defaultValue: 0, unit: '' },
    { key: 'backgroundContrast', label: 'Contrast', min: -100, max: 100, defaultValue: 0, unit: '' },
    { key: 'backgroundSaturation', label: 'Saturation', min: -100, max: 100, defaultValue: 0, unit: '' },
    { key: 'backgroundFade', label: 'Fade', min: 0, max: 100, defaultValue: 0, unit: '%' },
    { key: 'backgroundBlur', label: 'Blur', min: 0, max: 20, defaultValue: 0, unit: 'px' }
  ]

  const foregroundSliders = [
    { key: 'foregroundBrightness', label: 'Brightness', min: -100, max: 100, defaultValue: 0, unit: '' },
    { key: 'foregroundContrast', label: 'Contrast', min: -100, max: 100, defaultValue: 0, unit: '' },
    { key: 'foregroundSaturation', label: 'Saturation', min: -100, max: 100, defaultValue: 0, unit: '' },
    { key: 'foregroundFade', label: 'Fade', min: 0, max: 100, defaultValue: 0, unit: '%' },
    { key: 'foregroundBlur', label: 'Blur', min: 0, max: 20, defaultValue: 0, unit: 'px' }
  ]

  const renderSlider = (slider) => {
    const value = imageTuningSettings?.[slider.key] ?? slider.defaultValue

    return (
      <div key={slider.key} className="space-y-3">
        <label className="block text-sm font-medium text-ink-500">
          {slider.label}: <span className="text-rubylith-600 font-semibold">{value}{slider.unit}</span>
        </label>
        <div className="flex gap-3 items-center">
          <input
            type="range"
            min={slider.min}
            max={slider.max}
            value={value}
            onChange={(e) => scheduleUpdateWithRAF(slider.key, parseInt(e.target.value))}
            className="flex-1 custom-slider"
          />
          <input
            type="number"
            min={slider.min}
            max={slider.max}
            value={value}
            onChange={(e) => onUpdateTuningSettings && onUpdateTuningSettings({ [slider.key]: parseInt(e.target.value) || slider.defaultValue })}
            className="w-20 px-3 py-2 bg-paper-100 border border-ink/30 text-ink placeholder-ink-300 focus:border-rubylith-500 focus:ring-1 focus:ring-rubylith-500/30 transition-colors duration-150 text-center appearance-none"
          />
        </div>
      </div>
    )
  }

  const updateForegroundShadow = (patch) => {
    const currentShadow = imageTuningSettings?.foregroundShadow || { enabled: false, blur: 0, offsetX: 0, offsetY: 0, color: '#000000' }
    onUpdateTuningSettings && onUpdateTuningSettings({ foregroundShadow: { ...currentShadow, ...patch } })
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
            <h3 className="font-sans text-lg font-semibold text-ink">Tune Image</h3>
            <button
              onClick={onClose}
              className="p-2 hover:bg-paper-100 transition-colors duration-150"
            >
              <XMarkIcon className="w-5 h-5 text-ink-500" />
            </button>
          </div>
        </div>

        {/* Tabs */}
        <div className="px-6 py-3">
          <div className="grid grid-cols-2 gap-2">
            <button
              onClick={() => setActiveTab('background')}
              className={`px-4 py-3 border text-sm font-medium transition-colors duration-150 ${
                activeTab === 'background'
                  ? 'bg-rubylith-500 text-paper-50 border-ink'
                  : 'bg-paper-100 text-ink-500 border-ink/20 hover:bg-paper-200'
              }`}
            >
              Background
            </button>
            <button
              onClick={() => setActiveTab('foreground')}
              className={`px-4 py-3 border text-sm font-medium transition-colors duration-150 ${
                activeTab === 'foreground'
                  ? 'bg-rubylith-500 text-paper-50 border-ink'
                  : 'bg-paper-100 text-ink-500 border-ink/20 hover:bg-paper-200'
              }`}
            >
              Foreground
            </button>
          </div>
        </div>

        {/* Content */}
        <div className="px-6 py-3 space-y-5 max-h-[34vh] overflow-y-auto" style={{ touchAction: 'pan-y' }}>
          {activeTab === 'background' && backgroundSliders.map(renderSlider)}

          {activeTab === 'foreground' && (
            <>
              {foregroundSliders.map(renderSlider)}

              {/* Foreground Shadow — matches desktop exactly (real object, not a number) */}
              <div className="space-y-3">
                <div className="flex items-center justify-between">
                  <label className="text-sm font-medium text-ink-500">Foreground Shadow</label>
                  <button
                    onClick={() => updateForegroundShadow({ enabled: !imageTuningSettings?.foregroundShadow?.enabled })}
                    role="switch"
                    aria-checked={!!imageTuningSettings?.foregroundShadow?.enabled}
                    className={`relative inline-flex h-7 w-12 items-center rounded-full transition-colors duration-200 ease-in-out focus:outline-none ${
                      imageTuningSettings?.foregroundShadow?.enabled ? 'bg-rubylith-500' : 'bg-paper-300'
                    }`}
                  >
                    <span
                      className={`inline-block h-5 w-5 transform rounded-full bg-white transition-transform duration-200 ease-in-out ${
                        imageTuningSettings?.foregroundShadow?.enabled ? 'translate-x-6' : 'translate-x-1'
                      }`}
                    />
                  </button>
                </div>

                <AnimatePresence>
                  {imageTuningSettings?.foregroundShadow?.enabled && (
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
                            value={imageTuningSettings?.foregroundShadow?.color || '#000000'}
                            onChange={(e) => updateForegroundShadow({ color: e.target.value })}
                            className="w-12 h-10 border border-ink/30 bg-paper-100 cursor-pointer hover:border-rubylith-500 transition-colors duration-150"
                          />
                          <div className="flex-1">
                            <input
                              type="text"
                              value={imageTuningSettings?.foregroundShadow?.color || '#000000'}
                              onChange={(e) => updateForegroundShadow({ color: e.target.value })}
                              placeholder="#000000"
                              className="w-full px-3 py-2 bg-paper-100 border border-ink/30 text-ink placeholder-ink-300 focus:border-rubylith-500 focus:ring-1 focus:ring-rubylith-500/30 transition-colors duration-150"
                            />
                          </div>
                        </div>
                      </div>

                      <div>
                        <label className="block text-sm font-medium text-ink-500 mb-3">
                          Blur: <span className="text-rubylith-600 font-semibold">{imageTuningSettings?.foregroundShadow?.blur || 0}px</span>
                        </label>
                        <div className="flex gap-3 items-center">
                          <input
                            type="range"
                            min="0"
                            max="50"
                            value={imageTuningSettings?.foregroundShadow?.blur || 0}
                            onChange={(e) => updateForegroundShadow({ blur: parseInt(e.target.value) })}
                            className="flex-1 custom-slider"
                          />
                          <input
                            type="number"
                            min="0"
                            max="50"
                            value={imageTuningSettings?.foregroundShadow?.blur || 0}
                            onChange={(e) => updateForegroundShadow({ blur: parseInt(e.target.value) || 0 })}
                            className="w-20 px-3 py-2 bg-paper-100 border border-ink/30 text-ink placeholder-ink-300 focus:border-rubylith-500 focus:ring-1 focus:ring-rubylith-500/30 transition-colors duration-150 text-center appearance-none"
                          />
                        </div>
                      </div>

                      <div>
                        <label className="block text-sm font-medium text-ink-500 mb-3">
                          Offset X: <span className="text-rubylith-600 font-semibold">{imageTuningSettings?.foregroundShadow?.offsetX || 0}px</span>
                        </label>
                        <div className="flex gap-3 items-center">
                          <input
                            type="range"
                            min="-50"
                            max="50"
                            value={imageTuningSettings?.foregroundShadow?.offsetX || 0}
                            onChange={(e) => updateForegroundShadow({ offsetX: parseInt(e.target.value) })}
                            className="flex-1 custom-slider"
                          />
                          <input
                            type="number"
                            min="-50"
                            max="50"
                            value={imageTuningSettings?.foregroundShadow?.offsetX || 0}
                            onChange={(e) => updateForegroundShadow({ offsetX: parseInt(e.target.value) || 0 })}
                            className="w-20 px-3 py-2 bg-paper-100 border border-ink/30 text-ink placeholder-ink-300 focus:border-rubylith-500 focus:ring-1 focus:ring-rubylith-500/30 transition-colors duration-150 text-center appearance-none"
                          />
                        </div>
                      </div>

                      <div>
                        <label className="block text-sm font-medium text-ink-500 mb-3">
                          Offset Y: <span className="text-rubylith-600 font-semibold">{imageTuningSettings?.foregroundShadow?.offsetY || 0}px</span>
                        </label>
                        <div className="flex gap-3 items-center">
                          <input
                            type="range"
                            min="-50"
                            max="50"
                            value={imageTuningSettings?.foregroundShadow?.offsetY || 0}
                            onChange={(e) => updateForegroundShadow({ offsetY: parseInt(e.target.value) })}
                            className="flex-1 custom-slider"
                          />
                          <input
                            type="number"
                            min="-50"
                            max="50"
                            value={imageTuningSettings?.foregroundShadow?.offsetY || 0}
                            onChange={(e) => updateForegroundShadow({ offsetY: parseInt(e.target.value) || 0 })}
                            className="w-20 px-3 py-2 bg-paper-100 border border-ink/30 text-ink placeholder-ink-300 focus:border-rubylith-500 focus:ring-1 focus:ring-rubylith-500/30 transition-colors duration-150 text-center appearance-none"
                          />
                        </div>
                      </div>
                    </motion.div>
                  )}
                </AnimatePresence>
              </div>
            </>
          )}

          {/* Reset Button — resets ALL tuning (background + foreground), matching
              resetImageTuningSettings which has no per-tab scope */}
          <div className="pt-4 border-t border-ink/15">
            <button
              onClick={onResetTuningSettings}
              className="w-full flex items-center justify-center space-x-2 px-4 py-3 bg-paper-100 text-ink-500 border border-ink/20 hover:bg-paper-200 transition-colors duration-150"
            >
              <ArrowPathIcon className="w-4 h-4" />
              <span className="font-medium">Reset All Tuning</span>
            </button>
          </div>
        </div>
      </motion.div>
    </div>
  )
}

export default MobileTuneBottomSheet
