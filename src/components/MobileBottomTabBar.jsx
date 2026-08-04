import {
  DocumentTextIcon,
  Square3Stack3DIcon,
  PhotoIcon,
  DocumentDuplicateIcon,
  SparklesIcon,
  AdjustmentsHorizontalIcon
} from '@heroicons/react/24/outline'

const MobileBottomTabBar = ({ 
  selectedTab, 
  onTabSelect, 
  onAddItem,
  showAddButton = false,
  addButtonText = "Add",
  itemCount = 0
}) => {
  const tabs = [
    { id: 'text', label: 'Text', icon: DocumentTextIcon },
    { id: 'shape', label: 'Shape', icon: Square3Stack3DIcon },
    { id: 'logo', label: 'Logo', icon: PhotoIcon },
    { id: 'clone', label: 'Clone', icon: DocumentDuplicateIcon },
    { id: 'removebg', label: 'Remove BG', icon: SparklesIcon },
    { id: 'tune', label: 'Tune', icon: AdjustmentsHorizontalIcon }
  ]

  return (
    <div className="fixed bottom-0 left-0 right-0 z-40 bg-ink pb-safe">
      {/* Tab Bar */}
      <div className="flex items-center justify-between px-4 py-2">
        {/* Tabs */}
        <div className="flex items-center gap-1 flex-1 overflow-x-auto scrollbar-hide">
          {tabs.map((tab) => {
            const Icon = tab.icon
            const isSelected = selectedTab === tab.id

            return (
              <button
                key={tab.id}
                onClick={() => onTabSelect(tab.id)}
                className={`relative flex flex-col items-center justify-center px-3 py-2 flex-shrink-0 transition-colors duration-150 ${
                  isSelected
                    ? 'bg-rubylith-500 text-paper-50'
                    : 'text-paper-300 hover:text-paper-50'
                }`}
              >
                <Icon className="w-5 h-5 mb-1" />
                <span className="font-mono text-[9px] uppercase tracking-[0.06em]">{tab.label}</span>
              </button>
            )
          })}
        </div>

        {/* Add Button */}
        {showAddButton && (
          <button
            onClick={onAddItem}
            className="ml-3 px-4 py-2 bg-rubylith-500 text-paper-50 font-sans font-semibold text-sm border-2 border-ink shadow-plate-sm flex items-center space-x-2 flex-shrink-0"
          >
            <span>{addButtonText}</span>
            {itemCount > 0 && (
              <span className="bg-paper-50/20 font-mono text-[10px] px-1.5 py-0.5">
                {itemCount}
              </span>
            )}
          </button>
        )}
      </div>
    </div>
  )
}

export default MobileBottomTabBar