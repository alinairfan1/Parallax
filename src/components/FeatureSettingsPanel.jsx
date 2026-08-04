import {
  DocumentTextIcon,
  SparklesIcon,
  ArrowPathIcon
} from '@heroicons/react/24/outline'
import TextTools from './TextTools'
import ShapeTools from './ShapeTools'
import LogoTools from './LogoTools'
import TuneImageTools from './TuneImageTools'
import CloneTools from './CloneTools'

const FeatureSettingsPanel = ({ 
  selectedFeature,
  selectedTextId,
  textElements,
  onUpdateText,
  onDeleteText,
  onSelectText,
  onAddText,
  selectedShapeId,
  shapeElements,
  onUpdateShape,
  onDeleteShape,
  onSelectShape,
  onAddShape,
  selectedLogoId,
  logoElements,
  onUpdateLogo,
  onDeleteLogo,
  onSelectLogo,
  onAddLogo,
  // Clone props
  selectedCloneId,
  cloneElements,
  onUpdateClone,
  onDeleteClone,
  onSelectClone,
  onAddClone,
  imageDimensions,
  hasImage,
  currentImage,
  currentProcessedImage,
  onRemoveBackground,
  onRestoreBackground,
  imageTuningSettings,
  onUpdateImageTuning
}) => {
  const renderFeatureContent = () => {
    switch (selectedFeature) {
      case 'text':
        return (
          <div className="h-full">
            <TextTools
              selectedTextId={selectedTextId}
              textElements={textElements}
              onUpdateText={onUpdateText}
              onDeleteText={onDeleteText}
              onSelectText={onSelectText}
              onAddText={onAddText}
              imageDimensions={imageDimensions}
              isMobile={false}
              hasImage={hasImage}
            />
          </div>
        )
        
      case 'shape':
        return (
          <div className="h-full">
            <ShapeTools
              selectedShapeId={selectedShapeId}
              shapeElements={shapeElements}
              onUpdateShape={onUpdateShape}
              onDeleteShape={onDeleteShape}
              onSelectShape={onSelectShape}
              onAddShape={onAddShape}
              imageDimensions={imageDimensions}
              isMobile={false}
              hasImage={hasImage}
            />
          </div>
        )
        
      case 'logo':
        return (
          <div className="h-full">
            <LogoTools
              selectedLogoId={selectedLogoId}
              logoElements={logoElements}
              onUpdateLogo={onUpdateLogo}
              onDeleteLogo={onDeleteLogo}
              onSelectLogo={onSelectLogo}
              onAddLogo={onAddLogo}
              imageDimensions={imageDimensions}
              isMobile={false}
              hasImage={hasImage}
            />
          </div>
        )

      case 'clone':
        return (
          <div className="h-full">
            <CloneTools
              selectedCloneId={selectedCloneId}
              cloneElements={cloneElements}
              onUpdateClone={onUpdateClone}
              onDeleteClone={onDeleteClone}
              onSelectClone={onSelectClone}
              onAddClone={onAddClone}
              imageDimensions={imageDimensions}
              hasImage={hasImage}
            />
          </div>
        )
        
      case 'tune':
        return (
          <div className="h-full">
            <TuneImageTools
              imageTuningSettings={imageTuningSettings}
              onUpdateImageTuning={onUpdateImageTuning}
              isMobile={false}
              hasImage={hasImage}
            />
          </div>
        )
        
      case 'background':
        return (
          <div className="h-full flex flex-col">
            <div className="p-6">
              {/* Header */}
              <div className="mb-6">
                <h3 className="font-sans text-base font-semibold text-ink">Remove Background</h3>
              </div>

              {/* Background Options */}
              <div className="space-y-3">
                {/* Remove Background Option */}
                <button
                  onClick={onRemoveBackground}
                  disabled={!currentProcessedImage}
                  className={`w-full flex items-center space-x-3 p-3 border-2 transition-colors duration-150 ${
                    currentProcessedImage
                      ? 'bg-rubylith-50 border-rubylith-500 hover:bg-rubylith-100 cursor-pointer'
                      : 'bg-paper-100 border-ink/15 cursor-not-allowed opacity-50'
                  }`}
                >
                  <div className={`w-10 h-10 flex items-center justify-center ${
                    currentProcessedImage ? 'bg-rubylith-500' : 'bg-paper-300'
                  }`}>
                    <SparklesIcon className="w-5 h-5 text-paper-50" />
                  </div>
                  <div className="flex-1 text-left">
                    <h4 className="text-base font-semibold text-ink">Remove Background</h4>
                  </div>
                  {currentProcessedImage && (
                    <div className="w-2 h-2 bg-rubylith-500 rounded-full animate-pulse"></div>
                  )}
                </button>

                {/* Restore Background Option */}
                <button
                  onClick={onRestoreBackground}
                  disabled={!currentImage}
                  className={`w-full flex items-center space-x-3 p-3 border-2 transition-colors duration-150 ${
                    currentImage
                      ? 'bg-paper-100 border-ink/30 hover:bg-paper-200 hover:border-ink cursor-pointer'
                      : 'bg-paper-100 border-ink/15 cursor-not-allowed opacity-50'
                  }`}
                >
                  <div className={`w-10 h-10 flex items-center justify-center ${
                    currentImage ? 'bg-ink' : 'bg-paper-300'
                  }`}>
                    <ArrowPathIcon className="w-5 h-5 text-paper-50" />
                  </div>
                  <div className="flex-1 text-left">
                    <h4 className="text-base font-semibold text-ink">Restore Background</h4>
                  </div>
                  {currentImage && (
                    <div className="w-2 h-2 bg-reg-500 rounded-full"></div>
                  )}
                </button>
              </div>
            </div>
          </div>
        )

      default:
        return (
          <div className="h-full flex items-center justify-center">
            <div className="text-center space-y-4">
              <div className="w-16 h-16 border-2 border-ink/20 flex items-center justify-center mx-auto">
                <DocumentTextIcon className="w-8 h-8 text-ink-300" />
              </div>
              <h4 className="font-sans text-base font-medium text-ink">Select a Feature</h4>
              <p className="font-mono text-[11px] uppercase tracking-[0.1em] text-ink-500">Choose a tool from the rail to see its options</p>
            </div>
          </div>
        )
    }
  }

  return (
    <div className="w-96 bg-paper-50 border-l-2 border-ink flex flex-col flex-shrink-0">
      {renderFeatureContent()}
    </div>
  )
}

export default FeatureSettingsPanel
