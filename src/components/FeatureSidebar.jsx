import {
  DocumentTextIcon,
  Square3Stack3DIcon,
  PhotoIcon,
  SparklesIcon,
  AdjustmentsHorizontalIcon,
  SquaresPlusIcon
} from '@heroicons/react/24/outline'

const FeatureSidebar = ({
  selectedFeature,
  onSelectFeature
}) => {
  const features = [
    { id: 'text', label: 'Text', icon: DocumentTextIcon },
    { id: 'clone', label: 'Clone', icon: SquaresPlusIcon },
    { id: 'shape', label: 'Shape', icon: Square3Stack3DIcon },
    { id: 'logo', label: 'Logo', icon: PhotoIcon },
    { id: 'tune', label: 'Tune', icon: AdjustmentsHorizontalIcon },
    { id: 'background', label: 'Cutout', icon: SparklesIcon }
  ]

  return (
    <div className="w-[72px] bg-ink flex flex-col flex-shrink-0 border-r border-ink-700">
      {features.map((feature) => {
        const IconComponent = feature.icon
        const isSelected = selectedFeature === feature.id

        return (
          <button
            key={feature.id}
            onClick={() => onSelectFeature(feature.id)}
            aria-pressed={isSelected}
            title={feature.label}
            className={`flex flex-col items-center justify-center gap-1.5 w-full py-3.5 transition-colors duration-150 ${
              isSelected
                ? 'bg-rubylith-500 text-paper-50'
                : 'text-paper-300 hover:bg-ink-700 hover:text-paper-50'
            }`}
          >
            <IconComponent className="w-5 h-5" />
            <span className="font-mono text-[9px] uppercase tracking-[0.08em]">
              {feature.label}
            </span>
          </button>
        )
      })}
    </div>
  )
}

export default FeatureSidebar
