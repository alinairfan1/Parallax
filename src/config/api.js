// Development mode configuration
const DEV_MODE = window.location.hostname === 'localhost' || window.location.hostname === '127.0.0.1'

// API Configuration for secure Cloudflare Worker
export const API_CONFIG = {
  // Development vs Production URLs
  BASE_URL: DEV_MODE ? 'http://localhost:5001' : 'https://api.textbehindimagehd.com',
  
  // Development mode settings
  DEV_MODE: DEV_MODE,
  BYPASS_SECURITY: DEV_MODE, // Skip CSRF and origin checks in dev mode
  
  // Request settings
  MAX_RETRIES: DEV_MODE ? 1 : 3, // Fewer retries in dev mode
  RETRY_DELAY: 500, // Faster retries in dev mode
  
  // Image processing settings
  IMAGE_QUALITY: 0.9,
  IMAGE_FORMAT: 'image/jpeg',
  
  // Error messages
  ERROR_MESSAGES: {
    SESSION_FAILED: 'Failed to initialize secure session',
    CSRF_FAILED: 'Security token validation failed',
    FORBIDDEN_ORIGIN: 'Request blocked: unauthorized domain',
    PAYLOAD_TOO_LARGE: 'Image file too large',
    NETWORK_ERROR: 'Network connection failed',
    UNKNOWN_ERROR: 'An unexpected error occurred'
  }
}

// Validate configuration
export function validateConfig() {
  const errors = []
  
  if (!API_CONFIG.BASE_URL) {
    errors.push('Please set your Cloudflare Worker URL in API_CONFIG.BASE_URL')
  }
  
  if (errors.length > 0) {
    console.error('API Configuration Errors:', errors)
    return false
  }
  
  return true
}
