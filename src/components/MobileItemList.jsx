import {
  ChevronRightIcon,
  EyeIcon,
  EyeSlashIcon,
  TrashIcon
} from '@heroicons/react/24/outline'

const MobileItemList = ({ 
  items = [], 
  onItemSelect, 
  onItemDelete,
  itemType = 'item',
  selectedItemId = null
}) => {
  if (items.length === 0) {
    return (
      <div className="px-6 py-8 text-center">
        <p className="font-sans text-sm text-ink-500">No {itemType}s created yet</p>
        <p className="font-mono text-[11px] uppercase tracking-[0.08em] text-ink-300 mt-1">Tap "Add {itemType}" to create your first {itemType}</p>
      </div>
    )
  }

  return (
    <div className="px-6 py-4 space-y-2">
      {items.map((item, index) => (
        <div
          key={item.id}
          onClick={() => onItemSelect && onItemSelect(item.id)}
          className={`flex items-center justify-between p-3 border-2 transition-colors duration-150 ${
            selectedItemId === item.id
              ? 'bg-rubylith-50 border-rubylith-500'
              : 'bg-paper-100 hover:bg-paper-200 border-ink/15'
          }`}
        >
          <div className="flex items-center space-x-3 flex-1">
            {/* Item Icon/Preview */}
            <div className={`w-8 h-8 flex items-center justify-center border border-ink/15 ${
              selectedItemId === item.id ? 'bg-rubylith-100' : 'bg-paper-50'
            }`}>
              {itemType === 'text' && (
                <span className="text-xs font-bold text-ink-500">T</span>
              )}
              {itemType === 'shape' && (
                <div
                  className="w-4 h-4"
                  style={{ backgroundColor: item.fillType === 'transparent' ? 'transparent' : (item.fillColor || '#6366f1') }}
                />
              )}
              {itemType === 'logo' && (
                <span className="text-xs font-bold text-ink-500">L</span>
              )}
              {itemType === 'clone' && (
                <span className="text-xs font-bold text-ink-500">C</span>
              )}
            </div>

            {/* Item Info */}
            <div className="flex-1 min-w-0">
              <p className="text-sm font-medium text-ink truncate">
                {itemType === 'text' && (item.text || `Text ${index + 1}`)}
                {itemType === 'shape' && `Shape ${index + 1}`}
                {itemType === 'logo' && `Logo ${index + 1}`}
                {itemType === 'clone' && `Clone ${index + 1}`}
              </p>
              <div className="flex items-center space-x-2 mt-1">
                {/* Visibility Indicator */}
                <div className={`flex items-center space-x-1 ${
                  item.visible !== false ? 'text-ink-500' : 'text-rubylith-600'
                }`}>
                  {item.visible !== false ? (
                    <EyeIcon className="w-3 h-3" />
                  ) : (
                    <EyeSlashIcon className="w-3 h-3" />
                  )}
                  <span className="font-mono text-[10px] uppercase tracking-[0.06em]">
                    {item.visible !== false ? 'Visible' : 'Hidden'}
                  </span>
                </div>

                {/* Additional Info */}
                {itemType === 'text' && item.fontSize && (
                  <span className="font-mono text-[10px] text-ink-500">
                    {item.fontSize}px
                  </span>
                )}
                {itemType === 'shape' && item.width && item.height && (
                  <span className="font-mono text-[10px] text-ink-500">
                    {Math.round(item.width)}×{Math.round(item.height)}
                  </span>
                )}
                {itemType === 'logo' && item.width && item.height && (
                  <span className="font-mono text-[10px] text-ink-500">
                    {Math.round(item.width)}×{Math.round(item.height)}
                  </span>
                )}
                {itemType === 'clone' && item.scale && (
                  <span className="font-mono text-[10px] text-ink-500">
                    {Math.round(item.scale * 100)}%
                  </span>
                )}
              </div>
            </div>
          </div>

          {/* Actions */}
          <div className="flex items-center space-x-2">
            {/* Delete Button */}
            <button
              onClick={(e) => {
                e.stopPropagation()
                onItemDelete && onItemDelete(item.id)
              }}
              className="p-2 hover:bg-rubylith-50 transition-colors duration-150"
            >
              <TrashIcon className="w-4 h-4 text-rubylith-600" />
            </button>

            {/* Chevron */}
            <ChevronRightIcon className="w-4 h-4 text-ink-300" />
          </div>
        </div>
      ))}
    </div>
  )
}

export default MobileItemList
