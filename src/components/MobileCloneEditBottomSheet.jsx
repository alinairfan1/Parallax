import { useState, useRef, useEffect } from 'react'
import { motion, useDragControls } from 'framer-motion'
import {
  XMarkIcon,
  TrashIcon,
  EyeIcon,
  EyeSlashIcon
} from '@heroicons/react/24/outline'

const MobileCloneEditBottomSheet = ({
  selectedCloneId,
  cloneElement,
  onUpdateClone,
  onDeleteClone,
  onClose,
  imageDimensions
}) => {
  const [isDragging, setIsDragging] = useState(false)
  const [translateY, setTranslateY] = useState(0)
  const dragControls = useDragControls()
  const sheetRef = useRef(null)
  const rafMapRef = useRef({})

  useEffect(() => {
    if (selectedCloneId && cloneElement) {
      setTranslateY(0)
    }
  }, [selectedCloneId, cloneElement])

  useEffect(() => {
    return () => {
      try {
        const map = rafMapRef.current || {}
        Object.values(map).forEach(id => cancelAnimationFrame(id))
      } catch {}
    }
  }, [])

  const scheduleUpdateWithRAF = (cloneId, field, value) => {
    if (!onUpdateClone) return
    const key = `${cloneId}:${field}`
    try {
      if (rafMapRef.current[key]) cancelAnimationFrame(rafMapRef.current[key])
    } catch {}
    rafMapRef.current[key] = requestAnimationFrame(() => {
      onUpdateClone(cloneId, { [field]: value })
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

  if (!selectedCloneId || !cloneElement) return null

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
            <h3 className="font-sans text-lg font-semibold text-ink">Clone Settings</h3>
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
          {/* Size */}
          <div>
            <label className="block text-sm font-medium text-ink-500 mb-3">
              Size: <span className="text-rubylith-600 font-semibold">{Math.round((cloneElement.scale || 1) * 100)}%</span>
            </label>
            <div className="flex gap-3 items-center">
              <input
                type="range"
                min="0.1"
                max="2"
                step="0.01"
                value={cloneElement.scale || 1}
                onChange={(e) => scheduleUpdateWithRAF(selectedCloneId, 'scale', parseFloat(e.target.value))}
                className="flex-1 custom-slider"
              />
              <input
                type="number"
                min="10"
                max="200"
                value={Math.round((cloneElement.scale || 1) * 100)}
                onChange={(e) => onUpdateClone && onUpdateClone(selectedCloneId, { scale: (parseInt(e.target.value) || 100) / 100 })}
                className="w-20 px-3 py-2 bg-paper-100 border border-ink/30 text-ink placeholder-ink-300 focus:border-rubylith-500 focus:ring-1 focus:ring-rubylith-500/30 transition-colors duration-150 text-center appearance-none"
              />
            </div>
          </div>

          {/* Flip Controls */}
          <div className="grid grid-cols-2 gap-3">
            <div className="flex items-center justify-between">
              <label className="text-sm font-medium text-ink-500">Flip Horizontally</label>
              <button
                onClick={() => onUpdateClone && onUpdateClone(selectedCloneId, { flipH: !cloneElement.flipH })}
                role="switch"
                aria-checked={!!cloneElement.flipH}
                className={`relative inline-flex h-7 w-12 items-center rounded-full transition-colors duration-200 ease-in-out focus:outline-none ${
                  cloneElement.flipH ? 'bg-rubylith-500' : 'bg-paper-300'
                }`}
              >
                <span
                  className={`inline-block h-5 w-5 transform rounded-full bg-white transition-transform duration-200 ease-in-out ${
                    cloneElement.flipH ? 'translate-x-6' : 'translate-x-1'
                  }`}
                />
              </button>
            </div>
            <div className="flex items-center justify-between">
              <label className="text-sm font-medium text-ink-500">Flip Vertically</label>
              <button
                onClick={() => onUpdateClone && onUpdateClone(selectedCloneId, { flipV: !cloneElement.flipV })}
                role="switch"
                aria-checked={!!cloneElement.flipV}
                className={`relative inline-flex h-7 w-12 items-center rounded-full transition-colors duration-200 ease-in-out focus:outline-none ${
                  cloneElement.flipV ? 'bg-rubylith-500' : 'bg-paper-300'
                }`}
              >
                <span
                  className={`inline-block h-5 w-5 transform rounded-full bg-white transition-transform duration-200 ease-in-out ${
                    cloneElement.flipV ? 'translate-x-6' : 'translate-x-1'
                  }`}
                />
              </button>
            </div>
          </div>

          {/* Rotation */}
          <div>
            <label className="block text-sm font-medium text-ink-500 mb-3">
              Rotate: <span className="text-rubylith-600 font-semibold">{Math.round(cloneElement.rotation || 0)}°</span>
            </label>
            <div className="flex gap-3 items-center">
              <input
                type="range"
                min="0"
                max="360"
                value={cloneElement.rotation || 0}
                onChange={(e) => scheduleUpdateWithRAF(selectedCloneId, 'rotation', parseInt(e.target.value))}
                className="flex-1 custom-slider"
              />
              <input
                type="number"
                min="0"
                max="360"
                value={Math.round(cloneElement.rotation || 0)}
                onChange={(e) => onUpdateClone && onUpdateClone(selectedCloneId, { rotation: parseInt(e.target.value) || 0 })}
                className="w-20 px-3 py-2 bg-paper-100 border border-ink/30 text-ink placeholder-ink-300 focus:border-rubylith-500 focus:ring-1 focus:ring-rubylith-500/30 transition-colors duration-150 text-center appearance-none"
              />
            </div>
          </div>

          {/* Opacity */}
          <div>
            <label className="block text-sm font-medium text-ink-500 mb-3">
              Opacity: <span className="text-rubylith-600 font-semibold">{Math.round((cloneElement.opacity || 1) * 100)}%</span>
            </label>
            <div className="flex gap-3 items-center">
              <input
                type="range"
                min="0"
                max="1"
                step="0.01"
                value={cloneElement.opacity || 1}
                onChange={(e) => scheduleUpdateWithRAF(selectedCloneId, 'opacity', parseFloat(e.target.value))}
                className="flex-1 custom-slider"
              />
              <input
                type="number"
                min="0"
                max="100"
                value={Math.round((cloneElement.opacity || 1) * 100)}
                onChange={(e) => onUpdateClone && onUpdateClone(selectedCloneId, { opacity: (parseInt(e.target.value) || 0) / 100 })}
                className="w-20 px-3 py-2 bg-paper-100 border border-ink/30 text-ink placeholder-ink-300 focus:border-rubylith-500 focus:ring-1 focus:ring-rubylith-500/30 transition-colors duration-150 text-center appearance-none"
              />
            </div>
          </div>

          {/* Blur */}
          <div>
            <label className="block text-sm font-medium text-ink-500 mb-3">
              Blur: <span className="text-rubylith-600 font-semibold">{cloneElement.blur || 0}px</span>
            </label>
            <div className="flex gap-3 items-center">
              <input
                type="range"
                min="0"
                max="20"
                value={cloneElement.blur || 0}
                onChange={(e) => scheduleUpdateWithRAF(selectedCloneId, 'blur', parseInt(e.target.value))}
                className="flex-1 custom-slider"
              />
              <input
                type="number"
                min="0"
                max="20"
                value={cloneElement.blur || 0}
                onChange={(e) => onUpdateClone && onUpdateClone(selectedCloneId, { blur: parseInt(e.target.value) || 0 })}
                className="w-20 px-3 py-2 bg-paper-100 border border-ink/30 text-ink placeholder-ink-300 focus:border-rubylith-500 focus:ring-1 focus:ring-rubylith-500/30 transition-colors duration-150 text-center appearance-none"
              />
            </div>
          </div>

          {/* Layer Position */}
          <div>
            <label className="block text-sm font-medium text-ink-500 mb-3">Layer Position</label>
            <div className="grid grid-cols-2 gap-2">
              <button
                onClick={() => onUpdateClone && onUpdateClone(selectedCloneId, { layerPosition: 'behind' })}
                className={`px-3 py-2 border text-sm font-medium transition-colors duration-150 ${
                  (cloneElement.layerPosition || 'behind') === 'behind'
                    ? 'bg-rubylith-500 text-paper-50 border-ink'
                    : 'bg-paper-100 text-ink-500 border-ink/20 hover:bg-paper-200'
                }`}
              >
                Behind Object
              </button>
              <button
                onClick={() => onUpdateClone && onUpdateClone(selectedCloneId, { layerPosition: 'front' })}
                className={`px-3 py-2 border text-sm font-medium transition-colors duration-150 ${
                  cloneElement.layerPosition === 'front'
                    ? 'bg-rubylith-500 text-paper-50 border-ink'
                    : 'bg-paper-100 text-ink-500 border-ink/20 hover:bg-paper-200'
                }`}
              >
                In Front of Object
              </button>
            </div>
          </div>

          {/* Visibility Toggle */}
          <div className="flex items-center justify-between">
            <label className="text-sm font-medium text-ink-500">Visible</label>
            <button
              onClick={() => onUpdateClone && onUpdateClone(selectedCloneId, { visible: !cloneElement.visible })}
              className={`flex items-center space-x-2 px-3 py-2 border transition-colors duration-150 ${
                cloneElement.visible
                  ? 'bg-rubylith-50 text-rubylith-600 border-rubylith-500'
                  : 'bg-paper-100 text-ink-500 border-ink/20'
              }`}
            >
              {cloneElement.visible ? (
                <EyeIcon className="w-4 h-4" />
              ) : (
                <EyeSlashIcon className="w-4 h-4" />
              )}
              <span className="text-sm">{cloneElement.visible ? 'Visible' : 'Hidden'}</span>
            </button>
          </div>

          {/* Delete Button */}
          <div className="pt-4 border-t border-ink/15">
            <button
              onClick={() => {
                onDeleteClone && onDeleteClone(selectedCloneId)
                onClose()
              }}
              className="w-full flex items-center justify-center space-x-2 px-4 py-3 bg-rubylith-50 text-rubylith-600 border border-rubylith-500 hover:bg-rubylith-100 transition-colors duration-150"
            >
              <TrashIcon className="w-4 h-4" />
              <span className="font-medium">Delete Clone</span>
            </button>
          </div>
        </div>
      </motion.div>
    </div>
  )
}

export default MobileCloneEditBottomSheet