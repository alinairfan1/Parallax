import { useState } from 'react'
import { motion, AnimatePresence } from 'framer-motion'
import ResponsiveImageGrid from '../components/ResponsiveImageGrid'
import SEO from '../components/SEO'
import Footer from '../components/Footer'
import { ArrowLeftIcon, DocumentTextIcon, Bars3Icon } from '@heroicons/react/24/outline'
import { useNavigate } from 'react-router-dom'

const GalleryPage = () => {
  const [isMobileMenuOpen, setIsMobileMenuOpen] = useState(false)
  const navigate = useNavigate()

  const galleryImages = [
    // Mixed order for Pinterest-style layout using local images
    {
      id: 1,
      src: "/images/man-1.webp",
      aspectRatio: 0.643, // 9:14 portrait
      
    },
    {
      id: 2,
      src: "/images/911.webp",
      aspectRatio: 1.778, // 16:9 landscape
      span: 2
    },
    {
      id: 3,
      src: "/images/cake-1.webp",
      aspectRatio: 1.5, // 1600x1067 = 3:2 ratio
      
    },
    {
      id: 4,
      src: "/images/can2.webp",
      aspectRatio: 1.5, // 3:2 ratio
      
    },
    {
      id: 5,
      src: "/images/MAN-2.webp",
      aspectRatio: 0.643, // 9:14 portrait
      
    },
    {
      id: 6,
      src: "/images/DRIFT.webp",
      aspectRatio: 1.5, // 1600x1067 = 3:2 ratio
      
    },
    {
      id: 7,
      src: "/images/fin-2.webp",
      aspectRatio: 1.778, // 16:9 landscape
      span: 2
    },
    {
      id: 8,
      src: "/images/man-3.webp",
      aspectRatio: 0.667, // 1067x1600 = 2:3 portrait
      
    },
    {
      id: 9,
      src: "/images/FINAL-CAN.webp",
      aspectRatio: 1.5, // 3:2 ratio
      span: 2
    },
    {
      id: 10,
      src: "/images/puppies.webp",
      aspectRatio: 1.4, // 7:5 ratio
      
    },
    {
      id: 11,
      src: "/images/final-swan.webp",
      aspectRatio: 0.668, // 1068x1600 = 2:3 portrait
      
    },
    {
      id: 12,
      src: "/images/nature.webp",
      aspectRatio: 1.778, // 16:9 landscape
      
    },
  ]

  return (
    <div className="min-h-screen bg-gradient-to-br from-gray-900 via-gray-800 to-gray-900 relative overflow-hidden">
      <SEO
        title="Gallery – Parallax"
        description="Explore sample images created with Parallax's text-behind-object effect and modern editor."
      />
      {/* Background Effects */}
      <div className="absolute inset-0 bg-gradient-to-br from-purple-500/10 via-transparent to-primary-500/10"></div>
      <div className="absolute top-0 left-0 w-full h-full">
        <div className="absolute top-20 left-20 w-72 h-72 bg-purple-500/20 rounded-full blur-3xl animate-float"></div>
        <div className="absolute bottom-20 right-20 w-96 h-96 bg-primary-500/20 rounded-full blur-3xl animate-float" style={{ animationDelay: '2s' }}></div>
      </div>

      {/* Navigation */}
      <nav className="relative z-10 px-4 sm:px-6 py-4">
        <div className="max-w-7xl mx-auto flex items-center justify-between">
          {/* Logo and Brand */}
          <motion.button
            initial={{ opacity: 0, x: -20 }}
            animate={{ opacity: 1, x: 0 }}
            transition={{ duration: 0.5 }}
            className="flex items-center space-x-2 sm:space-x-3"
            onClick={() => navigate('/')}
            aria-label="Go to home"
          >
            <div className="w-8 h-8 sm:w-10 sm:h-10 bg-gradient-to-r from-purple-500 to-primary-500 rounded-xl flex items-center justify-center shadow-lg">
              <DocumentTextIcon className="w-5 h-5 sm:w-6 sm:h-6 text-white" />
            </div>
            <span className="text-xl sm:text-2xl font-bold text-white font-poppins tracking-tight">Parallax</span>
          </motion.button>
          
          {/* Desktop Navigation Links */}
          <motion.div
            initial={{ opacity: 0, x: 20 }}
            animate={{ opacity: 1, x: 0 }}
            transition={{ duration: 0.5, delay: 0.2 }}
            className="hidden md:flex items-center space-x-6 lg:space-x-8"
          >
            <button 
              onClick={() => navigate('/gallery')}
              className="text-white font-medium text-sm sm:text-base border-b-2 border-purple-500 pb-1"
            >
              Gallery
            </button>
            <button 
              onClick={() => navigate('/contact')}
              className="text-gray-300 hover:text-white transition-colors duration-300 font-medium text-sm sm:text-base"
            >
              Contact Us
            </button>
            <button 
              onClick={() => navigate('/about')}
              className="text-gray-300 hover:text-white transition-colors duration-300 font-medium text-sm sm:text-base"
            >
              About Us
            </button>
          </motion.div>

          {/* Mobile Menu Button */}
          <motion.button
            initial={{ opacity: 0, x: 20 }}
            animate={{ opacity: 1, x: 0 }}
            transition={{ duration: 0.5, delay: 0.2 }}
            onClick={() => setIsMobileMenuOpen(!isMobileMenuOpen)}
            className="md:hidden p-2 text-gray-300 hover:text-white transition-colors duration-300"
          >
            <Bars3Icon className="w-6 h-6" />
          </motion.button>
        </div>

        {/* Mobile Menu */}
        <AnimatePresence>
          {isMobileMenuOpen && (
            <motion.div
              initial={{ opacity: 0, height: 0 }}
              animate={{ opacity: 1, height: 'auto' }}
              exit={{ opacity: 0, height: 0 }}
              transition={{ duration: 0.3 }}
              className="md:hidden mt-4 bg-gray-800/50 backdrop-blur-lg rounded-xl border border-white/10 overflow-hidden"
            >
              <div className="px-6 py-4 space-y-4">
                <button 
                  onClick={() => {
                    navigate('/gallery')
                    setIsMobileMenuOpen(false)
                  }}
                  className="block w-full text-left text-white font-medium text-base py-2 border-b border-purple-500/30 pb-3"
                >
                  Gallery
                </button>
                <button 
                  onClick={() => {
                    navigate('/contact')
                    setIsMobileMenuOpen(false)
                  }}
                  className="block w-full text-left text-gray-300 hover:text-white transition-colors duration-300 font-medium text-base py-2"
                >
                  Contact Us
                </button>
                <button 
                  onClick={() => {
                    navigate('/about')
                    setIsMobileMenuOpen(false)
                  }}
                  className="block w-full text-left text-gray-300 hover:text-white transition-colors duration-300 font-medium text-base py-2"
                >
                  About Us
                </button>
              </div>
            </motion.div>
          )}
        </AnimatePresence>
      </nav>

      {/* Main Content */}
      <div className="relative z-10 px-4 sm:px-6 py-12 sm:py-16 lg:py-20">
        <div className="max-w-7xl mx-auto">
          {/* Header */}
          <motion.div
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.6 }}
            className="text-center space-y-4 mb-12 sm:mb-16"
          >
            <h1 className="text-3xl sm:text-4xl lg:text-5xl xl:text-6xl font-bold text-white font-poppins">
              Featured Gallery
            </h1>
            <p className="text-lg sm:text-xl text-gray-300 max-w-3xl mx-auto">
              Explore our collection of stunning images with text seamlessly integrated behind objects. 
              Each image showcases the power of our AI-powered design tool.
            </p>
          </motion.div>

          {/* Responsive Image Grid */}
          <motion.div
            initial={{ opacity: 0, y: 30 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.8, delay: 0.3 }}
          >
            <ResponsiveImageGrid images={galleryImages} />
          </motion.div>

          {/* Call to Action */}
          <motion.div
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.6, delay: 0.8 }}
            className="text-center mt-12 sm:mt-16 lg:mt-20"
          >
            <motion.button
              onClick={() => navigate('/editor')}
              whileHover={{ scale: 1.05 }}
              whileTap={{ scale: 0.95 }}
              className="btn-primary text-base sm:text-lg px-6 sm:px-8 py-3 sm:py-4 inline-flex items-center space-x-2"
            >
              <span>Create Your Own</span>
              <motion.div
                animate={{ x: [0, 5, 0] }}
                transition={{ duration: 1.5, repeat: Infinity }}
              >
                →
              </motion.div>
            </motion.button>
          </motion.div>
        </div>
      </div>
      <Footer />
    </div>
  )
}

export default GalleryPage
