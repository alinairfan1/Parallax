import { useNavigate } from 'react-router-dom'
import ResponsiveImageGrid from './ResponsiveImageGrid'

const ShowcaseGallery = () => {
  const navigate = useNavigate()

  // Mixed order for masonry layout using real example exports from public/images
  const showcaseItems = [
    { id: 1, src: '/images/man-1.webp', aspectRatio: 0.643 },
    { id: 2, src: '/images/911.webp', aspectRatio: 1.778, span: 2 },
    { id: 3, src: '/images/cake-1.webp', aspectRatio: 1.5 },
    { id: 4, src: '/images/can2.webp', aspectRatio: 1.5 },
    { id: 5, src: '/images/MAN-2.webp', aspectRatio: 0.643 },
    { id: 6, src: '/images/DRIFT.webp', aspectRatio: 1.5 },
    { id: 7, src: '/images/fin-2.webp', aspectRatio: 1.778, span: 2 },
    { id: 8, src: '/images/man-3.webp', aspectRatio: 0.667 },
    { id: 9, src: '/images/FINAL-CAN.webp', aspectRatio: 1.5, span: 2 },
    { id: 10, src: '/images/puppies.webp', aspectRatio: 1.4 },
    { id: 11, src: '/images/final-swan.webp', aspectRatio: 0.668 },
    { id: 12, src: '/images/nature.webp', aspectRatio: 1.778 },
  ]

  return (
    <section className="relative px-4 sm:px-6 py-16 sm:py-24 bg-paper-100 border-y-2 border-ink">
      <div className="max-w-7xl mx-auto">
        <div className="flex flex-col sm:flex-row sm:items-end sm:justify-between gap-4 mb-10 sm:mb-14">
          <div>
            <span className="reg-tag text-rubylith-600">Contact sheet</span>
            <h2 className="mt-2 font-display text-3xl sm:text-4xl font-semibold text-ink tracking-tight">
              Made with Parallax
            </h2>
          </div>
          <p className="text-ink-500 max-w-sm">
            Real exports from the editor — the same mask-and-place mechanism, every time.
          </p>
        </div>

        <ResponsiveImageGrid
          images={showcaseItems}
          itemClassName="border-2 border-ink shadow-plate-sm"
        />

        <div className="text-center mt-14">
          <button
            onClick={() => navigate('/editor')}
            className="btn-stamp text-base px-8 py-4 group"
          >
            <span>Create your own</span>
            <span className="transition-transform duration-150 group-hover:translate-x-1">→</span>
          </button>
        </div>
      </div>
    </section>
  )
}

export default ShowcaseGallery
