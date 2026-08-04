import { useEffect } from 'react'

const SEO = ({ title, description }) => {
  useEffect(() => {
    const prevTitle = document.title
    const metaDesc = document.querySelector('meta[name="description"]') || (() => {
      const m = document.createElement('meta')
      m.setAttribute('name', 'description')
      document.head.appendChild(m)
      return m
    })()
    if (title) document.title = title
    if (description) metaDesc.setAttribute('content', description)
    return () => {
      document.title = prevTitle
    }
  }, [title, description])

  return null
}

export default SEO


