import { useState, useRef, useEffect } from 'react'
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
        dragControls={dragControls}
        dragConstraints={{ top: 0, bottom: 0 }}
        onDragStart={handleDragStart}
        onDrag={handleDrag}
        onDragEnd={handleDragEnd}
        initial={{ y: '100%' }}
        animate={{ y: isDragging ? `${translateY}px` : '0%' }}
        transition={{ type: 'spring', damping: 30, stiffness: 300 }}
        className="absolute bottom-0 left-0 right-0 bg-paper-50 border-t-2 border-ink shadow-plate-lg pointer-events-auto pb-safe"
        style={{ maxHeight: '60vh' }}
      >
        {/* Drag Handle */}
        <div className="flex justify-center py-3">
          <div className="w-12 h-1 bg-ink/20"></div>
        </div>

        {/* Header */}
        <div className="px-6 pb-4 border-b border-ink/15">
          <div className="flex items-center justify-between">
            <h3 className="font-sans text-lg font-semibold text-ink">Background Removal</h3>
            <button
              onClick={onClose}
              className="p-2 hover:bg-paper-100 transition-colors duration-150"
            >
              <XMarkIcon className="w-5 h-5 text-ink-500" />
            </button>
          </div>
        </div>

        {/* Content */}
        <div className="px-6 py-6 space-y-4">
          {/* Remove Background Button */}
          <button
            onClick={onRemoveBackground}
            disabled={isProcessing}
            className={`w-full flex items-center justify-center space-x-3 px-6 py-4 font-sans font-semibold border-2 transition-colors duration-150 ${
              isProcessing
                ? 'bg-paper-100 text-ink-300 border-ink/15 cursor-not-allowed'
                : 'bg-rubylith-500 text-paper-50 border-ink shadow-plate-sm'
            }`}
          >
            {isProcessing ? (
              <>
                <div className="animate-spin rounded-full h-5 w-5 border-b-2 border-ink-300"></div>
                <span>Processing...</span>
              </>
            ) : (
              <>
                <SparklesIcon className="w-5 h-5" />
                <span>Remove Background</span>
              </>
            )}
          </button>

          {/* Reset Background Button */}
          {hasProcessedImage && (
            <button
              onClick={onResetBackground}
              disabled={isProcessing}
              className={`w-full flex items-center justify-center space-x-3 px-6 py-4 font-sans font-semibold border-2 transition-colors duration-150 ${
                isProcessing
                  ? 'bg-paper-100 text-ink-300 border-ink/15 cursor-not-allowed'
                  : 'bg-paper-100 text-ink-500 hover:bg-paper-200 border-ink/30'
              }`}
            >
              <ArrowPathIcon className="w-5 h-5" />
              <span>Reset Background</span>
            </button>
          )}

          {/* Info Text */}
          <div className="text-center">
            <p className="font-mono text-[11px] uppercase tracking-[0.06em] text-ink-500 leading-relaxed">
              AI will automatically remove the background from your image. This may take a few seconds.
            </p>
          </div>
        </div>
      </motion.div>
    </div>
  )
}

export default MobileRemoveBGBottomSheet
