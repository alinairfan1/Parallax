import { motion } from 'framer-motion'
import { ArrowLeftIcon, DocumentTextIcon, ShieldCheckIcon } from '@heroicons/react/24/outline'
import { useNavigate } from 'react-router-dom'
import SEO from '../components/SEO'

const PrivacyPolicyPage = () => {
  const navigate = useNavigate()

  return (
    <div className="min-h-screen bg-gradient-to-br from-gray-900 via-gray-800 to-gray-900">
      <SEO
        title="Privacy Policy – Parallax"
        description="Read the Parallax privacy policy to understand how we handle your information and processed images."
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
            <ShieldCheckIcon className="w-10 h-10 sm:w-12 sm:h-12 text-purple-400 mr-3 sm:mr-4" />
            <h1 className="text-3xl sm:text-4xl lg:text-5xl font-bold text-white bg-gradient-to-r from-purple-400 to-blue-400 bg-clip-text text-transparent">
              Privacy Policy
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
            <h2 className="text-xl sm:text-2xl font-bold text-white mb-3 sm:mb-4">1. Information We Collect</h2>
            <p className="text-sm sm:text-base text-gray-300 leading-relaxed">
              We collect information you provide directly to us, such as when you create an account, 
              upload images, or contact us for support. This may include your email address, name, 
              and any images you choose to process through our service.
            </p>
          </section>

          <section>
            <h2 className="text-2xl font-bold text-white mb-4">2. How We Use Your Information</h2>
            <p className="text-gray-300 leading-relaxed">
              We use the information we collect to provide, maintain, and improve our services, 
              process your images, communicate with you, and ensure the security of our platform. 
              Your images are processed locally and are not stored permanently on our servers.
            </p>
          </section>

          <section>
            <h2 className="text-2xl font-bold text-white mb-4">3. Information Sharing</h2>
            <p className="text-gray-300 leading-relaxed">
              We do not sell, trade, or otherwise transfer your personal information to third parties 
              without your consent, except as described in this policy. We may share information in 
              response to legal requests or to protect our rights and safety.
            </p>
          </section>

          <section>
            <h2 className="text-2xl font-bold text-white mb-4">4. Data Security</h2>
            <p className="text-gray-300 leading-relaxed">
              We implement appropriate security measures to protect your personal information against 
              unauthorized access, alteration, disclosure, or destruction. However, no method of 
              transmission over the internet is 100% secure.
            </p>
          </section>

          <section>
            <h2 className="text-2xl font-bold text-white mb-4">5. Your Rights</h2>
            <p className="text-gray-300 leading-relaxed">
              You have the right to access, update, or delete your personal information. You may also 
              opt out of certain communications from us. To exercise these rights, please contact us 
              using the information provided in our Contact Us page.
            </p>
          </section>

          <section>
            <h2 className="text-2xl font-bold text-white mb-4">6. Changes to This Policy</h2>
            <p className="text-gray-300 leading-relaxed">
              We may update this Privacy Policy from time to time. We will notify you of any changes 
              by posting the new Privacy Policy on this page and updating the "Last updated" date.
            </p>
          </section>

          <section>
            <h2 className="text-2xl font-bold text-white mb-4">7. Contact Us</h2>
            <p className="text-gray-300 leading-relaxed">
              If you have any questions about this Privacy Policy, please contact us at{' '}
              <a href="mailto:privacy@parallax.app" className="text-purple-400 hover:text-purple-300 transition-colors duration-300">
                privacy@parallax.app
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

export default PrivacyPolicyPage
