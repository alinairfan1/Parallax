import { useState, useEffect, useRef } from 'react'
import { motion } from 'framer-motion'

const ResponsiveImageGrid = ({ images = [], className = "", itemClassName = "rounded-2xl border border-white/10" }) => {
  const [columns, setColumns] = useState(3)
  const [columnHeights, setColumnHeights] = useState([])
  const [gridItems, setGridItems] = useState([])
  const containerRef = useRef(null)

  // Default images if none provided - using local images from public/images
  const defaultImages = [
    {
      id: 1,
      src: "/images/man-1.webp",
      aspectRatio: 0.643
    },
    {
      id: 2,
      src: "/images/911.webp",
      aspectRatio: 1.778
    },
    {
      id: 3,
      src: "/images/cake-1.webp",
      aspectRatio: 1.5
    },
    {
      id: 4,
      src: "/images/can2.webp",
      aspectRatio: 1.5
    },
    {
      id: 5,
      src: "/images/MAN-2.webp",
      aspectRatio: 0.643
    },
    {
      id: 6,
      src: "/images/DRIFT.webp",
      aspectRatio: 1.5
    },
    {
      id: 7,
      src: "/images/fin-2.webp",
      aspectRatio: 1.778
    },
    {
      id: 8,
      src: "/images/man-3.webp",
      aspectRatio: 0.667
    },
    {
      id: 9,
      src: "/images/FINAL-CAN.webp",
      aspectRatio: 1.5
    },
    {
      id: 10,
      src: "/images/puppies.webp",
      aspectRatio: 1.4
    },
    {
      id: 11,
      src: "/images/final-swan.webp",
      aspectRatio: 0.668
    }
  ]

  const displayImages = images.length > 0 ? images : defaultImages

  // Calculate responsive columns based on screen size - maximum 3 columns
  useEffect(() => {
    const calculateColumns = () => {
      if (!containerRef.current) return
      const containerWidth = containerRef.current.offsetWidth
      let newColumns = 3
      if (containerWidth < 640) {
        newColumns = 1
      } else if (containerWidth < 1024) {
        newColumns = 2
      } else {
        newColumns = 3
      }
      setColumns(newColumns)
    }

    calculateColumns()
    window.addEventListener('resize', calculateColumns)
    return () => window.removeEventListener('resize', calculateColumns)
  }, [])

  // Masonry layout with support for 2-column spanning items (gapless)
  useEffect(() => {
    if (columns === 0) return

    const containerWidth = containerRef.current?.offsetWidth || 1200
    const gap = 24
    const columnWidth = (containerWidth - (gap * (columns - 1))) / columns
    const MAX_ITEM_HEIGHT = 380

    const newColumnHeights = new Array(columns).fill(0)
    const newGridItems = []

    // Determine which items should span two columns (explicit via span=2)
    const items = displayImages.map((image) => ({
      ...image,
      aspectRatio: image.aspectRatio || 1.5,
      spans: columns >= 2 && image.span === 2 ? 2 : 1,
    }))

    // Queues for controlled interleaving to avoid holes when placing span=2 items
    const spansQueue = items.filter(it => it.spans === 2)
    const singlesQueue = items.filter(it => it.spans !== 2)

    const THRESHOLD = 16 // px tolerance to consider two adjacent columns level

    const findBestPair = () => {
      let best = { startCol: 0, diff: Infinity, maxHeight: Infinity }
      for (let startCol = 0; startCol <= columns - 2; startCol++) {
        const h1 = newColumnHeights[startCol]
        const h2 = newColumnHeights[startCol + 1]
        const diff = Math.abs(h1 - h2)
        const maxH = Math.max(h1, h2)
        if (diff < best.diff || (diff === best.diff && maxH < best.maxHeight)) {
          best = { startCol, diff, maxHeight: maxH }
        }
      }
      return best
    }

    const placeSingle = (img, index) => {
      const w = columnWidth
      const h = Math.min(w / img.aspectRatio, MAX_ITEM_HEIGHT)
      const shortestIndex = newColumnHeights.indexOf(Math.min(...newColumnHeights))
      const x = shortestIndex * (columnWidth + gap)
      const y = newColumnHeights[shortestIndex]
      newColumnHeights[shortestIndex] += h + gap
      newGridItems.push({
        ...img,
        index,
        column: shortestIndex,
        x,
        y,
        width: w,
        height: h,
        spans: 1,
        affectedColumns: [shortestIndex]
      })
    }

    const placeSpan = (img, index, pairStartCol) => {
      const w = (columnWidth * 2) + gap
      const h = Math.min(w / img.aspectRatio, MAX_ITEM_HEIGHT)
      const x = pairStartCol * (columnWidth + gap)
      const h1 = newColumnHeights[pairStartCol]
      const h2 = newColumnHeights[pairStartCol + 1]
      const y = Math.max(h1, h2) // align to higher column to avoid overlap
      const newH = y + h + gap
      newColumnHeights[pairStartCol] = newH
      newColumnHeights[pairStartCol + 1] = newH
      newGridItems.push({
        ...img,
        index,
        column: pairStartCol,
        x,
        y,
        width: w,
        height: h,
        spans: 2,
        affectedColumns: [pairStartCol, pairStartCol + 1]
      })
    }

    let idx = 0
    // Interleave: keep placing singles to level columns; place span only when adjacent pair is level enough
    while (spansQueue.length > 0 || singlesQueue.length > 0) {
      if (spansQueue.length > 0 && columns >= 2) {
        const { startCol, diff } = findBestPair()
        if (diff <= THRESHOLD) {
          // Good spot for a 2-col image
          placeSpan(spansQueue.shift(), idx++, startCol)
          continue
        }
      }

      if (singlesQueue.length > 0) {
        // Level columns by placing a single
        placeSingle(singlesQueue.shift(), idx++)
        continue
      }

      // No singles left; place spans even if not perfectly level (last resort)
      if (spansQueue.length > 0 && columns >= 2) {
        const { startCol } = findBestPair()
        placeSpan(spansQueue.shift(), idx++, startCol)
        continue
      }
      break
    }

    setColumnHeights(newColumnHeights)
    setGridItems(newGridItems)
  }, [columns, displayImages])

  return (
    <div ref={containerRef} className={`w-full ${className}`}>
      <div
        className="relative"
        style={{ height: columnHeights.length ? Math.max(...columnHeights) : 0 }}
      >
        {gridItems.map((item, index) => (
          <motion.div
            key={item.id}
            initial={{ opacity: 0, y: 30, scale: 0.95 }}
            animate={{ opacity: 1, y: 0, scale: 1 }}
            transition={{ duration: 0.7, delay: index * 0.06 }}
            className="absolute"
            style={{
              left: item.x,
              top: item.y,
              width: item.width,
              height: item.height
            }}
          >
            <div className={`relative w-full h-full overflow-hidden ${itemClassName}`}>
              <img
                src={item.src}
                alt={item.text || ''}
                className="w-full h-full object-cover"
                loading="lazy"
              />
            </div>
          </motion.div>
        ))}
      </div>
    </div>
  )
}

export default ResponsiveImageGrid
