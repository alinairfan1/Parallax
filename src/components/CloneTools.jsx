import { useState, useEffect, useRef } from 'react'
import { motion, AnimatePresence } from 'framer-motion'
import { PlusIcon, TrashIcon, SquaresPlusIcon } from '@heroicons/react/24/outline'

const CloneTools = ({
  selectedCloneId,
  cloneElements = [],
  onUpdateClone,
  onDeleteClone,
  onSelectClone,
  onAddClone,
  imageDimensions,
  hasImage = true
}) => {
  const [isExpanded, setIsExpanded] = useState(cloneElements.length > 0)
  const [expandedCloneId, setExpandedCloneId] = useState(null)
  // Skip the enter animation when this panel mounts already populated (e.g. switching
  // back to a tab that has elements) — it's not new content appearing, just being
  // revealed again. A genuine empty-to-populated transition later still animates.
  const skipEnterAnimRef = useRef(cloneElements.length > 0)
  const rafMapRef = useRef({})

  useEffect(() => {
    setIsExpanded(cloneElements.length > 0)
    if (cloneElements.length === 0) setExpandedCloneId(null)
  }, [cloneElements.length])

  useEffect(() => {
    if (selectedCloneId) {
      setIsExpanded(true)
      setExpandedCloneId(selectedCloneId)
    }
  }, [selectedCloneId])

  useEffect(() => () => {
    try { Object.values(rafMapRef.current || {}).forEach(id => cancelAnimationFrame(id)) } catch {}
  }, [])

  const scheduleUpdateWithRAF = (cloneId, field, value) => {
    if (!onUpdateClone) return
    const key = `${cloneId}:${field}`
    try { if (rafMapRef.current[key]) cancelAnimationFrame(rafMapRef.current[key]) } catch {}
    rafMapRef.current[key] = requestAnimationFrame(() => onUpdateClone(cloneId, { [field]: value }))
  }

  const handleAddClone = () => {
    if (!hasImage) return
    onAddClone && onAddClone()
  }

  return (
    <div className="h-full flex flex-col">
      <AnimatePresence>
        {!isExpanded ? (
          <div className="text-center px-6 py-8">
            <button
              onClick={handleAddClone}
              disabled={!hasImage}
              className={`font-sans font-semibold py-3 px-6 transition-colors duration-150 w-full mb-8 border-2 ${
                hasImage
                  ? 'bg-rubylith-500 hover:bg-rubylith-600 text-paper-50 border-ink shadow-plate-sm cursor-pointer'
                  : 'bg-paper-200 text-ink-300 border-ink/20 cursor-not-allowed'
              }`}
            >
              <div className="flex items-center justify-center space-x-3">
                <PlusIcon className="w-6 h-6" />
                <span className="text-base font-semibold">Add Clone</span>
              </div>
            </button>

            <div className="mt-6">
              <SquaresPlusIcon className="w-12 h-12 mx-auto text-ink-300 mb-3" />
              <h3 className="font-sans text-lg font-semibold text-ink mb-2">Clone Image</h3>
              <p className="font-mono text-[11px] uppercase tracking-[0.1em] text-ink-500">
                {hasImage ? 'Add draggable foreground clones' : 'Add an image to use clone tools'}
              </p>
            </div>
          </div>
        ) : (
          <motion.div
            key="expanded"
            initial={skipEnterAnimRef.current ? false : { opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            exit={{ opacity: 0, y: 20 }}
            transition={{ duration: 0.2 }}
            className="flex flex-col h-full px-6 py-6"
          >
            <div className="flex items-center justify-between mb-4">
              <h3 className="font-sans text-base font-semibold text-ink">Clones</h3>
              <button
                onClick={handleAddClone}
                disabled={!hasImage}
                className="bg-rubylith-500 hover:bg-rubylith-600 disabled:bg-paper-200 disabled:text-ink-300 disabled:cursor-not-allowed text-paper-50 p-2 border-2 border-ink transition-colors duration-150"
                title="Add Clone"
              >
                <PlusIcon className="w-5 h-5" />
              </button>
            </div>

            <div className="border-b border-ink/15 mb-4"></div>

            <div className="space-y-3 flex-1 min-h-0 overflow-y-auto pr-2 -mr-2">
              {cloneElements.map((clone, index) => {
                const isSelected = selectedCloneId === clone.id
                const isExpandedItem = expandedCloneId === clone.id
                return (
                  <div
                    key={clone.id}
                    className={`group relative p-3 transition-colors duration-150 cursor-pointer border-2 ${
                      isSelected
                        ? 'bg-rubylith-50 border-rubylith-500'
                        : 'bg-paper-100 hover:bg-paper-200 border-ink/15 hover:border-ink/30'
                    }`}
                    onClick={() => {
                      onSelectClone && onSelectClone(clone.id)
                      if (selectedCloneId === clone.id && isExpandedItem) {
                        setExpandedCloneId(null)
                      } else {
                        setExpandedCloneId(clone.id)
                      }
                    }}
                  >
                    <div className="flex items-center justify-between">
                      <div className="flex items-center space-x-3 flex-1 min-w-0">
                        <div className="w-2.5 h-2.5 bg-rubylith-500"></div>
                        <span className="text-sm font-medium text-ink truncate">Clone {index + 1}</span>
                      </div>
                      <button
                        onClick={(e) => { e.stopPropagation(); onDeleteClone && onDeleteClone(clone.id) }}
                        className="p-1.5 text-rubylith-600 hover:bg-rubylith-50 transition-colors duration-150"
                        title="Delete"
                      >
                        <TrashIcon className="w-4 h-4" />
                      </button>
                    </div>

                    <AnimatePresence>
                      {isExpandedItem && (
                        <motion.div
                          initial={{ opacity: 0, height: 0 }}
                          animate={{ opacity: 1, height: 'auto' }}
                          exit={{ opacity: 0, height: 0 }}
                          transition={{ duration: 0.2 }}
                          className="mt-4 space-y-4"
                          onClick={(e) => e.stopPropagation()}
                          onMouseDown={(e) => e.stopPropagation()}
                        >
                          {/* Size (absolute width/height slider) */}
                          <div>
                            <label className="block text-sm font-medium text-ink-500 mb-3">Size: <span className="text-rubylith-600 font-semibold">{Math.round(clone.scale * 100)}%</span></label>
                            <div className="flex gap-3 items-center">
                              <input
                                type="range"
                                min="10"
                                max="200"
                                value={Math.round(clone.scale * 100)}
                                onChange={(e) => scheduleUpdateWithRAF(clone.id, 'scale', Math.max(0.1, Math.min(2, parseInt(e.target.value) / 100)))}
                                className="flex-1 custom-slider"
                              />
                              <input
                                type="number"
                                min="10"
                                max="200"
                                value={Math.round(clone.scale * 100)}
                                onChange={(e) => onUpdateClone && onUpdateClone(clone.id, { scale: Math.max(0.1, Math.min(2, parseInt(e.target.value) / 100)) })}
                                className="w-20 px-3 py-2 bg-paper-50 border border-ink/30 text-ink placeholder-ink-300 focus:border-rubylith-500 focus:ring-1 focus:ring-rubylith-500/30 transition-colors duration-150 text-center appearance-none"
                              />
                            </div>
                          </div>

                          {/* Flip */}
                          <div className="grid grid-cols-2 gap-3">
                            <div className="flex items-center justify-between">
                              <label className="block text-sm font-medium text-ink-500">Flip Horizontally</label>
                              <button
                                onClick={() => onUpdateClone && onUpdateClone(clone.id, { flipH: !clone.flipH })}
                                className={`relative inline-flex h-7 w-12 items-center rounded-full transition-colors duration-200 ease-in-out focus:outline-none ${clone.flipH ? 'bg-rubylith-500' : 'bg-paper-300'}`}
                              >
                                <span className={`inline-block h-5 w-5 transform rounded-full bg-white transition-transform duration-200 ease-in-out ${clone.flipH ? 'translate-x-6' : 'translate-x-1'}`} />
                              </button>
                            </div>
                            <div className="flex items-center justify-between">
                              <label className="block text-sm font-medium text-ink-500">Flip Vertically</label>
                              <button
                                onClick={() => onUpdateClone && onUpdateClone(clone.id, { flipV: !clone.flipV })}
                                className={`relative inline-flex h-7 w-12 items-center rounded-full transition-colors duration-200 ease-in-out focus:outline-none ${clone.flipV ? 'bg-rubylith-500' : 'bg-paper-300'}`}
                              >
                                <span className={`inline-block h-5 w-5 transform rounded-full bg-white transition-transform duration-200 ease-in-out ${clone.flipV ? 'translate-x-6' : 'translate-x-1'}`} />
                              </button>
                            </div>
                          </div>

                          {/* Rotate */}
                          <div>
                            <label className="block text-sm font-medium text-ink-500 mb-3">Rotate: <span className="text-rubylith-600 font-semibold">{Math.round(clone.rotation || 0)}°</span></label>
                            <div className="flex gap-3 items-center">
                              <input
                                type="range"
                                min="0"
                                max="360"
                                value={clone.rotation || 0}
                                onChange={(e) => scheduleUpdateWithRAF(clone.id, 'rotation', parseInt(e.target.value))}
                                className="flex-1 custom-slider"
                              />
                              <input
                                type="number"
                                min="0"
                                max="360"
                                value={clone.rotation || 0}
                                onChange={(e) => onUpdateClone && onUpdateClone(clone.id, { rotation: parseInt(e.target.value) || 0 })}
                                className="w-20 px-3 py-2 bg-paper-50 border border-ink/30 text-ink placeholder-ink-300 focus:border-rubylith-500 focus:ring-1 focus:ring-rubylith-500/30 transition-colors duration-150 text-center appearance-none"
                              />
                            </div>
                          </div>

                          {/* Opacity */}
                          <div>
                            <label className="block text-sm font-medium text-ink-500 mb-3">Opacity: <span className="text-rubylith-600 font-semibold">{Math.round((clone.opacity || 1) * 100)}%</span></label>
                            <div className="flex gap-3 items-center">
                              <input
                                type="range"
                                min="0"
                                max="100"
                                value={Math.round((clone.opacity || 1) * 100)}
                                onChange={(e) => scheduleUpdateWithRAF(clone.id, 'opacity', parseInt(e.target.value) / 100)}
                                className="flex-1 custom-slider"
                              />
                              <input
                                type="number"
                                min="0"
                                max="100"
                                value={Math.round((clone.opacity || 1) * 100)}
                                onChange={(e) => onUpdateClone && onUpdateClone(clone.id, { opacity: (parseInt(e.target.value) || 0) / 100 })}
                                className="w-20 px-3 py-2 bg-paper-50 border border-ink/30 text-ink placeholder-ink-300 focus:border-rubylith-500 focus:ring-1 focus:ring-rubylith-500/30 transition-colors duration-150 text-center appearance-none"
                              />
                            </div>
                          </div>

                          {/* Blur */}
                          <div>
                            <label className="block text-sm font-medium text-ink-500 mb-3">Blur: <span className="text-rubylith-600 font-semibold">{clone.blur || 0}px</span></label>
                            <div className="flex gap-3 items-center">
                              <input
                                type="range"
                                min="0"
                                max="20"
                                value={clone.blur || 0}
                                onChange={(e) => scheduleUpdateWithRAF(clone.id, 'blur', parseInt(e.target.value))}
                                className="flex-1 custom-slider"
                              />
                              <input
                                type="number"
                                min="0"
                                max="20"
                                value={clone.blur || 0}
                                onChange={(e) => onUpdateClone && onUpdateClone(clone.id, { blur: parseInt(e.target.value) || 0 })}
                                className="w-20 px-3 py-2 bg-paper-50 border border-ink/30 text-ink placeholder-ink-300 focus:border-rubylith-500 focus:ring-1 focus:ring-rubylith-500/30 transition-colors duration-150 text-center appearance-none"
                              />
                            </div>
                          </div>

                          {/* Layer Position */}
                          <div>
                            <label className="block text-sm font-medium text-ink-500 mb-3">Layer Position</label>
                            <div className="grid grid-cols-2 gap-2">
                              <button
                                onClick={() => onUpdateClone && onUpdateClone(clone.id, { layerPosition: 'behind' })}
                                className={`px-3 py-2 border text-sm font-medium transition-colors duration-150 ${
                                  (clone.layerPosition || 'behind') === 'behind'
                                    ? 'bg-rubylith-500 text-paper-50 border-ink'
                                    : 'bg-paper-100 text-ink-500 border-ink/20 hover:bg-paper-200'
                                }`}
                              >
                                Behind Object
                              </button>
                              <button
                                onClick={() => onUpdateClone && onUpdateClone(clone.id, { layerPosition: 'front' })}
                                className={`px-3 py-2 border text-sm font-medium transition-colors duration-150 ${
                                  clone.layerPosition === 'front'
                                    ? 'bg-rubylith-500 text-paper-50 border-ink'
                                    : 'bg-paper-100 text-ink-500 border-ink/20 hover:bg-paper-200'
                                }`}
                              >
                                In Front of Object
                              </button>
                            </div>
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

export default CloneTools


