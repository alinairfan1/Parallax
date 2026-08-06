import { useState, useRef, useCallback, useEffect } from 'react'
import UPNG from 'upng-js'
import { motion, AnimatePresence } from 'framer-motion'
import {
  ArrowLeftIcon,
  PhotoIcon,
  ArrowDownTrayIcon,
  ArrowUpTrayIcon,
  ArrowUturnLeftIcon,
  ArrowUturnRightIcon,
  MagnifyingGlassPlusIcon,
  MagnifyingGlassMinusIcon,
  XMarkIcon,
  PlusIcon,
  Bars3Icon,
  ChevronDownIcon,
  ArrowPathIcon as ResetIcon
} from '@heroicons/react/24/outline'
import { useDropzone } from 'react-dropzone'
import { useNavigate, useLocation } from 'react-router-dom'
import MobileTextEditBottomSheet from '../components/MobileTextEditBottomSheet'
import MobileBottomTabBar from '../components/MobileBottomTabBar'
import MobileShapeEditBottomSheet from '../components/MobileShapeEditBottomSheet'
import MobileLogoEditBottomSheet from '../components/MobileLogoEditBottomSheet'
import MobileCloneEditBottomSheet from '../components/MobileCloneEditBottomSheet'
import MobileRemoveBGBottomSheet from '../components/MobileRemoveBGBottomSheet'
import MobileTuneBottomSheet from '../components/MobileTuneBottomSheet'
import MobileItemList from '../components/MobileItemList'
import SEO from '../components/SEO'
import ImageCanvas from '../components/ImageCanvas'
import ExportDropdown from '../components/ExportDropdown'
import FeatureSidebar from '../components/FeatureSidebar'
import FeatureSettingsPanel from '../components/FeatureSettingsPanel'
import backgroundRemovalService from '../services/backgroundRemoval'

const EditorPage = () => {
  const navigate = useNavigate()
  const location = useLocation()
  
  // Detect full page reload; we'll only reset if there are no incoming files
  const isFullPageReload = (() => {
    try {
      const navEntries = performance.getEntriesByType?.('navigation')
      if (navEntries && navEntries.length > 0) {
        return navEntries[0].type === 'reload'
      }
      // Fallback for older browsers
      // 1 === TYPE_RELOAD
      // eslint-disable-next-line no-unused-expressions
      return performance && performance.navigation && performance.navigation.type === 1
    } catch {
      return false
    }
  })()
  
  // Always accept incoming files when provided; we'll reset only if reloaded without files
  const initialFiles = Array.isArray(location.state?.files) ? location.state.files : []
  
  const [uploadedFiles, setUploadedFiles] = useState(Array.isArray(initialFiles) ? initialFiles : [])
  const [processedFiles, setProcessedFiles] = useState([])
  const [selectedFileId, setSelectedFileId] = useState(null)
  const [processingFiles, setProcessingFiles] = useState(new Set())
  const [textElementsByImage, setTextElementsByImage] = useState({}) // { imageId: [textElements] }
  const [shapeElementsByImage, setShapeElementsByImage] = useState({}) // { imageId: [shapeElements] }
  const [selectedTextId, setSelectedTextId] = useState(null)
  const [selectedShapeId, setSelectedShapeId] = useState(null)
  // Clone state
  const [selectedCloneId, setSelectedCloneId] = useState(null)
  const [cloneElementsByImage, setCloneElementsByImage] = useState({}) // { imageId: [cloneElements] }
  const [zoom, setZoom] = useState(1)
  const [history, setHistory] = useState([])
  const [historyIndex, setHistoryIndex] = useState(-1)
  const [historyByImage, setHistoryByImage] = useState({}) // { imageId: { history: [], index: -1 } }
  const historyTimeoutRef = useRef(null)
  const [isExporting, setIsExporting] = useState(false)
  const [exportError, setExportError] = useState(null)
  const [isProcessing, setIsProcessing] = useState(false)
  const [processingStep, setProcessingStep] = useState('')
  const [imageDimensions, setImageDimensions] = useState({ width: 0, height: 0 })
  const [isMobileMenuOpen, setIsMobileMenuOpen] = useState(false)
  const [isMobileHeaderHidden, setIsMobileHeaderHidden] = useState(false)
  const [isMobileDownloadOpen, setIsMobileDownloadOpen] = useState(false)
  const lastScrollYRef = useRef(0)
  const mobileDownloadRef = useRef(null)
  const [isMobile, setIsMobile] = useState(false)
  const [selectedFeature, setSelectedFeature] = useState('text') // New state for selected feature
  const [showProcessedImage, setShowProcessedImage] = useState(false) // State for background removal toggle
  
  // Mobile tab bar state
  const [selectedMobileTab, setSelectedMobileTab] = useState('text')
  const [showMobileBottomSheet, setShowMobileBottomSheet] = useState(false)
  
  // Logo state
  const [selectedLogoId, setSelectedLogoId] = useState(null)
  const [logoElements, setLogoElements] = useState({}) // { imageId: [logoElements] }

  // Image tuning state - per image
  const [imageTuningSettingsByImage, setImageTuningSettingsByImage] = useState({}) // { imageId: tuningSettings }
  
  // Default tuning settings
  const defaultTuningSettings = {
    // Background settings
    backgroundBrightness: 0,
    backgroundContrast: 0,
    backgroundSaturation: 0,
    backgroundFade: 0,
    backgroundBlur: 0,
    // Foreground settings
    foregroundBrightness: 0,
    foregroundContrast: 0,
    foregroundSaturation: 0,
    foregroundFade: 0,
    foregroundBlur: 0,
    foregroundShadow: {
      enabled: false,
      blur: 0,
      offsetX: 0,
      offsetY: 0,
      color: '#000000'
    }
  }

  const canvasRef = useRef(null)
  const fileInputRef = useRef(null)

  // Mobile detection
  useEffect(() => {
    const checkMobile = () => {
      setIsMobile(window.innerWidth < 1024) // lg breakpoint
    }
    
    checkMobile()
    window.addEventListener('resize', checkMobile)
    return () => window.removeEventListener('resize', checkMobile)
  }, [])

  // Close mobile download dropdown when clicking outside
  useEffect(() => {
    const handleClickOutside = (event) => {
      if (mobileDownloadRef.current && !mobileDownloadRef.current.contains(event.target)) {
        setIsMobileDownloadOpen(false)
      }
    }

    if (isMobileDownloadOpen) {
      document.addEventListener('mousedown', handleClickOutside)
    }

    return () => {
      document.removeEventListener('mousedown', handleClickOutside)
    }
  }, [isMobileDownloadOpen])

  // Clear selected text when switching images and manage per-image history
  useEffect(() => {
    // Cancel any pending debounced history save from the previous image so it can't
    // fire against the newly selected image's state.
    if (historyTimeoutRef.current) {
      clearTimeout(historyTimeoutRef.current)
      historyTimeoutRef.current = null
    }

    setSelectedTextId(null)

    // Load or initialize history for the selected image
    if (selectedFileId) {
      const currentTexts = getCurrentTextElements()
      
      // Check if we have history for this image
      if (historyByImage[selectedFileId]) {
        // Load existing history
        setHistory(historyByImage[selectedFileId].history)
        setHistoryIndex(historyByImage[selectedFileId].index)
      } else {
        // Initialize new history for this image
        const initialHistory = [{ texts: currentTexts }]
        setHistory(initialHistory)
        setHistoryIndex(0)
        
        // Save to per-image history
        setHistoryByImage(prev => ({
          ...prev,
          [selectedFileId]: {
            history: initialHistory,
            index: 0
          }
        }))
      }
    } else {
      setHistory([])
      setHistoryIndex(-1)
    }
  }, [selectedFileId])

  // Cleanup timeout on unmount
  useEffect(() => {
    return () => {
      if (historyTimeoutRef.current) {
        clearTimeout(historyTimeoutRef.current)
      }
    }
  }, [])

  // Hide mobile header on scroll down; show on scroll up or near top
  useEffect(() => {
    const handleScroll = () => {
      try {
        const currentY = window.scrollY || document.documentElement.scrollTop || 0
        const lastY = lastScrollYRef.current || 0
        const delta = currentY - lastY
        // Small threshold to avoid jitter
        const threshold = 6
        if (Math.abs(delta) > threshold) {
          const scrollingDown = delta > 0
          setIsMobileHeaderHidden(scrollingDown && !isMobileMenuOpen && currentY > 20)
          lastScrollYRef.current = currentY
        }
      } catch {}
    }
    window.addEventListener('scroll', handleScroll, { passive: true })
    return () => window.removeEventListener('scroll', handleScroll)
  }, [isMobileMenuOpen])

  // Helper functions for text elements per image
  const getCurrentTextElements = () => {
    return selectedFileId ? (textElementsByImage[selectedFileId] || []) : []
  }

  const getSelectedTextElement = () => {
    if (!selectedTextId) return null
    const currentTexts = getCurrentTextElements()
    return currentTexts.find(text => text.id === selectedTextId) || null
  }

  // Helper functions for clone elements per image
  const getCurrentCloneElements = () => {
    if (!selectedFileId) return []
    return cloneElementsByImage[selectedFileId] || []
  }

  const getSelectedCloneElement = () => {
    if (!selectedCloneId) return null
    const currentClones = getCurrentCloneElements()
    return currentClones.find(clone => clone.id === selectedCloneId) || null
  }

  const updateCloneElementsForImage = (imageId, clones) => {
    setCloneElementsByImage(prev => ({
      ...prev,
      [imageId]: clones
    }))
  }

  const handleCloseMobileBottomSheet = () => {
    setSelectedTextId(null)
    setSelectedShapeId(null)
    setSelectedLogoId(null)
    setSelectedCloneId(null)
    setShowMobileBottomSheet(false)
  }

  const handleMobileTabSelect = (tabId) => {
    setSelectedMobileTab(tabId)
    setSelectedFeature(tabId)
    
    // Close any open bottom sheets when switching tabs
    setShowMobileBottomSheet(false)
    setSelectedTextId(null)
    setSelectedShapeId(null)
    setSelectedLogoId(null)
    setSelectedCloneId(null)
    
    // For Remove BG and Tune tabs, open bottom sheet immediately
    if (tabId === 'removebg' || tabId === 'tune') {
      setShowMobileBottomSheet(true)
    }
  }

  const handleMobileAddLogo = () => {
    if (!selectedFileId) return

    // Match desktop: prompt for an image file first, then create the logo
    // once it's read — never create a logo with an empty src.
    const input = document.createElement('input')
    input.type = 'file'
    input.accept = 'image/*'
    input.multiple = true
    input.onchange = (e) => {
      const files = Array.from(e.target.files)
      const maxFileSize = 10 * 1024 * 1024 // 10MB
      files.forEach(file => {
        if (file.size > maxFileSize) {
          alert(`"${file.name}" is too large. Please choose an image under 10MB.`)
          return
        }

        const reader = new FileReader()
        reader.onerror = () => {
          alert(`Failed to read "${file.name}". Please try again.`)
        }
        reader.onload = (event) => {
          addLogo({ src: event.target.result })
        }
        reader.readAsDataURL(file)
      })
    }
    input.click()
  }

  const handleMobileAddItem = () => {
    if (!selectedFileId) return

    switch (selectedMobileTab) {
      case 'text':
        addText({})
        break
      case 'shape':
        addShape({})
        break
      case 'logo':
        handleMobileAddLogo()
        break
      case 'clone':
        addClone()
        break
      default:
        break
    }
  }

  const handleMobileItemSelect = (itemId) => {
    switch (selectedMobileTab) {
      case 'text':
        setSelectedTextId(itemId)
        setShowMobileBottomSheet(true)
        break
      case 'shape':
        setSelectedShapeId(itemId)
        setShowMobileBottomSheet(true)
        break
      case 'logo':
        setSelectedLogoId(itemId)
        setShowMobileBottomSheet(true)
        break
      case 'clone':
        setSelectedCloneId(itemId)
        setShowMobileBottomSheet(true)
        break
      case 'removebg':
        setShowMobileBottomSheet(true)
        break
      case 'tune':
        setShowMobileBottomSheet(true)
        break
      default:
        break
    }
  }

  const updateTextElementsForImage = (imageId, newTextElements) => {
    setTextElementsByImage(prev => ({
      ...prev,
      [imageId]: newTextElements
    }))
  }

  const handleImageDimensionsChange = useCallback((dimensions) => {
    // Both the mobile and desktop ImageCanvas are always mounted (visibility toggled via
    // Tailwind's lg breakpoint), so only accept updates from the one matching viewport width.
    const isCurrentlyMobile = window.innerWidth < 1024
    if (isMobile === isCurrentlyMobile) {
      setImageDimensions(dimensions)
    }
  }, [isMobile])


  // Track already processed IDs to avoid duplicates (e.g., StrictMode double effects)
  const processedIdRef = useRef(new Set())
  const didInitRef = useRef(false)

  // On hard reload without incoming files, clear any lingering history state + reset everything
  useEffect(() => {
    const shouldResetOnMount = isFullPageReload && (!Array.isArray(location.state?.files) || location.state.files.length === 0)
    if (shouldResetOnMount) {
      try {
        // Clear React Router state so future navigations start fresh
        window.history.replaceState(null, document.title, location.pathname + location.search)
      } catch {}
      // Ensure editor is empty on reload
      setUploadedFiles([])
      setProcessedFiles([])
      setSelectedFileId(null)
      setTextElementsByImage({})
      setSelectedTextId(null)
      setProcessingFiles(new Set())
      setHistory([])
      setHistoryIndex(-1)
      setHistoryByImage({})
      setImageTuningSettingsByImage({})
      try { processedIdRef.current = new Set() } catch {}
    }
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [])

  // Utility: schedule heavy work after initial transition/paint
  const scheduleAfterInitialTransition = (task) => {
    const run = () => {
      try {
        if (typeof window.requestIdleCallback === 'function') {
          window.requestIdleCallback(() => task(), { timeout: 500 })
        } else {
          // Double RAF to ensure paint, then a short timeout for smoother entry
          requestAnimationFrame(() => requestAnimationFrame(() => setTimeout(task, 500)))
        }
      } catch {
        setTimeout(task, 200)
      }
    }
    // Give the route transition a tiny head-start
    requestAnimationFrame(run)
  }

  // Handle initial files from landing page and auto-process (once)
  useEffect(() => {
    if (didInitRef.current) return
    didInitRef.current = true
    if (initialFiles && Array.isArray(initialFiles) && initialFiles.length > 0) {
      setUploadedFiles(initialFiles)
      setSelectedFileId(initialFiles[0].id)
      // Defer heavy image processing slightly so entrance animations remain smooth
      scheduleAfterInitialTransition(() => processAllFiles(initialFiles))
    }
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [])

  // Auto-process all uploaded files
  const processAllFiles = async (files, append = false) => {
    setIsProcessing(true)
    setProcessingStep('Processing images...')
    
    // Add files to processing set
    const fileIds = files.map(f => f.id)
    setProcessingFiles(prev => new Set([...prev, ...fileIds]))
    
    // If not appending, clear existing processed files so we can stream results
    if (!append) {
      setProcessedFiles([])
    }

    for (const file of files) {
      try {
        // Yield to the browser before starting heavy work for each file
        await new Promise(requestAnimationFrame)
        
        const img = new Image()
        img.crossOrigin = 'anonymous'
        
        await new Promise((resolve, reject) => {
          img.onload = resolve
          img.onerror = (e) => {
            // If the blob URL is invalid (e.g., after reload), gracefully skip this file
            removeFile(file.id)
            reject(new Error('Image load failed'))
          }
          img.src = file.preview
        })

        const processedImageData = await backgroundRemovalService.removeBackground(img)
        const processedFile = { ...file, processedImage: processedImageData }
        // Stream this processed file into the UI immediately (dedup by id)
        setProcessedFiles(prev => {
          const safePrev = Array.isArray(prev) ? prev : []
          if (safePrev.some(f => f.id === file.id)) return safePrev
          processedIdRef.current.add(file.id)
          return [...safePrev, processedFile]
        })
        // If nothing selected yet, select the first processed
        setSelectedFileId(prev => (prev == null ? file.id : prev))
      } catch (error) {
        const isLoadFailure = error && (error.message === 'Image load failed')
        if (!isLoadFailure) {
          // Only add a fallback entry if the image actually loaded but processing failed
          const fallbackFile = { ...file, processedImage: file.preview }
          setProcessedFiles(prev => {
            const safePrev = Array.isArray(prev) ? prev : []
            if (safePrev.some(f => f.id === file.id)) return safePrev
            processedIdRef.current.add(file.id)
            return [...safePrev, fallbackFile]
          })
          setSelectedFileId(prev => (prev == null ? file.id : prev))
        }
      }
      
      // Remove from processing set
      setProcessingFiles(prev => {
        const newSet = new Set(prev)
        newSet.delete(file.id)
        return newSet
      })

      // Yield between files to keep UI smooth
      await new Promise(resolve => setTimeout(resolve, 0))
    }
    
    setIsProcessing(false)
    setProcessingStep('')
  }

  const handleAddImage = useCallback(() => {
    if (fileInputRef.current) {
      fileInputRef.current.click()
    }
  }, [])

  const handleFileInputChange = useCallback((event) => {
    const files = Array.from(event.target.files)
    if (files.length > 0) {
      const newFiles = files.map(file => ({
        id: Date.now() + Math.random(),
        file: file,
        name: file.name,
        preview: URL.createObjectURL(file)
      }))
      
      setUploadedFiles(prev => [...(Array.isArray(prev) ? prev : []), ...newFiles])
      processAllFiles(newFiles, true) // append = true for additional files
    }
    
    // Reset the input value so the same file can be selected again
    event.target.value = ''
  }, [processAllFiles])

  const handleRemoveBackground = useCallback(() => {
    setShowProcessedImage(true)
  }, [])

  const handleResetBackground = useCallback(() => {
    setShowProcessedImage(false)
  }, [])

  const handleRestoreBackground = useCallback(() => {
    setShowProcessedImage(false)
  }, [])

  // Reset current image: clear elements, reset tuning, clear BG removal and reset history
  const handleResetEditor = useCallback(() => {
    if (!selectedFileId) return

    // Reset per-image elements
    setTextElementsByImage(prev => ({ ...prev, [selectedFileId]: [] }))
    setShapeElementsByImage(prev => ({ ...prev, [selectedFileId]: [] }))
    setLogoElements(prev => ({ ...prev, [selectedFileId]: [] }))
    setCloneElementsByImage(prev => ({ ...prev, [selectedFileId]: [] }))
    setSelectedTextId(null)
    setSelectedShapeId(null)
    setSelectedLogoId(null)
    setSelectedCloneId(null)

    // Reset tuning settings and remove BG toggle
    setImageTuningSettingsByImage(prev => ({ ...prev, [selectedFileId]: { ...defaultTuningSettings } }))
    setShowProcessedImage(false)

    // Reset history for this image
    const initialState = { texts: [], shapes: [], logos: [], clones: [], imageTuningSettings: { ...defaultTuningSettings } }
    setHistory([initialState])
    setHistoryIndex(0)
    setHistoryByImage(prev => ({
      ...prev,
      [selectedFileId]: { history: [initialState], index: 0 }
    }))
  }, [selectedFileId, defaultTuningSettings])

  const onDrop = useCallback((acceptedFiles) => {
    if (acceptedFiles.length > 0) {
      const newFiles = Array.from(acceptedFiles).map(file => ({
        id: Date.now() + Math.random(),
        file: file,
        name: file.name,
        preview: URL.createObjectURL(file)
      }))
      
      setUploadedFiles(prev => [...(Array.isArray(prev) ? prev : []), ...newFiles])
      processAllFiles(newFiles, true) // append = true for additional files
    }
  }, [])

  const { getRootProps, getInputProps, isDragActive } = useDropzone({
    onDrop,
    accept: {
      'image/*': ['.jpeg', '.jpg', '.png', '.gif', '.webp']
    },
    multiple: true
  })

  // Mobile-only single file selector
  const { 
    getRootProps: getMobileRootProps, 
    getInputProps: getMobileInputProps, 
    isDragActive: isMobileDragActive 
  } = useDropzone({
    onDrop: useCallback((acceptedFiles) => {
      if (acceptedFiles && acceptedFiles.length > 0) {
        const file = acceptedFiles[0]
        const newFile = {
          id: Date.now() + Math.random(),
          file: file,
          name: file.name,
          preview: URL.createObjectURL(file)
        }
        // Pre-select immediately for mobile UX to show processing message
        setSelectedFileId(newFile.id)
        setUploadedFiles(prev => [...(Array.isArray(prev) ? prev : []), newFile])
        processAllFiles([newFile], true)
      }
    }, []),
    accept: {
      'image/*': ['.jpeg', '.jpg', '.png', '.gif', '.webp']
    },
    multiple: false
  })

  const MAX_HISTORY_LENGTH = 50

  const addToHistory = (texts, immediate = false) => {
    if (!selectedFileId) return

    // Clear any pending history save
    if (historyTimeoutRef.current) {
      clearTimeout(historyTimeoutRef.current)
    }

    const saveHistory = () => {
      let newHistory = history.slice(0, historyIndex + 1)
      // Store all element types in history - use current state
      newHistory.push({
        texts: getCurrentTextElements(),
        shapes: getCurrentShapeElements(),
        logos: getCurrentLogoElements(),
        clones: getCurrentCloneElements(),
        imageTuningSettings: getCurrentImageTuningSettings()
      })
      if (newHistory.length > MAX_HISTORY_LENGTH) {
        newHistory = newHistory.slice(newHistory.length - MAX_HISTORY_LENGTH)
      }
      setHistory(newHistory)
      const newIndex = newHistory.length - 1
      setHistoryIndex(newIndex)

      // Update per-image history
      setHistoryByImage(prev => ({
        ...prev,
        [selectedFileId]: {
          history: newHistory,
          index: newIndex
        }
      }))
    }
    
    if (immediate) {
      saveHistory()
    } else {
      // Debounce rapid changes (like dragging) by 500ms
      historyTimeoutRef.current = setTimeout(saveHistory, 500)
    }
  }

  // Reset specific category for current image
  const handleResetCategory = useCallback(() => {
    if (!selectedFileId) return

    switch (selectedFeature) {
      case 'text':
        // Reset text elements for current image only
        setTextElementsByImage(prev => ({ ...prev, [selectedFileId]: [] }))
        setSelectedTextId(null)
        break
        
      case 'shape':
        // Reset shape elements for current image only
        setShapeElementsByImage(prev => ({ ...prev, [selectedFileId]: [] }))
        setSelectedShapeId(null)
        break
        
      case 'logo':
        // Reset logo elements and background removal for current image only
        setLogoElements(prev => ({ ...prev, [selectedFileId]: [] }))
        setSelectedLogoId(null)
        // Reset background removal for current image
        setShowProcessedImage(false)
        break
        
      case 'clone':
        // Reset clone elements for current image only
        setCloneElementsByImage(prev => ({ ...prev, [selectedFileId]: [] }))
        setSelectedCloneId(null)
        break
        
      case 'tune':
        // Reset image tuning settings for current image only
        setImageTuningSettingsByImage(prev => ({ 
          ...prev, 
          [selectedFileId]: { ...defaultTuningSettings } 
        }))
        break
        
      default:
        break
    }

    // Add to history for undo/redo functionality
    addToHistory(null, true)
  }, [selectedFileId, selectedFeature, defaultTuningSettings, addToHistory])

  const undo = () => {
    if (historyIndex > 0 && selectedFileId) {
      const newIndex = historyIndex - 1
      setHistoryIndex(newIndex)
      const prevState = history[newIndex]
      
      // Update all element types for the currently selected image
      if (prevState) {
        if (prevState.texts) {
        updateTextElementsForImage(selectedFileId, prevState.texts)
        }
        if (prevState.shapes) {
          updateShapeElementsForImage(selectedFileId, prevState.shapes)
        }
        if (prevState.logos) {
          updateLogoElementsForImage(selectedFileId, prevState.logos)
        }
        if (prevState.imageTuningSettings) {
          setImageTuningSettingsByImage(prev => ({
            ...prev,
            [selectedFileId]: prevState.imageTuningSettings
          }))
        }
        if (prevState.clones) {
          updateCloneElementsForImage(selectedFileId, prevState.clones)
        }
      }
      
      // Update per-image history
      setHistoryByImage(prev => ({
        ...prev,
        [selectedFileId]: {
          ...prev[selectedFileId],
          index: newIndex
        }
      }))
    }
  }

  const redo = () => {
    if (historyIndex < history.length - 1 && selectedFileId) {
      const newIndex = historyIndex + 1
      setHistoryIndex(newIndex)
      const nextState = history[newIndex]
      
      // Update all element types for the currently selected image
      if (nextState) {
        if (nextState.texts) {
        updateTextElementsForImage(selectedFileId, nextState.texts)
        }
        if (nextState.shapes) {
          updateShapeElementsForImage(selectedFileId, nextState.shapes)
        }
        if (nextState.logos) {
          updateLogoElementsForImage(selectedFileId, nextState.logos)
        }
        if (nextState.imageTuningSettings) {
          setImageTuningSettingsByImage(prev => ({
            ...prev,
            [selectedFileId]: nextState.imageTuningSettings
          }))
        }
        if (nextState.clones) {
          updateCloneElementsForImage(selectedFileId, nextState.clones)
        }
      }
      
      // Update per-image history
      setHistoryByImage(prev => ({
        ...prev,
        [selectedFileId]: {
          ...prev[selectedFileId],
          index: newIndex
        }
      }))
    }
  }

  // Keyboard shortcuts for undo/redo (Ctrl/Cmd+Z, Ctrl/Cmd+Shift+Z, Ctrl/Cmd+Y)
  useEffect(() => {
    const handleKeyDown = (e) => {
      const key = e.key.toLowerCase()
      const isUndo = (e.ctrlKey || e.metaKey) && !e.shiftKey && key === 'z'
      const isRedo = (e.ctrlKey || e.metaKey) && ((e.shiftKey && key === 'z') || key === 'y')
      if (!isUndo && !isRedo) return

      const target = e.target
      const isEditableTarget = target && (
        target.tagName === 'INPUT' ||
        target.tagName === 'TEXTAREA' ||
        target.isContentEditable
      )
      if (isEditableTarget) return

      e.preventDefault()
      if (isRedo) {
        redo()
      } else {
        undo()
      }
    }
    window.addEventListener('keydown', handleKeyDown)
    return () => window.removeEventListener('keydown', handleKeyDown)
  }, [undo, redo])

  const addText = (textData) => {
    if (!selectedFileId) return

    // Center within the actual image area (image-relative coordinates)
    let x = textData.x || 50
    let y = textData.y || 50

    if (!textData.x && imageDimensions?.width) {
      x = Math.floor(imageDimensions.width / 2)
    }
    if (!textData.y && imageDimensions?.height) {
      y = Math.floor(imageDimensions.height / 2)
    }
    
    const newText = {
      id: Date.now() + Math.random(),
      text: textData.text || 'Your Text Here',
      x: x,
      y: y,
      fontSize: textData.fontSize || 24,
      fontFamily: textData.fontFamily || 'Inter',
      fontWeight: textData.fontWeight || '700',
      color: textData.color || '#ffffff',
      textAlign: textData.textAlign || 'left',
      gradient: textData.gradient || null,
      shadow: textData.shadow || null,
      outline: textData.outline || { enabled: false, color: '#000000', width: 2 },
      background: textData.background || { enabled: false, color: '#000000', padX: 12, padY: 6, radius: 8 },
      zIndex: textData.zIndex || Date.now(),
      ...textData
    }
    
    const currentTextElements = getCurrentTextElements()
    const newTexts = [...currentTextElements, newText]
    updateTextElementsForImage(selectedFileId, newTexts)
    setSelectedTextId(newText.id)
    addToHistory(null, true) // Immediate save for adding text
  }

  const updateText = (id, updates) => {
    if (!selectedFileId) return
    
    const currentTextElements = getCurrentTextElements()
    const newTexts = currentTextElements.map(text =>
      text.id === id ? { ...text, ...updates } : text
    )
    updateTextElementsForImage(selectedFileId, newTexts)

    // Position drags and text typing are both continuous — debounce those so undo doesn't
    // record one entry per keystroke/pixel. Discrete changes (color, font, etc.) save immediately.
    const isContinuousChange = 'x' in updates || 'y' in updates || 'text' in updates
    addToHistory(null, !isContinuousChange)
  }

  const deleteText = (id) => {
    if (!selectedFileId) return
    
    const currentTextElements = getCurrentTextElements()
    const newTexts = currentTextElements.filter(text => text.id !== id)
    updateTextElementsForImage(selectedFileId, newTexts)
    setSelectedTextId(null)
    addToHistory(null, true) // Immediate save for deleting text
  }

  // Shape management functions
  const getCurrentShapeElements = () => {
    if (!selectedFileId) return []
    return shapeElementsByImage[selectedFileId] || []
  }

  const getSelectedShapeElement = () => {
    if (!selectedShapeId) return null
    const currentShapes = getCurrentShapeElements()
    return currentShapes.find(shape => shape.id === selectedShapeId) || null
  }

  const updateShapeElementsForImage = (imageId, shapes) => {
    setShapeElementsByImage(prev => ({
      ...prev,
      [imageId]: shapes
    }))
  }

  // Logo helper functions
  const getCurrentLogoElements = () => {
    if (!selectedFileId) return []
    return logoElements[selectedFileId] || []
  }

  const getSelectedLogoElement = () => {
    if (!selectedLogoId) return null
    const currentLogos = getCurrentLogoElements()
    return currentLogos.find(logo => logo.id === selectedLogoId) || null
  }

  const updateLogoElementsForImage = (imageId, logos) => {
    setLogoElements(prev => ({
      ...prev,
      [imageId]: logos
    }))
  }

  const addShape = (shapeData) => {
    if (!selectedFileId) return
    
    const newShape = {
      id: Date.now() + Math.random(),
      type: shapeData.type || 'rectangle',
      x: shapeData.x || Math.floor(imageDimensions.width / 2) - 100,
      y: shapeData.y || Math.floor(imageDimensions.height / 2) - 75,
      width: shapeData.width || 200,
      height: shapeData.height || 150,
      rotation: shapeData.rotation || 0,
      fillType: shapeData.fillType || 'solid',
      fillColor: shapeData.fillColor || '#8B5CF6',
      gradientStart: shapeData.gradientStart || '#EC4899',
      gradientEnd: shapeData.gradientEnd || '#8B5CF6',
      gradientDirection: shapeData.gradientDirection || 0,
      borderColor: shapeData.borderColor || '#374151',
      borderWidth: shapeData.borderWidth || 0,
      borderStyle: shapeData.borderStyle || 'solid',
      opacity: shapeData.opacity || 1,
      maintainAspectRatio: shapeData.maintainAspectRatio || false,
      shadow: shapeData.shadow || {
        enabled: false,
        blur: 10,
        offsetX: 0,
        offsetY: 0,
        color: '#000000'
      },
      visible: shapeData.visible !== undefined ? shapeData.visible : true,
      zIndex: shapeData.zIndex || Date.now(),
      inFrontOfText: shapeData.inFrontOfText || false,
      ...shapeData
    }
    
    const currentShapeElements = getCurrentShapeElements()
    const newShapes = [...currentShapeElements, newShape]
    updateShapeElementsForImage(selectedFileId, newShapes)
    setSelectedShapeId(newShape.id)
    // History now stores all element types automatically
    addToHistory(null, true) // Immediate save for adding shape
  }

  const updateShape = (id, updates) => {
    if (!selectedFileId) return
    
    const currentShapeElements = getCurrentShapeElements()
    const newShapes = currentShapeElements.map(shape =>
      shape.id === id ? { ...shape, ...updates } : shape
    )
    updateShapeElementsForImage(selectedFileId, newShapes)
    
    // Determine if this should be immediate or debounced
    const isPositionChange = 'x' in updates || 'y' in updates
    const isSliderChange = 'opacity' in updates || 'width' in updates || 'height' in updates || 
                          'borderWidth' in updates || 'rotation' in updates ||
                          'shadow' in updates || 'gradientDirection' in updates
    
    // Use debounced updates for slider changes to improve smoothness
    if (isSliderChange && !isPositionChange) {
      // Debounced update for smooth slider interactions
      addToHistory(null, false)
    } else {
      // Immediate update for other changes
      addToHistory(null, true)
    }
  }

  const deleteShape = (id) => {
    if (!selectedFileId) return
    
    const currentShapeElements = getCurrentShapeElements()
    const newShapes = currentShapeElements.filter(shape => shape.id !== id)
    updateShapeElementsForImage(selectedFileId, newShapes)
    setSelectedShapeId(null)
    // History now stores all element types automatically
    addToHistory(null, true) // Immediate save for deleting shape
  }

  // Logo CRUD functions
  const addLogo = (logoData) => {
    if (!selectedFileId) return
    
    const newLogo = {
      id: Date.now() + Math.random(),
      src: logoData.src || '',
      x: logoData.x || Math.floor(imageDimensions.width / 2) - 100,
      y: logoData.y || Math.floor(imageDimensions.height / 2) - 75,
      width: logoData.width || 200,
      height: logoData.height || 150,
      rotation: logoData.rotation || 0,
      opacity: logoData.opacity || 1,
      cornerRadius: logoData.cornerRadius || 0,
      borderWidth: logoData.borderWidth || 0,
      borderColor: logoData.borderColor || '#374151',
      shadow: logoData.shadow || {
        enabled: false,
        blur: 10,
        offsetX: 0,
        offsetY: 0,
        color: '#000000'
      },
      visible: logoData.visible !== undefined ? logoData.visible : true,
      zIndex: logoData.zIndex || Date.now(),
      inFrontOfText: logoData.inFrontOfText || false,
      removeBackground: logoData.removeBackground || false,
      ...logoData
    }
    
    const currentLogoElements = getCurrentLogoElements()
    const newLogos = [...currentLogoElements, newLogo]
    updateLogoElementsForImage(selectedFileId, newLogos)
    setSelectedLogoId(newLogo.id)
    // History now stores all element types automatically
    addToHistory(null, true) // Immediate save for adding logo
  }

  // Clone CRUD functions (foreground clones of the main image)
  const addClone = () => {
    if (!selectedFileId) return
    const imageWidth = imageDimensions.width || 800
    const imageHeight = imageDimensions.height || 600
    const newClone = {
      id: Date.now() + Math.random(),
      x: Math.floor(imageWidth / 2),
      y: Math.floor(imageHeight / 2),
      scale: 1,
      rotation: 0,
      flipH: false,
      flipV: false,
      opacity: 1,
      blur: 0,
      layerPosition: 'behind', // Default to behind object
      visible: true,
      zIndex: Date.now()
    }
    const currentClones = getCurrentCloneElements()
    const newClones = [...currentClones, newClone]
    updateCloneElementsForImage(selectedFileId, newClones)
    setSelectedCloneId(newClone.id)
    addToHistory(null, true)
  }

  const updateClone = (id, updates) => {
    if (!selectedFileId) return
    const currentClones = getCurrentCloneElements()
    const newClones = currentClones.map(c => c.id === id ? { ...c, ...updates } : c)
    updateCloneElementsForImage(selectedFileId, newClones)
    const isPositionChange = 'x' in updates || 'y' in updates
    // Use debounced updates for position changes to improve smoothness during dragging
    addToHistory(null, !isPositionChange)
  }

  const deleteClone = (id) => {
    if (!selectedFileId) return
    const currentClones = getCurrentCloneElements()
    const newClones = currentClones.filter(c => c.id !== id)
    updateCloneElementsForImage(selectedFileId, newClones)
    if (selectedCloneId === id) setSelectedCloneId(null)
    addToHistory(null, true)
  }

  const updateLogo = (id, updates) => {
    if (!selectedFileId) return
    
    const currentLogoElements = getCurrentLogoElements()
    const newLogos = currentLogoElements.map(logo =>
      logo.id === id ? { ...logo, ...updates } : logo
    )
    updateLogoElementsForImage(selectedFileId, newLogos)
    
    // Determine if this should be immediate or debounced
    const isPositionChange = 'x' in updates || 'y' in updates
    const isSliderChange = 'opacity' in updates || 'width' in updates || 'height' in updates || 
                          'cornerRadius' in updates || 'rotation' in updates ||
                          'shadow' in updates || 'borderWidth' in updates
    
    // Use debounced updates for slider changes to improve smoothness
    if (isSliderChange && !isPositionChange) {
      // Debounced update for smooth slider interactions
      addToHistory(null, false)
    } else {
      // Immediate update for other changes
      addToHistory(null, true)
    }
  }

  const deleteLogo = (id) => {
    if (!selectedFileId) return
    
    const currentLogoElements = getCurrentLogoElements()
    const newLogos = currentLogoElements.filter(logo => logo.id !== id)
    updateLogoElementsForImage(selectedFileId, newLogos)
    setSelectedLogoId(null)
    // History now stores all element types automatically
    addToHistory(null, true) // Immediate save for deleting logo
  }

  // Get current image's tuning settings
  const getCurrentImageTuningSettings = () => {
    if (!selectedFileId) return defaultTuningSettings
    return imageTuningSettingsByImage[selectedFileId] || defaultTuningSettings
  }

  // Image tuning functions
  const updateImageTuning = (field, value) => {
    if (!selectedFileId) return
    
    setImageTuningSettingsByImage(prev => ({
      ...prev,
      [selectedFileId]: {
        ...(prev[selectedFileId] || defaultTuningSettings),
        [field]: value
      }
    }))
    
    // Add to history for undo/redo functionality
    addToHistory(null, true) // Immediate save for image tuning changes
  }

  const updateImageTuningSettings = (updates) => {
    if (!selectedFileId) return
    
    setImageTuningSettingsByImage(prev => ({
      ...prev,
      [selectedFileId]: {
        ...(prev[selectedFileId] || defaultTuningSettings),
        ...updates
      }
    }))
    
    addToHistory(null, true) // Immediate save for tuning changes
  }

  const resetImageTuningSettings = () => {
    if (!selectedFileId) return
    
    setImageTuningSettingsByImage(prev => ({
      ...prev,
      [selectedFileId]: { ...defaultTuningSettings }
    }))
    
    addToHistory(null, true) // Immediate save for tuning changes
  }

  const removeFile = (fileId) => {
    // Clean up the file
    const fileToRemove = processedFiles.find(f => f.id === fileId)
    if (fileToRemove) {
      try {
        if (fileToRemove.preview && fileToRemove.preview.startsWith('blob:')) {
          URL.revokeObjectURL(fileToRemove.preview)
        }
      } catch {}
    }
    
    // Remove from processed files
    setProcessedFiles(prev => prev.filter(f => f.id !== fileId))
    
    // Remove from processing files if it's still processing
    setProcessingFiles(prev => {
      const newSet = new Set(prev)
      newSet.delete(fileId)
      return newSet
    })
    
    // Remove text elements for this image
    setTextElementsByImage(prev => {
      const newState = { ...prev }
      delete newState[fileId]
      return newState
    })
    
    // Remove shape elements for this image
    setShapeElementsByImage(prev => {
      const newState = { ...prev }
      delete newState[fileId]
      return newState
    })
    
    // Remove image tuning settings for this image
    setImageTuningSettingsByImage(prev => {
      const newState = { ...prev }
      delete newState[fileId]
      return newState
    })

    // Remove logo elements for this image
    setLogoElements(prev => {
      const newState = { ...prev }
      delete newState[fileId]
      return newState
    })

    // Remove clone elements for this image
    setCloneElementsByImage(prev => {
      const newState = { ...prev }
      delete newState[fileId]
      return newState
    })

    // Remove undo/redo history for this image
    setHistoryByImage(prev => {
      const newState = { ...prev }
      delete newState[fileId]
      return newState
    })

    // If this was the selected file, select another one or clear selection
    if (selectedFileId === fileId) {
      const remainingFiles = processedFiles.filter(f => f.id !== fileId)
      if (remainingFiles.length > 0) {
        setSelectedFileId(remainingFiles[0].id)
      } else {
        setSelectedFileId(null)
      }
      setSelectedTextId(null)
      setSelectedShapeId(null)
      setSelectedLogoId(null)
      setSelectedCloneId(null)
    }
  }

  // On mount, purge any files with invalid blob URLs (broken after reload/BFCache)
  useEffect(() => {
    const purgeBroken = () => {
      setProcessedFiles(prev => {
        const safePrev = Array.isArray(prev) ? prev : []
        const filtered = safePrev.filter(f => {
          if (!f || typeof f.preview !== 'string' || f.preview.length === 0) return false
          // Drop obvious broken data-urls without payload
          if (f.preview.startsWith('data:') && !f.preview.includes(',')) return false
          // Keep normal http(s)/blob/data URLs
          return true
        })
        return filtered
      })
      setUploadedFiles(prev => {
        const safePrev = Array.isArray(prev) ? prev : []
        const filtered = safePrev.filter(f => {
          if (!f || typeof f.preview !== 'string' || f.preview.length === 0) return false
          if (f.preview.startsWith('data:') && !f.preview.includes(',')) return false
          return true
        })
        return filtered
      })
    }
    purgeBroken()
  }, [])

  const exportImage = async (format = { label: 'WEBP', value: 'webp', mimeType: 'image/webp', extension: '.webp' }) => {
    if (canvasRef.current && selectedFile) {
      setIsExporting(true)
      setExportError(null)

      try {
        // Get original image dimensions
        const originalImg = new Image()
        originalImg.crossOrigin = 'anonymous'
        
        await new Promise((resolve, reject) => {
          originalImg.onload = resolve
          originalImg.onerror = reject
          originalImg.src = selectedFile.preview
        })
        
        // Create export canvas with original image dimensions
        const exportCanvas = document.createElement('canvas')
        const exportCtx = exportCanvas.getContext('2d')
        
        // Set export canvas to original image dimensions
        exportCanvas.width = originalImg.naturalWidth
        exportCanvas.height = originalImg.naturalHeight
        
        // Always export full canvas with all edits
        const currentTuningSettings = getCurrentImageTuningSettings()
        
        // Check if background is removed for this image
        const isBackgroundRemoved = showProcessedImage
        
        if (!isBackgroundRemoved) {
          // Draw original image as background with background tuning effects
          const bgBrightness = currentTuningSettings?.backgroundBrightness || 0
          const bgContrast = currentTuningSettings?.backgroundContrast || 0
          const bgSaturation = currentTuningSettings?.backgroundSaturation || 0
          const bgFade = currentTuningSettings?.backgroundFade || 0
          
          const filters = []
          if (bgBrightness !== 0) { filters.push(`brightness(${1 + bgBrightness / 100})`) }
          if (bgContrast !== 0) { filters.push(`contrast(${1 + bgContrast / 100})`) }
          if (bgSaturation !== 0) { filters.push(`saturate(${1 + bgSaturation / 100})`) }
          if (filters.length > 0) { exportCtx.filter = filters.join(' ') }
          if (bgFade > 0) { exportCtx.globalAlpha = 1 - bgFade / 100 }
          
        exportCtx.drawImage(originalImg, 0, 0, exportCanvas.width, exportCanvas.height)
        
          // Reset filters and alpha
          exportCtx.filter = 'none'
          exportCtx.globalAlpha = 1
          
          // Apply background blur if enabled (scale to export size)
          const __bgDisplayedHeight = imageDimensions?.height || originalImg.naturalHeight
          const bgScaleY = exportCanvas.height / __bgDisplayedHeight
          const bgBlur = currentTuningSettings?.backgroundBlur || 0
          const scaledBgBlur = bgBlur * bgScaleY
          if (scaledBgBlur > 0) {
            exportCtx.save()
            exportCtx.filter = `blur(${scaledBgBlur}px)`
            exportCtx.globalCompositeOperation = 'source-over'
            exportCtx.drawImage(originalImg, 0, 0, exportCanvas.width, exportCanvas.height)
            exportCtx.restore()
          }
        }
        
        // Calculate scale factor from displayed image area to original image
        // textElement.x/y are stored in image-relative coordinates (not including offset)
        const displayedImageWidth = imageDimensions?.width || originalImg.naturalWidth
        const displayedImageHeight = imageDimensions?.height || originalImg.naturalHeight

        const scaleX = exportCanvas.width / displayedImageWidth
        const scaleY = exportCanvas.height / displayedImageHeight

        // Base-image edge shadow: mimic on-canvas effect even if background isn't removed
        try {
          const fgShadow = currentTuningSettings?.foregroundShadow || { enabled: false }
          if (fgShadow.enabled) {
            exportCtx.save()
            exportCtx.shadowColor = fgShadow.color || '#000000'
            exportCtx.shadowBlur = (fgShadow.blur || 0) * scaleY
            exportCtx.shadowOffsetX = (fgShadow.offsetX || 0) * scaleX
            exportCtx.shadowOffsetY = (fgShadow.offsetY || 0) * scaleY
            exportCtx.beginPath()
            exportCtx.rect(0, 0, exportCanvas.width, exportCanvas.height)
            exportCtx.fillStyle = 'rgba(0,0,0,0.001)'
            exportCtx.fill()
            exportCtx.restore()
          }
        } catch {}

        // Draw text, shapes, and logos on top of background. These stay visible
        // regardless of the Remove Background toggle, matching the live canvas
        // (which never hides them when showProcessedImage is on) — only the
        // original background photo itself is skipped above when removed.
        {
          // Get text elements for current image
          const currentTextElements = getCurrentTextElements()
          
          // Draw shape elements scaled to original image dimensions, matching the live
          // canvas: hidden shapes are skipped and layers are drawn in zIndex order.
          const currentShapeElements = [...getCurrentShapeElements()]
            .filter(shapeElement => shapeElement.visible !== false)
            .sort((a, b) => (a.zIndex || 0) - (b.zIndex || 0))
        // Extracted so it can be called twice: once for shapes drawn behind text (the
        // default) and once for shapes flagged "in front of text", after text is drawn.
        const drawExportShape = (shapeElement) => {
          // Save context state
          exportCtx.save()
          
          // Calculate position and dimensions scaled to original image
          // Match the canvas rendering logic: imageOffset + (elementPos * scale)
          const x = (shapeElement.x || 0) * scaleX
          const y = (shapeElement.y || 0) * scaleY
          const width = (shapeElement.width || 200) * scaleX
          const height = (shapeElement.height || 150) * scaleY
          const rotation = shapeElement.rotation || 0
          const opacity = shapeElement.opacity || 1
          
          // Apply center-based positioning and rotation (matching canvas logic)
          exportCtx.translate(x + width / 2, y + height / 2)
          if (rotation !== 0) {
            exportCtx.rotate((rotation * Math.PI) / 180)
          }
          
          // Apply opacity
          exportCtx.globalAlpha = opacity
          
          // Apply shadow if enabled
          if (shapeElement.shadow?.enabled) {
            exportCtx.shadowColor = shapeElement.shadow.color || '#000000'
            exportCtx.shadowBlur = (shapeElement.shadow.blur || 0) * scaleY
            exportCtx.shadowOffsetX = (shapeElement.shadow.offsetX || 0) * scaleX
            exportCtx.shadowOffsetY = (shapeElement.shadow.offsetY || 0) * scaleY
          } else {
            exportCtx.shadowColor = 'transparent'
            exportCtx.shadowBlur = 0
            exportCtx.shadowOffsetX = 0
            exportCtx.shadowOffsetY = 0
          }
          
          // Set fill style
          if (shapeElement.fillType === 'solid') {
            exportCtx.fillStyle = shapeElement.fillColor || '#8B5CF6'
          } else if (shapeElement.fillType === 'linear') {
            const gradient = exportCtx.createLinearGradient(-width/2, 0, width/2, 0)
            gradient.addColorStop(0, shapeElement.gradientStart || '#EC4899')
            gradient.addColorStop(1, shapeElement.gradientEnd || '#8B5CF6')
            exportCtx.fillStyle = gradient
          } else if (shapeElement.fillType === 'radial') {
            const gradient = exportCtx.createRadialGradient(0, 0, 0, 0, 0, Math.max(width, height) / 2)
            gradient.addColorStop(0, shapeElement.gradientStart || '#EC4899')
            gradient.addColorStop(1, shapeElement.gradientEnd || '#8B5CF6')
            exportCtx.fillStyle = gradient
          } else {
            exportCtx.fillStyle = 'transparent'
          }
          
          // Set stroke style
          if (shapeElement.borderWidth > 0) {
            exportCtx.strokeStyle = shapeElement.borderColor || '#374151'
            exportCtx.lineWidth = (shapeElement.borderWidth || 0) * scaleX
            exportCtx.setLineDash(shapeElement.borderStyle === 'dashed' ? [5, 5] : 
                                 shapeElement.borderStyle === 'dotted' ? [1, 3] : [])
          }
          
          // Draw shape based on type (using center-based coordinates since we translated)
          exportCtx.beginPath()
          switch (shapeElement.type) {
            case 'rectangle': {
              const exportCornerRadius = Math.min((shapeElement.cornerRadius || 0) * scaleX, width / 2, height / 2)
              if (exportCornerRadius > 0 && exportCtx.roundRect) {
                exportCtx.roundRect(-width/2, -height/2, width, height, exportCornerRadius)
              } else {
                exportCtx.rect(-width/2, -height/2, width, height)
              }
              break
            }
            case 'circle':
              const radiusX = width / 2
              const radiusY = height / 2
              exportCtx.ellipse(0, 0, radiusX, radiusY, 0, 0, 2 * Math.PI)
              break
            case 'ellipse':
              exportCtx.ellipse(0, 0, width/2, height/2, 0, 0, 2 * Math.PI)
              break
            case 'triangle':
              exportCtx.moveTo(0, -height/2)
              exportCtx.lineTo(-width/2, height/2)
              exportCtx.lineTo(width/2, height/2)
              exportCtx.closePath()
              break
            case 'reverseTriangle':
              exportCtx.moveTo(0, height/2)
              exportCtx.lineTo(-width/2, -height/2)
              exportCtx.lineTo(width/2, -height/2)
              exportCtx.closePath()
              break
            case 'diamond':
              exportCtx.moveTo(0, -height/2)
              exportCtx.lineTo(width/2, 0)
              exportCtx.lineTo(0, height/2)
              exportCtx.lineTo(-width/2, 0)
              exportCtx.closePath()
              break
            case 'star':
              const spikes = 5
              const outerRadiusX = width / 2
              const outerRadiusY = height / 2
              const innerRadiusX = outerRadiusX * 0.4
              const innerRadiusY = outerRadiusY * 0.4
              let rot = Math.PI / 2 * 3
              let step = Math.PI / spikes
              
              exportCtx.moveTo(0, -outerRadiusY)
              for (let i = 0; i < spikes; i++) {
                exportCtx.lineTo(Math.cos(rot) * outerRadiusX, Math.sin(rot) * outerRadiusY)
                rot += step
                exportCtx.lineTo(Math.cos(rot) * innerRadiusX, Math.sin(rot) * innerRadiusY)
                rot += step
              }
              exportCtx.closePath()
              break
            case 'hexagon':
              const hexRadiusX = width / 2
              const hexRadiusY = height / 2
              for (let i = 0; i < 6; i++) {
                const angle = (i * Math.PI) / 3
                const hexX = Math.cos(angle) * hexRadiusX
                const hexY = Math.sin(angle) * hexRadiusY
                if (i === 0) exportCtx.moveTo(hexX, hexY)
                else exportCtx.lineTo(hexX, hexY)
              }
              exportCtx.closePath()
              break
            case 'pentagon':
              const pentRadiusX = width / 2
              const pentRadiusY = height / 2
              for (let i = 0; i < 5; i++) {
                const angle = (i * 2 * Math.PI) / 5 - Math.PI / 2
                const pentX = Math.cos(angle) * pentRadiusX
                const pentY = Math.sin(angle) * pentRadiusY
                if (i === 0) exportCtx.moveTo(pentX, pentY)
                else exportCtx.lineTo(pentX, pentY)
              }
              exportCtx.closePath()
              break

            case 'octagon': {
              const octRadiusX = width / 2
              const octRadiusY = height / 2
              for (let i = 0; i < 8; i++) {
                const angle = (i * Math.PI) / 4 - Math.PI / 8
                const octX = Math.cos(angle) * octRadiusX
                const octY = Math.sin(angle) * octRadiusY
                if (i === 0) exportCtx.moveTo(octX, octY)
                else exportCtx.lineTo(octX, octY)
              }
              exportCtx.closePath()
              break
            }

            case 'polygon': {
              // Generic 7-sided polygon (heptagon) — distinct from hexagon/pentagon/octagon
              const polyRadiusX = width / 2
              const polyRadiusY = height / 2
              for (let i = 0; i < 7; i++) {
                const angle = (i * 2 * Math.PI) / 7 - Math.PI / 2
                const polyX = Math.cos(angle) * polyRadiusX
                const polyY = Math.sin(angle) * polyRadiusY
                if (i === 0) exportCtx.moveTo(polyX, polyY)
                else exportCtx.lineTo(polyX, polyY)
              }
              exportCtx.closePath()
              break
            }

            case 'cross': {
              const armW = width / 3
              const armH = height / 3
              exportCtx.moveTo(-armW/2, -height/2)
              exportCtx.lineTo(armW/2, -height/2)
              exportCtx.lineTo(armW/2, -armH/2)
              exportCtx.lineTo(width/2, -armH/2)
              exportCtx.lineTo(width/2, armH/2)
              exportCtx.lineTo(armW/2, armH/2)
              exportCtx.lineTo(armW/2, height/2)
              exportCtx.lineTo(-armW/2, height/2)
              exportCtx.lineTo(-armW/2, armH/2)
              exportCtx.lineTo(-width/2, armH/2)
              exportCtx.lineTo(-width/2, -armH/2)
              exportCtx.lineTo(-armW/2, -armH/2)
              exportCtx.closePath()
              break
            }

            case 'arrow': {
              const shaftHeight = height * 0.4
              const headWidth = width * 0.4
              exportCtx.moveTo(-width/2, -shaftHeight/2)
              exportCtx.lineTo(width/2 - headWidth, -shaftHeight/2)
              exportCtx.lineTo(width/2 - headWidth, -height/2)
              exportCtx.lineTo(width/2, 0)
              exportCtx.lineTo(width/2 - headWidth, height/2)
              exportCtx.lineTo(width/2 - headWidth, shaftHeight/2)
              exportCtx.lineTo(-width/2, shaftHeight/2)
              exportCtx.closePath()
              break
            }

            case 'trapezoid':
              exportCtx.moveTo(-width/2 * 0.6, -height/2)
              exportCtx.lineTo(width/2 * 0.6, -height/2)
              exportCtx.lineTo(width/2, height/2)
              exportCtx.lineTo(-width/2, height/2)
              exportCtx.closePath()
              break

            case 'parallelogram': {
              const skew = width * 0.2
              exportCtx.moveTo(-width/2 + skew, -height/2)
              exportCtx.lineTo(width/2, -height/2)
              exportCtx.lineTo(width/2 - skew, height/2)
              exportCtx.lineTo(-width/2, height/2)
              exportCtx.closePath()
              break
            }

            case 'speechBubble': {
              const bodyHeight = height * 0.75
              const bubbleRadius = Math.min(14 * scaleX, width / 2, bodyHeight / 2)
              const bodyTop = -height / 2
              if (bubbleRadius > 0 && exportCtx.roundRect) {
                exportCtx.roundRect(-width/2, bodyTop, width, bodyHeight, bubbleRadius)
              } else {
                exportCtx.rect(-width/2, bodyTop, width, bodyHeight)
              }
              exportCtx.moveTo(-width/2 + width * 0.15, bodyTop + bodyHeight)
              exportCtx.lineTo(-width/2 + width * 0.05, height/2)
              exportCtx.lineTo(-width/2 + width * 0.38, bodyTop + bodyHeight)
              exportCtx.closePath()
              break
            }

            case 'semicircle': {
              const semiRadiusX = width / 2
              const semiCenterY = height / 2
              exportCtx.moveTo(-semiRadiusX, semiCenterY)
              exportCtx.ellipse(0, semiCenterY, semiRadiusX, height, 0, Math.PI, 2 * Math.PI, false)
              exportCtx.closePath()
              break
            }

            case 'ring': {
              const outerRingRx = width / 2
              const outerRingRy = height / 2
              const innerRingRx = outerRingRx * 0.5
              const innerRingRy = outerRingRy * 0.5
              exportCtx.ellipse(0, 0, outerRingRx, outerRingRy, 0, 0, 2 * Math.PI)
              exportCtx.moveTo(innerRingRx, 0)
              exportCtx.ellipse(0, 0, innerRingRx, innerRingRy, 0, 0, 2 * Math.PI, true)
              break
            }

            case 'arch': {
              const archRadius = Math.min(width / 2, height)
              const archStraightBottom = height / 2
              const archTopY = -height / 2 + archRadius
              exportCtx.moveTo(-width/2, archStraightBottom)
              exportCtx.lineTo(-width/2, archTopY)
              exportCtx.arc(0, archTopY, archRadius, Math.PI, 2 * Math.PI, false)
              exportCtx.lineTo(width/2, archStraightBottom)
              exportCtx.closePath()
              break
            }

            case 'heart':
              const heartScaleX = width / 80
              const heartScaleY = height / 80
              exportCtx.scale(heartScaleX, heartScaleY)
              exportCtx.moveTo(0, -15)
              exportCtx.bezierCurveTo(-20, -35, -60, -20, 0, 8)
              exportCtx.bezierCurveTo(60, -20, 20, -35, 0, -15)
              exportCtx.closePath()
              break
            case 'line':
              exportCtx.moveTo(-width/2, 0)
              exportCtx.lineTo(width/2, 0)
              break
            default:
              exportCtx.rect(-width/2, -height/2, width, height)
          }
          
          // Fill and stroke the shape
          if (shapeElement.fillType !== 'transparent') {
            exportCtx.fill()
          }
          if (shapeElement.borderWidth > 0) {
            exportCtx.stroke()
          }
            
            // Restore context state
            exportCtx.restore()
        }
        currentShapeElements.filter(s => !s.inFrontOfText).forEach(drawExportShape)

        // Draw logo elements scaled to original image dimensions
        const currentLogoElements = getCurrentLogoElements()
        // Extracted so it can be called twice: once for logos drawn behind text (the
        // default) and once for logos flagged "in front of text", after text is drawn.
        const drawExportLogo = async (logoElement) => {
          if (!logoElement.visible || !logoElement.src) return

          // Save context state
          exportCtx.save()
          
          // Calculate position and dimensions scaled to original image
          const x = (logoElement.x || 0) * scaleX
          const y = (logoElement.y || 0) * scaleY
          const width = (logoElement.width || 200) * scaleX
          const height = (logoElement.height || 150) * scaleY
          const rotation = logoElement.rotation || 0
          const opacity = logoElement.opacity || 1
          
          // Apply center-based positioning and rotation (matching canvas logic)
          exportCtx.translate(x + width / 2, y + height / 2)
          if (rotation !== 0) {
            exportCtx.rotate((rotation * Math.PI) / 180)
          }
          
          // Apply opacity
          exportCtx.globalAlpha = opacity
          
          // Apply shadow if enabled
          if (logoElement.shadow?.enabled) {
            exportCtx.shadowColor = logoElement.shadow.color || '#000000'
            exportCtx.shadowBlur = (logoElement.shadow.blur || 0) * scaleY
            exportCtx.shadowOffsetX = (logoElement.shadow.offsetX || 0) * scaleX
            exportCtx.shadowOffsetY = (logoElement.shadow.offsetY || 0) * scaleY
          } else {
            exportCtx.shadowColor = 'transparent'
            exportCtx.shadowBlur = 0
            exportCtx.shadowOffsetX = 0
            exportCtx.shadowOffsetY = 0
          }
          
          // Create and draw the logo image
          const logoImg = new Image()
          logoImg.crossOrigin = 'anonymous'
          
          // Apply corner radius if specified
          if (logoElement.cornerRadius > 0) {
            exportCtx.beginPath()
            exportCtx.roundRect(-width/2, -height/2, width, height, logoElement.cornerRadius * scaleX)
            exportCtx.clip()
          }
          
          await new Promise((resolve, reject) => {
            logoImg.onload = () => {
              exportCtx.drawImage(logoImg, -width/2, -height/2, width, height)
              
              // Draw border if specified
              if (logoElement.borderWidth > 0) {
                exportCtx.strokeStyle = logoElement.borderColor || '#374151'
                exportCtx.lineWidth = (logoElement.borderWidth || 0) * scaleX
                exportCtx.strokeRect(-width/2, -height/2, width, height)
              }
              
              resolve()
            }
            logoImg.onerror = reject
            logoImg.src = logoElement.src
          })
          
          // Restore context state
          exportCtx.restore()
        }
        for (const logoElement of currentLogoElements.filter(l => !l.inFrontOfText)) {
          await drawExportLogo(logoElement)
        }

        // Draw text elements scaled to original image dimensions (after shapes/logos to keep text above them)
        currentTextElements.forEach(textElement => {
            // Save context state
            exportCtx.save()
            
            // Set font properties (scaled to original image size)
            const fontSize = (textElement.fontSize || 24) * scaleY
            const fontWeight = textElement.fontWeight || 'normal'
            const fontFamily = textElement.fontFamily || 'Inter'
            
            exportCtx.font = `${fontWeight} ${fontSize}px ${fontFamily}`
            exportCtx.textAlign = 'center' // Match canvas rendering
            exportCtx.textBaseline = 'middle' // Match canvas rendering
            
            // Calculate position scaled to original image
            const x = (textElement.x || 0) * scaleX
            const y = (textElement.y || 0) * scaleY
            const rotation = textElement.rotation || 0
            
            // Apply rotation
            if (rotation !== 0) {
              exportCtx.translate(x, y)
              exportCtx.rotate((rotation * Math.PI) / 180)
              exportCtx.translate(-x, -y)
            }
            
            // Apply opacity
            const opacity = textElement.opacity || 1
            exportCtx.globalAlpha = opacity
            
            // Apply gradient if enabled
            if (textElement.gradient?.enabled && textElement.gradient.colors?.length >= 2) {
              const gradient = exportCtx.createLinearGradient(x, y, x + exportCanvas.width, y)
              textElement.gradient.colors.forEach((color, index) => {
                gradient.addColorStop(index / (textElement.gradient.colors.length - 1), color)
              })
              exportCtx.fillStyle = gradient
            } else {
              exportCtx.fillStyle = textElement.color || '#ffffff'
            }
            
            // Apply shadow if enabled
            if (textElement.shadow?.enabled) {
              exportCtx.shadowColor = textElement.shadow.color || '#000000'
              exportCtx.shadowBlur = (textElement.shadow.blur || 0) * scaleY
              exportCtx.shadowOffsetX = (textElement.shadow.offsetX || 0) * scaleX
              exportCtx.shadowOffsetY = (textElement.shadow.offsetY || 0) * scaleY
            } else {
              exportCtx.shadowColor = 'transparent'
              exportCtx.shadowBlur = 0
              exportCtx.shadowOffsetX = 0
              exportCtx.shadowOffsetY = 0
            }
            
            // Draw background rectangle first if enabled (locked to text)
            if (textElement.background?.enabled) {
              const bgColor = textElement.background.color || '#000000'
              const padX = (textElement.background.padX ?? 12) * scaleX
              const padY = (textElement.background.padY ?? 6) * scaleY
              const radius = (textElement.background.radius ?? 8) * Math.max(scaleX, scaleY)

              const metrics = exportCtx.measureText(textElement.text)
              const textWidth = metrics.width
              const textHeight = fontSize
              const rectWidth = Math.max(2, textWidth + padX * 2)
              const rectHeight = Math.max(2, textHeight + padY * 2)
              const rectX = x - rectWidth / 2
              const rectY = y - rectHeight / 2

              // Background should respect opacity, but no shadow
              const prevShadowColor = exportCtx.shadowColor
              const prevShadowBlur = exportCtx.shadowBlur
              const prevShadowOffsetX = exportCtx.shadowOffsetX
              const prevShadowOffsetY = exportCtx.shadowOffsetY
              exportCtx.shadowColor = 'transparent'
              exportCtx.shadowBlur = 0
              exportCtx.shadowOffsetX = 0
              exportCtx.shadowOffsetY = 0

              exportCtx.fillStyle = bgColor
              if (radius > 0 && exportCtx.roundRect) {
                exportCtx.beginPath()
                exportCtx.roundRect(rectX, rectY, rectWidth, rectHeight, radius)
                exportCtx.fill()
              } else {
                exportCtx.fillRect(rectX, rectY, rectWidth, rectHeight)
              }

              // Restore shadow
              exportCtx.shadowColor = prevShadowColor
              exportCtx.shadowBlur = prevShadowBlur
              exportCtx.shadowOffsetX = prevShadowOffsetX
              exportCtx.shadowOffsetY = prevShadowOffsetY
            }

            // Draw text outline first (professional order: stroke behind fill)
            if (textElement.outline?.enabled && (textElement.outline?.width || 0) > 0) {
              const outlineColor = textElement.outline.color || '#000000'
              // Scale outline relative to font size for consistent look in export
              const baseRefSize = 48
              const desired = (textElement.outline.width || 1) * ((textElement.fontSize || 24) * scaleY / baseRefSize)
              const maxOutline = Math.max(1, (textElement.fontSize || 24) * scaleY * 0.3)
              const outlineWidth = Math.min(maxOutline, Math.max(1, desired))
              // Disable shadow for stroke to avoid double-glow
              const prevShadowColor = exportCtx.shadowColor
              const prevShadowBlur = exportCtx.shadowBlur
              const prevShadowOffsetX = exportCtx.shadowOffsetX
              const prevShadowOffsetY = exportCtx.shadowOffsetY
              exportCtx.shadowColor = 'transparent'
              exportCtx.shadowBlur = 0
              exportCtx.shadowOffsetX = 0
              exportCtx.shadowOffsetY = 0
              exportCtx.lineJoin = 'round'
              exportCtx.miterLimit = 2
              exportCtx.strokeStyle = outlineColor
              exportCtx.lineWidth = outlineWidth
              exportCtx.strokeText(textElement.text, x, y)
              // Restore shadow
              exportCtx.shadowColor = prevShadowColor
              exportCtx.shadowBlur = prevShadowBlur
              exportCtx.shadowOffsetX = prevShadowOffsetX
              exportCtx.shadowOffsetY = prevShadowOffsetY
            }

            // Draw text fill on top
            // Ensure fillStyle is still set correctly (in case it was modified)
            if (textElement.gradient?.enabled && textElement.gradient.colors?.length >= 2) {
              const gradient = exportCtx.createLinearGradient(x, y, x + exportCanvas.width, y)
              textElement.gradient.colors.forEach((color, index) => {
                gradient.addColorStop(index / (textElement.gradient.colors.length - 1), color)
              })
              exportCtx.fillStyle = gradient
            } else {
              exportCtx.fillStyle = textElement.color || '#ffffff'
            }
            // Ensure opacity is still applied
            exportCtx.globalAlpha = opacity
            exportCtx.fillText(textElement.text, x, y)
            
            // Restore context state
            exportCtx.restore()
          })

          // Draw shapes/logos flagged "in front of text" — a second pass, now above the text just drawn
          currentShapeElements.filter(s => s.inFrontOfText).forEach(drawExportShape)
          for (const logoElement of currentLogoElements.filter(l => l.inFrontOfText)) {
            await drawExportLogo(logoElement)
          }
        } // End of text/shape/logo block
        
        // Draw clone elements behind the main object in export, matching the live canvas:
        // hidden clones are skipped and layers are drawn in zIndex order.
        const currentClones = getCurrentCloneElements()
        const behindClones = currentClones
          .filter(clone => (clone.layerPosition || 'behind') === 'behind' && clone.visible !== false)
          .sort((a, b) => (a.zIndex || 0) - (b.zIndex || 0))
        for (const clone of behindClones) {
          const srcForClone = selectedFile.processedImage || selectedFile.preview
          if (!srcForClone) continue
          const cloneImg = new Image()
          cloneImg.crossOrigin = 'anonymous'
          await new Promise((resolve, reject) => {
            cloneImg.onload = resolve
            cloneImg.onerror = reject
            cloneImg.src = srcForClone
          })
          // compute positions scaled to export size
          const cx = (clone.x || 0) * scaleX
          const cy = (clone.y || 0) * scaleY
          const cscale = clone.scale || 1
          const drawW = exportCanvas.width * cscale
          const drawH = exportCanvas.height * cscale
          exportCtx.save()
          exportCtx.translate(cx, cy)
          exportCtx.scale(clone.flipH ? -1 : 1, clone.flipV ? -1 : 1)
          if (clone.rotation) {
            exportCtx.rotate((clone.rotation * Math.PI) / 180)
          }
          exportCtx.globalAlpha = clone.opacity == null ? 1 : clone.opacity
          if ((clone.blur || 0) > 0) {
            // Scale blur to export size relative to displayed canvas height
            const scaledBlur = (clone.blur || 0) * scaleY
            exportCtx.filter = `blur(${scaledBlur}px)`
          } else {
            exportCtx.filter = 'none'
          }
          exportCtx.drawImage(cloneImg, -drawW / 2, -drawH / 2, drawW, drawH)
          exportCtx.filter = 'none'
          exportCtx.globalAlpha = 1
          exportCtx.restore()
        }
        
        // Draw processed image (foreground object) with tuning effects
        if (selectedFile.processedImage) {
          const processedImg = new Image()
          processedImg.crossOrigin = 'anonymous'
          
          await new Promise((resolve, reject) => {
            processedImg.onload = resolve
            processedImg.onerror = reject
            processedImg.src = selectedFile.processedImage
          })
          
          // Apply foreground tuning effects
          const fgBrightness = currentTuningSettings?.foregroundBrightness || 0
          const fgContrast = currentTuningSettings?.foregroundContrast || 0
          const fgSaturation = currentTuningSettings?.foregroundSaturation || 0
          const fgFade = currentTuningSettings?.foregroundFade || 0
          const fgShadow = currentTuningSettings?.foregroundShadow || { enabled: false, blur: 0, offsetX: 0, offsetY: 0, color: '#000000' }
          // Compute export scale relative to displayed canvas so blur/shadows match preview
          const displayedImageWidth = imageDimensions?.width || originalImg.naturalWidth
          const displayedImageHeight = imageDimensions?.height || originalImg.naturalHeight
          const scaleX = exportCanvas.width / displayedImageWidth
          const scaleY = exportCanvas.height / displayedImageHeight
          
          const fgFilters = []
          if (fgBrightness !== 0) { fgFilters.push(`brightness(${1 + fgBrightness / 100})`) }
          if (fgContrast !== 0) { fgFilters.push(`contrast(${1 + fgContrast / 100})`) }
          if (fgSaturation !== 0) { fgFilters.push(`saturate(${1 + fgSaturation / 100})`) }
          if (fgFilters.length > 0) { exportCtx.filter = fgFilters.join(' ') }
          
          // Apply shadow if enabled (scale to export size)
          if (fgShadow?.enabled) {
            exportCtx.shadowColor = fgShadow.color || '#000000'
            exportCtx.shadowBlur = (fgShadow.blur || 0) * scaleY
            exportCtx.shadowOffsetX = (fgShadow.offsetX || 0) * scaleX
            exportCtx.shadowOffsetY = (fgShadow.offsetY || 0) * scaleY
          } else {
            exportCtx.shadowColor = 'transparent'
            exportCtx.shadowBlur = 0
            exportCtx.shadowOffsetX = 0
            exportCtx.shadowOffsetY = 0
          }
          
          // Apply fade effect
          if (fgFade > 0) { exportCtx.globalAlpha = 1 - fgFade / 100 }
          
          // Draw the foreground object with shadow and blur
          exportCtx.drawImage(processedImg, 0, 0, exportCanvas.width, exportCanvas.height)
          
          // Apply foreground blur if enabled (scale to export size)
          const fgBlur = currentTuningSettings?.foregroundBlur || 0
          const scaledFgBlur = fgBlur * scaleY
          if (scaledFgBlur > 0) {
            exportCtx.save()
            exportCtx.filter = `blur(${scaledFgBlur}px)`
            exportCtx.globalCompositeOperation = 'source-over'
            exportCtx.drawImage(processedImg, 0, 0, exportCanvas.width, exportCanvas.height)
            exportCtx.restore()
          }
          
          // Reset all effects
          exportCtx.filter = 'none'
          exportCtx.globalAlpha = 1
          exportCtx.shadowColor = 'transparent'
          exportCtx.shadowBlur = 0
          exportCtx.shadowOffsetX = 0
          exportCtx.shadowOffsetY = 0
        }

        
        // Draw clone elements in front of the main object in export
        const frontClones = currentClones
          .filter(clone => clone.layerPosition === 'front' && clone.visible !== false)
          .sort((a, b) => (a.zIndex || 0) - (b.zIndex || 0))
        for (const clone of frontClones) {
          const srcForClone = selectedFile.processedImage || selectedFile.preview
          if (!srcForClone) continue
          const cloneImg = new Image()
          cloneImg.crossOrigin = 'anonymous'
          await new Promise((resolve, reject) => {
            cloneImg.onload = resolve
            cloneImg.onerror = reject
            cloneImg.src = srcForClone
          })
          // compute positions scaled to export size
          const cx = (clone.x || 0) * scaleX
          const cy = (clone.y || 0) * scaleY
          const cscale = clone.scale || 1
          const drawW = exportCanvas.width * cscale
          const drawH = exportCanvas.height * cscale
          exportCtx.save()
          exportCtx.translate(cx, cy)
          exportCtx.scale(clone.flipH ? -1 : 1, clone.flipV ? -1 : 1)
          if (clone.rotation) {
            exportCtx.rotate((clone.rotation * Math.PI) / 180)
          }
          exportCtx.globalAlpha = clone.opacity == null ? 1 : clone.opacity
          if ((clone.blur || 0) > 0) {
            // Scale blur to export size relative to displayed canvas height
            const scaledBlur = (clone.blur || 0) * scaleY
            exportCtx.filter = `blur(${scaledBlur}px)`
          } else {
            exportCtx.filter = 'none'
          }
          exportCtx.drawImage(cloneImg, -drawW / 2, -drawH / 2, drawW, drawH)
          exportCtx.filter = 'none'
          exportCtx.globalAlpha = 1
          exportCtx.restore()
        }
        
        // Generate filename with timestamp
        const timestamp = new Date().toISOString().replace(/[:.]/g, '-').slice(0, -5)
        const filename = `edited-image-${timestamp}${format.extension}`
        
        // If exporting PNG, compress with UPNG.js for smaller size
        if (format.value === 'png') {
          try {
            const width = exportCanvas.width
            const height = exportCanvas.height
            const imageData = exportCtx.getImageData(0, 0, width, height)
            const rgba = new Uint8Array(imageData.data.buffer)
            // Use 256-color palette for good quality vs size; adjust if needed
            const cnum = 256
            const pngArrayBuffer = UPNG.encode([rgba.buffer], width, height, cnum)
            const blob = new Blob([pngArrayBuffer], { type: 'image/png' })

            const url = URL.createObjectURL(blob)
            const link = document.createElement('a')
            link.href = url
            link.download = filename
            document.body.appendChild(link)
            link.click()
            document.body.removeChild(link)
            URL.revokeObjectURL(url)
          } catch (err) {
            exportCanvas.toBlob((fallbackBlob) => {
              if (fallbackBlob) {
                const url = URL.createObjectURL(fallbackBlob)
                const link = document.createElement('a')
                link.href = url
                link.download = filename
                document.body.appendChild(link)
                link.click()
                document.body.removeChild(link)
                URL.revokeObjectURL(url)
          } else {
                console.error('Export failed: browser could not encode the image as PNG')
                setExportError('Export failed. Please try a different format.')
              }
            }, 'image/png', 1.0)
          }
        } else {
          // Determine quality: use ~0.8 for WEBP/JPEG
          const quality = (format.value === 'webp' || format.value === 'jpeg' || format.value === 'jpg') ? 0.8 : 1.0
          // Convert to blob and download with fallback if the mime is unsupported
          exportCanvas.toBlob((blob) => {
            if (blob) {
              const url = URL.createObjectURL(blob)
              const link = document.createElement('a')
              link.href = url
              link.download = filename
              document.body.appendChild(link)
              link.click()
              document.body.removeChild(link)
              URL.revokeObjectURL(url)
            } else {
              // Fallback to PNG if desired format not supported by the browser
              exportCanvas.toBlob((fallbackBlob) => {
                if (fallbackBlob) {
                  const url = URL.createObjectURL(fallbackBlob)
                  const link = document.createElement('a')
                  link.href = url
                  link.download = `text-behind-image-${timestamp}.png`
                  document.body.appendChild(link)
                  link.click()
                  document.body.removeChild(link)
                  URL.revokeObjectURL(url)
                } else {
                  console.error('Export failed: browser could not encode the image in any supported format')
                  setExportError('Export failed. Please try a different format.')
                }
              }, 'image/png', 1.0)
            }
          }, format.mimeType, quality)
        }
        
      } catch (error) {
        console.error('Export failed:', error)
        setExportError('Export failed. Please try again.')
      } finally {
        setIsExporting(false)
      }
    } else {
      console.warn('Export triggered with no canvas or selected file')
      setExportError('Nothing to export yet — add an image first.')
    }
  }

  const selectedFile = processedFiles.find(f => f.id === selectedFileId)
  // If selected file is missing or broken after a reload, auto-select the first valid one
  useEffect(() => {
    const current = processedFiles.find(f => f.id === selectedFileId)
    if (!current && processedFiles.length > 0) {
      setSelectedFileId(processedFiles[0].id)
      setSelectedTextId(null)
    }
  }, [processedFiles, selectedFileId])
  const currentImage = selectedFile?.preview || null
  const currentProcessedImage = selectedFile?.processedImage || null

  // Force update dimensions when mobile state changes
  useEffect(() => {
    if (isMobile && currentImage) {
      // Force a re-render of the mobile canvas to get correct dimensions
      setTimeout(() => {
        setImageDimensions(prev => ({ ...prev, _refresh: Date.now() }))
      }, 100)
    }
  }, [isMobile, currentImage])

  return (
    <div className="min-h-screen bg-paper-100 text-ink">
      <SEO
        title="Online Editor – Put Text Behind Objects | Parallax"
        description="Use our online editor to place text behind people, products, and objects. AI background removal, font controls, text shadows, rotation, and high‑quality export (PNG, JPG, WEBP)."
      />
      {/* Top job-bar (desktop & laptop only) */}
      <nav className="hidden lg:flex items-center justify-between h-14 px-4 bg-ink flex-shrink-0">
        <div className="flex items-center gap-3">

          <button
            onClick={() => navigate('/')}
            className="flex items-center gap-3"
            aria-label="Go to home"
          >
            <span className="relative flex-shrink-0 w-9 h-9 bg-rubylith-500 border-2 border-ink shadow-plate-sm">
              <span className="absolute top-0 right-0 w-0 h-0 border-t-[10px] border-t-paper-50 border-l-[10px] border-l-transparent" />
            </span>
            <span className="font-display text-xl font-semibold text-paper-50 tracking-tight">Parallax</span>
          </button>
        </div>

        {/* Zoom control */}
        <div className="flex items-center gap-0.5 font-mono text-xs text-paper-300">
          <button
            onClick={() => setZoom((z) => Math.max(0.25, Math.round((z - 0.1) * 100) / 100))}
            disabled={!currentImage}
            className="p-1.5 hover:text-paper-50 disabled:opacity-30 disabled:cursor-not-allowed transition-colors duration-150"
            aria-label="Zoom out"
          >
            <MagnifyingGlassMinusIcon className="w-4 h-4" />
          </button>
          <span className="w-10 text-center tabular-nums">{Math.round(zoom * 100)}%</span>
          <button
            onClick={() => setZoom((z) => Math.min(3, Math.round((z + 0.1) * 100) / 100))}
            disabled={!currentImage}
            className="p-1.5 hover:text-paper-50 disabled:opacity-30 disabled:cursor-not-allowed transition-colors duration-150"
            aria-label="Zoom in"
          >
            <MagnifyingGlassPlusIcon className="w-4 h-4" />
          </button>
        </div>

        {/* Nav links */}
        <div className="flex items-center gap-6">
          <button
            onClick={() => navigate('/gallery')}
            className="font-mono text-xs uppercase tracking-[0.1em] text-paper-300 hover:text-paper-50 transition-colors duration-150"
          >
            Gallery
          </button>
          <button
            onClick={() => navigate('/contact')}
            className="font-mono text-xs uppercase tracking-[0.1em] text-paper-300 hover:text-paper-50 transition-colors duration-150"
          >
            Contact Us
          </button>
          <button
            onClick={() => navigate('/about')}
            className="font-mono text-xs uppercase tracking-[0.1em] text-paper-300 hover:text-paper-50 transition-colors duration-150"
          >
            About Us
          </button>
        </div>
      </nav>

      {/* Mobile Header (hide on scroll down) */}
      <nav className={`lg:hidden sticky top-0 z-40 h-14 flex items-center justify-between px-4 bg-ink transition-transform duration-300 ${isMobileHeaderHidden ? '-translate-y-full' : 'translate-y-0'}`}
      >
        <div className="flex items-center gap-3">
          <button
            onClick={() => setIsMobileMenuOpen(!isMobileMenuOpen)}
            className="p-2 text-paper-300 hover:text-paper-50 transition-colors duration-150"
            aria-label="Open menu"
          >
            <Bars3Icon className="w-6 h-6" />
          </button>
          <button
            onClick={() => navigate('/')}
            className="flex items-center gap-3"
            aria-label="Go to home"
          >
            <span className="relative flex-shrink-0 w-9 h-9 bg-rubylith-500 border-2 border-ink shadow-plate-sm">
              <span className="absolute top-0 right-0 w-0 h-0 border-t-[10px] border-t-paper-50 border-l-[10px] border-l-transparent" />
            </span>
            <span className="font-display text-xl font-semibold text-paper-50 tracking-tight">Parallax</span>
          </button>
        </div>

        {/* Download button with dropdown */}
        {uploadedFiles.length > 0 && (
          <div className="relative" ref={mobileDownloadRef}>
            <button
              onClick={() => setIsMobileDownloadOpen(!isMobileDownloadOpen)}
              disabled={!currentImage || isExporting}
              className="flex items-center gap-1 px-3 py-1.5 border-2 border-paper-300/40 text-paper-300 hover:text-paper-50 hover:border-paper-50 transition-colors duration-150 disabled:opacity-30 disabled:cursor-not-allowed"
              aria-label="Download image"
            >
              {isExporting ? (
                <span className="w-4 h-4 border-2 border-paper-300 border-t-transparent rounded-full animate-spin" />
              ) : (
                <>
                  <ArrowDownTrayIcon className="w-4 h-4" />
                  <ChevronDownIcon className="w-3.5 h-3.5" />
                </>
              )}
            </button>

            {/* Download Dropdown */}
            <AnimatePresence>
              {isMobileDownloadOpen && (
                <motion.div
                  initial={{ opacity: 0, y: -6 }}
                  animate={{ opacity: 1, y: 0 }}
                  exit={{ opacity: 0, y: -6 }}
                  transition={{ duration: 0.15 }}
                  className="absolute right-0 top-full mt-2 w-32 bg-paper-50 border-2 border-ink shadow-plate z-[9999]"
                >
                  {[
                    { label: 'WEBP', value: 'webp', mimeType: 'image/webp', extension: '.webp' },
                    { label: 'JPG', value: 'jpeg', mimeType: 'image/jpeg', extension: '.jpg' },
                    { label: 'PNG', value: 'png', mimeType: 'image/png', extension: '.png' }
                  ].map((format) => (
                    <button
                      key={format.value}
                      onClick={() => {
                        exportImage(format)
                        setIsMobileDownloadOpen(false)
                      }}
                      className="w-full px-3 py-2 text-left hover:bg-paper-100 transition-colors duration-150 flex items-center justify-between"
                    >
                      <span className="font-sans text-sm font-semibold text-ink">{format.label}</span>
                      <span className="font-mono text-[11px] text-ink-500">{format.extension}</span>
                    </button>
                  ))}
                </motion.div>
              )}
            </AnimatePresence>
          </div>
        )}
      </nav>

      {/* Mobile Menu Panel */}
      <AnimatePresence>
        {isMobileMenuOpen && (
          <motion.div
            initial={{ opacity: 0, height: 0 }}
            animate={{ opacity: 1, height: 'auto' }}
            exit={{ opacity: 0, height: 0 }}
            transition={{ duration: 0.2 }}
            className="lg:hidden bg-ink border-b-2 border-ink-700 overflow-hidden"
          >
            <div className="px-4 py-3 flex flex-col gap-1">
              <button
                onClick={() => { navigate('/gallery'); setIsMobileMenuOpen(false) }}
                className="text-left py-2.5 font-mono text-sm uppercase tracking-[0.1em] text-paper-300 hover:text-paper-50 transition-colors duration-150"
              >
                Gallery
              </button>
              <button
                onClick={() => { navigate('/about'); setIsMobileMenuOpen(false) }}
                className="text-left py-2.5 font-mono text-sm uppercase tracking-[0.1em] text-paper-300 hover:text-paper-50 transition-colors duration-150"
              >
                About Us
              </button>
              <button
                onClick={() => { navigate('/contact'); setIsMobileMenuOpen(false) }}
                className="text-left py-2.5 font-mono text-sm uppercase tracking-[0.1em] text-paper-300 hover:text-paper-50 transition-colors duration-150"
              >
                Contact Us
              </button>
            </div>
          </motion.div>
        )}
      </AnimatePresence>

      {/* Mobile simplified UI */}
      <div className={`lg:hidden flex flex-col px-4 pt-1 pb-2 space-y-2`}>
        <div className="space-y-2">
        {/* Top spacing retained; bottom fixed Download button used on mobile */}

        {/* Content Area */}
        {(!selectedFileId || !currentImage) && processingFiles.size === 0 ? (
          <>
            {/* No image selected yet -> show single image selector */}
            <div
              {...getMobileRootProps()}
              className={`group border-2 border-dashed p-8 text-center cursor-pointer transition-colors duration-150 mt-6 mb-4 ${
                isMobileDragActive
                  ? 'border-rubylith-500 bg-rubylith-50'
                  : 'border-ink/30 hover:border-ink'
              }`}
            >
              <input {...getMobileInputProps()} />
              <div className="space-y-3">
                <div className={`w-14 h-14 mx-auto flex items-center justify-center border-2 transition-colors duration-150 ${
                  isMobileDragActive
                    ? 'border-rubylith-500 bg-rubylith-50'
                    : 'border-ink/20 group-hover:border-ink'
                }`}>
                  <PlusIcon className={`w-7 h-7 ${
                    isMobileDragActive ? 'text-rubylith-600' : 'text-ink-500 group-hover:text-ink'
                  }`} />
                </div>
                <div>
                  <p className="font-sans font-semibold text-ink">
                    {isMobileDragActive ? 'Drop image here' : 'Select image'}
                  </p>
                  <p className="font-mono text-[11px] uppercase tracking-[0.1em] text-ink-500 mt-1">JPG · PNG · GIF · WEBP</p>
                </div>
              </div>
            </div>
          </>
        ) : null}

        {/* Processing state: show same layout but disabled */}
        {isProcessing && (
          <>
            {/* Disabled image selector during processing */}
            <div
              className="group border-2 border-dashed p-8 text-center cursor-not-allowed transition-colors duration-150 mt-6 border-ink/15 bg-paper-200 opacity-60 mb-4"
            >
              <div className="space-y-3">
                <div className="w-14 h-14 mx-auto flex items-center justify-center border-2 border-ink/10">
                  <PlusIcon className="w-7 h-7 text-ink-300" />
                </div>
                <div>
                  <p className="font-sans font-semibold text-ink-500">
                    Processing image…
                  </p>
                  <p className="font-mono text-[11px] uppercase tracking-[0.1em] text-ink-300 mt-1">Please wait</p>
                </div>
              </div>
            </div>
          </>
        )}


        {/* Mobile processing banner - hovering above everything */}
        {isProcessing && (
          <div className="fixed top-16 left-0 right-0 z-[9999] px-4">
            <motion.div
              initial={{ opacity: 0, y: -10 }}
              animate={{ opacity: 1, y: 0 }}
              exit={{ opacity: 0, y: -10 }}
              transition={{ duration: 0.2 }}
              className="max-w-md mx-auto bg-paper-50 border-2 border-ink shadow-plate p-4 flex items-center gap-3"
            >
              <div className="flex-1 min-w-0">
                <h4 className="font-sans text-sm font-semibold text-ink mb-0.5">
                  Processing images
                </h4>
                <p className="font-mono text-[11px] text-ink-500">
                  AI is working in the background…
                </p>
              </div>
              <div className="w-5 h-5 border-2 border-rubylith-500 border-t-transparent rounded-full animate-spin flex-shrink-0" />
            </motion.div>
          </div>
        )}

        {/* Processed state: show image centered */}
        {currentImage && !processingFiles.has(selectedFileId || -1) && (
          <motion.div
            key={selectedFileId}
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            transition={{ duration: 0.2 }}
            className="w-full mt-1"
          >
            <div className="flex items-center justify-center w-full">
              <div className="w-full max-w-md px-1 h-80 bg-paper-50 border-2 border-ink">
                <ImageCanvas
                  ref={canvasRef}
                  image={showProcessedImage ? currentProcessedImage : currentImage}
                  processedImage={currentProcessedImage}
                  textElements={getCurrentTextElements()}
                  selectedTextId={selectedTextId}
                  onTextSelect={setSelectedTextId}
                  onTextUpdate={updateText}
                  onTextDelete={deleteText}
                  shapeElements={getCurrentShapeElements()}
                  selectedShapeId={selectedShapeId}
                  onShapeSelect={setSelectedShapeId}
                  onShapeUpdate={updateShape}
                  onShapeDelete={deleteShape}
                  logoElements={getCurrentLogoElements()}
                  selectedLogoId={selectedLogoId}
                  onLogoSelect={setSelectedLogoId}
                  onLogoUpdate={updateLogo}
                  onLogoDelete={deleteLogo}
                  cloneElements={getCurrentCloneElements()}
                  selectedCloneId={selectedCloneId}
                  onSelectClone={setSelectedCloneId}
                  onUpdateClone={updateClone}
                  onDeleteClone={deleteClone}
                  selectedFeature={selectedFeature}
                  zoom={zoom}
                  onImageDimensionsChange={handleImageDimensionsChange}
                  imageTuningSettings={getCurrentImageTuningSettings()}
                />
              </div>
            </div>
          </motion.div>
        )}
        </div>
      </div>

      {/* Hidden file input for adding new images */}
      <input
        ref={fileInputRef}
        type="file"
        accept="image/*"
        multiple
        onChange={handleFileInputChange}
        className="hidden"
      />

      {/* Desktop/Laptop editor */}
      <div className="hidden lg:flex flex-col h-[calc(100vh-56px)]">
        {/* Main Content Area */}
        <div className="flex-1 flex min-h-0">
          {/* Left Rail - Features */}
          <FeatureSidebar
            selectedFeature={selectedFeature}
            onSelectFeature={setSelectedFeature}
          />

          {/* Center Panel - Canvas */}
          <div className="flex-1 flex flex-col min-h-0 min-w-0 relative">
            {/* Image Tabs - Positioned above canvas only */}
            <div className="absolute top-0 left-0 right-0 z-10 bg-paper-100 border-b-2 border-ink h-11 flex-shrink-0">
              <div className="flex items-center h-full px-3 w-full">
                {/* Tab Container - Scrollable with fixed width */}
                <div className="flex items-center gap-1 w-full overflow-x-auto scrollbar-hide" style={{ scrollbarWidth: 'none', msOverflowStyle: 'none' }}>
                  {processedFiles.map((image) => {
                    const isSelected = selectedFileId === image.id
                    const isProcessing = processingFiles.has(image.id)

                    return (
                      <div
                        key={image.id}
                        className={`group relative flex items-center gap-2 px-3 py-1.5 cursor-pointer transition-colors duration-150 min-w-0 flex-shrink-0 border-x border-t ${
                          isSelected
                            ? 'bg-paper-50 border-ink text-ink'
                            : 'bg-transparent border-transparent text-ink-500 hover:text-ink hover:bg-paper-50/60'
                        }`}
                        onClick={() => setSelectedFileId(image.id)}
                      >
                        {/* Processing Indicator */}
                        {isProcessing && (
                          <span className="w-1.5 h-1.5 bg-rubylith-500 rounded-full animate-pulse flex-shrink-0"></span>
                        )}

                        {/* Image Thumbnail */}
                        <div className="w-5 h-5 flex-shrink-0 overflow-hidden border border-ink/20">
                          <img
                            src={image.preview}
                            alt={image.name}
                            className="w-full h-full object-cover"
                          />
                        </div>

                        {/* File Name */}
                        <span className="font-mono text-[11px] truncate max-w-28 flex-shrink-0">
                          {image.name}
                        </span>

                        {/* Remove Button */}
                        <button
                          onClick={(e) => {
                            e.stopPropagation()
                            removeFile(image.id)
                          }}
                          className={`opacity-0 group-hover:opacity-100 transition-opacity duration-150 p-0.5 hover:text-rubylith-600 flex-shrink-0 ${
                            isSelected ? 'opacity-100' : ''
                          }`}
                          title="Remove image"
                        >
                          <XMarkIcon className="w-3.5 h-3.5" />
                        </button>

                        {/* Selection Indicator */}
                        {isSelected && (
                          <span className="absolute bottom-0 left-0 right-0 h-0.5 bg-rubylith-500"></span>
                        )}
                      </div>
                    )
                  })}

                  {/* Add New Image Tab */}
                  <button
                    onClick={handleAddImage}
                    className="flex items-center justify-center w-7 h-7 border border-ink/20 text-ink-500 hover:text-ink hover:border-ink transition-colors duration-150 flex-shrink-0 ml-2"
                    title="Add new image"
                  >
                    <PlusIcon className="w-3.5 h-3.5" />
                  </button>
                </div>

              </div>
            </div>

            {/* Canvas Container - Fixed size with top padding for tabs */}
            <div className={`flex-1 flex flex-col min-h-0 relative pt-11 ${
              isDragActive ? 'bg-rubylith-50' : 'bg-paper-200'
            }`} {...(processedFiles.length === 0 ? getRootProps() : {})}>
              <input {...getInputProps()} />

              {/* Drag Overlay */}
              {isDragActive && (
                <div className="absolute inset-0 z-50 flex items-center justify-center bg-rubylith-50/90 border-2 border-dashed border-rubylith-500">
                  <div className="text-center space-y-3">
                    <PhotoIcon className="w-12 h-12 mx-auto text-rubylith-600" />
                    <div>
                      <h3 className="font-sans text-lg font-semibold text-ink">Drop images here</h3>
                      <p className="font-mono text-[11px] uppercase tracking-[0.1em] text-ink-500 mt-1">Release to upload</p>
                    </div>
                  </div>
                </div>
              )}

              {/* Main Canvas Area - Fixed dimensions */}
              <div className="flex-1 flex flex-col min-h-0">
                {currentImage ? (
                  <div
                    key={selectedFileId}
                    className="flex-1 flex items-center justify-center min-h-0 w-full px-4"
                  >
                <ImageCanvas
                  ref={canvasRef}
                  image={showProcessedImage ? currentProcessedImage : currentImage}
                  processedImage={currentProcessedImage}
                  textElements={getCurrentTextElements()}
                  selectedTextId={selectedTextId}
                  onTextSelect={setSelectedTextId}
                  onTextUpdate={updateText}
                  onTextDelete={deleteText}
                  shapeElements={getCurrentShapeElements()}
                  selectedShapeId={selectedShapeId}
                  onShapeSelect={setSelectedShapeId}
                  onShapeUpdate={updateShape}
                  onShapeDelete={deleteShape}
                  logoElements={getCurrentLogoElements()}
                  selectedLogoId={selectedLogoId}
                  onLogoSelect={setSelectedLogoId}
                  onLogoUpdate={updateLogo}
                  onLogoDelete={deleteLogo}
                  cloneElements={getCurrentCloneElements()}
                  selectedCloneId={selectedCloneId}
                  onSelectClone={setSelectedCloneId}
                  onUpdateClone={updateClone}
                  onDeleteClone={deleteClone}
                  selectedFeature={selectedFeature}
                  zoom={zoom}
                  onImageDimensionsChange={handleImageDimensionsChange}
                  imageTuningSettings={getCurrentImageTuningSettings()}
                />
              </div>
            ) : (
              <div className="flex-1 flex items-center justify-center p-6">
                <div className="w-full max-w-md aspect-[4/3] border-2 border-dashed border-ink/30 hover:border-ink transition-colors duration-150 flex flex-col items-center justify-center gap-3 text-center px-6 bg-paper-50/60 cursor-pointer">
                  <ArrowUpTrayIcon className="w-7 h-7 text-ink-500" />
                  <div>
                    <h3 className="font-sans font-semibold text-ink mb-1">Drop a photo, or click</h3>
                    <p className="font-mono text-[11px] uppercase tracking-[0.1em] text-ink-500">JPG · PNG · WEBP</p>
                  </div>
                </div>
              </div>
        )}
      </div>

              {/* Bottom Controls */}
          <div className="bg-ink px-4 py-3 flex-shrink-0">
            <div className="flex items-center justify-between">
                  <div className="flex items-center gap-1">
                <button
                  onClick={undo}
                  disabled={historyIndex <= 0}
                      className="p-2 text-paper-300 hover:text-paper-50 transition-colors duration-150 disabled:opacity-30 disabled:cursor-not-allowed"
                      title={historyIndex <= 0 ? "Nothing to undo" : `Undo (${historyIndex}/${history.length - 1})`}
                >
                  <ArrowUturnLeftIcon className="w-4 h-4" />
                </button>
                <button
                  onClick={redo}
                  disabled={historyIndex >= history.length - 1}
                      className="p-2 text-paper-300 hover:text-paper-50 transition-colors duration-150 disabled:opacity-30 disabled:cursor-not-allowed"
                      title={historyIndex >= history.length - 1 ? "Nothing to redo" : `Redo (${historyIndex + 1}/${history.length - 1})`}
                >
                  <ArrowUturnRightIcon className="w-4 h-4" />
                </button>
                <button
                  onClick={handleResetCategory}
                disabled={!currentImage}
                  className="p-2 text-paper-300 hover:text-paper-50 transition-colors duration-150 disabled:opacity-30 disabled:cursor-not-allowed"
                  title={!currentImage ? "No image to reset" : `Reset ${selectedFeature} edits for current image`}
                >
                  <ResetIcon className="w-4 h-4" />
                </button>
            </div>

                  <div className="flex items-center gap-3">
                <ExportDropdown
                  onExport={exportImage}
                  isExporting={isExporting}
                  disabled={!currentImage}
                />
                {exportError && (
                  <p className="font-mono text-[11px] text-rubylith-300" role="alert">{exportError}</p>
                )}
              </div>
            </div>
          </div>
          </div>
        </div>

          {/* Right Sidebar - Feature Settings */}
          <FeatureSettingsPanel
            selectedFeature={selectedFeature}
            selectedTextId={selectedTextId}
            textElements={getCurrentTextElements()}
            onUpdateText={updateText}
            onDeleteText={deleteText}
            onSelectText={setSelectedTextId}
            onAddText={addText}
            selectedShapeId={selectedShapeId}
            shapeElements={getCurrentShapeElements()}
            onUpdateShape={updateShape}
            onDeleteShape={deleteShape}
            onSelectShape={setSelectedShapeId}
            onAddShape={addShape}
            selectedLogoId={selectedLogoId}
            logoElements={getCurrentLogoElements()}
            onUpdateLogo={updateLogo}
            onDeleteLogo={deleteLogo}
            onSelectLogo={setSelectedLogoId}
            onAddLogo={addLogo}
            selectedCloneId={selectedCloneId}
            cloneElements={getCurrentCloneElements()}
            onUpdateClone={updateClone}
            onDeleteClone={deleteClone}
            onSelectClone={setSelectedCloneId}
            onAddClone={addClone}
            imageDimensions={imageDimensions}
            hasImage={!!currentImage}
            currentImage={currentImage}
            currentProcessedImage={currentProcessedImage}
            onRemoveBackground={handleRemoveBackground}
            onRestoreBackground={handleRestoreBackground}
            imageTuningSettings={getCurrentImageTuningSettings()}
            onUpdateImageTuning={updateImageTuning}
          />
        </div>

      </div>

      {/* Processing Notification (desktop only) */}
      {isProcessing && (
        <div className="hidden lg:block fixed top-20 right-4 z-50 max-w-sm">
          <motion.div
            initial={{ opacity: 0, x: 20 }}
            animate={{ opacity: 1, x: 0 }}
            exit={{ opacity: 0, x: 20 }}
            transition={{ duration: 0.2 }}
            className="bg-paper-50 border-2 border-ink shadow-plate p-4 flex items-center gap-3"
          >
            <div className="flex-1 min-w-0">
              <h4 className="font-sans text-sm font-semibold text-ink mb-0.5">
                Processing images
              </h4>
              <p className="font-mono text-[11px] text-ink-500">
                AI is working in the background…
              </p>
            </div>
            <div className="w-5 h-5 border-2 border-rubylith-500 border-t-transparent rounded-full animate-spin flex-shrink-0" />
          </motion.div>
        </div>
      )}

      {/* Mobile Bottom Tab Bar */}
      {isMobile && (
        <MobileBottomTabBar
          selectedTab={selectedMobileTab}
          onTabSelect={handleMobileTabSelect}
          onAddItem={handleMobileAddItem}
          showAddButton={['text', 'shape', 'logo', 'clone'].includes(selectedMobileTab)}
          addButtonText={`Add ${selectedMobileTab === 'text' ? 'Text' : selectedMobileTab === 'shape' ? 'Shape' : selectedMobileTab === 'logo' ? 'Logo' : 'Clone'}`}
          itemCount={
            selectedMobileTab === 'text' ? getCurrentTextElements().length :
            selectedMobileTab === 'shape' ? getCurrentShapeElements().length :
            selectedMobileTab === 'logo' ? getCurrentLogoElements().length :
            selectedMobileTab === 'clone' ? getCurrentCloneElements().length : 0
          }
        />
      )}

      {/* Mobile Item List */}
      {isMobile && ['text', 'shape', 'logo', 'clone'].includes(selectedMobileTab) && (
        <div className="fixed bottom-20 left-0 right-0 z-30 bg-paper-50 border-t-2 border-ink pb-safe">
          <MobileItemList
            items={
              selectedMobileTab === 'text' ? getCurrentTextElements() :
              selectedMobileTab === 'shape' ? getCurrentShapeElements() :
              selectedMobileTab === 'logo' ? getCurrentLogoElements() :
              selectedMobileTab === 'clone' ? getCurrentCloneElements() : []
            }
            onItemSelect={handleMobileItemSelect}
            onItemDelete={
              selectedMobileTab === 'text' ? deleteText :
              selectedMobileTab === 'shape' ? deleteShape :
              selectedMobileTab === 'logo' ? deleteLogo :
              selectedMobileTab === 'clone' ? deleteClone : null
            }
            itemType={selectedMobileTab}
            selectedItemId={
              selectedMobileTab === 'text' ? selectedTextId :
              selectedMobileTab === 'shape' ? selectedShapeId :
              selectedMobileTab === 'logo' ? selectedLogoId :
              selectedMobileTab === 'clone' ? selectedCloneId : null
            }
          />
        </div>
      )}

      {/* Mobile Text Edit Bottom Sheet */}
      {isMobile && selectedTextId && (
        <MobileTextEditBottomSheet
          selectedTextId={selectedTextId}
          textElement={getSelectedTextElement()}
          onUpdateText={updateText}
          onDeleteText={deleteText}
          onClose={handleCloseMobileBottomSheet}
          imageDimensions={imageDimensions}
        />
      )}

      {/* Mobile Shape Edit Bottom Sheet */}
      {isMobile && selectedShapeId && (
        <MobileShapeEditBottomSheet
          selectedShapeId={selectedShapeId}
          shapeElement={getSelectedShapeElement()}
          onUpdateShape={updateShape}
          onDeleteShape={deleteShape}
          onClose={handleCloseMobileBottomSheet}
          imageDimensions={imageDimensions}
        />
      )}

      {/* Mobile Logo Edit Bottom Sheet */}
      {isMobile && selectedLogoId && (
        <MobileLogoEditBottomSheet
          selectedLogoId={selectedLogoId}
          logoElement={getSelectedLogoElement()}
          onUpdateLogo={updateLogo}
          onDeleteLogo={deleteLogo}
          onClose={handleCloseMobileBottomSheet}
          imageDimensions={imageDimensions}
        />
      )}

      {/* Mobile Clone Edit Bottom Sheet */}
      {isMobile && selectedCloneId && (
        <MobileCloneEditBottomSheet
          selectedCloneId={selectedCloneId}
          cloneElement={getSelectedCloneElement()}
          onUpdateClone={updateClone}
          onDeleteClone={deleteClone}
          onClose={handleCloseMobileBottomSheet}
          imageDimensions={imageDimensions}
        />
      )}

      {/* Mobile Remove BG Bottom Sheet */}
      {isMobile && selectedMobileTab === 'removebg' && showMobileBottomSheet && (
        <MobileRemoveBGBottomSheet
          onRemoveBackground={handleRemoveBackground}
          onResetBackground={handleResetBackground}
          isProcessing={isProcessing}
          onClose={handleCloseMobileBottomSheet}
          hasProcessedImage={!!currentProcessedImage}
        />
      )}

      {/* Mobile Tune Bottom Sheet */}
      {isMobile && selectedMobileTab === 'tune' && showMobileBottomSheet && (
        <MobileTuneBottomSheet
          imageTuningSettings={getCurrentImageTuningSettings()}
          onUpdateTuningSettings={updateImageTuningSettings}
          onResetTuningSettings={resetImageTuningSettings}
          onClose={handleCloseMobileBottomSheet}
        />
      )}
    </div>
  )
}

export default EditorPage
