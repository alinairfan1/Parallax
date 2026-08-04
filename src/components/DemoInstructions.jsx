import { motion } from 'framer-motion'
import { InformationCircleIcon } from '@heroicons/react/24/outline'

const DemoInstructions = () => {
  return (
    <motion.div
      initial={{ opacity: 0, y: 20 }}
      animate={{ opacity: 1, y: 0 }}
      className="glass-card p-6 mb-6"
    >
      <div className="flex items-start space-x-3">
        <InformationCircleIcon className="w-6 h-6 text-blue-400 mt-1 flex-shrink-0" />
        <div className="space-y-3">
          <h3 className="text-lg font-semibold text-white">How to Use the Text Behind Object Tool</h3>
          
          <div className="space-y-2 text-sm text-gray-300">
            <div className="flex items-start space-x-2">
              <span className="text-blue-400 font-medium">1.</span>
              <span><strong>Upload Image:</strong> Drag & drop an image with a clear subject</span>
            </div>
            
            <div className="flex items-start space-x-2">
              <span className="text-blue-400 font-medium">2.</span>
              <span><strong>Remove Background:</strong> Click once to use professional background removal API. Works with any subject!</span>
            </div>
            
            <div className="flex items-start space-x-2">
              <span className="text-blue-400 font-medium">3.</span>
              <span><strong>Add Text:</strong> Add and position text where you want it "behind" the object</span>
            </div>
            
            <div className="flex items-start space-x-2">
              <span className="text-blue-400 font-medium">4.</span>
              <span><strong>Export:</strong> Download your final image</span>
            </div>
          </div>
          
          <div className="mt-4 p-3 bg-blue-500/10 rounded-lg border border-blue-500/20">
            <p className="text-sm text-blue-300">
              <strong>Pro Tip:</strong> Our professional background removal API works with any subject - people, objects, animals, products. It creates perfect, clean edges for professional results.
            </p>
          </div>
        </div>
      </div>
    </motion.div>
  )
}

export default DemoInstructions
