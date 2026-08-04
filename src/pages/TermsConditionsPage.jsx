import { motion } from 'framer-motion'
import { ArrowLeftIcon, DocumentTextIcon, DocumentIcon } from '@heroicons/react/24/outline'
import { useNavigate } from 'react-router-dom'
import SEO from '../components/SEO'

const TermsConditionsPage = () => {
  const navigate = useNavigate()

  return (
    <div className="min-h-screen bg-gradient-to-br from-gray-900 via-gray-800 to-gray-900">
      <SEO
        title="Terms & Conditions – Parallax"
        description="Review the Parallax terms and conditions for using our text-behind-image editor and related services."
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
          className="text-center mb-8 sm:mb-12"
        >
          <div className="flex items-center justify-center mb-4 sm:mb-6">
            <DocumentIcon className="w-10 h-10 sm:w-12 sm:h-12 text-blue-400 mr-3 sm:mr-4" />
            <h1 className="text-3xl sm:text-4xl lg:text-5xl font-bold text-white bg-gradient-to-r from-purple-400 to-blue-400 bg-clip-text text-transparent">
              Terms & Conditions
            </h1>
          </div>
          <p className="text-base sm:text-lg text-gray-300">
            Last updated: January 2025
          </p>
        </motion.div>
        
        <motion.div
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.6, delay: 0.2 }}
          className="bg-gray-800/50 backdrop-blur-xl rounded-2xl p-6 sm:p-8 border border-gray-700/50 space-y-6 sm:space-y-8"
        >
          <section>
            <h2 className="text-2xl font-bold text-white mb-4">1. Acceptance of Terms</h2>
            <p className="text-gray-300 leading-relaxed">
              By accessing and using Parallax, you accept and agree to be bound by the terms and 
              provision of this agreement. If you do not agree to abide by the above, please do not 
              use this service.
            </p>
          </section>

          <section>
            <h2 className="text-2xl font-bold text-white mb-4">2. Use License</h2>
            <p className="text-gray-300 leading-relaxed">
              Permission is granted to temporarily use Parallax for personal, non-commercial 
              transitory viewing only. This is the grant of a license, not a transfer of title, 
              and under this license you may not modify or copy the materials.
            </p>
          </section>

          <section>
            <h2 className="text-2xl font-bold text-white mb-4">3. User Responsibilities</h2>
            <p className="text-gray-300 leading-relaxed">
              You are responsible for ensuring that any content you upload does not violate any 
              third-party rights or applicable laws. You agree not to use the service for any 
              unlawful purpose or in any way that could damage, disable, or impair the service.
            </p>
          </section>

          <section>
            <h2 className="text-2xl font-bold text-white mb-4">4. Intellectual Property</h2>
            <p className="text-gray-300 leading-relaxed">
              The service and its original content, features, and functionality are and will remain 
              the exclusive property of Parallax and its licensors. The service is protected by 
              copyright, trademark, and other laws.
            </p>
          </section>

          <section>
            <h2 className="text-2xl font-bold text-white mb-4">5. Privacy Policy</h2>
            <p className="text-gray-300 leading-relaxed">
              Your privacy is important to us. Please review our Privacy Policy, which also governs 
              your use of the service, to understand our practices.
            </p>
          </section>

          <section>
            <h2 className="text-2xl font-bold text-white mb-4">6. Service Availability</h2>
            <p className="text-gray-300 leading-relaxed">
              We strive to provide continuous service availability, but we do not guarantee that the 
              service will be uninterrupted or error-free. We reserve the right to modify or 
              discontinue the service at any time.
            </p>
          </section>

          <section>
            <h2 className="text-2xl font-bold text-white mb-4">7. Limitation of Liability</h2>
            <p className="text-gray-300 leading-relaxed">
              In no event shall Parallax, nor its directors, employees, partners, agents, suppliers, 
              or affiliates, be liable for any indirect, incidental, special, consequential, or 
              punitive damages arising out of your use of the service.
            </p>
          </section>

          <section>
            <h2 className="text-2xl font-bold text-white mb-4">8. Changes to Terms</h2>
            <p className="text-gray-300 leading-relaxed">
              We reserve the right, at our sole discretion, to modify or replace these Terms at any 
              time. If a revision is material, we will try to provide at least 30 days notice prior 
              to any new terms taking effect.
            </p>
          </section>

          <section>
            <h2 className="text-2xl font-bold text-white mb-4">9. Contact Information</h2>
            <p className="text-gray-300 leading-relaxed">
              If you have any questions about these Terms & Conditions, please contact us at{' '}
              <a href="mailto:legal@parallax.app" className="text-blue-400 hover:text-blue-300 transition-colors duration-300">
                legal@parallax.app
              </a>
            </p>
          </section>
        </motion.div>

        <motion.div
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.6, delay: 0.4 }}
          className="mt-12 text-center"
        >
          <button
            onClick={() => navigate('/')}
            className="bg-gradient-to-r from-purple-600 to-blue-600 hover:from-purple-500 hover:to-blue-500 text-white font-semibold py-4 px-8 rounded-xl transition-all duration-300 transform hover:scale-105 hover:shadow-lg hover:shadow-purple-500/25"
          >
            Back to Parallax
          </button>
        </motion.div>
      </div>
    </div>
  )
}

export default TermsConditionsPage
