import { useState, useRef, useEffect } from 'react'
import { motion, useDragControls } from 'framer-motion'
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

  const tuningSliders = [
    // Background settings
    { key: 'backgroundBrightness', label: 'Brightness', min: -100, max: 100, defaultValue: 0, unit: '', tab: 'background' },
    { key: 'backgroundContrast', label: 'Contrast', min: -100, max: 100, defaultValue: 0, unit: '', tab: 'background' },
    { key: 'backgroundSaturation', label: 'Saturation', min: -100, max: 100, defaultValue: 0, unit: '', tab: 'background' },
    { key: 'backgroundFade', label: 'Fade', min: 0, max: 100, defaultValue: 0, unit: '%', tab: 'background' },
    { key: 'backgroundBlur', label: 'Blur', min: 0, max: 20, defaultValue: 0, unit: 'px', tab: 'background' },
    { key: 'backgroundShadow', label: 'Shadow', min: 0, max: 50, defaultValue: 0, unit: 'px', tab: 'background' },
    
    // Foreground settings
    { key: 'foregroundBrightness', label: 'Brightness', min: -100, max: 100, defaultValue: 0, unit: '', tab: 'foreground' },
    { key: 'foregroundContrast', label: 'Contrast', min: -100, max: 100, defaultValue: 0, unit: '', tab: 'foreground' },
    { key: 'foregroundSaturation', label: 'Saturation', min: -100, max: 100, defaultValue: 0, unit: '', tab: 'foreground' },
    { key: 'foregroundFade', label: 'Fade', min: 0, max: 100, defaultValue: 0, unit: '%', tab: 'foreground' },
    { key: 'foregroundBlur', label: 'Blur', min: 0, max: 20, defaultValue: 0, unit: 'px', tab: 'foreground' },
    { key: 'foregroundShadow', label: 'Shadow', min: 0, max: 50, defaultValue: 0, unit: 'px', tab: 'foreground' }
  ]

  const renderSlider = (slider) => {
    const value = imageTuningSettings?.[slider.key] ?? slider.defaultValue
    const displayValue = slider.key.includes('Opacity') ? value : value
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
            onChange={(e) => onUpdateTuningSettings && onUpdateTuningSettings({ [slider.key]: parseInt(e.target.value) })}
            className="flex-1 custom-slider"
          />
          <input
            type="number"
            min={slider.min}
            max={slider.max}
            value={value}
            onChange={(e) => onUpdateTuningSettings && onUpdateTuningSettings({ [slider.key]: parseInt(e.target.value) || slider.defaultValue })}
            className={`px-3 py-2 bg-paper-100 border border-ink/30 text-ink placeholder-ink-300 focus:border-rubylith-500 focus:ring-1 focus:ring-rubylith-500/30 transition-colors duration-150 text-center appearance-none ${
              slider.key.includes('Blur') ? 'w-20' : 'w-16'
            }`}
          />
        </div>
      </div>
    )
  }

  const currentSliders = tuningSliders.filter(slider => slider.tab === activeTab)

  return (
    <div className="fixed inset-0 z-50 pointer-events-none">
      <motion.div
        ref={sheetRef}
        drag="y"
        dragControls={dragControls}
        dragConstraints={{ top: 0, bottom: 0 }}
        onDragStart={handleDragStart}
        onDrag={handleDrag}
        onDragEnd={handleDragEnd}
        initial={{ y: '100%' }}
        animate={{ y: isDragging ? `${translateY}px` : '0%' }}
        transition={{ type: 'spring', damping: 30, stiffness: 300 }}
        className="absolute bottom-0 left-0 right-0 bg-paper-50 border-t-2 border-ink shadow-plate-lg pointer-events-auto pb-safe"
        style={{ maxHeight: '80vh' }}
      >
        {/* Drag Handle */}
        <div className="flex justify-center py-3">
          <div className="w-12 h-1 bg-ink/20"></div>
        </div>

        {/* Header */}
        <div className="px-6 pb-4 border-b border-ink/15">
          <div className="flex items-center justify-between">
            <h3 className="font-sans text-lg font-semibold text-ink">Image Tuning</h3>
            <button
              onClick={onClose}
              className="p-2 hover:bg-paper-100 transition-colors duration-150"
            >
              <XMarkIcon className="w-5 h-5 text-ink-500" />
            </button>
          </div>
        </div>

        {/* Tabs */}
        <div className="px-6 py-4">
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
        <div className="px-6 py-4 space-y-6 max-h-60 overflow-y-auto" style={{ touchAction: 'pan-y' }}>
          {currentSliders.map(renderSlider)}

          {/* Reset Button */}
          <div className="pt-4 border-t border-ink/15">
            <button
              onClick={onResetTuningSettings}
              className="w-full flex items-center justify-center space-x-2 px-4 py-3 bg-paper-100 text-ink-500 border border-ink/20 hover:bg-paper-200 transition-colors duration-150"
            >
              <ArrowPathIcon className="w-4 h-4" />
              <span className="font-medium">Reset {activeTab === 'background' ? 'Background' : 'Foreground'}</span>
            </button>
          </div>
        </div>
      </motion.div>
    </div>
  )
}

export default MobileTuneBottomSheet
