import { useState, useCallback, useEffect, useRef } from 'react'
import { motion, AnimatePresence } from 'framer-motion'

const TuneImageTools = ({
  imageTuningSettings,
  onUpdateImageTuning,
  isMobile = false,
  hasImage = true
}) => {
  const [activeTab, setActiveTab] = useState('background')
  const rafMapRef = useRef({})

  // Smooth update function using requestAnimationFrame
  const scheduleUpdateWithRAF = useCallback((field, value) => {
    if (rafMapRef.current[field]) {
      cancelAnimationFrame(rafMapRef.current[field])
    }
    
    rafMapRef.current[field] = requestAnimationFrame(() => {
      onUpdateImageTuning(field, value)
      delete rafMapRef.current[field]
    })
  }, [onUpdateImageTuning])

  // Cleanup on unmount
  useEffect(() => {
    return () => {
      Object.values(rafMapRef.current).forEach(rafId => {
        if (rafId) cancelAnimationFrame(rafId)
      })
    }
  }, [])

  const backgroundSliders = [
    { key: 'backgroundBrightness', label: 'Brightness', min: -100, max: 100, defaultValue: 0 },
    { key: 'backgroundContrast', label: 'Contrast', min: -100, max: 100, defaultValue: 0 },
    { key: 'backgroundSaturation', label: 'Saturation', min: -100, max: 100, defaultValue: 0 },
    { key: 'backgroundFade', label: 'Fade', min: 0, max: 100, defaultValue: 0 },
    { key: 'backgroundBlur', label: 'Blur', min: 0, max: 20, defaultValue: 0, unit: 'px' }
  ]

  const foregroundSliders = [
    { key: 'foregroundBrightness', label: 'Brightness', min: -100, max: 100, defaultValue: 0 },
    { key: 'foregroundContrast', label: 'Contrast', min: -100, max: 100, defaultValue: 0 },
    { key: 'foregroundSaturation', label: 'Saturation', min: -100, max: 100, defaultValue: 0 },
    { key: 'foregroundFade', label: 'Fade', min: 0, max: 100, defaultValue: 0 },
    { key: 'foregroundBlur', label: 'Blur', min: 0, max: 20, defaultValue: 0, unit: 'px' }
  ]

  const renderSlider = (slider) => {
    const value = imageTuningSettings?.[slider.key] ?? slider.defaultValue
    const displayValue = value
    const unit = slider.unit || (slider.key.includes('Opacity') ? '%' : '')

    return (
      <div key={slider.key} className="space-y-3">
        <label className="block text-sm font-medium text-ink-500">
          {slider.label}: <span className="text-rubylith-600 font-semibold">{displayValue}{unit}</span>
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
            onChange={(e) => onUpdateImageTuning(slider.key, parseInt(e.target.value) || slider.defaultValue)}
            className="w-20 px-3 py-2 bg-paper-50 border border-ink/30 text-ink placeholder-ink-300 focus:border-rubylith-500 focus:ring-1 focus:ring-rubylith-500/30 transition-colors duration-150 text-center appearance-none"
          />
        </div>
      </div>
    )
  }

  if (!hasImage) {
    return (
      <div className="h-full flex items-center justify-center p-6">
        <div className="text-center">
          <div className="w-14 h-14 border-2 border-ink/20 flex items-center justify-center mx-auto mb-4">
            <svg className="w-7 h-7 text-ink-300" fill="none" stroke="currentColor" viewBox="0 0 24 24">
              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M4 16l4.586-4.586a2 2 0 012.828 0L16 16m-2-2l1.586-1.586a2 2 0 012.828 0L20 14m-6-6h.01M6 20h12a2 2 0 002-2V6a2 2 0 00-2-2H6a2 2 0 00-2 2v12a2 2 0 002 2z" />
            </svg>
          </div>
          <h3 className="font-sans text-lg font-semibold text-ink mb-2">No Image Selected</h3>
          <p className="font-mono text-[11px] uppercase tracking-[0.1em] text-ink-500">Upload an image to start tuning</p>
        </div>
      </div>
    )
  }

  return (
    <div className="h-full tune-image-tools-container flex flex-col">
      <div className="flex flex-col h-full px-6 py-6">
        {/* Header */}
        <div className="mb-6">
          <h3 className="font-sans text-base font-semibold text-ink">Tune Image</h3>
        </div>

        {/* Tabs */}
        <div className="flex gap-1 mb-6 border-2 border-ink p-1">
          <button
            onClick={() => setActiveTab('background')}
            className={`flex-1 px-4 py-2 text-sm font-medium transition-colors duration-150 ${
              activeTab === 'background'
                ? 'bg-rubylith-500 text-paper-50'
                : 'text-ink-500 hover:text-ink hover:bg-paper-100'
            }`}
          >
            Background
          </button>
          <button
            onClick={() => setActiveTab('foreground')}
            className={`flex-1 px-4 py-2 text-sm font-medium transition-colors duration-150 ${
              activeTab === 'foreground'
                ? 'bg-rubylith-500 text-paper-50'
                : 'text-ink-500 hover:text-ink hover:bg-paper-100'
            }`}
          >
            Foreground
          </button>
        </div>

        {/* Tab Content */}
        <div className="flex-1 min-h-0 overflow-y-auto pr-2 -mr-2">
          <motion.div
            key={activeTab}
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.2 }}
            className="space-y-6"
          >
            {activeTab === 'background' && (
              <div className="space-y-6">
                {backgroundSliders.map(renderSlider)}
              </div>
            )}
            
            {activeTab === 'foreground' && (
              <div className="space-y-6">
                {foregroundSliders.map(renderSlider)}
                
                {/* Shadow Controls */}
                <div className="space-y-3">
                  <div className="flex items-center justify-between mb-3">
                    <label className="block text-sm font-medium text-ink-500">Foreground Shadow</label>
                    <button
                      onClick={() => {
                        const currentShadow = imageTuningSettings?.foregroundShadow || { enabled: false, blur: 0, offsetX: 0, offsetY: 0, color: '#000000' }
                        onUpdateImageTuning('foregroundShadow', { ...currentShadow, enabled: !currentShadow.enabled })
                      }}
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
                        {/* Shadow Color */}
                        <div>
                          <label className="block text-sm font-medium text-ink-500 mb-2">Shadow Color</label>
                          <div className="flex gap-3">
                            <input
                              type="color"
                              value={imageTuningSettings?.foregroundShadow?.color || '#000000'}
                              onChange={(e) => {
                                const currentShadow = imageTuningSettings?.foregroundShadow || { enabled: true, blur: 0, offsetX: 0, offsetY: 0, color: '#000000' }
                                onUpdateImageTuning('foregroundShadow', { ...currentShadow, color: e.target.value })
                              }}
                              className="w-12 h-10 border border-ink/30 bg-paper-50 cursor-pointer hover:border-rubylith-500 transition-colors duration-150"
                            />
                            <div className="flex-1">
                              <input
                                type="text"
                                value={imageTuningSettings?.foregroundShadow?.color || '#000000'}
                                onChange={(e) => {
                                  const currentShadow = imageTuningSettings?.foregroundShadow || { enabled: true, blur: 0, offsetX: 0, offsetY: 0, color: '#000000' }
                                  onUpdateImageTuning('foregroundShadow', { ...currentShadow, color: e.target.value })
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
                            Blur: <span className="text-rubylith-600 font-semibold">{imageTuningSettings?.foregroundShadow?.blur || 0}px</span>
                          </label>
                          <div className="flex gap-3 items-center">
                            <input
                              type="range"
                              min="0"
                              max="50"
                              value={imageTuningSettings?.foregroundShadow?.blur || 0}
                              onChange={(e) => {
                                const currentShadow = imageTuningSettings?.foregroundShadow || { enabled: true, blur: 0, offsetX: 0, offsetY: 0, color: '#000000' }
                                onUpdateImageTuning('foregroundShadow', { ...currentShadow, blur: parseInt(e.target.value) })
                              }}
                              className="flex-1 custom-slider"
                            />
                            <input
                              type="number"
                              min="0"
                              max="50"
                              value={imageTuningSettings?.foregroundShadow?.blur || 0}
                              onChange={(e) => {
                                const currentShadow = imageTuningSettings?.foregroundShadow || { enabled: true, blur: 0, offsetX: 0, offsetY: 0, color: '#000000' }
                                onUpdateImageTuning('foregroundShadow', { ...currentShadow, blur: parseInt(e.target.value) || 0 })
                              }}
                              className="w-16 px-3 py-2 bg-paper-50 border border-ink/30 text-ink placeholder-ink-300 focus:border-rubylith-500 focus:ring-1 focus:ring-rubylith-500/30 transition-colors duration-150 text-center appearance-none"
                            />
                          </div>
                        </div>

                        {/* Shadow Offset X */}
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
                              onChange={(e) => {
                                const currentShadow = imageTuningSettings?.foregroundShadow || { enabled: true, blur: 0, offsetX: 0, offsetY: 0, color: '#000000' }
                                onUpdateImageTuning('foregroundShadow', { ...currentShadow, offsetX: parseInt(e.target.value) })
                              }}
                              className="flex-1 custom-slider"
                            />
                            <input
                              type="number"
                              min="-50"
                              max="50"
                              value={imageTuningSettings?.foregroundShadow?.offsetX || 0}
                              onChange={(e) => {
                                const currentShadow = imageTuningSettings?.foregroundShadow || { enabled: true, blur: 0, offsetX: 0, offsetY: 0, color: '#000000' }
                                onUpdateImageTuning('foregroundShadow', { ...currentShadow, offsetX: parseInt(e.target.value) || 0 })
                              }}
                              className="w-16 px-3 py-2 bg-paper-50 border border-ink/30 text-ink placeholder-ink-300 focus:border-rubylith-500 focus:ring-1 focus:ring-rubylith-500/30 transition-colors duration-150 text-center appearance-none"
                            />
                          </div>
                        </div>

                        {/* Shadow Offset Y */}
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
                              onChange={(e) => {
                                const currentShadow = imageTuningSettings?.foregroundShadow || { enabled: true, blur: 0, offsetX: 0, offsetY: 0, color: '#000000' }
                                onUpdateImageTuning('foregroundShadow', { ...currentShadow, offsetY: parseInt(e.target.value) })
                              }}
                              className="flex-1 custom-slider"
                            />
                            <input
                              type="number"
                              min="-50"
                              max="50"
                              value={imageTuningSettings?.foregroundShadow?.offsetY || 0}
                              onChange={(e) => {
                                const currentShadow = imageTuningSettings?.foregroundShadow || { enabled: true, blur: 0, offsetX: 0, offsetY: 0, color: '#000000' }
                                onUpdateImageTuning('foregroundShadow', { ...currentShadow, offsetY: parseInt(e.target.value) || 0 })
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
            )}
          </motion.div>
        </div>
      </div>
    </div>
  )
}

export default TuneImageTools
