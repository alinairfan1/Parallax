import { useEffect, useRef } from 'react'

const TurnstileWidget = ({ onToken, onError, siteKey }) => {
  const widgetRef = useRef(null)
  const turnstileRef = useRef(null)

  useEffect(() => {
    // Load Turnstile script if not already loaded
    if (!window.turnstile) {
      const script = document.createElement('script')
      script.src = 'https://challenges.cloudflare.com/turnstile/v0/api.js'
      script.async = true
      script.defer = true
      document.head.appendChild(script)

      script.onload = () => {
        renderWidget()
      }
    } else {
      renderWidget()
    }

    function renderWidget() {
      if (turnstileRef.current) {
        try {
          window.turnstile.remove(turnstileRef.current)
        } catch (e) {
          // Ignore errors when removing widget
        }
      }

      if (widgetRef.current && window.turnstile) {
        turnstileRef.current = window.turnstile.render(widgetRef.current, {
          sitekey: siteKey,
          callback: (token) => {
            onToken && onToken(token)
          },
          'error-callback': (error) => {
            onError && onError(error)
          },
          'expired-callback': () => {
            onError && onError('Token expired')
          }
        })
      }
    }

    return () => {
      if (turnstileRef.current) {
        try {
          window.turnstile.remove(turnstileRef.current)
        } catch (e) {
          // Ignore errors when removing widget
        }
      }
    }
  }, [siteKey, onToken, onError])

  return (
    <div 
      ref={widgetRef}
      id="turnstile-widget"
      className="flex justify-center"
    />
  )
}

export default TurnstileWidget
