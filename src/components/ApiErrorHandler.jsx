import { useState, useEffect } from 'react'
import { ExclamationTriangleIcon, XMarkIcon } from '@heroicons/react/24/outline'

const ApiErrorHandler = ({ error, onRetry, onDismiss }) => {
  const [isVisible, setIsVisible] = useState(false)

  useEffect(() => {
    if (error) {
      setIsVisible(true)
    }
  }, [error])

  const handleDismiss = () => {
    setIsVisible(false)
    onDismiss && onDismiss()
  }

  const getErrorMessage = (error) => {
    if (!error) return 'An unknown error occurred'
    
    const message = error.message || error.toString()
    
    if (message.includes('forbidden_origin')) {
      return 'Access denied: This domain is not authorized to use this service.'
    }
    if (message.includes('csrf_failed')) {
      return 'Security token expired. Please refresh the page and try again.'
    }
    if (message.includes('payload_too_large')) {
      return 'Image file is too large. Please use a smaller image.'
    }
    if (message.includes('network')) {
      return 'Network connection failed. Please check your internet connection.'
    }
    
    return message
  }

  const getErrorType = (error) => {
    if (!error) return 'error'
    
    const message = error.message || error.toString()
    
    if (message.includes('forbidden_origin') || message.includes('csrf_failed')) {
      return 'security'
    }
    if (message.includes('payload_too_large')) {
      return 'warning'
    }
    if (message.includes('network')) {
      return 'network'
    }
    
    return 'error'
  }

  if (!isVisible || !error) return null

  const errorType = getErrorType(error)
  const errorMessage = getErrorMessage(error)

  const getErrorStyles = () => {
    switch (errorType) {
      case 'security':
        return 'bg-red-500/10 border-red-500/20 text-red-300'
      case 'warning':
        return 'bg-yellow-500/10 border-yellow-500/20 text-yellow-300'
      case 'network':
        return 'bg-blue-500/10 border-blue-500/20 text-blue-300'
      default:
        return 'bg-red-500/10 border-red-500/20 text-red-300'
    }
  }

  return (
    <div className={`fixed top-4 right-4 z-50 max-w-sm ${getErrorStyles()} border rounded-lg p-4 shadow-lg backdrop-blur-sm`}>
      <div className="flex items-start space-x-3">
        <ExclamationTriangleIcon className="w-5 h-5 flex-shrink-0 mt-0.5" />
        <div className="flex-1 min-w-0">
          <p className="text-sm font-medium">
            {errorType === 'security' && 'Security Error'}
            {errorType === 'warning' && 'File Too Large'}
            {errorType === 'network' && 'Connection Error'}
            {errorType === 'error' && 'Error'}
          </p>
          <p className="text-xs mt-1 opacity-90">
            {errorMessage}
          </p>
          {onRetry && (
            <button
              onClick={onRetry}
              className="mt-2 text-xs underline hover:no-underline"
            >
              Try Again
            </button>
          )}
        </div>
        <button
          onClick={handleDismiss}
          className="flex-shrink-0 p-1 hover:bg-white/10 rounded"
        >
          <XMarkIcon className="w-4 h-4" />
        </button>
      </div>
    </div>
  )
}

export default ApiErrorHandler
