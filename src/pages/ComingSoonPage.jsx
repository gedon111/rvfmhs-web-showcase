import { Link } from 'react-router-dom'
import { motion } from 'framer-motion'
import Footer from '../components/Footer'
import PageWrapper from '../components/PageWrapper'

export default function ComingSoonPage() {
  return (
    <PageWrapper>
      <div className="min-h-screen bg-dark flex flex-col items-center justify-center px-6 text-center pt-20">
        <motion.div
          className="w-4 h-4 rounded-full bg-accent mb-10"
          animate={{ scale: [1, 1.6, 1], opacity: [1, 0.4, 1] }}
          transition={{ repeat: Infinity, duration: 2, ease: 'easeInOut' }}
        />
        <h1 className="font-display text-4xl md:text-5xl text-white uppercase tracking-widest mb-4">
          More Features
        </h1>
        <p className="font-body italic text-muted text-lg mb-10">
          We're building something great. Stay tuned.
        </p>
        <Link 
          to="/home" 
          className="font-body text-accent hover:text-accent/80 text-sm underline underline-offset-4 transition-colors"
        >
          &larr; Back to Home
        </Link>
      </div>
      <Footer />
    </PageWrapper>
  )
}
