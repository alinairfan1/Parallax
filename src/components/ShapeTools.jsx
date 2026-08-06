import { useState, useCallback, useEffect, useRef } from 'react'
import { motion, AnimatePresence } from 'framer-motion'
import {
  PlusIcon,
  TrashIcon,
  Square3Stack3DIcon,
  DocumentDuplicateIcon,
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


const ShapeTools = ({ 
  selectedShapeId, 
  shapeElements, 
  onUpdateShape, 
  onDeleteShape, 
  onSelectShape, 
  onAddShape,
  imageDimensions,
  isMobile = false,
  hasImage = true
}) => {
  const [isExpanded, setIsExpanded] = useState(shapeElements.length > 0)
  const [expandedShapeId, setExpandedShapeId] = useState(null)
  // Skip the enter animation when this panel mounts already populated (e.g. switching
  // back to a tab that has elements) — it's not new content appearing, just being
  // revealed again. A genuine empty-to-populated transition later still animates.
  const skipEnterAnimRef = useRef(shapeElements.length > 0)
  const rafMapRef = useRef({})

  // Smooth update function using requestAnimationFrame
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

  // Cleanup any pending RAF callbacks on unmount
  useEffect(() => {
    return () => {
      try {
        const map = rafMapRef.current || {}
        Object.values(map).forEach(id => cancelAnimationFrame(id))
      } catch {}
    }
  }, [])

  // Auto-expand when shapes exist, collapse when no shapes exist
  useEffect(() => {
    if (shapeElements.length > 0) {
      setIsExpanded(true)
    } else {
      setIsExpanded(false)
      setExpandedShapeId(null)
    }
  }, [shapeElements.length])

  // Auto-open/expand dropdown to follow the selected shape; collapse when deselected
  useEffect(() => {
    if (selectedShapeId) {
      setIsExpanded(true)
      setExpandedShapeId(selectedShapeId)
    } else if (expandedShapeId) {
      setExpandedShapeId(null)
    }
  }, [selectedShapeId, expandedShapeId])

  const handleAddShape = useCallback(() => {
    if (!hasImage) return

    const newShape = {
      id: Date.now() + Math.random(),
      type: 'rectangle',
      x: imageDimensions.width * 0.1,
      y: imageDimensions.height * 0.1,
      width: 200,
      height: 150,
      rotation: 0,
      fillType: 'solid',
      fillColor: '#8B5CF6',
      gradientStart: '#EC4899',
      gradientEnd: '#8B5CF6',
      gradientDirection: 0,
      borderColor: '#374151',
      borderWidth: 0,
      borderStyle: 'solid',
      cornerRadius: 0,
      opacity: 1,
      maintainAspectRatio: false,
      shadow: {
        enabled: false,
        blur: 10,
        offsetX: 0,
        offsetY: 0,
        color: '#000000'
      },
      visible: true,
      zIndex: Date.now()
    }

    onAddShape(newShape)
    setIsExpanded(true)
    // expandedShapeId is now automatically managed by useEffect
  }, [hasImage, imageDimensions, onAddShape])

  const handleSelectShape = useCallback((shapeId) => {
    if (onSelectShape) {
      if (selectedShapeId === shapeId) {
        // Toggle selection off on second click
        onSelectShape(null)
      } else {
        onSelectShape(shapeId)
      }
    }
  }, [onSelectShape, selectedShapeId])

  const handleDeleteShape = useCallback((shapeId) => {
    onDeleteShape(shapeId)
    if (expandedShapeId === shapeId) {
      setExpandedShapeId(null)
    }
  }, [onDeleteShape, expandedShapeId])

  const handleDuplicateShape = useCallback((shape) => {
    const duplicatedShape = {
      ...shape,
      id: Date.now() + Math.random(),
      x: shape.x + 20,
      y: shape.y + 20,
      zIndex: Date.now()
    }
    onAddShape(duplicatedShape)
    // expandedShapeId is now automatically managed by useEffect
  }, [onAddShape])

  const getShapePreview = (shape) => {
    const typeInfo = SHAPE_TYPES.find(t => t.value === shape.type)
    return typeInfo ? typeInfo.icon : '◆'
  }


  return (
    <div className="h-full shape-tools-container flex flex-col">
      <AnimatePresence>
        {!isExpanded ? (
          // Initial state - Only Add Shape button
          <div className="text-center px-6 py-8">
            {/* Add Shape Button */}
            <button
              onClick={() => handleAddShape()}
              disabled={!hasImage}
              className={`font-sans font-semibold py-3 px-6 transition-colors duration-150 w-full mb-8 border-2 ${
                hasImage
                  ? 'bg-rubylith-500 hover:bg-rubylith-600 text-paper-50 border-ink shadow-plate-sm cursor-pointer'
                  : 'bg-paper-200 text-ink-300 border-ink/20 cursor-not-allowed'
              }`}
            >
              <div className="flex items-center justify-center space-x-3">
                <PlusIcon className="w-6 h-6" />
                <span className="text-base font-semibold">Add Shape</span>
              </div>
            </button>


            <div>
              <Square3Stack3DIcon className="w-12 h-12 mx-auto text-ink-300 mb-3" />
              <h3 className="font-sans text-lg font-semibold text-ink mb-2">Shape Tools</h3>
              <p className="font-mono text-[11px] uppercase tracking-[0.1em] text-ink-500">
                {hasImage ? 'Add shapes to your image' : 'Add an image to use shape tools'}
              </p>
            </div>
          </div>
        ) : (
          // Expanded state - Shape list and editing panels
          <motion.div
            key="expanded"
            initial={skipEnterAnimRef.current ? false : { opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            exit={{ opacity: 0, y: 20 }}
            transition={{ duration: 0.2 }}
            className="flex flex-col h-full px-6 py-6"
          >
            {/* Header */}
            <div className="flex items-center justify-between mb-4">
              <h3 className="font-sans text-base font-semibold text-ink">Shape Elements</h3>
              <button
                onClick={() => handleAddShape()}
                className="bg-rubylith-500 hover:bg-rubylith-600 text-paper-50 p-2 border-2 border-ink transition-colors duration-150"
                title="Add New Shape"
              >
                <PlusIcon className="w-5 h-5" />
              </button>
            </div>

            {/* Divider Line */}
            <div className="border-b border-ink/15 mb-4"></div>

            {/* Shape Elements List */}
            <div
              className="space-y-3 flex-1 min-h-0 overflow-y-auto pr-2 -mr-2"
              style={{ scrollbarGutter: 'stable' }}
            >
              {shapeElements.map((shapeElement, index) => {
                const isSelected = selectedShapeId === shapeElement.id
                const isExpanded = expandedShapeId === shapeElement.id

                return (
                  <div
                    key={shapeElement.id}
                    className={`group relative p-3 transition-colors duration-150 cursor-pointer border-2 ${
                      isSelected
                        ? 'bg-rubylith-50 border-rubylith-500'
                        : 'bg-paper-100 hover:bg-paper-200 border-ink/15 hover:border-ink/30'
                    }`}
                    onClick={() => {
                      handleSelectShape(shapeElement.id)
                      // Toggle dropdown on click - open if closed, close if open
                      if (selectedShapeId === shapeElement.id && expandedShapeId === shapeElement.id) {
                        // If clicking on the same selected shape and it's expanded, close it
                        setExpandedShapeId(null)
                      } else if (selectedShapeId === shapeElement.id) {
                        // If clicking on the same selected shape but it's not expanded, open it
                        setExpandedShapeId(shapeElement.id)
                      } else {
                        // If clicking on a different shape, open it
                        setExpandedShapeId(shapeElement.id)
                      }
                    }}
                  >
                    <div className="flex items-center justify-between">
                      <div className="flex items-center space-x-3 flex-1 min-w-0">
                        <div className="flex-shrink-0 w-4 h-4 flex items-center justify-center">
                          {isSelected ? (
                            <div className="w-2.5 h-2.5 bg-rubylith-500"></div>
                          ) : (
                            <div className="w-2.5 h-2.5 bg-ink-300"></div>
                          )}
                        </div>

                        <div className="flex-1 min-w-0">
                          <div className="text-sm font-semibold text-ink truncate mb-1 flex items-center space-x-2">
                            <span className="text-lg">{getShapePreview(shapeElement)}</span>
                            <span>{SHAPE_TYPES.find(t => t.value === shapeElement.type)?.label}</span>
                          </div>
                          <div className="font-mono text-[10px] uppercase tracking-[0.06em] text-ink-500 flex items-center space-x-2">
                            <span className="px-1.5 py-0.5 bg-paper-200">
                              {Math.round(shapeElement.width)}×{Math.round(shapeElement.height)}
                            </span>
                            <span className="px-1.5 py-0.5 bg-paper-200">
                              {Math.round(shapeElement.opacity * 100)}%
                            </span>
                          </div>
                        </div>
                      </div>

                      <div className="flex items-center space-x-1">
                        {/* Visibility Toggle */}
                        <button
                          onClick={(e) => {
                            e.stopPropagation()
                            onUpdateShape(shapeElement.id, { visible: !shapeElement.visible })
                          }}
                          className="opacity-0 group-hover:opacity-100 transition-opacity duration-150 p-2 hover:bg-paper-200"
                          title={shapeElement.visible ? "Hide Shape" : "Show Shape"}
                          aria-label={shapeElement.visible ? "Hide Shape" : "Show Shape"}
                        >
                          {shapeElement.visible ? (
                            <EyeIcon className="w-4 h-4 text-ink-500" />
                          ) : (
                            <EyeSlashIcon className="w-4 h-4 text-ink-300" />
                          )}
                        </button>

                        {/* Duplicate Button */}
                        <button
                          onClick={(e) => {
                            e.stopPropagation()
                            handleDuplicateShape(shapeElement)
                          }}
                          className="opacity-0 group-hover:opacity-100 transition-opacity duration-150 p-2 hover:bg-reg-300/20"
                          title="Duplicate Shape"
                          aria-label="Duplicate Shape"
                        >
                          <DocumentDuplicateIcon className="w-4 h-4 text-reg-500" />
                        </button>

                        {/* Delete Button */}
                        <button
                          onClick={(e) => {
                            e.stopPropagation()
                            handleDeleteShape(shapeElement.id)
                          }}
                          className="opacity-0 group-hover:opacity-100 transition-opacity duration-150 p-2 hover:bg-rubylith-50"
                          title="Delete Shape"
                          aria-label="Delete Shape"
                        >
                          <TrashIcon className="w-4 h-4 text-rubylith-600" />
                        </button>

                      </div>
                    </div>

                    {/* Inline editing panel for expanded shape */}
                    <AnimatePresence>
                      {isExpanded && (
                        <motion.div
                          initial={{ opacity: 0, height: 0, y: 10 }}
                          animate={{ opacity: 1, height: 'auto', y: 0 }}
                          exit={{ opacity: 0, height: 0, y: -10 }}
                          transition={{ duration: 0.2 }}
                          className="mt-3 pt-3 border-t border-ink/15 space-y-4 flex flex-col"
                          onClick={(e) => e.stopPropagation()}
                        >
                          {/* Shape Type */}
                          <div className="space-y-2">
                            <label className="text-xs font-medium text-ink-500">Shape Type</label>
                            <select
                              value={shapeElement.type}
                              onChange={(e) => onUpdateShape(shapeElement.id, { type: e.target.value })}
                              className="w-full px-2 py-1 text-sm bg-paper-50 border border-ink/30 text-ink"
                            >
                              {SHAPE_TYPES.map(type => (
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
                                  max={Math.min(shapeElement.width, shapeElement.height) / 2}
                                  value={shapeElement.cornerRadius || 0}
                                  onChange={(e) => scheduleUpdateWithRAF(shapeElement.id, 'cornerRadius', parseInt(e.target.value))}
                                  className="flex-1 custom-slider"
                                />
                                <input
                                  type="number"
                                  min="0"
                                  max={Math.min(shapeElement.width, shapeElement.height) / 2}
                                  value={shapeElement.cornerRadius || 0}
                                  onChange={(e) => onUpdateShape(shapeElement.id, { cornerRadius: parseInt(e.target.value) || 0 })}
                                  className="w-16 px-3 py-2 bg-paper-50 border border-ink/30 text-ink placeholder-ink-300 focus:border-rubylith-500 focus:ring-1 focus:ring-rubylith-500/30 transition-colors duration-150 text-center appearance-none"
                                />
                              </div>
                            </div>
                          )}

                          {/* In Front of Text */}
                          <div className="flex items-center justify-between">
                            <label className="text-sm font-medium text-ink-500">Show In Front of Text</label>
                            <button
                              onClick={() => onUpdateShape(shapeElement.id, { inFrontOfText: !shapeElement.inFrontOfText })}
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

                          {/* Fill Settings */}
                          <div className="space-y-3">
                            <div className="space-y-2">
                              <label className="text-xs font-medium text-ink-500">Fill Type</label>
                              <select
                                value={shapeElement.fillType}
                                onChange={(e) => onUpdateShape(shapeElement.id, { fillType: e.target.value })}
                                className="w-full px-2 py-1 text-sm bg-paper-50 border border-ink/30 text-ink"
                              >
                                {FILL_TYPES.map(type => (
                                  <option key={type.value} value={type.value}>{type.label}</option>
                                ))}
                              </select>
                            </div>

                            {shapeElement.fillType === 'solid' && (
                              <div>
                                <label className="block text-sm font-medium text-ink-500 mb-2">Fill Color</label>
                                <div className="flex gap-3">
                                  <input
                                    type="color"
                                    value={shapeElement.fillColor || '#8B5CF6'}
                                    onChange={(e) => onUpdateShape(shapeElement.id, { fillColor: e.target.value })}
                                    className="w-12 h-10 border border-ink/30 bg-paper-50 cursor-pointer hover:border-rubylith-500 transition-colors duration-150"
                                  />
                                  <div className="flex-1">
                                    <input
                                      type="text"
                                      value={shapeElement.fillColor || '#8B5CF6'}
                                      onChange={(e) => onUpdateShape(shapeElement.id, { fillColor: e.target.value })}
                                      placeholder="#8B5CF6"
                                      className="w-full px-3 py-2 bg-paper-50 border border-ink/30 text-ink placeholder-ink-300 focus:border-rubylith-500 focus:ring-1 focus:ring-rubylith-500/30 transition-colors duration-150"
                                    />
                                  </div>
                                </div>
                              </div>
                            )}

                            {(shapeElement.fillType === 'linear' || shapeElement.fillType === 'radial') && (
                              <div className="space-y-3">
                                <div>
                                  <label className="block text-sm font-medium text-ink-500 mb-2">Start Color</label>
                                  <div className="flex gap-3">
                                    <input
                                      type="color"
                                      value={shapeElement.gradientStart || '#EC4899'}
                                      onChange={(e) => onUpdateShape(shapeElement.id, { gradientStart: e.target.value })}
                                      className="w-12 h-10 border border-ink/30 bg-paper-50 cursor-pointer hover:border-rubylith-500 transition-colors duration-150"
                                    />
                                    <div className="flex-1">
                                      <input
                                        type="text"
                                        value={shapeElement.gradientStart || '#EC4899'}
                                        onChange={(e) => onUpdateShape(shapeElement.id, { gradientStart: e.target.value })}
                                        placeholder="#EC4899"
                                        className="w-full px-3 py-2 bg-paper-50 border border-ink/30 text-ink placeholder-ink-300 focus:border-rubylith-500 focus:ring-1 focus:ring-rubylith-500/30 transition-colors duration-150"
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
                                      onChange={(e) => onUpdateShape(shapeElement.id, { gradientEnd: e.target.value })}
                                      className="w-12 h-10 border border-ink/30 bg-paper-50 cursor-pointer hover:border-rubylith-500 transition-colors duration-150"
                                    />
                                    <div className="flex-1">
                                      <input
                                        type="text"
                                        value={shapeElement.gradientEnd || '#8B5CF6'}
                                        onChange={(e) => onUpdateShape(shapeElement.id, { gradientEnd: e.target.value })}
                                        placeholder="#8B5CF6"
                                        className="w-full px-3 py-2 bg-paper-50 border border-ink/30 text-ink placeholder-ink-300 focus:border-rubylith-500 focus:ring-1 focus:ring-rubylith-500/30 transition-colors duration-150"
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
                                        onChange={(e) => scheduleUpdateWithRAF(shapeElement.id, 'gradientDirection', parseInt(e.target.value))}
                                        className="flex-1 custom-slider"
                                      />
                                      <input
                                        type="number"
                                        min="0"
                                        max="360"
                                        value={shapeElement.gradientDirection || 0}
                                        onChange={(e) => onUpdateShape(shapeElement.id, { gradientDirection: parseInt(e.target.value) || 0 })}
                                        className="w-16 px-3 py-2 bg-paper-50 border border-ink/30 text-ink placeholder-ink-300 focus:border-rubylith-500 focus:ring-1 focus:ring-rubylith-500/30 transition-colors duration-150 text-center appearance-none"
                                      />
                                    </div>
                                  </div>
                                )}
                              </div>
                            )}
                          </div>

                          {/* Border Settings */}
                          <div className="space-y-3">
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
                                  onChange={(e) => scheduleUpdateWithRAF(shapeElement.id, 'borderWidth', parseInt(e.target.value))}
                                  className="flex-1 custom-slider"
                                />
                                <input
                                  type="number"
                                  min="0"
                                  max="20"
                                  value={shapeElement.borderWidth || 0}
                                  onChange={(e) => onUpdateShape(shapeElement.id, { borderWidth: parseInt(e.target.value) || 0 })}
                                  className="w-16 px-3 py-2 bg-paper-50 border border-ink/30 text-ink placeholder-ink-300 focus:border-rubylith-500 focus:ring-1 focus:ring-rubylith-500/30 transition-colors duration-150 text-center appearance-none"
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
                                      onChange={(e) => onUpdateShape(shapeElement.id, { borderColor: e.target.value })}
                                      className="w-12 h-10 border border-ink/30 bg-paper-50 cursor-pointer hover:border-rubylith-500 transition-colors duration-150"
                                    />
                                    <div className="flex-1">
                                      <input
                                        type="text"
                                        value={shapeElement.borderColor || '#374151'}
                                        onChange={(e) => onUpdateShape(shapeElement.id, { borderColor: e.target.value })}
                                        placeholder="#374151"
                                        className="w-full px-3 py-2 bg-paper-50 border border-ink/30 text-ink placeholder-ink-300 focus:border-rubylith-500 focus:ring-1 focus:ring-rubylith-500/30 transition-colors duration-150"
                                      />
                                    </div>
                                  </div>
                                </div>
                                <div className="space-y-2">
                                  <label className="text-xs font-medium text-ink-500">Border Style</label>
                                  <select
                                    value={shapeElement.borderStyle}
                                    onChange={(e) => onUpdateShape(shapeElement.id, { borderStyle: e.target.value })}
                                    className="w-full px-2 py-1 text-sm bg-paper-50 border border-ink/30 text-ink"
                                  >
                                    {BORDER_STYLES.map(style => (
                                      <option key={style.value} value={style.value}>{style.label}</option>
                                    ))}
                                  </select>
                                </div>
                              </>
                            )}
                          </div>

                          {/* Size & Scale */}
                          <div className="space-y-3">
                            <div className="flex items-center space-x-2 mb-2">
                              <input
                                type="checkbox"
                                id={`aspect-${shapeElement.id}`}
                                checked={shapeElement.maintainAspectRatio}
                                onChange={(e) => onUpdateShape(shapeElement.id, { maintainAspectRatio: e.target.checked })}
                                className="w-4 h-4 text-rubylith-500 bg-paper-50 border-ink/30 focus:ring-rubylith-500"
                              />
                              <label htmlFor={`aspect-${shapeElement.id}`} className="text-xs font-medium text-ink-500">
                                Maintain Aspect Ratio
                              </label>
                            </div>
                            
                            <div>
                              <label className="block text-sm font-medium text-ink-500 mb-3">
                                Width: <span className="text-rubylith-600 font-semibold">{shapeElement.width || 200}px</span>
                              </label>
                              <div className="flex gap-3 items-center">
                                <input
                                  type="range"
                                  min="10"
                                  max={imageDimensions?.width || 0}
                                  value={shapeElement.width || 200}
                                  onChange={(e) => {
                                    const value = parseInt(e.target.value)
                                    scheduleUpdateWithRAF(shapeElement.id, 'width', value)
                                    if (shapeElement.maintainAspectRatio) {
                                      const aspectRatio = shapeElement.height / shapeElement.width
                                      scheduleUpdateWithRAF(shapeElement.id, 'height', value * aspectRatio)
                                    }
                                  }}
                                  className="flex-1 custom-slider"
                                />
                                <input
                                  type="number"
                                  min="10"
                                  max={imageDimensions?.width || 0}
                                  value={shapeElement.width || 200}
                                  onChange={(e) => {
                                    const value = parseInt(e.target.value) || 200
                                    const updates = { width: value }
                                    if (shapeElement.maintainAspectRatio) {
                                      const aspectRatio = shapeElement.height / shapeElement.width
                                      updates.height = value * aspectRatio
                                    }
                                    onUpdateShape(shapeElement.id, updates)
                                  }}
                                  className="w-16 px-3 py-2 bg-paper-50 border border-ink/30 text-ink placeholder-ink-300 focus:border-rubylith-500 focus:ring-1 focus:ring-rubylith-500/30 transition-colors duration-150 text-center appearance-none"
                                />
                              </div>
                            </div>
                            
                            <div>
                              <label className="block text-sm font-medium text-ink-500 mb-3">
                                Height: <span className="text-rubylith-600 font-semibold">{shapeElement.height || 150}px</span>
                              </label>
                              <div className="flex gap-3 items-center">
                                <input
                                  type="range"
                                  min="10"
                                  max={imageDimensions?.height || 0}
                                  value={shapeElement.height || 150}
                                  onChange={(e) => {
                                    const value = parseInt(e.target.value)
                                    scheduleUpdateWithRAF(shapeElement.id, 'height', value)
                                    if (shapeElement.maintainAspectRatio) {
                                      const aspectRatio = shapeElement.width / shapeElement.height
                                      scheduleUpdateWithRAF(shapeElement.id, 'width', value * aspectRatio)
                                    }
                                  }}
                                  className="flex-1 custom-slider"
                                />
                                <input
                                  type="number"
                                  min="10"
                                  max={imageDimensions?.height || 0}
                                  value={shapeElement.height || 150}
                                  onChange={(e) => {
                                    const value = parseInt(e.target.value) || 150
                                    const updates = { height: value }
                                    if (shapeElement.maintainAspectRatio) {
                                      const aspectRatio = shapeElement.width / shapeElement.height
                                      updates.width = value * aspectRatio
                                    }
                                    onUpdateShape(shapeElement.id, updates)
                                  }}
                                  className="w-16 px-3 py-2 bg-paper-50 border border-ink/30 text-ink placeholder-ink-300 focus:border-rubylith-500 focus:ring-1 focus:ring-rubylith-500/30 transition-colors duration-150 text-center appearance-none"
                                />
                              </div>
                            </div>
                          </div>

                          {/* Position & Rotation */}
                          <div className="space-y-3">
                            <div>
                              <label className="block text-sm font-medium text-ink-500 mb-3">
                                X Position: <span className="text-rubylith-600 font-semibold">{shapeElement.x || 0}px</span>
                              </label>
                              <div className="flex gap-3 items-center">
                                <input
                                  type="range"
                                  min={-shapeElement.width / 2}
                                  max={(imageDimensions?.width || 0) - shapeElement.width / 2}
                                  value={shapeElement.x || 0}
                                  onChange={(e) => scheduleUpdateWithRAF(shapeElement.id, 'x', parseInt(e.target.value))}
                                  className="flex-1 custom-slider"
                                />
                                <input
                                  type="number"
                                  min={-shapeElement.width / 2}
                                  max={(imageDimensions?.width || 0) - shapeElement.width / 2}
                                  value={shapeElement.x || 0}
                                  onChange={(e) => onUpdateShape(shapeElement.id, { x: parseInt(e.target.value) || 0 })}
                                  className="w-16 px-3 py-2 bg-paper-50 border border-ink/30 text-ink placeholder-ink-300 focus:border-rubylith-500 focus:ring-1 focus:ring-rubylith-500/30 transition-colors duration-150 text-center appearance-none"
                                />
                              </div>
                            </div>
                            
                            <div>
                              <label className="block text-sm font-medium text-ink-500 mb-3">
                                Y Position: <span className="text-rubylith-600 font-semibold">{shapeElement.y || 0}px</span>
                              </label>
                              <div className="flex gap-3 items-center">
                                <input
                                  type="range"
                                  min={-shapeElement.height / 2}
                                  max={(imageDimensions?.height || 0) - shapeElement.height / 2}
                                  value={shapeElement.y || 0}
                                  onChange={(e) => scheduleUpdateWithRAF(shapeElement.id, 'y', parseInt(e.target.value))}
                                  className="flex-1 custom-slider"
                                />
                                <input
                                  type="number"
                                  min={-shapeElement.height / 2}
                                  max={(imageDimensions?.height || 0) - shapeElement.height / 2}
                                  value={shapeElement.y || 0}
                                  onChange={(e) => onUpdateShape(shapeElement.id, { y: parseInt(e.target.value) || 0 })}
                                  className="w-16 px-3 py-2 bg-paper-50 border border-ink/30 text-ink placeholder-ink-300 focus:border-rubylith-500 focus:ring-1 focus:ring-rubylith-500/30 transition-colors duration-150 text-center appearance-none"
                                />
                              </div>
                            </div>
                            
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
                                  onChange={(e) => scheduleUpdateWithRAF(shapeElement.id, 'rotation', parseInt(e.target.value))}
                                  className="flex-1 custom-slider"
                                />
                                <input
                                  type="number"
                                  min="0"
                                  max="360"
                                  value={shapeElement.rotation || 0}
                                  onChange={(e) => onUpdateShape(shapeElement.id, { rotation: parseInt(e.target.value) || 0 })}
                                  className="w-16 px-3 py-2 bg-paper-50 border border-ink/30 text-ink placeholder-ink-300 focus:border-rubylith-500 focus:ring-1 focus:ring-rubylith-500/30 transition-colors duration-150 text-center appearance-none"
                                />
                              </div>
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
                                max="100"
                                step="1"
                                value={Math.round((shapeElement.opacity || 1) * 100)}
                                onChange={(e) => scheduleUpdateWithRAF(shapeElement.id, 'opacity', parseInt(e.target.value) / 100)}
                                className="flex-1 custom-slider"
                              />
                              <input
                                type="number"
                                min="0"
                                max="100"
                                value={Math.round((shapeElement.opacity || 1) * 100)}
                                onChange={(e) => onUpdateShape(shapeElement.id, { opacity: (parseInt(e.target.value) || 0) / 100 })}
                                className="w-16 px-3 py-2 bg-paper-50 border border-ink/30 text-ink placeholder-ink-300 focus:border-rubylith-500 focus:ring-1 focus:ring-rubylith-500/30 transition-colors duration-150 text-center appearance-none"
                              />
                            </div>
                          </div>

                          {/* Shadow Controls */}
                          <div className="space-y-3">
                            <div className="flex items-center justify-between mb-3">
                              <label className="block text-sm font-medium text-ink-500">Shape Shadow</label>
                              <button
                                onClick={() => {
                                  const currentShadow = shapeElement.shadow || { enabled: false, blur: 0, offsetX: 0, offsetY: 0, color: '#000000' }
                                  onUpdateShape(shapeElement.id, {
                                    shadow: { ...currentShadow, enabled: !currentShadow.enabled }
                                  })
                                }}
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
                                  {/* Shadow Color */}
                                  <div>
                                    <label className="block text-sm font-medium text-ink-500 mb-2">Shadow Color</label>
                                    <div className="flex gap-3">
                                      <input
                                        type="color"
                                        value={shapeElement.shadow?.color || '#000000'}
                                        onChange={(e) => {
                                          const currentShadow = shapeElement.shadow || { enabled: true, blur: 0, offsetX: 0, offsetY: 0, color: '#000000' }
                                          onUpdateShape(shapeElement.id, { 
                                            shadow: { ...currentShadow, color: e.target.value }
                                          })
                                        }}
                                        className="w-12 h-10 border border-ink/30 bg-paper-50 cursor-pointer hover:border-rubylith-500 transition-colors duration-150"
                                      />
                                      <div className="flex-1">
                                        <input
                                          type="text"
                                          value={shapeElement.shadow?.color || '#000000'}
                                          onChange={(e) => {
                                            const currentShadow = shapeElement.shadow || { enabled: true, blur: 0, offsetX: 0, offsetY: 0, color: '#000000' }
                                            onUpdateShape(shapeElement.id, { 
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
                                      Blur: <span className="text-rubylith-600 font-semibold">{shapeElement.shadow?.blur || 0}px</span>
                                    </label>
                                    <div className="flex gap-3 items-center">
                                      <input
                                        type="range"
                                        min="0"
                                        max="50"
                                        value={shapeElement.shadow?.blur || 0}
                                        onChange={(e) => {
                                          const currentShadow = shapeElement.shadow || { enabled: true, blur: 0, offsetX: 0, offsetY: 0, color: '#000000' }
                                          onUpdateShape(shapeElement.id, { 
                                            shadow: { ...currentShadow, blur: parseInt(e.target.value) }
                                          })
                                        }}
                                        className="flex-1 custom-slider"
                                      />
                                      <input
                                        type="number"
                                        min="0"
                                        max="50"
                                        value={shapeElement.shadow?.blur || 0}
                                        onChange={(e) => {
                                          const currentShadow = shapeElement.shadow || { enabled: true, blur: 0, offsetX: 0, offsetY: 0, color: '#000000' }
                                          onUpdateShape(shapeElement.id, { 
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
                                      Offset X: <span className="text-rubylith-600 font-semibold">{shapeElement.shadow?.offsetX || 0}px</span>
                                    </label>
                                    <div className="flex gap-3 items-center">
                                      <input
                                        type="range"
                                        min="-20"
                                        max="20"
                                        value={shapeElement.shadow?.offsetX || 0}
                                        onChange={(e) => {
                                          const currentShadow = shapeElement.shadow || { enabled: true, blur: 0, offsetX: 0, offsetY: 0, color: '#000000' }
                                          onUpdateShape(shapeElement.id, { 
                                            shadow: { ...currentShadow, offsetX: parseInt(e.target.value) }
                                          })
                                        }}
                                        className="flex-1 custom-slider"
                                      />
                                      <input
                                        type="number"
                                        min="-20"
                                        max="20"
                                        value={shapeElement.shadow?.offsetX || 0}
                                        onChange={(e) => {
                                          const currentShadow = shapeElement.shadow || { enabled: true, blur: 0, offsetX: 0, offsetY: 0, color: '#000000' }
                                          onUpdateShape(shapeElement.id, { 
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
                                      Offset Y: <span className="text-rubylith-600 font-semibold">{shapeElement.shadow?.offsetY || 0}px</span>
                                    </label>
                                    <div className="flex gap-3 items-center">
                                      <input
                                        type="range"
                                        min="-20"
                                        max="20"
                                        value={shapeElement.shadow?.offsetY || 0}
                                        onChange={(e) => {
                                          const currentShadow = shapeElement.shadow || { enabled: true, blur: 0, offsetX: 0, offsetY: 0, color: '#000000' }
                                          onUpdateShape(shapeElement.id, { 
                                            shadow: { ...currentShadow, offsetY: parseInt(e.target.value) }
                                          })
                                        }}
                                        className="flex-1 custom-slider"
                                      />
                                      <input
                                        type="number"
                                        min="-20"
                                        max="20"
                                        value={shapeElement.shadow?.offsetY || 0}
                                        onChange={(e) => {
                                          const currentShadow = shapeElement.shadow || { enabled: true, blur: 0, offsetX: 0, offsetY: 0, color: '#000000' }
                                          onUpdateShape(shapeElement.id, { 
                                            shadow: { ...currentShadow, offsetY: parseInt(e.target.value) || 0 }
                                          })
                                        }}
                                        className="w-16 px-3 py-2 bg-paper-50 border border-ink/30 text-ink placeholder-ink-300 focus:border-rubylith-500 focus:ring-1 focus:ring-rubylith-500/30 transition-colors duration-150 text-center appearance-none"
                                      />
                                    </div>
                                  </div>

                                  {/* Quick Shadow Presets */}
                                  <div>
                                    <label className="block text-sm font-medium text-ink-500 mb-2">Quick Presets</label>
                                    <div className="grid grid-cols-2 gap-2">
                                      <button
                                        onClick={() => {
                                          onUpdateShape(shapeElement.id, { 
                                            shadow: { enabled: true, blur: 2, offsetX: 1, offsetY: 1, color: '#000000' }
                                          })
                                        }}
                                        className="px-3 py-2 text-sm bg-paper-100 hover:bg-paper-200 text-ink border border-ink/20 transition-colors duration-150"
                                      >
                                        Subtle
                                      </button>
                                      <button
                                        onClick={() => {
                                          onUpdateShape(shapeElement.id, { 
                                            shadow: { enabled: true, blur: 8, offsetX: 3, offsetY: 3, color: '#000000' }
                                          })
                                        }}
                                        className="px-3 py-2 text-sm bg-paper-100 hover:bg-paper-200 text-ink border border-ink/20 transition-colors duration-150"
                                      >
                                        Strong
                                      </button>
                                      <button
                                        onClick={() => {
                                          onUpdateShape(shapeElement.id, { 
                                            shadow: { enabled: true, blur: 15, offsetX: 0, offsetY: 0, color: '#000000' }
                                          })
                                        }}
                                        className="px-3 py-2 text-sm bg-paper-100 hover:bg-paper-200 text-ink border border-ink/20 transition-colors duration-150"
                                      >
                                        Glow
                                      </button>
                                      <button
                                        onClick={() => {
                                          onUpdateShape(shapeElement.id, { 
                                            shadow: { enabled: true, blur: 5, offsetX: -2, offsetY: 2, color: '#000000' }
                                          })
                                        }}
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

export default ShapeTools
