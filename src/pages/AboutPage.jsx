import { motion } from 'framer-motion'
import { ArrowLeftIcon, DocumentTextIcon } from '@heroicons/react/24/outline'
import { useNavigate } from 'react-router-dom'
import SEO from '../components/SEO'

const AboutPage = () => {
  const navigate = useNavigate()

  return (
    <div className="min-h-screen bg-gradient-to-br from-gray-900 via-gray-800 to-gray-900">
      <SEO
        title="About – Parallax"
        description="Learn about Parallax, our mission, and how we make professional text-behind-object effects simple for everyone."
      />
      {/* Navigation */}
      <nav className="bg-gray-900/90 backdrop-blur-xl px-6 py-4">
        <div className="max-w-7xl mx-auto flex items-center justify-between">
          <div className="flex items-center space-x-4">
            <button 
              onClick={() => navigate('/')}
              className="p-2 glass rounded-lg hover:bg-white/20 transition-colors duration-300"
            >
              <ArrowLeftIcon className="w-5 h-5 text-white" />
            </button>
            <button 
              onClick={() => navigate('/')}
              className="flex items-center space-x-3"
              aria-label="Go to home"
            >
              <div className="w-10 h-10 bg-gradient-to-r from-purple-500 to-primary-500 rounded-xl flex items-center justify-center shadow-lg">
                <DocumentTextIcon className="w-6 h-6 text-white" />
              </div>
              <span className="text-2xl font-bold text-white font-poppins tracking-tight">Parallax</span>
            </button>
          </div>
        </div>
      </nav>

      {/* Main Content */}
      <div className="max-w-4xl mx-auto px-4 sm:px-6 py-12 sm:py-16">
        <motion.div
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.6 }}
          className="text-center"
        >
          <h1 className="text-3xl sm:text-4xl lg:text-5xl font-bold text-white mb-6 sm:mb-8 bg-gradient-to-r from-purple-400 to-blue-400 bg-clip-text text-transparent">
            About Parallax
          </h1>
          
          <div className="space-y-6 sm:space-y-8 text-base sm:text-lg text-gray-300 leading-relaxed">
            <p>
              Parallax is a powerful yet simple tool designed to make text placement behind images effortless and intuitive. 
              Whether you're creating social media posts, marketing materials, or personal projects, our platform empowers 
              you to add beautifully positioned text that sits perfectly behind your subjects, creating stunning visual effects 
              that were once complex to achieve.
            </p>
            
            <p>
              We believe that great design should be accessible to everyone, regardless of technical expertise. That's why 
              we've built Parallax with simplicity at its core – no complicated software or steep learning curves. 
              Our user-friendly interface, combined with professional-quality results, ensures that both beginners and 
              experienced designers can create eye-catching visuals in minutes, not hours.
            </p>
            
            <p>
              Our mission is to democratize design by providing tools that are both powerful and approachable. 
              We're committed to continuously improving your experience, listening to your feedback, and evolving 
              our platform to meet your creative needs. Join thousands of users who have discovered how easy 
              it is to create professional-looking designs with Parallax.
            </p>
          </div>

          <motion.div
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.6, delay: 0.3 }}
            className="mt-8 sm:mt-12"
          >
            <button
              onClick={() => navigate('/')}
              className="bg-gradient-to-r from-purple-600 to-blue-600 hover:from-purple-500 hover:to-blue-500 text-white font-semibold py-3 sm:py-4 px-6 sm:px-8 rounded-xl transition-all duration-300 transform hover:scale-105 hover:shadow-lg hover:shadow-purple-500/25 text-sm sm:text-base"
            >
              Start Creating Now
            </button>
          </motion.div>
        </motion.div>
      </div>
    </div>
  )
}

export default AboutPage
