import { useState, useRef, useEffect } from 'react'
import { motion, useDragControls } from 'framer-motion'
import { 
  XMarkIcon,
  TrashIcon,
  ArrowPathIcon,
  EyeIcon,
  EyeSlashIcon
} from '@heroicons/react/24/outline'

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
  const dragControls = useDragControls()
  const sheetRef = useRef(null)

  useEffect(() => {
    if (selectedLogoId && logoElement) {
      setTranslateY(0)
    }
  }, [selectedLogoId, logoElement])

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
        <div className="px-6 py-4 space-y-6 max-h-60 overflow-y-auto" style={{ touchAction: 'pan-y' }}>
          {/* Size */}
          <div>
            <label className="block text-sm font-medium text-ink-500 mb-3">
              Size: <span className="text-rubylith-600 font-semibold">{logoElement.size || 100}px</span>
            </label>
            <div className="flex gap-3 items-center">
              <input
                type="range"
                min="20"
                max="300"
                value={logoElement.size || 100}
                onChange={(e) => onUpdateLogo && onUpdateLogo(selectedLogoId, { size: parseInt(e.target.value) })}
                className="flex-1 custom-slider"
              />
              <input
                type="number"
                min="20"
                max="300"
                value={logoElement.size || 100}
                onChange={(e) => onUpdateLogo && onUpdateLogo(selectedLogoId, { size: parseInt(e.target.value) || 100 })}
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
                onChange={(e) => onUpdateLogo && onUpdateLogo(selectedLogoId, { opacity: parseFloat(e.target.value) })}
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

          {/* Shadow Settings */}
          <div>
            <label className="block text-sm font-medium text-ink-500 mb-3">Shadow</label>
            <div className="space-y-4">
              {/* Shadow Toggle */}
              <div className="flex items-center justify-between">
                <span className="text-sm text-ink-500">Enable Shadow</span>
                <button
                  onClick={() => onUpdateLogo && onUpdateLogo(selectedLogoId, {
                    shadow: {
                      ...logoElement.shadow,
                      enabled: !logoElement.shadow?.enabled
                    }
                  })}
                  className={`px-3 py-1 border text-sm font-medium transition-colors duration-150 ${
                    logoElement.shadow?.enabled
                      ? 'bg-rubylith-500 text-paper-50 border-ink'
                      : 'bg-paper-100 text-ink-500 border-ink/20'
                  }`}
                >
                  {logoElement.shadow?.enabled ? 'On' : 'Off'}
                </button>
              </div>

              {logoElement.shadow?.enabled && (
                <>
                  {/* Shadow Blur */}
                  <div>
                    <label className="block text-sm text-ink-500 mb-2">
                      Blur: <span className="text-rubylith-600">{logoElement.shadow?.blur || 0}px</span>
                    </label>
                    <input
                      type="range"
                      min="0"
                      max="50"
                      value={logoElement.shadow?.blur || 0}
                      onChange={(e) => onUpdateLogo && onUpdateLogo(selectedLogoId, {
                        shadow: {
                          ...logoElement.shadow,
                          blur: parseInt(e.target.value)
                        }
                      })}
                      className="w-full custom-slider"
                    />
                  </div>

                  {/* Shadow Offset X */}
                  <div>
                    <label className="block text-sm text-ink-500 mb-2">
                      Offset X: <span className="text-rubylith-600">{logoElement.shadow?.offsetX || 0}px</span>
                    </label>
                    <input
                      type="range"
                      min="-50"
                      max="50"
                      value={logoElement.shadow?.offsetX || 0}
                      onChange={(e) => onUpdateLogo && onUpdateLogo(selectedLogoId, {
                        shadow: {
                          ...logoElement.shadow,
                          offsetX: parseInt(e.target.value)
                        }
                      })}
                      className="w-full custom-slider"
                    />
                  </div>

                  {/* Shadow Offset Y */}
                  <div>
                    <label className="block text-sm text-ink-500 mb-2">
                      Offset Y: <span className="text-rubylith-600">{logoElement.shadow?.offsetY || 0}px</span>
                    </label>
                    <input
                      type="range"
                      min="-50"
                      max="50"
                      value={logoElement.shadow?.offsetY || 0}
                      onChange={(e) => onUpdateLogo && onUpdateLogo(selectedLogoId, {
                        shadow: {
                          ...logoElement.shadow,
                          offsetY: parseInt(e.target.value)
                        }
                      })}
                      className="w-full custom-slider"
                    />
                  </div>

                  {/* Shadow Color */}
                  <div>
                    <label className="block text-sm text-ink-500 mb-2">Color</label>
                    <div className="grid grid-cols-6 gap-2">
                      {['#000000', '#333333', '#666666', '#999999', '#CCCCCC', '#FFFFFF'].map((color) => (
                        <button
                          key={color}
                          onClick={() => onUpdateLogo && onUpdateLogo(selectedLogoId, {
                            shadow: {
                              ...logoElement.shadow,
                              color
                            }
                          })}
                          className={`w-8 h-8 border-2 transition-colors duration-150 ${
                            logoElement.shadow?.color === color ? 'border-ink' : 'border-ink/20'
                          }`}
                          style={{ backgroundColor: color }}
                        />
                      ))}
                    </div>
                  </div>
                </>
              )}
            </div>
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