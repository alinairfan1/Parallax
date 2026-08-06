import { useState, useRef, useEffect } from 'react'
import { motion, useDragControls, AnimatePresence } from 'framer-motion'
import {
  XMarkIcon,
  TrashIcon,
  EyeIcon,
  EyeSlashIcon
} from '@heroicons/react/24/outline'
import { SHAPE_TYPES } from '../data/shapeTypes'

const FILL_TYPES = [
  { value: 'solid', label: 'Solid Color' },
  { value: 'linear', label: 'Linear Gradient' },
  { value: 'radial', label: 'Radial Gradient' },
  { value: 'transparent', label: 'Transparent' }
]

const BORDER_STYLES = [
  { value: 'solid', label: 'Solid' },
  { value: 'dashed', label: 'Dashed' },
  { value: 'dotted', label: 'Dotted' }
]

const MobileShapeEditBottomSheet = ({
  selectedShapeId,
  shapeElement,
  onUpdateShape,
  onDeleteShape,
  onClose,
  imageDimensions
}) => {
  const [isDragging, setIsDragging] = useState(false)
  const [translateY, setTranslateY] = useState(0)
  const dragControls = useDragControls()
  const sheetRef = useRef(null)
  const rafMapRef = useRef({})

  useEffect(() => {
    if (selectedShapeId && shapeElement) {
      setTranslateY(0)
    }
  }, [selectedShapeId, shapeElement])

  useEffect(() => {
    return () => {
      try {
        const map = rafMapRef.current || {}
        Object.values(map).forEach(id => cancelAnimationFrame(id))
      } catch {}
    }
  }, [])

  const scheduleUpdateWithRAF = (shapeId, field, value) => {
    if (!onUpdateShape) return
    const key = `${shapeId}:${field}`
    try {
      if (rafMapRef.current[key]) cancelAnimationFrame(rafMapRef.current[key])
    } catch {}
    rafMapRef.current[key] = requestAnimationFrame(() => {
      onUpdateShape(shapeId, { [field]: value })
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

  if (!selectedShapeId || !shapeElement) return null

  const updateShadow = (patch) => {
    const currentShadow = shapeElement.shadow || { enabled: false, blur: 0, offsetX: 0, offsetY: 0, color: '#000000' }
    onUpdateShape && onUpdateShape(selectedShapeId, { shadow: { ...currentShadow, ...patch } })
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
            <h3 className="font-sans text-lg font-semibold text-ink">Shape Settings</h3>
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
          {/* Shape Type */}
          <div>
            <label className="block text-sm font-medium text-ink-500 mb-2">Shape Type</label>
            <select
              value={shapeElement.type || 'rectangle'}
              onChange={(e) => onUpdateShape && onUpdateShape(selectedShapeId, { type: e.target.value })}
              className="w-full px-3 py-2 bg-paper-100 border border-ink/30 text-ink focus:border-rubylith-500 focus:ring-1 focus:ring-rubylith-500/30 transition-colors duration-150"
            >
              {SHAPE_TYPES.map((type) => (
                <option key={type.value} value={type.value}>
                  {type.icon} {type.label}
                </option>
              ))}
            </select>
          </div>

          {/* Corner Radius (rectangle only) */}
          {shapeElement.type === 'rectangle' && (
            <div>
              <label className="block text-sm font-medium text-ink-500 mb-3">
                Corner Radius: <span className="text-rubylith-600 font-semibold">{shapeElement.cornerRadius || 0}px</span>
              </label>
              <div className="flex gap-3 items-center">
                <input
                  type="range"
                  min="0"
                  max={Math.min(shapeElement.width || 200, shapeElement.height || 150) / 2}
                  value={shapeElement.cornerRadius || 0}
                  onChange={(e) => scheduleUpdateWithRAF(selectedShapeId, 'cornerRadius', parseInt(e.target.value))}
                  className="flex-1 custom-slider"
                />
                <input
                  type="number"
                  min="0"
                  value={shapeElement.cornerRadius || 0}
                  onChange={(e) => onUpdateShape && onUpdateShape(selectedShapeId, { cornerRadius: parseInt(e.target.value) || 0 })}
                  className="w-20 px-3 py-2 bg-paper-100 border border-ink/30 text-ink placeholder-ink-300 focus:border-rubylith-500 focus:ring-1 focus:ring-rubylith-500/30 transition-colors duration-150 text-center appearance-none"
                />
              </div>
            </div>
          )}

          {/* Show In Front of Text */}
          <div className="flex items-center justify-between">
            <label className="text-sm font-medium text-ink-500">Show In Front of Text</label>
            <button
              onClick={() => onUpdateShape && onUpdateShape(selectedShapeId, { inFrontOfText: !shapeElement.inFrontOfText })}
              role="switch"
              aria-checked={!!shapeElement.inFrontOfText}
              className={`relative inline-flex h-7 w-12 items-center rounded-full transition-colors duration-200 ease-in-out focus:outline-none ${
                shapeElement.inFrontOfText ? 'bg-rubylith-500' : 'bg-paper-300'
              }`}
            >
              <span
                className={`inline-block h-5 w-5 transform rounded-full bg-white transition-transform duration-200 ease-in-out ${
                  shapeElement.inFrontOfText ? 'translate-x-6' : 'translate-x-1'
                }`}
              />
            </button>
          </div>

          {/* Fill Type */}
          <div>
            <label className="block text-sm font-medium text-ink-500 mb-2">Fill Type</label>
            <select
              value={shapeElement.fillType || 'solid'}
              onChange={(e) => onUpdateShape && onUpdateShape(selectedShapeId, { fillType: e.target.value })}
              className="w-full px-3 py-2 bg-paper-100 border border-ink/30 text-ink focus:border-rubylith-500 focus:ring-1 focus:ring-rubylith-500/30 transition-colors duration-150"
            >
              {FILL_TYPES.map((type) => (
                <option key={type.value} value={type.value}>{type.label}</option>
              ))}
            </select>
          </div>

          {/* Solid Fill Color */}
          {(shapeElement.fillType || 'solid') === 'solid' && (
            <div>
              <label className="block text-sm font-medium text-ink-500 mb-3">Fill Color</label>
              <div className="flex gap-3 mb-3">
                <input
                  type="color"
                  value={shapeElement.fillColor || '#8B5CF6'}
                  onChange={(e) => onUpdateShape && onUpdateShape(selectedShapeId, { fillColor: e.target.value })}
                  className="w-12 h-10 border border-ink/30 bg-paper-100 cursor-pointer hover:border-rubylith-500 transition-colors duration-150"
                />
                <div className="flex-1">
                  <input
                    type="text"
                    value={shapeElement.fillColor || '#8B5CF6'}
                    onChange={(e) => onUpdateShape && onUpdateShape(selectedShapeId, { fillColor: e.target.value })}
                    placeholder="#8B5CF6"
                    className="w-full px-3 py-2 bg-paper-100 border border-ink/30 text-ink placeholder-ink-300 focus:border-rubylith-500 focus:ring-1 focus:ring-rubylith-500/30 transition-colors duration-150"
                  />
                </div>
              </div>
              <div className="grid grid-cols-6 gap-2">
                {['#FF6B6B', '#4ECDC4', '#45B7D1', '#96CEB4', '#FFEAA7', '#DDA0DD', '#98D8C8', '#F7DC6F', '#BB8FCE', '#85C1E9', '#F8C471', '#82E0AA'].map((color) => (
                  <button
                    key={color}
                    onClick={() => onUpdateShape && onUpdateShape(selectedShapeId, { fillType: 'solid', fillColor: color })}
                    className={`w-10 h-10 border-2 transition-colors duration-150 ${
                      shapeElement.fillColor === color ? 'border-ink' : 'border-ink/20 hover:border-ink/50'
                    }`}
                    style={{ backgroundColor: color }}
                  />
                ))}
              </div>
            </div>
          )}

          {/* Gradient Fill */}
          {(shapeElement.fillType === 'linear' || shapeElement.fillType === 'radial') && (
            <div className="space-y-4">
              <div>
                <label className="block text-sm font-medium text-ink-500 mb-2">Start Color</label>
                <div className="flex gap-3">
                  <input
                    type="color"
                    value={shapeElement.gradientStart || '#EC4899'}
                    onChange={(e) => onUpdateShape && onUpdateShape(selectedShapeId, { gradientStart: e.target.value })}
                    className="w-12 h-10 border border-ink/30 bg-paper-100 cursor-pointer hover:border-rubylith-500 transition-colors duration-150"
                  />
                  <div className="flex-1">
                    <input
                      type="text"
                      value={shapeElement.gradientStart || '#EC4899'}
                      onChange={(e) => onUpdateShape && onUpdateShape(selectedShapeId, { gradientStart: e.target.value })}
                      placeholder="#EC4899"
                      className="w-full px-3 py-2 bg-paper-100 border border-ink/30 text-ink placeholder-ink-300 focus:border-rubylith-500 focus:ring-1 focus:ring-rubylith-500/30 transition-colors duration-150"
                    />
                  </div>
                </div>
              </div>
              <div>
                <label className="block text-sm font-medium text-ink-500 mb-2">End Color</label>
                <div className="flex gap-3">
                  <input
                    type="color"
                    value={shapeElement.gradientEnd || '#8B5CF6'}
                    onChange={(e) => onUpdateShape && onUpdateShape(selectedShapeId, { gradientEnd: e.target.value })}
                    className="w-12 h-10 border border-ink/30 bg-paper-100 cursor-pointer hover:border-rubylith-500 transition-colors duration-150"
                  />
                  <div className="flex-1">
                    <input
                      type="text"
                      value={shapeElement.gradientEnd || '#8B5CF6'}
                      onChange={(e) => onUpdateShape && onUpdateShape(selectedShapeId, { gradientEnd: e.target.value })}
                      placeholder="#8B5CF6"
                      className="w-full px-3 py-2 bg-paper-100 border border-ink/30 text-ink placeholder-ink-300 focus:border-rubylith-500 focus:ring-1 focus:ring-rubylith-500/30 transition-colors duration-150"
                    />
                  </div>
                </div>
              </div>
              {shapeElement.fillType === 'linear' && (
                <div>
                  <label className="block text-sm font-medium text-ink-500 mb-3">
                    Gradient Direction: <span className="text-rubylith-600 font-semibold">{shapeElement.gradientDirection || 0}°</span>
                  </label>
                  <div className="flex gap-3 items-center">
                    <input
                      type="range"
                      min="0"
                      max="360"
                      value={shapeElement.gradientDirection || 0}
                      onChange={(e) => scheduleUpdateWithRAF(selectedShapeId, 'gradientDirection', parseInt(e.target.value))}
                      className="flex-1 custom-slider"
                    />
                    <input
                      type="number"
                      min="0"
                      max="360"
                      value={shapeElement.gradientDirection || 0}
                      onChange={(e) => onUpdateShape && onUpdateShape(selectedShapeId, { gradientDirection: parseInt(e.target.value) || 0 })}
                      className="w-20 px-3 py-2 bg-paper-100 border border-ink/30 text-ink placeholder-ink-300 focus:border-rubylith-500 focus:ring-1 focus:ring-rubylith-500/30 transition-colors duration-150 text-center appearance-none"
                    />
                  </div>
                </div>
              )}
            </div>
          )}

          {/* Border Width */}
          <div>
            <label className="block text-sm font-medium text-ink-500 mb-3">
              Border Width: <span className="text-rubylith-600 font-semibold">{shapeElement.borderWidth || 0}px</span>
            </label>
            <div className="flex gap-3 items-center">
              <input
                type="range"
                min="0"
                max="20"
                value={shapeElement.borderWidth || 0}
                onChange={(e) => scheduleUpdateWithRAF(selectedShapeId, 'borderWidth', parseInt(e.target.value))}
                className="flex-1 custom-slider"
              />
              <input
                type="number"
                min="0"
                max="20"
                value={shapeElement.borderWidth || 0}
                onChange={(e) => onUpdateShape && onUpdateShape(selectedShapeId, { borderWidth: parseInt(e.target.value) || 0 })}
                className="w-20 px-3 py-2 bg-paper-100 border border-ink/30 text-ink placeholder-ink-300 focus:border-rubylith-500 focus:ring-1 focus:ring-rubylith-500/30 transition-colors duration-150 text-center appearance-none"
              />
            </div>
          </div>

          {shapeElement.borderWidth > 0 && (
            <>
              <div>
                <label className="block text-sm font-medium text-ink-500 mb-2">Border Color</label>
                <div className="flex gap-3">
                  <input
                    type="color"
                    value={shapeElement.borderColor || '#374151'}
                    onChange={(e) => onUpdateShape && onUpdateShape(selectedShapeId, { borderColor: e.target.value })}
                    className="w-12 h-10 border border-ink/30 bg-paper-100 cursor-pointer hover:border-rubylith-500 transition-colors duration-150"
                  />
                  <div className="flex-1">
                    <input
                      type="text"
                      value={shapeElement.borderColor || '#374151'}
                      onChange={(e) => onUpdateShape && onUpdateShape(selectedShapeId, { borderColor: e.target.value })}
                      placeholder="#374151"
                      className="w-full px-3 py-2 bg-paper-100 border border-ink/30 text-ink placeholder-ink-300 focus:border-rubylith-500 focus:ring-1 focus:ring-rubylith-500/30 transition-colors duration-150"
                    />
                  </div>
                </div>
              </div>
              <div>
                <label className="block text-sm font-medium text-ink-500 mb-2">Border Style</label>
                <select
                  value={shapeElement.borderStyle || 'solid'}
                  onChange={(e) => onUpdateShape && onUpdateShape(selectedShapeId, { borderStyle: e.target.value })}
                  className="w-full px-3 py-2 bg-paper-100 border border-ink/30 text-ink focus:border-rubylith-500 focus:ring-1 focus:ring-rubylith-500/30 transition-colors duration-150"
                >
                  {BORDER_STYLES.map((style) => (
                    <option key={style.value} value={style.value}>{style.label}</option>
                  ))}
                </select>
              </div>
            </>
          )}

          {/* Maintain Aspect Ratio */}
          <div className="flex items-center space-x-2">
            <input
              type="checkbox"
              id={`aspect-${selectedShapeId}`}
              checked={!!shapeElement.maintainAspectRatio}
              onChange={(e) => onUpdateShape && onUpdateShape(selectedShapeId, { maintainAspectRatio: e.target.checked })}
              className="w-4 h-4 text-rubylith-500 bg-paper-100 border-ink/30 focus:ring-rubylith-500"
            />
            <label htmlFor={`aspect-${selectedShapeId}`} className="text-sm font-medium text-ink-500">
              Maintain Aspect Ratio
            </label>
          </div>

          {/* Width */}
          <div>
            <label className="block text-sm font-medium text-ink-500 mb-3">
              Width: <span className="text-rubylith-600 font-semibold">{Math.round(shapeElement.width || 200)}px</span>
            </label>
            <div className="flex gap-3 items-center">
              <input
                type="range"
                min="10"
                max={imageDimensions?.width || 1000}
                value={shapeElement.width || 200}
                onChange={(e) => {
                  const value = parseInt(e.target.value)
                  scheduleUpdateWithRAF(selectedShapeId, 'width', value)
                  if (shapeElement.maintainAspectRatio && shapeElement.width) {
                    const aspectRatio = shapeElement.height / shapeElement.width
                    scheduleUpdateWithRAF(selectedShapeId, 'height', value * aspectRatio)
                  }
                }}
                className="flex-1 custom-slider"
              />
              <input
                type="number"
                min="10"
                value={Math.round(shapeElement.width || 200)}
                onChange={(e) => {
                  const value = parseInt(e.target.value) || 200
                  const updates = { width: value }
                  if (shapeElement.maintainAspectRatio && shapeElement.width) {
                    const aspectRatio = shapeElement.height / shapeElement.width
                    updates.height = value * aspectRatio
                  }
                  onUpdateShape && onUpdateShape(selectedShapeId, updates)
                }}
                className="w-20 px-3 py-2 bg-paper-100 border border-ink/30 text-ink placeholder-ink-300 focus:border-rubylith-500 focus:ring-1 focus:ring-rubylith-500/30 transition-colors duration-150 text-center appearance-none"
              />
            </div>
          </div>

          {/* Height */}
          <div>
            <label className="block text-sm font-medium text-ink-500 mb-3">
              Height: <span className="text-rubylith-600 font-semibold">{Math.round(shapeElement.height || 150)}px</span>
            </label>
            <div className="flex gap-3 items-center">
              <input
                type="range"
                min="10"
                max={imageDimensions?.height || 1000}
                value={shapeElement.height || 150}
                onChange={(e) => {
                  const value = parseInt(e.target.value)
                  scheduleUpdateWithRAF(selectedShapeId, 'height', value)
                  if (shapeElement.maintainAspectRatio && shapeElement.height) {
                    const aspectRatio = shapeElement.width / shapeElement.height
                    scheduleUpdateWithRAF(selectedShapeId, 'width', value * aspectRatio)
                  }
                }}
                className="flex-1 custom-slider"
              />
              <input
                type="number"
                min="10"
                value={Math.round(shapeElement.height || 150)}
                onChange={(e) => {
                  const value = parseInt(e.target.value) || 150
                  const updates = { height: value }
                  if (shapeElement.maintainAspectRatio && shapeElement.height) {
                    const aspectRatio = shapeElement.width / shapeElement.height
                    updates.width = value * aspectRatio
                  }
                  onUpdateShape && onUpdateShape(selectedShapeId, updates)
                }}
                className="w-20 px-3 py-2 bg-paper-100 border border-ink/30 text-ink placeholder-ink-300 focus:border-rubylith-500 focus:ring-1 focus:ring-rubylith-500/30 transition-colors duration-150 text-center appearance-none"
              />
            </div>
          </div>

          {/* X Position */}
          <div>
            <label className="block text-sm font-medium text-ink-500 mb-3">
              X Position: <span className="text-rubylith-600 font-semibold">{Math.round(shapeElement.x || 0)}px</span>
            </label>
            <div className="flex gap-3 items-center">
              <input
                type="range"
                min={-(shapeElement.width || 200) / 2}
                max={(imageDimensions?.width || 0) - (shapeElement.width || 200) / 2}
                value={shapeElement.x || 0}
                onChange={(e) => scheduleUpdateWithRAF(selectedShapeId, 'x', parseInt(e.target.value))}
                className="flex-1 custom-slider"
              />
              <input
                type="number"
                value={Math.round(shapeElement.x || 0)}
                onChange={(e) => onUpdateShape && onUpdateShape(selectedShapeId, { x: parseInt(e.target.value) || 0 })}
                className="w-20 px-3 py-2 bg-paper-100 border border-ink/30 text-ink placeholder-ink-300 focus:border-rubylith-500 focus:ring-1 focus:ring-rubylith-500/30 transition-colors duration-150 text-center appearance-none"
              />
            </div>
          </div>

          {/* Y Position */}
          <div>
            <label className="block text-sm font-medium text-ink-500 mb-3">
              Y Position: <span className="text-rubylith-600 font-semibold">{Math.round(shapeElement.y || 0)}px</span>
            </label>
            <div className="flex gap-3 items-center">
              <input
                type="range"
                min={-(shapeElement.height || 150) / 2}
                max={(imageDimensions?.height || 0) - (shapeElement.height || 150) / 2}
                value={shapeElement.y || 0}
                onChange={(e) => scheduleUpdateWithRAF(selectedShapeId, 'y', parseInt(e.target.value))}
                className="flex-1 custom-slider"
              />
              <input
                type="number"
                value={Math.round(shapeElement.y || 0)}
                onChange={(e) => onUpdateShape && onUpdateShape(selectedShapeId, { y: parseInt(e.target.value) || 0 })}
                className="w-20 px-3 py-2 bg-paper-100 border border-ink/30 text-ink placeholder-ink-300 focus:border-rubylith-500 focus:ring-1 focus:ring-rubylith-500/30 transition-colors duration-150 text-center appearance-none"
              />
            </div>
          </div>

          {/* Rotation */}
          <div>
            <label className="block text-sm font-medium text-ink-500 mb-3">
              Rotation: <span className="text-rubylith-600 font-semibold">{shapeElement.rotation || 0}°</span>
            </label>
            <div className="flex gap-3 items-center">
              <input
                type="range"
                min="0"
                max="360"
                value={shapeElement.rotation || 0}
                onChange={(e) => scheduleUpdateWithRAF(selectedShapeId, 'rotation', parseInt(e.target.value))}
                className="flex-1 custom-slider"
              />
              <input
                type="number"
                min="0"
                max="360"
                value={shapeElement.rotation || 0}
                onChange={(e) => onUpdateShape && onUpdateShape(selectedShapeId, { rotation: parseInt(e.target.value) || 0 })}
                className="w-20 px-3 py-2 bg-paper-100 border border-ink/30 text-ink placeholder-ink-300 focus:border-rubylith-500 focus:ring-1 focus:ring-rubylith-500/30 transition-colors duration-150 text-center appearance-none"
              />
            </div>
          </div>

          {/* Opacity */}
          <div>
            <label className="block text-sm font-medium text-ink-500 mb-3">
              Opacity: <span className="text-rubylith-600 font-semibold">{Math.round((shapeElement.opacity || 1) * 100)}%</span>
            </label>
            <div className="flex gap-3 items-center">
              <input
                type="range"
                min="0"
                max="1"
                step="0.01"
                value={shapeElement.opacity || 1}
                onChange={(e) => scheduleUpdateWithRAF(selectedShapeId, 'opacity', parseFloat(e.target.value))}
                className="flex-1 custom-slider"
              />
              <input
                type="number"
                min="0"
                max="100"
                value={Math.round((shapeElement.opacity || 1) * 100)}
                onChange={(e) => onUpdateShape && onUpdateShape(selectedShapeId, { opacity: (parseInt(e.target.value) || 0) / 100 })}
                className="w-20 px-3 py-2 bg-paper-100 border border-ink/30 text-ink placeholder-ink-300 focus:border-rubylith-500 focus:ring-1 focus:ring-rubylith-500/30 transition-colors duration-150 text-center appearance-none"
              />
            </div>
          </div>

          {/* Shadow Controls */}
          <div className="space-y-3">
            <div className="flex items-center justify-between">
              <label className="text-sm font-medium text-ink-500">Shape Shadow</label>
              <button
                onClick={() => updateShadow({ enabled: !shapeElement.shadow?.enabled })}
                role="switch"
                aria-checked={!!shapeElement.shadow?.enabled}
                className={`relative inline-flex h-7 w-12 items-center rounded-full transition-colors duration-200 ease-in-out focus:outline-none ${
                  shapeElement.shadow?.enabled ? 'bg-rubylith-500' : 'bg-paper-300'
                }`}
              >
                <span
                  className={`inline-block h-5 w-5 transform rounded-full bg-white transition-transform duration-200 ease-in-out ${
                    shapeElement.shadow?.enabled ? 'translate-x-6' : 'translate-x-1'
                  }`}
                />
              </button>
            </div>

            <AnimatePresence>
              {shapeElement.shadow?.enabled && (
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
                        value={shapeElement.shadow?.color || '#000000'}
                        onChange={(e) => updateShadow({ color: e.target.value })}
                        className="w-12 h-10 border border-ink/30 bg-paper-100 cursor-pointer hover:border-rubylith-500 transition-colors duration-150"
                      />
                      <div className="flex-1">
                        <input
                          type="text"
                          value={shapeElement.shadow?.color || '#000000'}
                          onChange={(e) => updateShadow({ color: e.target.value })}
                          placeholder="#000000"
                          className="w-full px-3 py-2 bg-paper-100 border border-ink/30 text-ink placeholder-ink-300 focus:border-rubylith-500 focus:ring-1 focus:ring-rubylith-500/30 transition-colors duration-150"
                        />
                      </div>
                    </div>
                  </div>

                  <div>
                    <label className="block text-sm font-medium text-ink-500 mb-3">
                      Blur: <span className="text-rubylith-600 font-semibold">{shapeElement.shadow?.blur || 0}px</span>
                    </label>
                    <div className="flex gap-3 items-center">
                      <input
                        type="range"
                        min="0"
                        max="50"
                        value={shapeElement.shadow?.blur || 0}
                        onChange={(e) => updateShadow({ blur: parseInt(e.target.value) })}
                        className="flex-1 custom-slider"
                      />
                      <input
                        type="number"
                        min="0"
                        max="50"
                        value={shapeElement.shadow?.blur || 0}
                        onChange={(e) => updateShadow({ blur: parseInt(e.target.value) || 0 })}
                        className="w-20 px-3 py-2 bg-paper-100 border border-ink/30 text-ink placeholder-ink-300 focus:border-rubylith-500 focus:ring-1 focus:ring-rubylith-500/30 transition-colors duration-150 text-center appearance-none"
                      />
                    </div>
                  </div>

                  <div>
                    <label className="block text-sm font-medium text-ink-500 mb-3">
                      Offset X: <span className="text-rubylith-600 font-semibold">{shapeElement.shadow?.offsetX || 0}px</span>
                    </label>
                    <div className="flex gap-3 items-center">
                      <input
                        type="range"
                        min="-20"
                        max="20"
                        value={shapeElement.shadow?.offsetX || 0}
                        onChange={(e) => updateShadow({ offsetX: parseInt(e.target.value) })}
                        className="flex-1 custom-slider"
                      />
                      <input
                        type="number"
                        min="-20"
                        max="20"
                        value={shapeElement.shadow?.offsetX || 0}
                        onChange={(e) => updateShadow({ offsetX: parseInt(e.target.value) || 0 })}
                        className="w-20 px-3 py-2 bg-paper-100 border border-ink/30 text-ink placeholder-ink-300 focus:border-rubylith-500 focus:ring-1 focus:ring-rubylith-500/30 transition-colors duration-150 text-center appearance-none"
                      />
                    </div>
                  </div>

                  <div>
                    <label className="block text-sm font-medium text-ink-500 mb-3">
                      Offset Y: <span className="text-rubylith-600 font-semibold">{shapeElement.shadow?.offsetY || 0}px</span>
                    </label>
                    <div className="flex gap-3 items-center">
                      <input
                        type="range"
                        min="-20"
                        max="20"
                        value={shapeElement.shadow?.offsetY || 0}
                        onChange={(e) => updateShadow({ offsetY: parseInt(e.target.value) })}
                        className="flex-1 custom-slider"
                      />
                      <input
                        type="number"
                        min="-20"
                        max="20"
                        value={shapeElement.shadow?.offsetY || 0}
                        onChange={(e) => updateShadow({ offsetY: parseInt(e.target.value) || 0 })}
                        className="w-20 px-3 py-2 bg-paper-100 border border-ink/30 text-ink placeholder-ink-300 focus:border-rubylith-500 focus:ring-1 focus:ring-rubylith-500/30 transition-colors duration-150 text-center appearance-none"
                      />
                    </div>
                  </div>

                  <div>
                    <label className="block text-sm font-medium text-ink-500 mb-2">Quick Presets</label>
                    <div className="grid grid-cols-2 gap-2">
                      <button
                        onClick={() => updateShadow({ enabled: true, blur: 2, offsetX: 1, offsetY: 1, color: '#000000' })}
                        className="px-3 py-2 text-sm bg-paper-100 hover:bg-paper-200 text-ink border border-ink/20 transition-colors duration-150"
                      >
                        Subtle
                      </button>
                      <button
                        onClick={() => updateShadow({ enabled: true, blur: 8, offsetX: 3, offsetY: 3, color: '#000000' })}
                        className="px-3 py-2 text-sm bg-paper-100 hover:bg-paper-200 text-ink border border-ink/20 transition-colors duration-150"
                      >
                        Strong
                      </button>
                      <button
                        onClick={() => updateShadow({ enabled: true, blur: 15, offsetX: 0, offsetY: 0, color: '#000000' })}
                        className="px-3 py-2 text-sm bg-paper-100 hover:bg-paper-200 text-ink border border-ink/20 transition-colors duration-150"
                      >
                        Glow
                      </button>
                      <button
                        onClick={() => updateShadow({ enabled: true, blur: 5, offsetX: -2, offsetY: 2, color: '#000000' })}
                        className="px-3 py-2 text-sm bg-paper-100 hover:bg-paper-200 text-ink border border-ink/20 transition-colors duration-150"
                      >
                        Drop
                      </button>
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
              onClick={() => onUpdateShape && onUpdateShape(selectedShapeId, { visible: !shapeElement.visible })}
              className={`flex items-center space-x-2 px-3 py-2 border transition-colors duration-150 ${
                shapeElement.visible
                  ? 'bg-rubylith-50 text-rubylith-600 border-rubylith-500'
                  : 'bg-paper-100 text-ink-500 border-ink/20'
              }`}
            >
              {shapeElement.visible ? (
                <EyeIcon className="w-4 h-4" />
              ) : (
                <EyeSlashIcon className="w-4 h-4" />
              )}
              <span className="text-sm">{shapeElement.visible ? 'Visible' : 'Hidden'}</span>
            </button>
          </div>

          {/* Delete Button */}
          <div className="pt-4 border-t border-ink/15">
            <button
              onClick={() => {
                onDeleteShape && onDeleteShape(selectedShapeId)
                onClose()
              }}
              className="w-full flex items-center justify-center space-x-2 px-4 py-3 bg-rubylith-50 text-rubylith-600 border border-rubylith-500 hover:bg-rubylith-100 transition-colors duration-150"
            >
              <TrashIcon className="w-4 h-4" />
              <span className="font-medium">Delete Shape</span>
            </button>
          </div>
        </div>
      </motion.div>
    </div>
  )
}

export default MobileShapeEditBottomSheet
