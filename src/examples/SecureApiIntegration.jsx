// Example of how to integrate the secure API components in your EditorPage
import { useState } from 'react'
import backgroundRemovalService from '../services/backgroundRemoval'
import ApiErrorHandler from '../components/ApiErrorHandler'
import TurnstileWidget from '../components/TurnstileWidget'
import { API_CONFIG } from '../config/api'

const SecureApiIntegration = () => {
  const [isProcessing, setIsProcessing] = useState(false)
  const [error, setError] = useState(null)
  const [turnstileToken, setTurnstileToken] = useState(null)

  const handleBackgroundRemoval = async (imageElement) => {
    try {
      setIsProcessing(true)
      setError(null)
      
      // Process image with secure API
      const processedImage = await backgroundRemovalService.removeBackground(imageElement)
      
      // Use the processed image
      console.log('Background removed successfully:', processedImage)
      
    } catch (err) {
      console.error('Background removal failed:', err)
      setError(err)
    } finally {
      setIsProcessing(false)
    }
  }

  const handleRetry = () => {
    setError(null)
    // Retry logic would go here
  }

  const handleDismiss = () => {
    setError(null)
  }

  const handleTurnstileToken = (token) => {
    setTurnstileToken(token)
    console.log('Turnstile token received:', token)
  }

  const handleTurnstileError = (error) => {
    console.error('Turnstile error:', error)
    setError(new Error('Bot protection verification failed'))
  }

  return (
    <div className="space-y-4">
      {/* Turnstile Widget - Only show if needed */}
      {!turnstileToken && (
        <div className="p-4 bg-gray-800/50 rounded-lg">
          <p className="text-sm text-gray-300 mb-2">
            Complete security verification to use background removal:
          </p>
          <TurnstileWidget
            siteKey={API_CONFIG.TURNSTILE_SITE_KEY}
            onToken={handleTurnstileToken}
            onError={handleTurnstileError}
          />
        </div>
      )}

      {/* Error Handler */}
      <ApiErrorHandler
        error={error}
        onRetry={handleRetry}
        onDismiss={handleDismiss}
      />

      {/* Processing Status */}
      {isProcessing && (
        <div className="flex items-center space-x-2 text-blue-400">
          <div className="animate-spin rounded-full h-4 w-4 border-b-2 border-blue-400"></div>
          <span className="text-sm">Processing image securely...</span>
        </div>
      )}

      {/* Your existing image processing UI would go here */}
    </div>
  )
}

export default SecureApiIntegration
