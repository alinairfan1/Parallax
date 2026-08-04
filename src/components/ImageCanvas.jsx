import { useEffect, useRef, useState, forwardRef, useImperativeHandle, useCallback } from 'react'
import { motion } from 'framer-motion'

const ImageCanvas = forwardRef(({ 
  image, 
  processedImage,
  textElements, 
  selectedTextId, 
  onTextSelect, 
  onTextUpdate, 
  onTextDelete, 
  shapeElements = [],
  selectedShapeId,
  onShapeSelect,
  onShapeUpdate,
  onShapeDelete,
  logoElements = [],
  selectedLogoId,
  onLogoSelect,
  onLogoUpdate,
  onLogoDelete,
  // Clone elements
  cloneElements = [],
  selectedCloneId,
  onSelectClone,
  onUpdateClone,
  onDeleteClone,
  selectedFeature = 'text', // New prop for current feature category
  zoom,
  onImageDimensionsChange,
  imageTuningSettings = {} 
}, ref) => {
  // Version for cache busting
  const version = '2.1'
  const timestamp = Date.now()
  const canvasRef = useRef(null)
  const baseImageCanvasRef = useRef(null) // Separate canvas for base image

  // Apply background tuning effects to canvas context (for the background of the image)
  const applyBackgroundTuning = useCallback((ctx) => {
    if (!imageTuningSettings) return

    // Apply background effects only
    const bgBrightness = imageTuningSettings.backgroundBrightness || 0
    const bgContrast = imageTuningSettings.backgroundContrast || 0
    const bgSaturation = imageTuningSettings.backgroundSaturation || 0
    const bgFade = imageTuningSettings.backgroundFade || 0
    const bgBlur = imageTuningSettings.backgroundBlur || 0

    // Apply filters for background only (excluding blur for now)
    const filters = []
    
    if (bgBrightness !== 0) {
      filters.push(`brightness(${1 + bgBrightness / 100})`)
    }
    
    if (bgContrast !== 0) {
      filters.push(`contrast(${1 + bgContrast / 100})`)
    }
    
    if (bgSaturation !== 0) {
      filters.push(`saturate(${1 + bgSaturation / 100})`)
    }
    
    // Apply background filters (excluding blur)
    if (filters.length > 0) {
      ctx.filter = filters.join(' ')
    }

    // Apply background fade effect
    if (bgFade > 0) {
      ctx.globalAlpha = 1 - bgFade / 100
    }
  }, [imageTuningSettings])

  // Apply foreground tuning effects to canvas context (for the main object in the image)
  const applyForegroundTuning = useCallback((ctx) => {
    if (!imageTuningSettings) return

    // Apply foreground effects only
    const fgBrightness = imageTuningSettings.foregroundBrightness || 0
    const fgContrast = imageTuningSettings.foregroundContrast || 0
    const fgSaturation = imageTuningSettings.foregroundSaturation || 0
    const fgFade = imageTuningSettings.foregroundFade || 0
    const fgBlur = imageTuningSettings.foregroundBlur || 0
    const fgShadow = imageTuningSettings.foregroundShadow || { enabled: false, blur: 0, offsetX: 0, offsetY: 0, color: '#000000' }

    // Apply filters for foreground only (excluding blur for now)
    const filters = []
    
    if (fgBrightness !== 0) {
      filters.push(`brightness(${1 + fgBrightness / 100})`)
    }
    
    if (fgContrast !== 0) {
      filters.push(`contrast(${1 + fgContrast / 100})`)
    }
    
    if (fgSaturation !== 0) {
      filters.push(`saturate(${1 + fgSaturation / 100})`)
    }
    
    // Apply foreground filters (excluding blur)
    if (filters.length > 0) {
      ctx.filter = filters.join(' ')
    }

    // Apply shadow effect
    if (fgShadow?.enabled) {
      ctx.shadowColor = fgShadow.color || '#000000'
      ctx.shadowBlur = fgShadow.blur || 0
      ctx.shadowOffsetX = fgShadow.offsetX || 0
      ctx.shadowOffsetY = fgShadow.offsetY || 0
    } else {
      ctx.shadowColor = 'transparent'
      ctx.shadowBlur = 0
      ctx.shadowOffsetX = 0
      ctx.shadowOffsetY = 0
    }

    // Apply foreground fade effect
    if (fgFade > 0) {
      ctx.globalAlpha = 1 - fgFade / 100
    }
  }, [imageTuningSettings])


  // Reset image tuning effects
  const resetImageTuning = useCallback((ctx) => {
    ctx.filter = 'none'
    ctx.globalAlpha = 1
    ctx.shadowColor = 'transparent'
    ctx.shadowBlur = 0
    ctx.shadowOffsetX = 0
    ctx.shadowOffsetY = 0
  }, [])

  const [isDragging, setIsDragging] = useState(false)
  const [dragStart, setDragStart] = useState({ x: 0, y: 0 })
  const [draggedTextId, setDraggedTextId] = useState(null)
  const [draggedShapeId, setDraggedShapeId] = useState(null)
  const [draggedLogoId, setDraggedLogoId] = useState(null)
  const [draggedCloneId, setDraggedCloneId] = useState(null)
  const [justFinishedDragging, setJustFinishedDragging] = useState(false)
  const dragTimeoutRef = useRef(null)
  const [isHoveringText, setIsHoveringText] = useState(false)

  const [imageDimensions, setImageDimensions] = useState({ offsetX: 0, offsetY: 0, width: 0, height: 0 })
  const [baseImageLoaded, setBaseImageLoaded] = useState(false)
  const [logoImagesLoaded, setLogoImagesLoaded] = useState(0)
  const cachedImageRef = useRef(null)
  const cachedProcessedImageRef = useRef(null)
  const logoImageCache = useRef(new Map())

  useImperativeHandle(ref, () => ({
    getCanvas: () => canvasRef.current
  }))

  // Evict cached logo images that are no longer referenced by any logo element
  // (e.g. after a logo is deleted), so the cache doesn't grow unboundedly.
  useEffect(() => {
    const activeSrcs = new Set(logoElements.map(logo => logo.src))
    for (const src of logoImageCache.current.keys()) {
      if (!activeSrcs.has(src)) {
        logoImageCache.current.delete(src)
      }
    }
  }, [logoElements])

  // Separate effect for base image rendering (only when image changes)
  useEffect(() => {
    const canvas = canvasRef.current
    if (!canvas) return

    const setupHiDPICanvas = () => {
      const dpr = Math.max(window.devicePixelRatio || 1, 1)
      const container = canvas.parentElement
      let containerWidth = 800
      let containerHeight = 600

      if (container) {
        const rect = container.getBoundingClientRect()
        containerWidth = rect.width || container.clientWidth || 800
        containerHeight = rect.height || container.clientHeight || 600
      }

      // Set backing store size scaled by DPR, keep CSS size the same
      canvas.width = Math.max(1, Math.floor(containerWidth * dpr))
      canvas.height = Math.max(1, Math.floor(containerHeight * dpr))
      canvas.style.width = `${containerWidth}px`
      canvas.style.height = `${containerHeight}px`

      const ctx = canvas.getContext('2d')
      // Reset and apply DPR scale
      ctx.setTransform(dpr, 0, 0, dpr, 0, 0)
      ctx.imageSmoothingEnabled = true
      ctx.imageSmoothingQuality = 'high'

      return { ctx, containerWidth, containerHeight }
    }

    // Guards against a stale Image.onload firing after `image`/`processedImage`
    // changed again mid-load, which would overwrite the current picture.
    let cancelled = false

    const drawBaseImage = () => {
      const { ctx, containerWidth, containerHeight } = setupHiDPICanvas()
      ctx.clearRect(0, 0, canvas.width, canvas.height)

      if (image) {
        const img = new Image()
        img.crossOrigin = 'anonymous'
        img.onerror = () => {
          console.error('Failed to load image:', image)
        }
        img.onload = () => {
          if (cancelled) return
          // Calculate image dimensions to fit completely within container while maintaining aspect ratio
          const imgAspectRatio = img.width / img.height
          const containerAspectRatio = containerWidth / containerHeight
          
          let drawWidth, drawHeight, offsetX, offsetY
          
          if (imgAspectRatio > containerAspectRatio) {
            // Image is wider - fit to width and center vertically
            drawWidth = containerWidth
            drawHeight = drawWidth / imgAspectRatio
            offsetX = 0
            offsetY = (containerHeight - drawHeight) / 2
          } else {
            // Image is taller - fit to height and center horizontally
            drawHeight = containerHeight
            drawWidth = drawHeight * imgAspectRatio
            offsetX = (containerWidth - drawWidth) / 2
            offsetY = 0
          }

          // Store image dimensions for click handling
          const dimensions = { offsetX, offsetY, width: drawWidth, height: drawHeight }
          
          
          // Only update and notify if dimensions actually changed
          setImageDimensions(prevDimensions => {
            const hasChanged = !prevDimensions ||
              prevDimensions.width !== dimensions.width || 
              prevDimensions.height !== dimensions.height ||
              prevDimensions.offsetX !== dimensions.offsetX ||
              prevDimensions.offsetY !== dimensions.offsetY
            
            if (hasChanged && onImageDimensionsChange) {
              // Defer to next tick to avoid parent state updates during child render
              setTimeout(() => onImageDimensionsChange(dimensions), 0)
            }
            
            return dimensions
          })

          // Cache the original image
          cachedImageRef.current = img
          
          // Draw original image as background
          ctx.drawImage(img, offsetX, offsetY, drawWidth, drawHeight)
          
          // Draw processed image on top if available
          if (processedImage) {
            const processedImg = new Image()
            processedImg.crossOrigin = 'anonymous'
            processedImg.onerror = () => {
              console.error('Failed to load processed image:', processedImage)
            }
            processedImg.onload = () => {
              if (cancelled) return
              // Cache the processed image
              cachedProcessedImageRef.current = processedImg
              // Note: We don't draw the processed image here in base image effect
              // It will be drawn in the text effect to maintain proper layering
              setBaseImageLoaded(true)
            }
            processedImg.src = processedImage
          } else {
            cachedProcessedImageRef.current = null
            setBaseImageLoaded(true)
          }
        }
        img.src = image
      } else {
        // Draw placeholder when no image - fill container
        drawPlaceholder(ctx, canvas.width, canvas.height)
        setBaseImageLoaded(false)
      }
    }

    // Initial draw
    drawBaseImage()

    // Add resize observer to handle container size changes.
    // Debounced: the settings panel's open/close transition fires this on every
    // intermediate frame, and each call forces a synchronous layout read
    // (getBoundingClientRect) right after a layout-dirtying write (canvas.width),
    // which DevTools attributed ~35ms of forced reflow to per frame during the
    // transition. Waiting for the size to settle avoids redrawing 15-20x per open.
    let resizeDebounceId = null
    const resizeObserver = new ResizeObserver(() => {
      clearTimeout(resizeDebounceId)
      resizeDebounceId = setTimeout(drawBaseImage, 120)
    })

    if (canvas.parentElement) {
      resizeObserver.observe(canvas.parentElement)
    }

    return () => {
      cancelled = true
      clearTimeout(resizeDebounceId)
      resizeObserver.disconnect()
    }
  }, [image, processedImage])

  // Separate effect for text rendering (only when text elements change)
  useEffect(() => {
    const canvas = canvasRef.current
    if (!canvas || !baseImageLoaded) return

    const drawTextOnly = () => {
      const dpr = Math.max(window.devicePixelRatio || 1, 1)
      const ctx = canvas.getContext('2d')
      ctx.setTransform(dpr, 0, 0, dpr, 0, 0)
      ctx.imageSmoothingEnabled = true
      ctx.imageSmoothingQuality = 'high'
      
      // Clear the entire canvas first to remove any ghost traces
      ctx.clearRect(0, 0, canvas.width, canvas.height)
      
      // Get container dimensions
      const container = canvas.parentElement
      let containerWidth = 800
      let containerHeight = 600
      
      if (container) {
        const rect = container.getBoundingClientRect()
        containerWidth = rect.width || container.clientWidth || 800
        containerHeight = rect.height || container.clientHeight || 600
      }

      // Use cached images for faster rendering
      if (cachedImageRef.current) {
        // 1. Draw original image as background with background effects
        applyBackgroundTuning(ctx)
        ctx.drawImage(cachedImageRef.current, imageDimensions.offsetX, imageDimensions.offsetY, imageDimensions.width, imageDimensions.height)
        resetImageTuning(ctx)
        
        // 1.5. Apply background blur if enabled (this will blur the background behind the object)
        const bgBlur = imageTuningSettings?.backgroundBlur || 0
        if (bgBlur > 0) {
          ctx.save()
          ctx.filter = `blur(${bgBlur}px)`
          ctx.globalCompositeOperation = 'source-over'
          ctx.drawImage(cachedImageRef.current, imageDimensions.offsetX, imageDimensions.offsetY, imageDimensions.width, imageDimensions.height)
          ctx.restore()
        }

        // 1.6. Base image edge shadow (applies even when background is not removed)
        try {
          const fgShadow = imageTuningSettings?.foregroundShadow || { enabled: false }
          if (fgShadow.enabled) {
            ctx.save()
            ctx.shadowColor = fgShadow.color || '#000000'
            ctx.shadowBlur = fgShadow.blur || 0
            ctx.shadowOffsetX = fgShadow.offsetX || 0
            ctx.shadowOffsetY = fgShadow.offsetY || 0
            ctx.beginPath()
            ctx.rect(imageDimensions.offsetX, imageDimensions.offsetY, imageDimensions.width, imageDimensions.height)
            ctx.fillStyle = 'rgba(0,0,0,0.001)'
            ctx.fill()
            ctx.restore()
          }
        } catch {}
        
        // 2. Draw shape elements behind the object
        drawShapeElements(ctx, containerWidth, containerHeight, imageDimensions.offsetX, imageDimensions.offsetY, imageDimensions.width, imageDimensions.height)
        
        // 3. Draw logo elements behind the object
        drawLogoElements(ctx, containerWidth, containerHeight, imageDimensions.offsetX, imageDimensions.offsetY, imageDimensions.width, imageDimensions.height)
        
        // 4. Draw text elements on top of shapes and logos (behind the object)
        drawTextElements(ctx, containerWidth, containerHeight, imageDimensions.offsetX, imageDimensions.offsetY, imageDimensions.width, imageDimensions.height)
        
        // 4.5. Draw clone elements behind the object
        drawCloneElementsBehind(ctx, containerWidth, containerHeight, imageDimensions.offsetX, imageDimensions.offsetY, imageDimensions.width, imageDimensions.height)

        // 5. Apply foreground tuning effects and draw processed image (background removed object) on top of text and shapes
        if (cachedProcessedImageRef.current) {
          // Apply other foreground effects first
          applyForegroundTuning(ctx)
          
          // Draw the foreground object
          ctx.drawImage(cachedProcessedImageRef.current, imageDimensions.offsetX, imageDimensions.offsetY, imageDimensions.width, imageDimensions.height)
          
          // Apply foreground blur if enabled (this will blur the object itself)
          const fgBlur = imageTuningSettings?.foregroundBlur || 0
          if (fgBlur > 0) {
            ctx.save()
            ctx.filter = `blur(${fgBlur}px)`
            ctx.globalCompositeOperation = 'source-over'
            ctx.drawImage(cachedProcessedImageRef.current, imageDimensions.offsetX, imageDimensions.offsetY, imageDimensions.width, imageDimensions.height)
            ctx.restore()
          }
          
          // Reset all tuning effects
          resetImageTuning(ctx)
        }
        
        // 6. Draw clone elements in front of the object
        drawCloneElementsFront(ctx, containerWidth, containerHeight, imageDimensions.offsetX, imageDimensions.offsetY, imageDimensions.width, imageDimensions.height)

        // 7. Draw a position indicator for the selected logo, even if it's hidden behind the object
        drawSelectedLogoIndicator(ctx, imageDimensions.offsetX, imageDimensions.offsetY)
        drawSelectedTextIndicator(ctx, imageDimensions.offsetX, imageDimensions.offsetY)
      }
    }

    drawTextOnly()
  }, [textElements, selectedTextId, shapeElements, selectedShapeId, logoElements, selectedLogoId, cloneElements, selectedCloneId, zoom, baseImageLoaded, imageDimensions, logoImagesLoaded, imageTuningSettings])

  const drawPlaceholder = (ctx, width, height) => {
    // Background
    ctx.fillStyle = '#1f2937'
    ctx.fillRect(0, 0, width, height)

    // Border
    ctx.strokeStyle = '#374151'
    ctx.lineWidth = 2
    ctx.setLineDash([10, 10])
    ctx.strokeRect(10, 10, width - 20, height - 20)
    ctx.setLineDash([])

    // Text
    ctx.fillStyle = '#9ca3af'
    ctx.font = '16px Inter'
    ctx.textAlign = 'center'
    ctx.fillText('Upload an image to get started', width / 2, height / 2)
  }

  // Optimized text rendering function
  const drawTextElementsOptimized = useCallback((ctx, canvasWidth, canvasHeight, imageOffsetX = 0, imageOffsetY = 0, imageWidth = canvasWidth, imageHeight = canvasHeight) => {
    textElements.forEach(textElement => {
      // Save context state
      ctx.save()
      
      // Set font properties. Zoom is applied once, as a CSS transform on the whole canvas
      // (see the canvas style below) — element geometry here stays in canvas-native units.
      const fontSize = textElement.fontSize || 24
      const fontWeight = textElement.fontWeight || 'normal'
      const fontFamily = textElement.fontFamily || 'Inter'

      ctx.font = `${fontWeight} ${fontSize}px ${fontFamily}`
      ctx.textAlign = 'center' // Always use center alignment for consistent scaling
      ctx.textBaseline = 'middle' // Use middle baseline for vertical centering

      // Calculate position - transform from image coordinates to canvas coordinates
      // textElement.x and textElement.y now represent the center point of the text
      // For perfect centering, ensure x is relative to image center
      const x = textElement.x + imageOffsetX
      const y = textElement.y + imageOffsetY
      
      
      
      const rotation = textElement.rotation || 0

      // Apply rotation
      if (rotation !== 0) {
        ctx.translate(x, y)
        ctx.rotate((rotation * Math.PI) / 180)
        ctx.translate(-x, -y)
      }

      // Apply opacity
      const opacity = textElement.opacity || 1
      ctx.globalAlpha = opacity

      // Apply gradient if enabled
      if (textElement.gradient?.enabled && textElement.gradient.colors?.length >= 2) {
        const gradient = ctx.createLinearGradient(x, y, x + imageWidth, y)
        textElement.gradient.colors.forEach((color, index) => {
          gradient.addColorStop(index / (textElement.gradient.colors.length - 1), color)
        })
        ctx.fillStyle = gradient
      } else {
        ctx.fillStyle = textElement.color || '#ffffff'
      }

      // Apply shadow if enabled
      if (textElement.shadow?.enabled) {
        ctx.shadowColor = textElement.shadow.color || '#000000'
        ctx.shadowBlur = textElement.shadow.blur || 0
        ctx.shadowOffsetX = textElement.shadow.offsetX || 0
        ctx.shadowOffsetY = textElement.shadow.offsetY || 0
      } else {
        ctx.shadowColor = 'transparent'
        ctx.shadowBlur = 0
        ctx.shadowOffsetX = 0
        ctx.shadowOffsetY = 0
      }

      // Draw background rectangle first if enabled (locked to text)
      if (textElement.background?.enabled) {
        const bgColor = textElement.background.color || '#000000'
        const padX = textElement.background.padX ?? 12
        const padY = textElement.background.padY ?? 6
        const radius = textElement.background.radius ?? 8

        const metrics = ctx.measureText(textElement.text)
        const textWidth = metrics.width
        const textHeight = fontSize
        // Allow negative padding: shrink relative to text metrics
        const rectWidth = Math.max(2, textWidth + padX * 2)
        const rectHeight = Math.max(2, textHeight + padY * 2)
        const rectX = x - rectWidth / 2
        const rectY = y - rectHeight / 2

        // Draw rounded rect behind text
        ctx.save()
        // Background should respect opacity (globalAlpha already set), but no shadows
        const prevShadowColor = ctx.shadowColor
        const prevShadowBlur = ctx.shadowBlur
        const prevShadowOffsetX = ctx.shadowOffsetX
        const prevShadowOffsetY = ctx.shadowOffsetY
        ctx.shadowColor = 'transparent'
        ctx.shadowBlur = 0
        ctx.shadowOffsetX = 0
        ctx.shadowOffsetY = 0
        ctx.fillStyle = bgColor
        if (radius > 0 && ctx.roundRect) {
          ctx.beginPath()
          ctx.roundRect(rectX, rectY, rectWidth, rectHeight, radius)
          ctx.fill()
        } else {
          ctx.fillRect(rectX, rectY, rectWidth, rectHeight)
        }
        // Restore shadow
        ctx.shadowColor = prevShadowColor
        ctx.shadowBlur = prevShadowBlur
        ctx.shadowOffsetX = prevShadowOffsetX
        ctx.shadowOffsetY = prevShadowOffsetY
        ctx.restore()
      }

      // Draw text outline first (professional order: stroke behind fill)
      if (textElement.outline?.enabled && (textElement.outline?.width || 0) > 0) {
        const outlineColor = textElement.outline.color || '#000000'
        // Scale outline relative to font size for consistent look
        const baseRefSize = 48 // reference font size for 1x outline
        const desired = (textElement.outline.width || 1) * (fontSize / baseRefSize)
        const maxOutline = Math.max(1, fontSize * 0.3)
        const outlineWidth = Math.min(maxOutline, Math.max(1, desired))
        // Disable shadow for stroke to avoid double-glow
        const prevShadowColor = ctx.shadowColor
        const prevShadowBlur = ctx.shadowBlur
        const prevShadowOffsetX = ctx.shadowOffsetX
        const prevShadowOffsetY = ctx.shadowOffsetY
        ctx.shadowColor = 'transparent'
        ctx.shadowBlur = 0
        ctx.shadowOffsetX = 0
        ctx.shadowOffsetY = 0
        ctx.lineJoin = 'round'
        ctx.miterLimit = 2
        ctx.strokeStyle = outlineColor
        ctx.lineWidth = outlineWidth
        ctx.strokeText(textElement.text, x, y)
        // Restore shadow
        ctx.shadowColor = prevShadowColor
        ctx.shadowBlur = prevShadowBlur
        ctx.shadowOffsetX = prevShadowOffsetX
        ctx.shadowOffsetY = prevShadowOffsetY
      }

      // Draw text fill on top
      ctx.fillText(textElement.text, x, y)

      // Restore context state
      ctx.restore()
    })
  }, [textElements, selectedTextId, zoom])

  // Shape rendering function
  const drawShapeElementsOptimized = useCallback((ctx, canvasWidth, canvasHeight, imageOffsetX = 0, imageOffsetY = 0, imageWidth = canvasWidth, imageHeight = canvasHeight) => {
    if (!shapeElements || shapeElements.length === 0) return

    // Sort shapes by zIndex to ensure proper layering
    const sortedShapes = [...shapeElements].sort((a, b) => (a.zIndex || 0) - (b.zIndex || 0))

    sortedShapes.forEach(shapeElement => {
      if (!shapeElement.visible) return

      // Save context state
      ctx.save()

      // Calculate position relative to image (zoom is applied once via the canvas's CSS
      // transform, not re-applied here — see the fontSize comment above)
      const x = imageOffsetX + shapeElement.x
      const y = imageOffsetY + shapeElement.y
      const width = shapeElement.width
      const height = shapeElement.height

      // Apply transformations
      ctx.translate(x + width / 2, y + height / 2)
      if (shapeElement.rotation) {
        ctx.rotate((shapeElement.rotation * Math.PI) / 180)
      }

      // Apply opacity
      ctx.globalAlpha = shapeElement.opacity || 1

      // Apply shadow if enabled
      if (shapeElement.shadow?.enabled) {
        ctx.shadowColor = shapeElement.shadow.color || '#000000'
        ctx.shadowBlur = shapeElement.shadow.blur || 0
        ctx.shadowOffsetX = shapeElement.shadow.offsetX || 0
        ctx.shadowOffsetY = shapeElement.shadow.offsetY || 0
      } else {
        ctx.shadowColor = 'transparent'
        ctx.shadowBlur = 0
        ctx.shadowOffsetX = 0
        ctx.shadowOffsetY = 0
      }

      // Set up fill style - optimized for performance
      if (shapeElement.fillType === 'solid') {
        ctx.fillStyle = shapeElement.fillColor || '#8B5CF6'
      } else if (shapeElement.fillType === 'linear') {
        // Create gradient only if needed and cache it
        const gradient = ctx.createLinearGradient(-width/2, -height/2, width/2, height/2)
        gradient.addColorStop(0, shapeElement.gradientStart || '#EC4899')
        gradient.addColorStop(1, shapeElement.gradientEnd || '#8B5CF6')
        ctx.fillStyle = gradient
      } else if (shapeElement.fillType === 'radial') {
        // Create gradient only if needed and cache it
        const gradient = ctx.createRadialGradient(0, 0, 0, 0, 0, Math.max(width, height) / 2)
        gradient.addColorStop(0, shapeElement.gradientStart || '#EC4899')
        gradient.addColorStop(1, shapeElement.gradientEnd || '#8B5CF6')
        ctx.fillStyle = gradient
      }

      // Set up stroke style
      if (shapeElement.borderWidth > 0) {
        ctx.strokeStyle = shapeElement.borderColor || '#374151'
        ctx.lineWidth = shapeElement.borderWidth

        // Set line dash for different border styles
        if (shapeElement.borderStyle === 'dashed') {
          ctx.setLineDash([10, 5])
        } else if (shapeElement.borderStyle === 'dotted') {
          ctx.setLineDash([2, 3])
        } else {
        ctx.setLineDash([])
        }
      }

      // Draw the shape based on type
      ctx.beginPath()
      
      switch (shapeElement.type) {
        case 'rectangle':
          ctx.rect(-width/2, -height/2, width, height)
          break
          
        case 'circle':
          // Use both width and height for proper scaling
          const radiusX = width / 2
          const radiusY = height / 2
          ctx.ellipse(0, 0, radiusX, radiusY, 0, 0, 2 * Math.PI)
          break
          
        case 'ellipse':
          ctx.ellipse(0, 0, width/2, height/2, 0, 0, 2 * Math.PI)
          break
          
        case 'triangle':
          ctx.moveTo(0, -height/2)
          ctx.lineTo(-width/2, height/2)
          ctx.lineTo(width/2, height/2)
          ctx.closePath()
          break
          
        case 'reverseTriangle':
          ctx.moveTo(0, height/2)
          ctx.lineTo(-width/2, -height/2)
          ctx.lineTo(width/2, -height/2)
          ctx.closePath()
          break
          
        case 'diamond':
          ctx.moveTo(0, -height/2)
          ctx.lineTo(width/2, 0)
          ctx.lineTo(0, height/2)
          ctx.lineTo(-width/2, 0)
          ctx.closePath()
          break
          
        case 'star':
          // Optimized star shape for better performance
          const spikes = 5
          const outerRadiusX = width / 2
          const outerRadiusY = height / 2
          const innerRadiusX = outerRadiusX * 0.4
          const innerRadiusY = outerRadiusY * 0.4
          let rot = Math.PI / 2 * 3
          let step = Math.PI / spikes
          
          ctx.moveTo(0, -outerRadiusY)
          for (let i = 0; i < spikes; i++) {
            ctx.lineTo(Math.cos(rot) * outerRadiusX, Math.sin(rot) * outerRadiusY)
            rot += step
            ctx.lineTo(Math.cos(rot) * innerRadiusX, Math.sin(rot) * innerRadiusY)
            rot += step
          }
          ctx.closePath()
          break
          
        case 'hexagon':
          const hexRadiusX = width / 2
          const hexRadiusY = height / 2
          for (let i = 0; i < 6; i++) {
            const angle = (i * Math.PI) / 3
            const hexX = Math.cos(angle) * hexRadiusX
            const hexY = Math.sin(angle) * hexRadiusY
            if (i === 0) ctx.moveTo(hexX, hexY)
            else ctx.lineTo(hexX, hexY)
          }
          ctx.closePath()
          break
          
        case 'pentagon':
          const pentRadiusX = width / 2
          const pentRadiusY = height / 2
          for (let i = 0; i < 5; i++) {
            const angle = (i * 2 * Math.PI) / 5 - Math.PI / 2
            const pentX = Math.cos(angle) * pentRadiusX
            const pentY = Math.sin(angle) * pentRadiusY
            if (i === 0) ctx.moveTo(pentX, pentY)
            else ctx.lineTo(pentX, pentY)
          }
          ctx.closePath()
          break
          
        case 'heart':
          // Simplified heart shape for better performance
          const heartScaleX = width / 80
          const heartScaleY = height / 80
          ctx.scale(heartScaleX, heartScaleY)
          ctx.moveTo(0, -15)
          ctx.bezierCurveTo(-20, -35, -60, -20, 0, 8)
          ctx.bezierCurveTo(60, -20, 20, -35, 0, -15)
          ctx.closePath()
          break
          
        case 'line':
          ctx.moveTo(-width/2, 0)
          ctx.lineTo(width/2, 0)
          break
          
        default:
          ctx.rect(-width/2, -height/2, width, height)
      }

      // Fill the shape (except for transparent fill)
      if (shapeElement.fillType !== 'transparent') {
        ctx.fill()
      }

      // Stroke the shape
      if (shapeElement.borderWidth > 0) {
        ctx.stroke()
      }

      // Restore context state
      ctx.restore()
    })
  }, [shapeElements, selectedShapeId, zoom])

  const drawShapeElements = (ctx, canvasWidth, canvasHeight, imageOffsetX = 0, imageOffsetY = 0, imageWidth = canvasWidth, imageHeight = canvasHeight) => {
    return drawShapeElementsOptimized(ctx, canvasWidth, canvasHeight, imageOffsetX, imageOffsetY, imageWidth, imageHeight)
  }

  // Optimized logo rendering function
  const drawLogoElementsOptimized = useCallback((ctx, canvasWidth, canvasHeight, imageOffsetX = 0, imageOffsetY = 0, imageWidth = canvasWidth, imageHeight = canvasHeight) => {
    // Sort by zIndex to ensure proper layering, matching shapes/clones
    const sortedLogos = [...logoElements].sort((a, b) => (a.zIndex || 0) - (b.zIndex || 0))
    sortedLogos.forEach(logoElement => {
      if (!logoElement.visible || !logoElement.src) return

      const isSelected = logoElement.id === selectedLogoId

      // Save context state
      ctx.save()

      // Calculate position relative to image (zoom is applied once via the canvas's
      // CSS transform, not re-applied here)
      const x = imageOffsetX + logoElement.x
      const y = imageOffsetY + logoElement.y
      const width = logoElement.width
      const height = logoElement.height

      // Apply transformations
      ctx.translate(x + width / 2, y + height / 2)
      if (logoElement.rotation) {
        ctx.rotate((logoElement.rotation * Math.PI) / 180)
      }

      // Apply opacity
      ctx.globalAlpha = logoElement.opacity || 1

      // Apply shadow if enabled
      if (logoElement.shadow?.enabled) {
        ctx.shadowColor = logoElement.shadow.color || '#000000'
        ctx.shadowBlur = logoElement.shadow.blur || 0
        ctx.shadowOffsetX = logoElement.shadow.offsetX || 0
        ctx.shadowOffsetY = logoElement.shadow.offsetY || 0
      } else {
        ctx.shadowColor = 'transparent'
        ctx.shadowBlur = 0
        ctx.shadowOffsetX = 0
        ctx.shadowOffsetY = 0
      }

      // Apply corner radius if specified (guard for browsers without roundRect support)
      if (logoElement.cornerRadius > 0 && ctx.roundRect) {
        ctx.beginPath()
        ctx.roundRect(-width/2, -height/2, width, height, logoElement.cornerRadius)
        ctx.clip()
      }

      // Get or create cached logo image
      let logoImg = logoImageCache.current.get(logoElement.src)
      if (!logoImg) {
        logoImg = new Image()
        logoImg.crossOrigin = 'anonymous'
        logoImg.onerror = () => {
          console.error('Failed to load logo image:', logoElement.src)
          logoImageCache.current.delete(logoElement.src)
        }
        logoImg.onload = () => {
          setLogoImagesLoaded(prev => prev + 1)
          // Force a redraw when the image loads
          const canvas = canvasRef.current
          if (canvas) {
            const dpr = Math.max(window.devicePixelRatio || 1, 1)
            const ctx = canvas.getContext('2d')
            ctx.setTransform(dpr, 0, 0, dpr, 0, 0)
            ctx.imageSmoothingEnabled = true
            ctx.imageSmoothingQuality = 'high'
            
            // Clear and redraw
            ctx.clearRect(0, 0, canvas.width, canvas.height)
            
            const container = canvas.parentElement
            let containerWidth = 800
            let containerHeight = 600
            
            if (container) {
              const rect = container.getBoundingClientRect()
              containerWidth = rect.width || container.clientWidth || 800
              containerHeight = rect.height || container.clientHeight || 600
            }

            if (cachedImageRef.current) {
              // Match main pipeline: background tuning + optional bg blur
              applyBackgroundTuning(ctx)
              ctx.drawImage(cachedImageRef.current, imageDimensions.offsetX, imageDimensions.offsetY, imageDimensions.width, imageDimensions.height)
              resetImageTuning(ctx)

              const bgBlur = imageTuningSettings?.backgroundBlur || 0
              if (bgBlur > 0) {
                ctx.save()
                ctx.filter = `blur(${bgBlur}px)`
                ctx.globalCompositeOperation = 'source-over'
                ctx.drawImage(cachedImageRef.current, imageDimensions.offsetX, imageDimensions.offsetY, imageDimensions.width, imageDimensions.height)
                ctx.restore()
              }

              // Base image edge shadow (ensures edge blur in logo category)
              try {
                const fgShadow = imageTuningSettings?.foregroundShadow || { enabled: false }
                if (fgShadow.enabled) {
                  ctx.save()
                  ctx.shadowColor = fgShadow.color || '#000000'
                  ctx.shadowBlur = fgShadow.blur || 0
                  ctx.shadowOffsetX = fgShadow.offsetX || 0
                  ctx.shadowOffsetY = fgShadow.offsetY || 0
                  ctx.beginPath()
                  ctx.rect(imageDimensions.offsetX, imageDimensions.offsetY, imageDimensions.width, imageDimensions.height)
                  ctx.fillStyle = 'rgba(0,0,0,0.001)'
                  ctx.fill()
                  ctx.restore()
                }
              } catch {}

              drawShapeElementsOptimized(ctx, containerWidth, containerHeight, imageDimensions.offsetX, imageDimensions.offsetY, imageDimensions.width, imageDimensions.height)
              drawLogoElementsOptimized(ctx, containerWidth, containerHeight, imageDimensions.offsetX, imageDimensions.offsetY, imageDimensions.width, imageDimensions.height)
              drawTextElementsOptimized(ctx, containerWidth, containerHeight, imageDimensions.offsetX, imageDimensions.offsetY, imageDimensions.width, imageDimensions.height)
              drawCloneElementsBehind(ctx, containerWidth, containerHeight, imageDimensions.offsetX, imageDimensions.offsetY, imageDimensions.width, imageDimensions.height)

              if (cachedProcessedImageRef.current) {
                // Apply other foreground effects first
                applyForegroundTuning(ctx)
                
                // Draw the foreground object
                ctx.drawImage(cachedProcessedImageRef.current, imageDimensions.offsetX, imageDimensions.offsetY, imageDimensions.width, imageDimensions.height)
                
                // Apply foreground blur if enabled
                const fgBlur = imageTuningSettings?.foregroundBlur || 0
                if (fgBlur > 0) {
                  ctx.save()
                  ctx.filter = `blur(${fgBlur}px)`
                  ctx.globalCompositeOperation = 'source-over'
                  ctx.drawImage(cachedProcessedImageRef.current, imageDimensions.offsetX, imageDimensions.offsetY, imageDimensions.width, imageDimensions.height)
                  ctx.restore()
                }
                
                // Reset all tuning effects
                resetImageTuning(ctx)
              }

              drawCloneElementsFront(ctx, containerWidth, containerHeight, imageDimensions.offsetX, imageDimensions.offsetY, imageDimensions.width, imageDimensions.height)
              drawSelectedLogoIndicator(ctx, imageDimensions.offsetX, imageDimensions.offsetY)
              drawSelectedTextIndicator(ctx, imageDimensions.offsetX, imageDimensions.offsetY)
            }
          }
        }
        logoImg.src = logoElement.src
        logoImageCache.current.set(logoElement.src, logoImg)
      }

      // Draw the image if it's loaded
      if (logoImg.complete && logoImg.naturalWidth > 0) {
        ctx.drawImage(logoImg, -width/2, -height/2, width, height)

        // Draw border if specified
        if (logoElement.borderWidth > 0) {
          ctx.strokeStyle = logoElement.borderColor || '#374151'
          ctx.lineWidth = logoElement.borderWidth || 0
          ctx.strokeRect(-width/2, -height/2, width, height)
        }
      }
      
      // Restore context state
      ctx.restore()
    })
  }, [logoElements, selectedLogoId, zoom])

  const drawLogoElements = (ctx, canvasWidth, canvasHeight, imageOffsetX = 0, imageOffsetY = 0, imageWidth = canvasWidth, imageHeight = canvasHeight) => {
    return drawLogoElementsOptimized(ctx, canvasWidth, canvasHeight, imageOffsetX, imageOffsetY, imageWidth, imageHeight)
  }

  // Logos are drawn behind the foreground object by design, which can hide them
  // completely. Draw a dashed outline for the selected logo on top of everything
  // else so its position stays visible while editing, even when fully occluded.
  const drawSelectedLogoIndicator = useCallback((ctx, imageOffsetX = 0, imageOffsetY = 0) => {
    const selectedLogo = logoElements.find(logo => logo.id === selectedLogoId)
    if (!selectedLogo || !selectedLogo.visible) return

    const x = imageOffsetX + selectedLogo.x
    const y = imageOffsetY + selectedLogo.y
    const width = selectedLogo.width
    const height = selectedLogo.height

    ctx.save()
    ctx.translate(x + width / 2, y + height / 2)
    if (selectedLogo.rotation) {
      ctx.rotate((selectedLogo.rotation * Math.PI) / 180)
    }
    ctx.strokeStyle = '#D22C0F' // rubylith-500 — site accent, matches the panel's slider/selection color
    ctx.lineWidth = 2
    ctx.setLineDash([6, 4])
    ctx.strokeRect(-width / 2 - 4, -height / 2 - 4, width + 8, height + 8)
    ctx.restore()
  }, [logoElements, selectedLogoId])

  // Text is drawn behind the foreground object by design, which can hide it
  // completely. Draw a dashed outline for the selected text on top of everything
  // else so the user can see its bounds, even where it's tucked behind the subject.
  const drawSelectedTextIndicator = useCallback((ctx, imageOffsetX = 0, imageOffsetY = 0) => {
    const selectedText = textElements.find(text => text.id === selectedTextId)
    if (!selectedText) return

    const fontSize = selectedText.fontSize || 24
    const fontWeight = selectedText.fontWeight || 'normal'
    const fontFamily = selectedText.fontFamily || 'Inter'

    ctx.save()
    ctx.font = `${fontWeight} ${fontSize}px ${fontFamily}`
    const textWidth = ctx.measureText(selectedText.text || '').width
    const textHeight = fontSize

    const x = imageOffsetX + selectedText.x
    const y = imageOffsetY + selectedText.y

    ctx.translate(x, y)
    if (selectedText.rotation) {
      ctx.rotate((selectedText.rotation * Math.PI) / 180)
    }
    ctx.strokeStyle = '#D22C0F' // rubylith-500 — site accent, matches the panel's slider/selection color
    ctx.lineWidth = 2
    ctx.setLineDash([6, 4])
    const pad = 8
    ctx.strokeRect(-textWidth / 2 - pad, -textHeight / 2 - pad, textWidth + pad * 2, textHeight + pad * 2)
    ctx.restore()
  }, [textElements, selectedTextId])

  // Clone rendering: draw transformed copies of the processed foreground if available; otherwise the base image
  const drawCloneElementsOptimized = useCallback((ctx, canvasWidth, canvasHeight, imageOffsetX = 0, imageOffsetY = 0, imageWidth = canvasWidth, imageHeight = canvasHeight) => {
    if (!cloneElements || cloneElements.length === 0) return
    const sourceImg = cachedProcessedImageRef.current || cachedImageRef.current
    if (!sourceImg) return
    const sortedClones = [...cloneElements].sort((a, b) => (a.zIndex || 0) - (b.zIndex || 0))
    sortedClones.forEach(clone => {
      if (clone.visible === false) return
      // Clone x,y are in image coordinates (center of image), map to canvas coordinates.
      // Zoom is applied once via the canvas's CSS transform, not re-applied here.
      const x = imageOffsetX + clone.x
      const y = imageOffsetY + clone.y
      const scale = clone.scale || 1
      const drawW = imageWidth * scale
      const drawH = imageHeight * scale
      ctx.save()
      ctx.translate(x, y)
      // flips
      ctx.scale(clone.flipH ? -1 : 1, clone.flipV ? -1 : 1)
      // rotation
      if (clone.rotation) {
        ctx.rotate((clone.rotation * Math.PI) / 180)
      }
      // opacity
      ctx.globalAlpha = clone.opacity == null ? 1 : clone.opacity
      // blur filter
      if ((clone.blur || 0) > 0) {
        ctx.filter = `blur(${clone.blur}px)`
      } else {
        ctx.filter = 'none'
      }
      // draw centered
      ctx.drawImage(sourceImg, -drawW / 2, -drawH / 2, drawW, drawH)
      // reset
      ctx.filter = 'none'
      ctx.globalAlpha = 1
      ctx.restore()
    })
  }, [cloneElements, zoom, imageDimensions, cachedProcessedImageRef, cachedImageRef])

  // Render clones behind the main object
  const drawCloneElementsBehind = useCallback((ctx, canvasWidth, canvasHeight, imageOffsetX = 0, imageOffsetY = 0, imageWidth = canvasWidth, imageHeight = canvasHeight) => {
    if (!cloneElements || cloneElements.length === 0) return
    const sourceImg = cachedProcessedImageRef.current || cachedImageRef.current
    if (!sourceImg) return
    const behindClones = cloneElements.filter(clone => (clone.layerPosition || 'behind') === 'behind')
    const sortedClones = [...behindClones].sort((a, b) => (a.zIndex || 0) - (b.zIndex || 0))
    sortedClones.forEach(clone => {
      if (clone.visible === false) return
      // Clone x,y are in image coordinates (center of image), map to canvas coordinates.
      // Zoom is applied once via the canvas's CSS transform, not re-applied here.
      const x = imageOffsetX + clone.x
      const y = imageOffsetY + clone.y
      const scale = clone.scale || 1
      const drawW = imageWidth * scale
      const drawH = imageHeight * scale
      ctx.save()
      ctx.translate(x, y)
      // flips
      ctx.scale(clone.flipH ? -1 : 1, clone.flipV ? -1 : 1)
      // rotation
      if (clone.rotation) {
        ctx.rotate((clone.rotation * Math.PI) / 180)
      }
      // opacity
      ctx.globalAlpha = clone.opacity == null ? 1 : clone.opacity
      // blur filter
      if ((clone.blur || 0) > 0) {
        ctx.filter = `blur(${clone.blur}px)`
      } else {
        ctx.filter = 'none'
      }
      // draw centered
      ctx.drawImage(sourceImg, -drawW / 2, -drawH / 2, drawW, drawH)
      // reset
      ctx.filter = 'none'
      ctx.globalAlpha = 1
      ctx.restore()
    })
  }, [cloneElements, zoom, imageDimensions, cachedProcessedImageRef, cachedImageRef])

  // Render clones in front of the main object
  const drawCloneElementsFront = useCallback((ctx, canvasWidth, canvasHeight, imageOffsetX = 0, imageOffsetY = 0, imageWidth = canvasWidth, imageHeight = canvasHeight) => {
    if (!cloneElements || cloneElements.length === 0) return
    const sourceImg = cachedProcessedImageRef.current || cachedImageRef.current
    if (!sourceImg) return
    const frontClones = cloneElements.filter(clone => clone.layerPosition === 'front')
    const sortedClones = [...frontClones].sort((a, b) => (a.zIndex || 0) - (b.zIndex || 0))
    sortedClones.forEach(clone => {
      if (clone.visible === false) return
      // Clone x,y are in image coordinates (center of image), map to canvas coordinates.
      // Zoom is applied once via the canvas's CSS transform, not re-applied here.
      const x = imageOffsetX + clone.x
      const y = imageOffsetY + clone.y
      const scale = clone.scale || 1
      const drawW = imageWidth * scale
      const drawH = imageHeight * scale
      ctx.save()
      ctx.translate(x, y)
      // flips
      ctx.scale(clone.flipH ? -1 : 1, clone.flipV ? -1 : 1)
      // rotation
      if (clone.rotation) {
        ctx.rotate((clone.rotation * Math.PI) / 180)
      }
      // opacity
      ctx.globalAlpha = clone.opacity == null ? 1 : clone.opacity
      // blur filter
      if ((clone.blur || 0) > 0) {
        ctx.filter = `blur(${clone.blur}px)`
      } else {
        ctx.filter = 'none'
      }
      // draw centered
      ctx.drawImage(sourceImg, -drawW / 2, -drawH / 2, drawW, drawH)
      // reset
      ctx.filter = 'none'
      ctx.globalAlpha = 1
      ctx.restore()
    })
  }, [cloneElements, zoom, imageDimensions, cachedProcessedImageRef, cachedImageRef])

  const drawCloneElements = (ctx, canvasWidth, canvasHeight, imageOffsetX = 0, imageOffsetY = 0, imageWidth = canvasWidth, imageHeight = canvasHeight) => {
    return drawCloneElementsOptimized(ctx, canvasWidth, canvasHeight, imageOffsetX, imageOffsetY, imageWidth, imageHeight)
  }

  const drawTextElements = (ctx, canvasWidth, canvasHeight, imageOffsetX = 0, imageOffsetY = 0, imageWidth = canvasWidth, imageHeight = canvasHeight) => {
    return drawTextElementsOptimized(ctx, canvasWidth, canvasHeight, imageOffsetX, imageOffsetY, imageWidth, imageHeight)
  }

  // Function to redraw only text during real-time updates
  const redrawTextOnly = useCallback(() => {
    const canvas = canvasRef.current
    if (!canvas || !baseImageLoaded || !cachedImageRef.current) return

    const dpr = Math.max(window.devicePixelRatio || 1, 1)
    const ctx = canvas.getContext('2d')
    ctx.setTransform(dpr, 0, 0, dpr, 0, 0)
    ctx.imageSmoothingEnabled = true
    ctx.imageSmoothingQuality = 'high'
    
    // Clear the entire canvas first to remove any ghost traces
    ctx.clearRect(0, 0, canvas.width, canvas.height)
    
    // Get container dimensions
    const container = canvas.parentElement
    let containerWidth = 800
    let containerHeight = 600
    
    if (container) {
      const rect = container.getBoundingClientRect()
      containerWidth = rect.width || container.clientWidth || 800
      containerHeight = rect.height || container.clientHeight || 600
    }

    // 1. Draw original image as background with background effects
    applyBackgroundTuning(ctx)
    ctx.drawImage(cachedImageRef.current, imageDimensions.offsetX, imageDimensions.offsetY, imageDimensions.width, imageDimensions.height)
    resetImageTuning(ctx)
    
    // 1.5. Apply background blur if enabled (this will blur the background behind the object)
    const bgBlur = imageTuningSettings?.backgroundBlur || 0
    if (bgBlur > 0) {
      ctx.save()
      ctx.filter = `blur(${bgBlur}px)`
      ctx.globalCompositeOperation = 'source-over'
      ctx.drawImage(cachedImageRef.current, imageDimensions.offsetX, imageDimensions.offsetY, imageDimensions.width, imageDimensions.height)
      ctx.restore()
    }
    
    // 1.6. Base image edge shadow
    try {
      const fgShadow = imageTuningSettings?.foregroundShadow || { enabled: false }
      if (fgShadow.enabled) {
        ctx.save()
        ctx.shadowColor = fgShadow.color || '#000000'
        ctx.shadowBlur = fgShadow.blur || 0
        ctx.shadowOffsetX = fgShadow.offsetX || 0
        ctx.shadowOffsetY = fgShadow.offsetY || 0
        ctx.beginPath()
        ctx.rect(imageDimensions.offsetX, imageDimensions.offsetY, imageDimensions.width, imageDimensions.height)
        ctx.fillStyle = 'rgba(0,0,0,0.001)'
        ctx.fill()
        ctx.restore()
      }
    } catch {}

    // 2. Draw shape elements behind the object
    drawShapeElementsOptimized(ctx, containerWidth, containerHeight, imageDimensions.offsetX, imageDimensions.offsetY, imageDimensions.width, imageDimensions.height)
    
    // 3. Draw logo elements behind the object
    drawLogoElementsOptimized(ctx, containerWidth, containerHeight, imageDimensions.offsetX, imageDimensions.offsetY, imageDimensions.width, imageDimensions.height)
    
    // 4. Draw text elements on top of shapes and logos (behind the object)
    drawTextElementsOptimized(ctx, containerWidth, containerHeight, imageDimensions.offsetX, imageDimensions.offsetY, imageDimensions.width, imageDimensions.height)
    // 4.5. Draw clone elements behind the object
    drawCloneElementsBehind(ctx, containerWidth, containerHeight, imageDimensions.offsetX, imageDimensions.offsetY, imageDimensions.width, imageDimensions.height)
    
    // 5. Apply foreground tuning effects and draw processed image (background removed object) on top of text and shapes
    if (cachedProcessedImageRef.current) {
      // Apply other foreground effects first
      applyForegroundTuning(ctx)
      
      // Draw the foreground object
      ctx.drawImage(cachedProcessedImageRef.current, imageDimensions.offsetX, imageDimensions.offsetY, imageDimensions.width, imageDimensions.height)
      
      // Apply foreground blur if enabled
      const fgBlur = imageTuningSettings?.foregroundBlur || 0
      if (fgBlur > 0) {
        ctx.save()
        ctx.filter = `blur(${fgBlur}px)`
        ctx.globalCompositeOperation = 'source-over'
        ctx.drawImage(cachedProcessedImageRef.current, imageDimensions.offsetX, imageDimensions.offsetY, imageDimensions.width, imageDimensions.height)
        ctx.restore()
      }
      
      // Reset all tuning effects
      resetImageTuning(ctx)
    }
    
    // 6. Draw clone elements in front of the object
    drawCloneElementsFront(ctx, containerWidth, containerHeight, imageDimensions.offsetX, imageDimensions.offsetY, imageDimensions.width, imageDimensions.height)

    // 7. Draw a position indicator for the selected logo, even if it's hidden behind the object
    drawSelectedLogoIndicator(ctx, imageDimensions.offsetX, imageDimensions.offsetY)
    drawSelectedTextIndicator(ctx, imageDimensions.offsetX, imageDimensions.offsetY)
  }, [baseImageLoaded, imageDimensions, drawTextElementsOptimized, drawShapeElementsOptimized, drawLogoElementsOptimized, drawCloneElementsBehind, drawCloneElementsFront, drawSelectedLogoIndicator, drawSelectedTextIndicator, logoImagesLoaded, imageTuningSettings])

  // Function to redraw only shapes during real-time updates
  const redrawShapesOnly = useCallback(() => {
    const canvas = canvasRef.current
    if (!canvas || !baseImageLoaded || !cachedImageRef.current) return

    const dpr = Math.max(window.devicePixelRatio || 1, 1)
    const ctx = canvas.getContext('2d')
    ctx.setTransform(dpr, 0, 0, dpr, 0, 0)
    ctx.imageSmoothingEnabled = true
    ctx.imageSmoothingQuality = 'high'
    
    // Clear the entire canvas first to remove any ghost traces
    ctx.clearRect(0, 0, canvas.width, canvas.height)
    
    // Get container dimensions
    const container = canvas.parentElement
    let containerWidth = 800
    let containerHeight = 600
    
    if (container) {
      const rect = container.getBoundingClientRect()
      containerWidth = rect.width || container.clientWidth || 800
      containerHeight = rect.height || container.clientHeight || 600
    }

    // 1. Draw original image as background with background effects
    applyBackgroundTuning(ctx)
    ctx.drawImage(cachedImageRef.current, imageDimensions.offsetX, imageDimensions.offsetY, imageDimensions.width, imageDimensions.height)
    resetImageTuning(ctx)
    
    // 1.5. Apply background blur if enabled (this will blur the background behind the object)
    const bgBlur = imageTuningSettings?.backgroundBlur || 0
    if (bgBlur > 0) {
      ctx.save()
      ctx.filter = `blur(${bgBlur}px)`
      ctx.globalCompositeOperation = 'source-over'
      ctx.drawImage(cachedImageRef.current, imageDimensions.offsetX, imageDimensions.offsetY, imageDimensions.width, imageDimensions.height)
      ctx.restore()
    }
    
    // 1.6. Base image edge shadow
    try {
      const fgShadow = imageTuningSettings?.foregroundShadow || { enabled: false }
      if (fgShadow.enabled) {
        ctx.save()
        ctx.shadowColor = fgShadow.color || '#000000'
        ctx.shadowBlur = fgShadow.blur || 0
        ctx.shadowOffsetX = fgShadow.offsetX || 0
        ctx.shadowOffsetY = fgShadow.offsetY || 0
        ctx.beginPath()
        ctx.rect(imageDimensions.offsetX, imageDimensions.offsetY, imageDimensions.width, imageDimensions.height)
        ctx.fillStyle = 'rgba(0,0,0,0.001)'
        ctx.fill()
        ctx.restore()
      }
    } catch {}

    // 2. Draw shape elements behind the object
    drawShapeElementsOptimized(ctx, containerWidth, containerHeight, imageDimensions.offsetX, imageDimensions.offsetY, imageDimensions.width, imageDimensions.height)
    
    // 3. Draw logo elements behind the object
    drawLogoElementsOptimized(ctx, containerWidth, containerHeight, imageDimensions.offsetX, imageDimensions.offsetY, imageDimensions.width, imageDimensions.height)
    
    // 4. Draw text elements on top of shapes and logos (behind the object)
    drawTextElementsOptimized(ctx, containerWidth, containerHeight, imageDimensions.offsetX, imageDimensions.offsetY, imageDimensions.width, imageDimensions.height)
    // 4.5. Draw clone elements behind the object
    drawCloneElementsBehind(ctx, containerWidth, containerHeight, imageDimensions.offsetX, imageDimensions.offsetY, imageDimensions.width, imageDimensions.height)
    
    // 5. Apply foreground tuning effects and draw processed image (background removed object) on top of text and shapes
    if (cachedProcessedImageRef.current) {
      // Apply other foreground effects first
      applyForegroundTuning(ctx)
      
      // Draw the foreground object
      ctx.drawImage(cachedProcessedImageRef.current, imageDimensions.offsetX, imageDimensions.offsetY, imageDimensions.width, imageDimensions.height)
      
      // Apply foreground blur if enabled
      const fgBlur = imageTuningSettings?.foregroundBlur || 0
      if (fgBlur > 0) {
        ctx.save()
        ctx.filter = `blur(${fgBlur}px)`
        ctx.globalCompositeOperation = 'source-over'
        ctx.drawImage(cachedProcessedImageRef.current, imageDimensions.offsetX, imageDimensions.offsetY, imageDimensions.width, imageDimensions.height)
        ctx.restore()
      }
      
      // Reset all tuning effects
      resetImageTuning(ctx)
    }
    
    // 6. Draw clone elements in front of the object
    drawCloneElementsFront(ctx, containerWidth, containerHeight, imageDimensions.offsetX, imageDimensions.offsetY, imageDimensions.width, imageDimensions.height)

    // 7. Draw a position indicator for the selected logo, even if it's hidden behind the object
    drawSelectedLogoIndicator(ctx, imageDimensions.offsetX, imageDimensions.offsetY)
    drawSelectedTextIndicator(ctx, imageDimensions.offsetX, imageDimensions.offsetY)
  }, [baseImageLoaded, imageDimensions, drawTextElementsOptimized, drawShapeElementsOptimized, drawLogoElementsOptimized, drawCloneElementsBehind, drawCloneElementsFront, drawSelectedLogoIndicator, drawSelectedTextIndicator, logoImagesLoaded, imageTuningSettings])

  // Function to redraw both text and shapes during real-time updates
  const redrawElementsOnly = useCallback(() => {
    const canvas = canvasRef.current
    if (!canvas || !baseImageLoaded || !cachedImageRef.current) return

    const dpr = Math.max(window.devicePixelRatio || 1, 1)
    const ctx = canvas.getContext('2d')
    ctx.setTransform(dpr, 0, 0, dpr, 0, 0)
    ctx.imageSmoothingEnabled = true
    ctx.imageSmoothingQuality = 'high'
    
    // Clear the entire canvas first to remove any ghost traces
    ctx.clearRect(0, 0, canvas.width, canvas.height)
    
    // Get container dimensions
    const container = canvas.parentElement
    let containerWidth = 800
    let containerHeight = 600
    
    if (container) {
      const rect = container.getBoundingClientRect()
      containerWidth = rect.width || container.clientWidth || 800
      containerHeight = rect.height || container.clientHeight || 600
    }

    // 1. Draw original image as background with background effects
    applyBackgroundTuning(ctx)
    ctx.drawImage(cachedImageRef.current, imageDimensions.offsetX, imageDimensions.offsetY, imageDimensions.width, imageDimensions.height)
    resetImageTuning(ctx)
    
    // 1.5. Apply background blur if enabled (this will blur the background behind the object)
    const bgBlur = imageTuningSettings?.backgroundBlur || 0
    if (bgBlur > 0) {
      ctx.save()
      ctx.filter = `blur(${bgBlur}px)`
      ctx.globalCompositeOperation = 'source-over'
      ctx.drawImage(cachedImageRef.current, imageDimensions.offsetX, imageDimensions.offsetY, imageDimensions.width, imageDimensions.height)
      ctx.restore()
    }
    
    // 1.6. Base image edge shadow
    try {
      const fgShadow = imageTuningSettings?.foregroundShadow || { enabled: false }
      if (fgShadow.enabled) {
        ctx.save()
        ctx.shadowColor = fgShadow.color || '#000000'
        ctx.shadowBlur = fgShadow.blur || 0
        ctx.shadowOffsetX = fgShadow.offsetX || 0
        ctx.shadowOffsetY = fgShadow.offsetY || 0
        ctx.beginPath()
        ctx.rect(imageDimensions.offsetX, imageDimensions.offsetY, imageDimensions.width, imageDimensions.height)
        ctx.fillStyle = 'rgba(0,0,0,0.001)'
        ctx.fill()
        ctx.restore()
      }
    } catch {}

    // 2. Draw shape elements behind the object
    drawShapeElementsOptimized(ctx, containerWidth, containerHeight, imageDimensions.offsetX, imageDimensions.offsetY, imageDimensions.width, imageDimensions.height)
    
    // 3. Draw logo elements behind the object
    drawLogoElementsOptimized(ctx, containerWidth, containerHeight, imageDimensions.offsetX, imageDimensions.offsetY, imageDimensions.width, imageDimensions.height)
    
    // 4. Draw text elements on top of shapes and logos (behind the object)
    drawTextElementsOptimized(ctx, containerWidth, containerHeight, imageDimensions.offsetX, imageDimensions.offsetY, imageDimensions.width, imageDimensions.height)
    
    // 4.5. Draw clone elements behind the object
    drawCloneElementsBehind(ctx, containerWidth, containerHeight, imageDimensions.offsetX, imageDimensions.offsetY, imageDimensions.width, imageDimensions.height)
    
    // 5. Apply foreground tuning effects and draw processed image (background removed object) on top of text and shapes
    if (cachedProcessedImageRef.current) {
      // Apply other foreground effects first
      applyForegroundTuning(ctx)
      
      // Draw the foreground object
      ctx.drawImage(cachedProcessedImageRef.current, imageDimensions.offsetX, imageDimensions.offsetY, imageDimensions.width, imageDimensions.height)
      
      // Apply foreground blur if enabled
      const fgBlur = imageTuningSettings?.foregroundBlur || 0
      if (fgBlur > 0) {
        ctx.save()
        ctx.filter = `blur(${fgBlur}px)`
        ctx.globalCompositeOperation = 'source-over'
        ctx.drawImage(cachedProcessedImageRef.current, imageDimensions.offsetX, imageDimensions.offsetY, imageDimensions.width, imageDimensions.height)
        ctx.restore()
      }
      
      // Reset all tuning effects
      resetImageTuning(ctx)
    }
    
    // 6. Draw clone elements in front of the object
    drawCloneElementsFront(ctx, containerWidth, containerHeight, imageDimensions.offsetX, imageDimensions.offsetY, imageDimensions.width, imageDimensions.height)

    // 7. Draw a position indicator for the selected logo, even if it's hidden behind the object
    drawSelectedLogoIndicator(ctx, imageDimensions.offsetX, imageDimensions.offsetY)
    drawSelectedTextIndicator(ctx, imageDimensions.offsetX, imageDimensions.offsetY)
  }, [baseImageLoaded, imageDimensions, drawTextElementsOptimized, drawShapeElementsOptimized, drawLogoElementsOptimized, drawCloneElementsBehind, drawCloneElementsFront, drawSelectedLogoIndicator, drawSelectedTextIndicator, logoImagesLoaded, imageTuningSettings])

  // Touch support: map touch events to existing mouse handlers
  // Exact hit-test for a (possibly rotated) center-based rectangle: rotates the point
  // into the rectangle's local, unrotated space instead of approximating with a padded
  // axis-aligned box (which under- or over-shoots at large rotation angles).
  const isPointInRotatedBounds = (px, py, cx, cy, halfWidth, halfHeight, rotationDeg = 0, padding = 0) => {
    const dx = px - cx
    const dy = py - cy
    let localX = dx
    let localY = dy
    if (rotationDeg) {
      const rad = (-rotationDeg * Math.PI) / 180
      const cos = Math.cos(rad)
      const sin = Math.sin(rad)
      localX = dx * cos - dy * sin
      localY = dx * sin + dy * cos
    }
    return Math.abs(localX) <= halfWidth + padding && Math.abs(localY) <= halfHeight + padding
  }

  const toMouseLikeEvent = (touchEvent) => {
    const touch = (touchEvent.touches && touchEvent.touches[0]) || (touchEvent.changedTouches && touchEvent.changedTouches[0])
    if (!touch) return touchEvent
    return {
      clientX: touch.clientX,
      clientY: touch.clientY,
      preventDefault: () => touchEvent.preventDefault(),
      stopPropagation: () => touchEvent.stopPropagation()
    }
  }

  const handleTouchStart = (e) => {
    const mouseLike = toMouseLikeEvent(e)
    // Only prevent default for multi-touch or if we're about to drag
    if (e.touches.length > 1) {
      e.preventDefault()
    }
    e.stopPropagation()
    handleMouseDown(mouseLike)
  }

  const handleTouchMove = (e) => {
    const mouseLike = toMouseLikeEvent(e)
    // Always prevent default for touch move to prevent scrolling
    e.preventDefault()
    e.stopPropagation()
    handleMouseMove(mouseLike)
  }

  const handleTouchEnd = (e) => {
    const mouseLike = toMouseLikeEvent(e)
    // Don't prevent default for touch end to allow click events
    e.stopPropagation()
    handleMouseUp(mouseLike)
  }

  const handleCanvasClick = (e) => {
    const canvas = canvasRef.current
    if (!canvas) return

    // Don't process clicks immediately after dragging ends
    if (justFinishedDragging) {
      return
    }

    const rect = canvas.getBoundingClientRect()
    const canvasX = (e.clientX - rect.left) / zoom
    const canvasY = (e.clientY - rect.top) / zoom

    // Convert canvas coordinates to image coordinates
    const x = canvasX - imageDimensions.offsetX
    const y = canvasY - imageDimensions.offsetY

    // Check if click is within image bounds
    if (x < 0 || y < 0 || x > imageDimensions.width || y > imageDimensions.height) {
      onTextSelect(null)
      return
    }

    // Check if click is on a text element (accounting for rotation and center-based positioning)
    const clickedText = textElements.find(text => {
      const ctx = canvas.getContext('2d')
      ctx.font = `${text.fontWeight} ${text.fontSize}px ${text.fontFamily}`
      const textMetrics = ctx.measureText(text.text)
      const textWidth = textMetrics.width
      const textHeight = text.fontSize
      const rotation = text.rotation || 0
      const padding = rotation ? Math.max(textWidth, textHeight) * 0.2 : 0

      return isPointInRotatedBounds(x, y, text.x, text.y, textWidth / 2, textHeight / 2, rotation, padding)
    })

    if (clickedText) {
      onTextSelect(clickedText.id)
    } else {
      onTextSelect(null)
    }
  }

  const handleMouseDown = (e) => {
    const canvas = canvasRef.current
    if (!canvas) return

    const rect = canvas.getBoundingClientRect()
    const canvasX = (e.clientX - rect.left) / zoom
    const canvasY = (e.clientY - rect.top) / zoom

    // Convert canvas coordinates to image coordinates
    const x = canvasX - imageDimensions.offsetX
    const y = canvasY - imageDimensions.offsetY

    // Check if click is within image bounds
    if (x < 0 || y < 0 || x > imageDimensions.width || y > imageDimensions.height) {
      return
    }

    // Check if click is on a text element for dragging (accounting for rotation and center-based positioning)
    const clickedText = textElements.find(text => {
      const ctx = canvas.getContext('2d')
      ctx.font = `${text.fontWeight} ${text.fontSize}px ${text.fontFamily}`
      const textMetrics = ctx.measureText(text.text)
      const textWidth = textMetrics.width
      const textHeight = text.fontSize
      const rotation = text.rotation || 0
      // Padding makes small text easier to click
      const padding = Math.max(textWidth, textHeight) * 0.15

      return isPointInRotatedBounds(x, y, text.x, text.y, textWidth / 2, textHeight / 2, rotation, padding)
    })

    // Check if click is on a shape element for dragging
    const clickedShape = shapeElements.find(shape => {
      if (!shape.visible) return false

      const rotation = shape.rotation || 0
      const padding = Math.max(shape.width, shape.height) * 0.15

      return isPointInRotatedBounds(x, y, shape.x, shape.y, shape.width / 2, shape.height / 2, rotation, padding)
    })

    // Check if click is on a clone element for dragging
    const clickedClone = cloneElements.find(clone => {
      if (!clone.visible) return false
      const scale = clone.scale || 1
      const cloneW = imageDimensions.width * scale
      const cloneH = imageDimensions.height * scale
      const rotation = clone.rotation || 0
      const padding = Math.max(cloneW, cloneH) * 0.15

      return isPointInRotatedBounds(x, y, clone.x, clone.y, cloneW / 2, cloneH / 2, rotation, padding)
    })

    // Check if click is on a logo element for dragging
    const clickedLogo = logoElements.find(logo => {
      if (!logo.visible || !logo.src) return false

      const rotation = logo.rotation || 0
      const padding = Math.max(logo.width, logo.height) * 0.15

      return isPointInRotatedBounds(x, y, logo.x, logo.y, logo.width / 2, logo.height / 2, rotation, padding)
    })

    // Only allow interactions with the currently selected feature category
    if (clickedText && selectedFeature === 'text') {
      setIsDragging(true)
      setDraggedTextId(clickedText.id)
      setDraggedShapeId(null)
      setDraggedLogoId(null)
      setDraggedCloneId(null)
      setDragStart({ x: x - clickedText.x, y: y - clickedText.y })
      // Clear other selections when selecting text
      onShapeSelect(null)
      onLogoSelect(null)
      onSelectClone && onSelectClone(null)
      onTextSelect(clickedText.id)
    } else if (clickedShape && selectedFeature === 'shape') {
      setIsDragging(true)
      setDraggedTextId(null)
      setDraggedShapeId(clickedShape.id)
      setDraggedLogoId(null)
      setDraggedCloneId(null)
      setDragStart({ x: x - clickedShape.x, y: y - clickedShape.y })
      // Clear other selections when selecting shape
      onTextSelect(null)
      onLogoSelect(null)
      onSelectClone && onSelectClone(null)
      onShapeSelect(clickedShape.id)
    } else if (clickedLogo && selectedFeature === 'logo') {
      setIsDragging(true)
      setDraggedTextId(null)
      setDraggedShapeId(null)
      setDraggedLogoId(clickedLogo.id)
      setDraggedCloneId(null)
      setDragStart({ x: x - clickedLogo.x, y: y - clickedLogo.y })
      // Clear other selections when selecting logo
      onTextSelect(null)
      onShapeSelect(null)
      onSelectClone && onSelectClone(null)
      onLogoSelect(clickedLogo.id)
    } else if (clickedClone && selectedFeature === 'clone') {
      setIsDragging(true)
      setDraggedTextId(null)
      setDraggedShapeId(null)
      setDraggedLogoId(null)
      setDraggedCloneId(clickedClone.id)
      setDragStart({ x: x - clickedClone.x, y: y - clickedClone.y })
      // Clear other selections
      onTextSelect(null)
      onShapeSelect(null)
      onLogoSelect(null)
      onSelectClone && onSelectClone(clickedClone.id)
    } else {
      // Clicked outside of any text, shape, or logo - deselect all
      onTextSelect(null)
      onShapeSelect(null)
      onLogoSelect(null)
      onSelectClone && onSelectClone(null)
    }
  }

  const handleMouseMove = (e) => {
    const canvas = canvasRef.current
    if (!canvas) return

    const rect = canvas.getBoundingClientRect()
    const canvasX = (e.clientX - rect.left) / zoom
    const canvasY = (e.clientY - rect.top) / zoom

    // Convert canvas coordinates to image coordinates
    const x = canvasX - imageDimensions.offsetX
    const y = canvasY - imageDimensions.offsetY

    // Only allow interactions with the currently selected feature category
    if (isDragging && draggedTextId && selectedFeature === 'text') {
      // Handle dragging - fix coordinate conversion issue
      const selectedText = textElements.find(t => t.id === draggedTextId)
      if (selectedText) {
        // Calculate new position based on mouse position and initial drag offset
        // The dragStart contains the offset from the text center to the click point
        let newX = x - dragStart.x
        let newY = y - dragStart.y

        // Update text position directly in image coordinates
        onTextUpdate(draggedTextId, { x: newX, y: newY })
      }
      
      // Use optimized redraw for real-time updates during dragging
      redrawTextOnly()
    } else if (isDragging && draggedShapeId && selectedFeature === 'shape') {
      // Handle shape dragging
      const selectedShape = shapeElements.find(s => s.id === draggedShapeId)
      if (selectedShape) {
        // Calculate new position based on mouse position and initial drag offset
        let newX = x - dragStart.x
        let newY = y - dragStart.y

        // Update shape position directly in image coordinates
        onShapeUpdate(draggedShapeId, { x: newX, y: newY })
      }
      
      // Use optimized redraw for real-time updates during dragging
      redrawElementsOnly()
    } else if (isDragging && draggedLogoId && selectedFeature === 'logo') {
      // Handle logo dragging
      const selectedLogo = logoElements.find(l => l.id === draggedLogoId)
      if (selectedLogo) {
        // Calculate new position based on mouse position and initial drag offset
        let newX = x - dragStart.x
        let newY = y - dragStart.y

        // Update logo position directly in image coordinates
        onLogoUpdate(draggedLogoId, { x: newX, y: newY })
      }
      
      // Use optimized redraw for real-time updates during dragging
      redrawElementsOnly()
    } else if (isDragging && draggedCloneId && selectedFeature === 'clone') {
      const selectedClone = cloneElements.find(c => c.id === draggedCloneId)
      if (selectedClone) {
        let newX = x - dragStart.x
        let newY = y - dragStart.y
        onUpdateClone && onUpdateClone(draggedCloneId, { x: newX, y: newY })
      }
      redrawElementsOnly()
    } else if (!isDragging && selectedFeature === 'text') {
      // Hovering (not dragging) over text: hit-test so the cursor can hint it's draggable
      const hovering = textElements.some(text => {
        const ctx = canvas.getContext('2d')
        ctx.font = `${text.fontWeight} ${text.fontSize}px ${text.fontFamily}`
        const textWidth = ctx.measureText(text.text).width
        const textHeight = text.fontSize
        const rotation = text.rotation || 0
        const padding = Math.max(textWidth, textHeight) * 0.15
        return isPointInRotatedBounds(x, y, text.x, text.y, textWidth / 2, textHeight / 2, rotation, padding)
      })
      setIsHoveringText(prev => (prev === hovering ? prev : hovering))
    } else if (isHoveringText) {
      setIsHoveringText(false)
    }
  }

  const handleMouseUp = (e) => {
    // Only clear dragging state, don't affect text selection
    const wasDragging = isDragging
    setIsDragging(false)
    setDraggedTextId(null)
    setDraggedShapeId(null)
    setDraggedCloneId(null)
    // Also covers onMouseLeave: clears the pointer-cursor hint once the mouse
    // actually leaves the canvas; a following mousemove recomputes it otherwise.
    setIsHoveringText(false)

    // Set flag to prevent immediate deselection after drag
    if (wasDragging) {
      setJustFinishedDragging(true)
      // Clear any existing timeout
      if (dragTimeoutRef.current) {
        clearTimeout(dragTimeoutRef.current)
      }
      // Clear the flag after a short delay
      dragTimeoutRef.current = setTimeout(() => setJustFinishedDragging(false), 50)
      
      // Only prevent the click event from firing after drag ends
      if (e) {
        e.preventDefault()
        e.stopPropagation()
      }
    }
  }

  const handleKeyDown = (e) => {
    // Only allow deletion for the currently selected feature category
    if (selectedTextId && e.key === 'Delete' && selectedFeature === 'text') {
      onTextDelete(selectedTextId)
    } else if (selectedShapeId && e.key === 'Delete' && selectedFeature === 'shape') {
      onShapeDelete(selectedShapeId)
    } else if (selectedLogoId && e.key === 'Delete' && selectedFeature === 'logo') {
      onLogoDelete(selectedLogoId)
    } else if (selectedCloneId && e.key === 'Delete' && selectedFeature === 'clone') {
      onDeleteClone && onDeleteClone(selectedCloneId)
    }
  }

  useEffect(() => {
    document.addEventListener('keydown', handleKeyDown)
    return () => {
      document.removeEventListener('keydown', handleKeyDown)
      // Cleanup timeout on unmount
      if (dragTimeoutRef.current) {
        clearTimeout(dragTimeoutRef.current)
      }
    }
  }, [selectedTextId, selectedShapeId, selectedLogoId, selectedCloneId, onTextDelete, onShapeDelete, onLogoDelete, onDeleteClone, selectedFeature])

  // Cancel any ongoing drag operations when feature category changes
  useEffect(() => {
    if (isDragging) {
      setIsDragging(false)
      setDraggedTextId(null)
      setDraggedShapeId(null)
      setDraggedLogoId(null)
      setDragStart({ x: 0, y: 0 })
    }
  }, [selectedFeature])

  return (
    <div className="relative w-full h-full">
      <canvas
        ref={canvasRef}
        role="img"
        aria-label="Image editing canvas showing your uploaded image with any added text, shapes, logos, and clones"
        onClick={handleCanvasClick}
        onMouseDown={handleMouseDown}
        onMouseMove={handleMouseMove}
        onMouseUp={handleMouseUp}
        onMouseLeave={handleMouseUp}
        onTouchStart={handleTouchStart}
        onTouchMove={handleTouchMove}
        onTouchEnd={handleTouchEnd}
        onTouchCancel={handleTouchEnd}
        className={`absolute inset-0 ${
          isDragging ? 'cursor-grabbing' : isHoveringText ? 'cursor-pointer' : 'cursor-crosshair'
        }`}
        style={{
          transform: `scale(${zoom})`,
          transformOrigin: 'top left',
          touchAction: 'none'
        }}
      />

      {/* Instructions */}
      {!image && (
        <div className="absolute inset-0 flex items-center justify-center pointer-events-none">
          <div className="text-center space-y-2 px-4">
            <div className="w-12 h-12 sm:w-14 sm:h-14 border-2 border-ink/20 mx-auto flex items-center justify-center">
              <svg className="w-6 h-6 sm:w-7 sm:h-7 text-ink-300" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M4 16l4.586-4.586a2 2 0 012.828 0L16 16m-2-2l1.586-1.586a2 2 0 012.828 0L20 14m-6-6h.01M6 20h12a2 2 0 002-2V6a2 2 0 00-2-2H6a2 2 0 00-2 2v12a2 2 0 002 2z" />
              </svg>
            </div>
            <p className="font-sans font-semibold text-sm sm:text-base text-ink">Upload an image to start</p>
            <p className="font-mono text-[11px] uppercase tracking-[0.1em] text-ink-500">Drag &amp; drop or use the rail</p>
          </div>
        </div>
      )}

    </div>
  )
})

ImageCanvas.displayName = 'ImageCanvas'

export default ImageCanvas
