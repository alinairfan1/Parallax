import { API_CONFIG } from '../config/api'

// Requests to the backend must not hang forever if it stops responding.
// Background removal is CPU-bound (u2net inference) and regularly takes
// 10-16s per image on non-GPU hardware, so this needs real headroom above
// that or it aborts genuinely in-flight requests into the degraded fallback.
const REQUEST_TIMEOUT_MS = 45000

// Session manager for secure API communication
class SessionManager {
  constructor() {
    this.baseUrl = API_CONFIG.BASE_URL
    this.sessionInitialized = false
    this.csrfToken = null
    this.turnstileWidgetId = null
    this.devMode = API_CONFIG.DEV_MODE
    this.initPromise = null
  }

  // Initialize session and get CSRF token
  async initializeSession() {
    // Skip session initialization in dev mode
    if (this.devMode) {
      console.log('🔧 DEV MODE: Skipping session initialization')
      this.sessionInitialized = true
      this.csrfToken = 'dev-token'
      return this.csrfToken
    }

    if (this.sessionInitialized && this.csrfToken) {
      return this.csrfToken
    }

    // Reuse the in-flight request so concurrent callers can't both fetch
    // and race each other to overwrite the CSRF token
    if (this.initPromise) {
      return this.initPromise
    }

    this.initPromise = this._fetchSession()

    try {
      return await this.initPromise
    } finally {
      this.initPromise = null
    }
  }

  async _fetchSession() {
    try {
      const controller = new AbortController()
      const timeoutId = setTimeout(() => controller.abort(), REQUEST_TIMEOUT_MS)

      let response
      try {
        response = await fetch(`${this.baseUrl}/session`, {
          method: 'GET',
          credentials: 'include', // Important for cookies
          headers: {
            'Content-Type': 'application/json'
          },
          signal: controller.signal
        })
      } finally {
        clearTimeout(timeoutId)
      }

      if (!response.ok) {
        throw new Error(`Session initialization failed: ${response.status}`)
      }

      // Extract CSRF token from cookies
      const cookies = document.cookie.split(';')
      const csrfCookie = cookies.find(cookie => cookie.trim().startsWith('csrf='))

      if (csrfCookie) {
        this.csrfToken = csrfCookie.split('=')[1]
        this.sessionInitialized = true
        return this.csrfToken
      } else {
        throw new Error('CSRF token not found in response')
      }
    } catch (error) {
      const normalizedError = error.name === 'AbortError'
        ? new Error('Session initialization timed out')
        : error
      console.error('Session initialization failed:', normalizedError)
      throw normalizedError
    }
  }

  // No Turnstile needed - domain protection is handled by the worker

  // Make authenticated request
  async makeAuthenticatedRequest(endpoint, data) {
    try {
      // Ensure session is initialized
      await this.initializeSession()

      // In dev mode, make direct request without CSRF token
      const headers = {
        'Content-Type': 'application/json'
      }

      if (!this.devMode) {
        headers['x-csrf-token'] = this.csrfToken
      }

      if (this.devMode) {
        console.log(`🔧 DEV MODE: Making request to ${this.baseUrl}${endpoint}`)
      }

      const controller = new AbortController()
      const timeoutId = setTimeout(() => controller.abort(), REQUEST_TIMEOUT_MS)

      let response
      try {
        response = await fetch(`${this.baseUrl}${endpoint}`, {
          method: 'POST',
          credentials: this.devMode ? 'omit' : 'include', // Skip credentials in dev mode
          headers,
          body: JSON.stringify(data),
          signal: controller.signal
        })
      } finally {
        clearTimeout(timeoutId)
      }

      if (!response.ok) {
        const errorData = await response.json().catch(() => ({}))
        throw new Error(errorData.error || `Request failed: ${response.status}`)
      }

      return await response.json()
    } catch (error) {
      const normalizedError = error.name === 'AbortError'
        ? new Error('Request timed out')
        : error
      console.error('Authenticated request failed:', normalizedError)
      throw normalizedError
    }
  }

  // Reset session (useful for retries)
  resetSession() {
    this.sessionInitialized = false
    this.csrfToken = null
  }
}

export default new SessionManager()
