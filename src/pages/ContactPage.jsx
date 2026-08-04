import { motion } from 'framer-motion'
import { ArrowLeftIcon, DocumentTextIcon, EnvelopeIcon, ChatBubbleLeftRightIcon, HeartIcon } from '@heroicons/react/24/outline'
import { useNavigate } from 'react-router-dom'
import SEO from '../components/SEO'

const ContactPage = () => {
  const navigate = useNavigate()

  return (
    <div className="min-h-screen bg-gradient-to-br from-gray-900 via-gray-800 to-gray-900">
      <SEO
        title="Contact – Parallax"
        description="Get in touch with the Parallax team for support, feedback, or general inquiries."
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
            Get in Touch
          </h1>
          
          <div className="space-y-6 sm:space-y-8 text-base sm:text-lg text-gray-300 leading-relaxed mb-8 sm:mb-12">
            <p>
              We'd love to hear from you! Whether you have questions about using Parallax, 
              suggestions for new features, or just want to share your amazing creations with us, 
              we're here to help and listen.
            </p>
            
            <p>
              Your feedback is invaluable to us and helps shape the future of our platform. 
              Don't hesitate to reach out – we're a friendly team that genuinely cares about 
              making your design experience the best it can be.
            </p>
          </div>

          {/* Contact Cards */}
          <div className="grid sm:grid-cols-2 gap-6 sm:gap-8 mb-8 sm:mb-12">
            <motion.div
              initial={{ opacity: 0, y: 20 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ duration: 0.6, delay: 0.2 }}
              className="bg-gray-800/50 backdrop-blur-xl rounded-2xl p-6 sm:p-8 border border-gray-700/50 hover:border-purple-500/50 transition-all duration-300"
            >
              <EnvelopeIcon className="w-10 h-10 sm:w-12 sm:h-12 text-purple-400 mx-auto mb-4" />
              <h3 className="text-lg sm:text-xl font-semibold text-white mb-4">General Inquiries</h3>
              <p className="text-sm sm:text-base text-gray-400 mb-4">
                Questions about features, pricing, or how to get started? We're here to help!
              </p>
              <a 
                href="mailto:hello@parallax.app" 
                className="text-purple-400 hover:text-purple-300 transition-colors duration-300 font-medium text-sm sm:text-base"
              >
                hello@parallax.app
              </a>
            </motion.div>

            <motion.div
              initial={{ opacity: 0, y: 20 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ duration: 0.6, delay: 0.4 }}
              className="bg-gray-800/50 backdrop-blur-xl rounded-2xl p-6 sm:p-8 border border-gray-700/50 hover:border-blue-500/50 transition-all duration-300"
            >
              <ChatBubbleLeftRightIcon className="w-10 h-10 sm:w-12 sm:h-12 text-blue-400 mx-auto mb-4" />
              <h3 className="text-lg sm:text-xl font-semibold text-white mb-4">Support & Feedback</h3>
              <p className="text-sm sm:text-base text-gray-400 mb-4">
                Need technical help or want to share your thoughts? We're listening!
              </p>
              <a 
                href="mailto:support@parallax.app" 
                className="text-blue-400 hover:text-blue-300 transition-colors duration-300 font-medium text-sm sm:text-base"
              >
                support@parallax.app
              </a>
            </motion.div>
          </div>

          <motion.div
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.6, delay: 0.6 }}
            className="bg-gradient-to-r from-purple-500/10 to-blue-500/10 rounded-2xl p-8 border border-purple-500/20"
          >
            <HeartIcon className="w-8 h-8 text-purple-400 mx-auto mb-4" />
            <p className="text-gray-300 text-lg">
              Thank you for being part of the Parallax community. Your creativity inspires us every day!
            </p>
          </motion.div>

          <motion.div
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.6, delay: 0.8 }}
            className="mt-12"
          >
            <button
              onClick={() => navigate('/')}
              className="bg-gradient-to-r from-purple-600 to-blue-600 hover:from-purple-500 hover:to-blue-500 text-white font-semibold py-4 px-8 rounded-xl transition-all duration-300 transform hover:scale-105 hover:shadow-lg hover:shadow-purple-500/25"
            >
              Back to Parallax
            </button>
          </motion.div>
        </motion.div>
      </div>
    </div>
  )
}

export default ContactPage
