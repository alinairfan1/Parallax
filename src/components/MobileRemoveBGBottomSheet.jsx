import { useState, useRef } from 'react'
import { motion, useDragControls } from 'framer-motion'
import {
  XMarkIcon,
  ArrowPathIcon,
  SparklesIcon
} from '@heroicons/react/24/outline'

const MobileRemoveBGBottomSheet = ({
  onRemoveBackground,
  onResetBackground,
  isProcessing,
  onClose,
  hasProcessedImage
}) => {
  const [isDragging, setIsDragging] = useState(false)
  const [translateY, setTranslateY] = useState(0)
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
            <h3 className="font-sans text-lg font-semibold text-ink">Remove Background</h3>
            <button
              onClick={onClose}
              className="p-2 hover:bg-paper-100 transition-colors duration-150"
            >
              <XMarkIcon className="w-5 h-5 text-ink-500" />
            </button>
          </div>
        </div>

        {/* Content */}
        <div className="px-6 py-4 space-y-3 max-h-[38vh] overflow-y-auto" style={{ touchAction: 'pan-y' }}>
          {/* Remove Background Option */}
          <button
            onClick={onRemoveBackground}
            disabled={!hasProcessedImage || isProcessing}
            className={`w-full flex items-center space-x-3 p-3 border-2 transition-colors duration-150 ${
              hasProcessedImage && !isProcessing
                ? 'bg-rubylith-50 border-rubylith-500 hover:bg-rubylith-100 cursor-pointer'
                : 'bg-paper-100 border-ink/15 cursor-not-allowed opacity-50'
            }`}
          >
            <div className={`w-10 h-10 flex items-center justify-center flex-shrink-0 ${
              hasProcessedImage ? 'bg-rubylith-500' : 'bg-paper-300'
            }`}>
              {isProcessing ? (
                <div className="animate-spin rounded-full h-5 w-5 border-2 border-paper-50 border-t-transparent"></div>
              ) : (
                <SparklesIcon className="w-5 h-5 text-paper-50" />
              )}
            </div>
            <div className="flex-1 text-left">
              <h4 className="text-base font-semibold text-ink">
                {isProcessing ? 'Processing...' : 'Remove Background'}
              </h4>
            </div>
            {hasProcessedImage && !isProcessing && (
              <div className="w-2 h-2 bg-rubylith-500 rounded-full animate-pulse flex-shrink-0"></div>
            )}
          </button>

          {/* Restore Background Option */}
          <button
            onClick={onResetBackground}
            disabled={isProcessing}
            className={`w-full flex items-center space-x-3 p-3 border-2 transition-colors duration-150 ${
              !isProcessing
                ? 'bg-paper-100 border-ink/30 hover:bg-paper-200 hover:border-ink cursor-pointer'
                : 'bg-paper-100 border-ink/15 cursor-not-allowed opacity-50'
            }`}
          >
            <div className="w-10 h-10 flex items-center justify-center bg-ink flex-shrink-0">
              <ArrowPathIcon className="w-5 h-5 text-paper-50" />
            </div>
            <div className="flex-1 text-left">
              <h4 className="text-base font-semibold text-ink">Restore Background</h4>
            </div>
          </button>

          {/* Info Text */}
          <div className="text-center pt-2">
            <p className="font-mono text-[11px] uppercase tracking-[0.06em] text-ink-500 leading-relaxed">
              Switch between the original photo and the AI background-removed version.
            </p>
          </div>
        </div>
      </motion.div>
    </div>
  )
}

export default MobileRemoveBGBottomSheet
