import { useMemo } from 'react'
import { motion, AnimatePresence } from 'framer-motion'

const SheetContainer = ({ isOpen, onClose, children, title }) => {
  if (!isOpen) return null
  return (
    <div className="fixed inset-0 z-50 pointer-events-none">
      <motion.div
        initial={{ y: '100%' }}
        animate={{ y: '0%' }}
        exit={{ y: '100%' }}
        transition={{ type: 'spring', damping: 30, stiffness: 300 }}
        className="absolute bottom-0 left-0 right-0 bg-gray-900/95 backdrop-blur-xl border-t border-white/20 rounded-t-3xl shadow-2xl pointer-events-auto"
        style={{ maxHeight: '55vh' }}
      >
        <div className="flex justify-center py-2 cursor-grab active:cursor-grabbing" onClick={onClose}>
          <div className="w-12 h-1 bg-gray-500 rounded-full"></div>
        </div>
        {title && (
          <div className="px-4 py-1">
            <h3 className="text-lg font-semibold text-white text-center truncate">{title}</h3>
          </div>
        )}
        <div className="px-6 py-3 space-y-6 max-h-80 overflow-y-auto" onClick={(e) => e.stopPropagation()}>
          {children}
        </div>
      </motion.div>
    </div>
  )
}

export const MobileListPanel = ({ title, items, addLabel, onAdd, onSelectItem, isOpen, onClose, renderItem }) => {
  return (
    <SheetContainer isOpen={isOpen} onClose={onClose} title={title}>
      <div className="flex items-center justify-between">
        <h4 className="text-sm font-medium text-white">{title}</h4>
        <button
          onClick={onAdd}
          className="bg-gradient-to-r from-purple-500 to-blue-500 hover:from-purple-400 hover:to-blue-400 text-white px-3 py-2 rounded-lg text-sm"
        >
          {addLabel}
        </button>
      </div>
      <div className="space-y-2">
        {items.map((item, index) => (
          <button
            key={item.id || index}
            onClick={() => onSelectItem && onSelectItem(item)}
            className="w-full text-left px-3 py-3 rounded-xl bg-gray-800/50 hover:bg-gray-700/50 border border-gray-700/50 text-white"
          >
            {renderItem ? renderItem(item, index) : `Item ${index + 1}`}
          </button>
        ))}
      </div>
    </SheetContainer>
  )
}

export const MobileActionsPanel = ({ title, actions = [], isOpen, onClose }) => {
  return (
    <SheetContainer isOpen={isOpen} onClose={onClose} title={title}>
      <div className="grid grid-cols-2 gap-3">
        {actions.map((act, idx) => (
          <button
            key={idx}
            onClick={act.onClick}
            disabled={!!act.disabled}
            className={`px-3 py-3 rounded-xl text-sm transition-colors ${
              act.primary
                ? 'bg-purple-600 text-white hover:bg-purple-500'
                : 'bg-gray-700/50 text-gray-200 hover:bg-gray-600/50'
            } ${act.disabled ? 'opacity-50 cursor-not-allowed' : ''}`}
          >
            {act.label}
          </button>
        ))}
      </div>
    </SheetContainer>
  )
}


