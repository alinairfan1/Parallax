import sessionManager from './sessionManager'
import { API_CONFIG } from '../config/api'

// Ceiling for the base64-encoded image we POST to the background-removal backend
const MAX_IMAGE_BYTES = 15 * 1024 * 1024

class BackgroundRemovalService {
  constructor() {
    this.apiBaseUrl = API_CONFIG.BASE_URL
    this.maxRetries = API_CONFIG.MAX_RETRIES
    this.retryDelay = API_CONFIG.RETRY_DELAY
    this.devMode = API_CONFIG.DEV_MODE
  }

  // Allow the browser to paint between heavy operations
  async yieldToBrowser() {
    await new Promise(resolve => setTimeout(resolve, 0))
    await new Promise(requestAnimationFrame)
  }

  // Convert image element to base64 data URL
  async imageToDataUrl(imageElement, quality = API_CONFIG.IMAGE_QUALITY, format = API_CONFIG.IMAGE_FORMAT) {
    const canvas = document.createElement('canvas')
    const ctx = canvas.getContext('2d')
    
    canvas.width = imageElement.width
    canvas.height = imageElement.height

    try {
      ctx.drawImage(imageElement, 0, 0)
    } catch (error) {
      throw error.name === 'SecurityError'
        ? new Error('Unable to process image: the image source is cross-origin and cannot be read')
        : error
    }

    return new Promise((resolve, reject) => {
      try {
        canvas.toBlob((blob) => {
          if (!blob) {
            reject(new Error('Unable to process image: the image source is cross-origin and cannot be read'))
            return
          }

          if (blob.size > MAX_IMAGE_BYTES) {
            reject(new Error(API_CONFIG.ERROR_MESSAGES.PAYLOAD_TOO_LARGE))
            return
          }

          const reader = new FileReader()
          reader.onloadend = () => resolve(reader.result)
          reader.readAsDataURL(blob)
        }, format, quality)
      } catch (error) {
        reject(
          error.name === 'SecurityError'
            ? new Error('Unable to process image: the image source is cross-origin and cannot be read')
            : error
        )
      }
    })
  }

  // Remove background using secure API with retry logic
  async removeBackground(imageElement) {
    let lastError = null
    
    // In dev mode, show helpful console message
    if (this.devMode) {
      console.log('🔧 DEV MODE: Connecting to local Python backend at', this.apiBaseUrl)
    }
    
    for (let attempt = 1; attempt <= this.maxRetries; attempt++) {
      try {
        console.log(`Background removal attempt ${attempt}/${this.maxRetries}`)
        
        // Convert image to data URL
        const imageDataUrl = await this.imageToDataUrl(imageElement)
        
        // Make authenticated request through secure proxy
        const result = await sessionManager.makeAuthenticatedRequest('/remove-background', {
          image: imageDataUrl
        })
        
        if (!result.success) {
          throw new Error(result.error || 'Background removal failed')
        }
        
        console.log('Background removal successful')
        return result.processed_image
        
      } catch (error) {
        lastError = error
        console.warn(`Attempt ${attempt} failed:`, error.message)
        
        // Handle specific error types (skip in dev mode)
        if (!this.devMode && (error.message.includes('csrf_failed') || 
            error.message.includes('forbidden_origin'))) {
          // Reset session for auth-related errors
          sessionManager.resetSession()
        }
        
        // If this is the last attempt, don't wait
        if (attempt < this.maxRetries) {
          console.log(`Retrying in ${this.retryDelay}ms...`)
          await new Promise(resolve => setTimeout(resolve, this.retryDelay))
        }
      }
    }
    
    // All attempts failed, fall back to simple background removal
    console.warn('All API attempts failed, falling back to simple background removal:', lastError)
    return await this.removeBackgroundSimple(imageElement)
  }

  // Simple background removal for demo - removes light backgrounds
  async removeBackgroundSimple(imageElement) {
    return new Promise(async (resolve) => {
      const canvas = document.createElement('canvas')
      const ctx = canvas.getContext('2d')
      
      canvas.width = imageElement.width
      canvas.height = imageElement.height
      
      // Draw the original image
      ctx.drawImage(imageElement, 0, 0)
      
      // Get image data
      const imageData = ctx.getImageData(0, 0, canvas.width, canvas.height)
      const data = imageData.data
      const width = canvas.width
      const height = canvas.height
      
      // Process in row chunks to keep UI responsive
      const rowsPerChunk = 100
      const totalChunks = Math.ceil(height / rowsPerChunk)
      for (let chunk = 0; chunk < totalChunks; chunk++) {
        const startRow = chunk * rowsPerChunk
        const endRow = Math.min(height, startRow + rowsPerChunk)
        const startIndex = startRow * width * 4
        const endIndex = endRow * width * 4
        
        for (let i = startIndex; i < endIndex; i += 4) {
          const r = data[i]
          const g = data[i + 1]
          const b = data[i + 2]
          
          // Calculate brightness
          const brightness = (r + g + b) / 3
          
          // Calculate saturation
          const max = Math.max(r, g, b)
          const min = Math.min(r, g, b)
          const saturation = max === 0 ? 0 : (max - min) / max
          
          // Remove pixels that are bright/low saturation
          if (brightness > 200 || (brightness > 180 && saturation < 0.1)) {
            data[i + 3] = 0
          }
        }
        // Yield after each chunk
        await this.yieldToBrowser()
      }
      
      // Put the modified image data back
      ctx.putImageData(imageData, 0, 0)
      
      // Return the processed image asynchronously
      canvas.toBlob((blob) => {
        const reader = new FileReader()
        reader.onloadend = () => resolve(reader.result)
        reader.readAsDataURL(blob)
      }, 'image/png')
    })
  }
}

export default new BackgroundRemovalService()
