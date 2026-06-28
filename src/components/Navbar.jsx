import { useState, useEffect } from 'react'
import { NavLink, Link, useLocation } from 'react-router-dom'
import { motion, AnimatePresence } from 'framer-motion'
import { Menu, X, User } from 'lucide-react'
import { useAuth } from '../context/AuthContext'
import AuthDrawer from './AuthDrawer'

export default function Navbar() {
  const [scrolled, setScrolled] = useState(false)
  const [isOpen, setIsOpen] = useState(false)
  const [isVisible, setIsVisible] = useState(true)
  const location = useLocation()
  const [isHovered, setIsHovered] = useState(false)
  const [lastScrollY, setLastScrollY] = useState(0)
  
  const { openDrawer, isLoggedIn } = useAuth()

  useEffect(() => {
    const handleScroll = () => {
      const currentScrollY = window.scrollY

      // Background color trigger
      setScrolled(currentScrollY > 60)

      // Scroll direction trigger (only adjust when scrolling significantly)
      if (currentScrollY < 60) {
        setIsVisible(true)
      } else if (Math.abs(currentScrollY - lastScrollY) > 4) {
        if (currentScrollY > lastScrollY) {
          setIsVisible(false)
        } else {
          setIsVisible(true)
        }
      }
      
      setLastScrollY(currentScrollY)
    }
    
    window.addEventListener('scroll', handleScroll, { passive: true })
    return () => window.removeEventListener('scroll', handleScroll)
  }, [lastScrollY])

  const navLinks = [
    { to: '/home', label: 'Home' },
    { to: '/home/find-section', label: 'Find Section' },
    { to: '/home/wall', label: 'School Wall' },
    { to: '/home/achievements', label: 'Achievements' },
    { to: '/home/leaders', label: 'Student Orgs' },
    { to: '/home/credits', label: 'Credits' },
    { to: '/home/more-features', label: 'More Features' }
  ]

  const shouldShowNavbar = isVisible || isHovered || isOpen;

  // Check if we are on a page that allows a transparent background at the top
  const isTransparentPage = ['/home', '/home/wall', '/home/more-features', '/home/credits'].includes(location.pathname);
  const showSolidBg = !isTransparentPage || scrolled;

  return (
    <>
      {/* Top-of-screen hover sensor (16px height) */}
      <div
        onMouseEnter={() => setIsHovered(true)}
        className="fixed top-0 left-0 w-full h-4 z-40 pointer-events-auto"
      />

      <motion.nav
        initial={{ y: -84 }}
        animate={{ y: shouldShowNavbar ? 0 : -84 }}
        transition={{ type: "spring", stiffness: 380, damping: 35, mass: 0.8 }}
        onMouseEnter={() => setIsHovered(true)}
        onMouseLeave={() => setIsHovered(false)}
        className={`fixed top-0 left-0 w-full z-50 ${
          showSolidBg ? 'bg-dark/95 backdrop-blur-md border-b border-primary-dk/20 shadow-lg' : 'bg-transparent'
        }`}
      >
      <div className="w-full px-6 py-4 flex items-center justify-between">
        <Link to="/home" className="flex items-center gap-3 focus:outline-none">
          <span className="font-display font-bold text-xl tracking-wider text-white">
            RVFMHS
          </span>
        </Link>

        {/* Desktop Navigation Links */}
        <div className="hidden md:flex items-center gap-8">
          {navLinks.map((link) => (
            <NavLink
              key={link.to}
              to={link.to}
              end={link.to === '/home'}
              className={({ isActive }) =>
                `font-body text-sm tracking-wide transition-all duration-200 hover:text-accent ${
                  isActive
                    ? 'text-accent font-semibold underline underline-offset-8 decoration-accent/60'
                    : 'text-white/80'
                }`
              }
            >
              {link.label}
            </NavLink>
          ))}

          {/* Secure Admin Gate Button */}
          <button
            onClick={openDrawer}
            className={`p-2 rounded-full border border-white/10 hover:border-accent/40 text-white/90 hover:text-accent transition-all duration-200 flex items-center gap-1.5 focus:outline-none cursor-pointer ${
              isLoggedIn ? 'bg-primary/20 border-primary-dk/30 text-accent' : 'bg-transparent'
            }`}
            title="Secure Portal access"
          >
            <User className="h-4.5 w-4.5" />
            {isLoggedIn && <span className="text-[10px] uppercase font-body font-bold text-accent px-1">Admin</span>}
          </button>
        </div>

        {/* Mobile Actions */}
        <div className="flex md:hidden items-center gap-4">
          <button
            onClick={openDrawer}
            className={`p-2 rounded-full border border-white/10 hover:border-accent/40 text-white/90 hover:text-accent transition-all duration-200 focus:outline-none cursor-pointer ${
              isLoggedIn ? 'bg-primary/20 border-primary-dk/30 text-accent' : 'bg-transparent'
            }`}
            aria-label="Secure Portal access"
          >
            <User className="h-4.5 w-4.5" />
          </button>

          <button
            onClick={() => setIsOpen(!isOpen)}
            className="text-white/90 hover:text-accent transition-colors duration-200 focus:outline-none"
            aria-label="Toggle navigation menu"
          >
            {isOpen ? <X className="h-6 w-6" /> : <Menu className="h-6 w-6" />}
          </button>
        </div>
      </div>

      {/* Mobile Menu Dropdown */}
      <AnimatePresence>
        {isOpen && (
          <motion.div
            initial={{ height: 0, opacity: 0 }}
            animate={{ height: 'auto', opacity: 1 }}
            exit={{ height: 0, opacity: 0 }}
            transition={{ duration: 0.3, ease: 'easeInOut' }}
            className="absolute top-full left-0 w-full bg-dark/95 backdrop-blur-lg border-b border-primary-dk/20 overflow-hidden md:hidden shadow-xl"
          >
            <div className="px-6 py-5 flex flex-col gap-4">
              {navLinks.map((link) => (
                <NavLink
                  key={link.to}
                  to={link.to}
                  end={link.to === '/home'}
                  onClick={() => setIsOpen(false)}
                  className={({ isActive }) =>
                    `font-body text-base tracking-wide py-2 border-b border-white/5 transition-all duration-200 ${
                      isActive ? 'text-accent font-semibold pl-2' : 'text-white/80 hover:text-accent'
                    }`
                  }
                >
                  {link.label}
                </NavLink>
              ))}
            </div>
          </motion.div>
        )}
      </AnimatePresence>
    </motion.nav>
    
    {/* Sliding Auth Drawer */}
    <AuthDrawer />
    </>
  )
}

