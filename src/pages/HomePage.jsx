import { useState, useEffect, useRef } from 'react'
import { Link } from 'react-router-dom'
import { motion, AnimatePresence } from 'framer-motion'
import { Search, MessageSquare, Terminal, Calendar, ShieldCheck, ArrowRight, Sparkles, Check, Play, UserCheck, Heart, Send, Users, MapPin, Smile, Clock, ChevronLeft, ChevronRight } from 'lucide-react'
import Footer from '../components/Footer'
import PageWrapper from '../components/PageWrapper'

export default function HomePage() {
  const [activeFeature, setActiveFeature] = useState('directory')
  const [simQuery, setSimQuery] = useState('')
  const [selectedGrade, setSelectedGrade] = useState('All')
  
  // Billboard state
  const [billboardImages, setBillboardImages] = useState([])
  const [billboardIdx, setBillboardIdx] = useState(0)

  // Reusable function to fetch billboard images
  const fetchBillboardImages = () => {
    fetch('/api/billboard-images')
      .then(res => {
        if (!res.ok) throw new Error('API offline')
        return res.json()
      })
      .then(data => {
        setBillboardImages(data)
      })
      .catch(err => {
        console.warn('Failed to load billboard images from directory:', err)
        setBillboardImages([])
      })
  }

  // Periodic polling to keep the images list in sync in real-time
  useEffect(() => {
    fetchBillboardImages()
    const interval = setInterval(fetchBillboardImages, 10000)
    return () => clearInterval(interval)
  }, [])

  // Handle broken images gracefully (e.g. if renamed or deleted)
  const handleImageError = (failedFileName) => {
    console.warn(`Billboard image failed to load: ${failedFileName}. Recovering...`)
    // Remove from state immediately so slider skips it
    setBillboardImages(prev => prev.filter(img => img !== failedFileName))
    // Instantly poll backend to update the image list
    fetchBillboardImages()
  }

  // Auto advance billboard slides
  useEffect(() => {
    if (billboardImages.length <= 1) return
    const interval = setInterval(() => {
      setBillboardIdx(prev => (prev + 1) % billboardImages.length)
    }, 5000)
    return () => clearInterval(interval)
  }, [billboardImages])
  
  // Wall state
  const [likes, setLikes] = useState(24)
  const [comments, setComments] = useState([
    { author: 'Anonymous Student', content: 'We can do it! Best section ever! 🎉', created: '10m ago' }
  ])
  const [inputVal, setInputVal] = useState('')
  const [stickerTrayOpen, setStickerTrayOpen] = useState(false)
  
  // Calendar state
  const [activeDay, setActiveDay] = useState(18)
  
  // Admin state
  const [terminalLines, setTerminalLines] = useState([
    '[SYS] RVFMHS portal control dashboard loaded.',
    'rvfmhs-admin@root:~$ Click any operation above to simulate commands...'
  ])

  // Directory typing simulation
  useEffect(() => {
    if (activeFeature !== 'directory') return
    setSimQuery('')
    const target = 'Narra'
    let index = 0
    const interval = setInterval(() => {
      if (index < target.length) {
        const char = target[index]
        setSimQuery((prev) => prev + char)
        index++
      } else {
        clearInterval(interval)
      }
    }, 450)
    return () => clearInterval(interval)
  }, [activeFeature])

  return (
    <PageWrapper>
      <main className="bg-surface relative overflow-hidden w-full">
        
        {/* HERO SECTION */}
        <section className="min-h-screen bg-[radial-gradient(ellipse_at_top,_var(--tw-gradient-stops))] from-[#011A0E] via-[#0A2B19] to-[#000000] relative overflow-hidden flex items-center justify-center pt-20">
          
          {/* SVG diagonal grid background pattern at low opacity */}
          <svg className="absolute inset-0 w-full h-full opacity-[0.04]" xmlns="http://www.w3.org/2000/svg">
            <defs>
              <pattern id="grid" width="40" height="40" patternUnits="userSpaceOnUse" patternTransform="rotate(45)">
                <line x1="0" y1="0" x2="0" y2="40" stroke="#4ade80" strokeWidth="0.5"/>
              </pattern>
            </defs>
            <rect width="100%" height="100%" fill="url(#grid)" />
          </svg>

          {/* Ambient glow decoration — dynamic floating glassmorphism */}
          <motion.div
            animate={{
              x: [0, 30, -15, 0],
              y: [0, -40, 20, 0],
              scale: [1, 1.1, 0.95, 1]
            }}
            transition={{
              duration: 20,
              repeat: Infinity,
              ease: "easeInOut"
            }}
            className="absolute top-1/4 left-1/4 w-[32rem] h-[32rem] bg-primary/10 rounded-full blur-[110px] pointer-events-none"
          />
          <motion.div
            animate={{
              x: [0, -20, 30, 0],
              y: [0, 30, -30, 0],
              scale: [1, 0.95, 1.05, 1]
            }}
            transition={{
              duration: 24,
              repeat: Infinity,
              ease: "easeInOut"
            }}
            className="absolute bottom-1/4 right-1/4 w-[28rem] h-[28rem] bg-accent/5 rounded-full blur-[110px] pointer-events-none"
          />

          {/* Staggered hero content */}
          <motion.div
            className="relative z-10 flex flex-col items-center text-center px-6 max-w-5xl"
            variants={{
              hidden: { opacity: 0 },
              visible: {
                opacity: 1,
                transition: { staggerChildren: 0.2 }
              }
            }}
            initial="hidden"
            animate="visible"
          >
            {/* Crest — cropped to badge area (actual bbox: x:126.68→601.27, y:74.15→213.64 in viewBox 749.25×583.92)
                 translateX=-16.92% centers horizontally; translateY=-17.61% centers vertically (corrected from -12.70%) */}
            <motion.div
              className="w-[800px] max-w-[90vw] mb-10 mx-auto overflow-hidden"
              style={{ aspectRatio: '474.59 / 139.49' }}
              role="img"
              aria-label="RVFMHS Crest — Home of the Victors"
              variants={{
                hidden: { opacity: 0, scale: 0.8 },
                visible: { opacity: 1, scale: 1 }
              }}
              transition={{ duration: 0.6 }}
            >
              <img
                src="/homeofthevictors.svg"
                alt=""
                aria-hidden="true"
                style={{
                  width: '157.93%',
                  height: 'auto',
                  transform: 'translate(-13%, -17.61%)',
                  display: 'block',
                  pointerEvents: 'none'
                }}
              />
            </motion.div>

            {/* School name */}
            <motion.h1
              className="font-display text-4xl md:text-6xl text-white uppercase tracking-widest leading-tight mb-4 drop-shadow-[0_2px_12px_rgba(212,168,39,0.1)]"
              variants={{
                hidden: { opacity: 0, y: 30 },
                visible: { opacity: 1, y: 0 }
              }}
              transition={{ duration: 0.6 }}
            >
              Rodolfo V. Feliciano<br />Memorial High School
            </motion.h1>

            {/* Tagline */}
            <motion.p
              className="font-body italic text-xl text-accent mb-10"
              variants={{
                hidden: { opacity: 0, y: 20 },
                visible: { opacity: 1, y: 0 }
              }}
              transition={{ duration: 0.5 }}
            >
              Home of the Victors
            </motion.p>

            {/* CTA */}
            <motion.div
              variants={{
                hidden: { opacity: 0 },
                visible: { opacity: 1 }
              }}
              transition={{ duration: 0.4 }}
            >
              <Link
                to="/home/find-section"
                className="font-display uppercase tracking-wider bg-accent text-dark px-10 py-4 rounded-lg text-sm hover:bg-accent/80 transition-all duration-300 hover:scale-105 inline-block focus:outline-none focus:ring-2 focus:ring-accent/40 shadow-[0_0_15px_rgba(212,168,39,0.25)] hover:shadow-[0_0_25px_rgba(212,168,39,0.55)]"
              >
                Find Your Section &rarr;
              </Link>
            </motion.div>
          </motion.div>
        </section>

        {/* IMAGE BILLBOARD SECTION */}
        <section className="relative z-20 w-full bg-white border-t border-accent/20">
          <div className="max-w-6xl mx-auto px-6 pt-16 pb-8">
            <div className="text-center space-y-4 mb-10">
              <span className="font-display text-xs text-primary uppercase tracking-widest block font-bold">Campus Bulletins</span>
              <h2 className="font-display text-2xl md:text-4xl text-dark tracking-wider uppercase font-bold">
                Victors Billboard
              </h2>
              <div className="w-16 h-[2px] bg-accent mx-auto" />
            </div>

            <div className="relative w-fit max-w-full mx-auto bg-dark/95 border border-primary/20 rounded-3xl overflow-hidden shadow-2xl group/billboard select-none min-h-[300px] transition-all duration-300">
              {billboardImages.length === 0 ? (
                <div className="w-full aspect-[21/9] min-h-[300px] flex flex-col items-center justify-center text-center p-8 bg-[radial-gradient(ellipse_at_center,_var(--tw-gradient-stops))] from-[#0A2B19] via-[#05140C] to-[#000000] text-white relative">
                  <div className="absolute inset-0 bg-[radial-gradient(circle_at_bottom_left,rgba(212,168,39,0.1),transparent_50%)] pointer-events-none" />
                  <img
                    src="/homeofthevictors.svg"
                    alt="RVFMHS Badge"
                    className="h-20 md:h-28 w-auto opacity-70 mb-4 pointer-events-none"
                  />
                  <h3 className="font-display text-lg md:text-2xl text-accent uppercase tracking-widest">
                    Welcome to RVFMHS
                  </h3>
                  <p className="font-body text-xs md:text-sm text-white/50 max-w-md mt-2 leading-relaxed">
                    To display custom images here, simply drag your photo files (.png, .jpg, .jpeg, .webp, .svg) into the billboard folder inside the public assets directory.
                  </p>
                </div>
              ) : (
                <>
                  {/* Stabilizer image that naturally sets container size and aspect ratio */}
                  <img
                    src={`/billboard/${billboardImages[billboardIdx]}`}
                    alt=""
                    className="max-h-[70vh] w-auto max-w-full opacity-0 pointer-events-none block"
                    onError={() => handleImageError(billboardImages[billboardIdx])}
                  />
                  <AnimatePresence mode="wait">
                    <motion.div
                      key={billboardIdx}
                      initial={{ opacity: 0 }}
                      animate={{ opacity: 1 }}
                      exit={{ opacity: 0 }}
                      transition={{ duration: 0.5 }}
                      className="absolute inset-0 w-full h-full"
                    >
                      <img
                        src={`/billboard/${billboardImages[billboardIdx]}`}
                        alt={`Billboard slide ${billboardIdx + 1}`}
                        className="w-full h-full object-cover pointer-events-none"
                        onError={() => handleImageError(billboardImages[billboardIdx])}
                      />
                      <div className="absolute inset-0 bg-gradient-to-t from-black/85 via-black/35 to-transparent" />
                      <div className="absolute bottom-6 left-8 md:bottom-10 md:left-12 space-y-1 text-white">
                        <span className="text-[10px] font-display font-bold uppercase tracking-wider text-accent bg-primary-dk/80 border border-accent/20 px-2.5 py-0.5 rounded">
                          Slide {billboardIdx + 1} of {billboardImages.length}
                        </span>
                        <h4 className="font-display text-sm md:text-xl uppercase tracking-wider font-semibold drop-shadow mt-1.5">
                          {billboardImages[billboardIdx].substring(0, billboardImages[billboardIdx].lastIndexOf('.'))
                            .replace(/[_-]/g, ' ')
                            .toUpperCase()}
                        </h4>
                      </div>
                    </motion.div>
                  </AnimatePresence>

                  {billboardImages.length > 1 && (
                    <>
                      <button
                        onClick={() => setBillboardIdx(prev => (prev - 1 + billboardImages.length) % billboardImages.length)}
                        className="absolute left-4 top-1/2 -translate-y-1/2 p-2 rounded-full bg-black/40 hover:bg-primary border border-white/10 hover:border-accent/40 text-white/70 hover:text-white transition-all opacity-0 group-hover/billboard:opacity-100 focus:outline-none cursor-pointer"
                      >
                        <ChevronLeft className="h-5 w-5" />
                      </button>
                      <button
                        onClick={() => setBillboardIdx(prev => (prev + 1) % billboardImages.length)}
                        className="absolute right-4 top-1/2 -translate-y-1/2 p-2 rounded-full bg-black/40 hover:bg-primary border border-white/10 hover:border-accent/40 text-white/70 hover:text-white transition-all opacity-0 group-hover/billboard:opacity-100 focus:outline-none cursor-pointer"
                      >
                        <ChevronRight className="h-5 w-5" />
                      </button>
                    </>
                  )}

                  {billboardImages.length > 1 && (
                    <div className="absolute bottom-4 right-8 flex gap-1.5 z-30">
                      {billboardImages.map((_, i) => (
                        <button
                          key={i}
                          onClick={() => setBillboardIdx(i)}
                          className={`h-2 rounded-full transition-all cursor-pointer ${
                            billboardIdx === i ? 'w-6 bg-accent border border-accent' : 'w-2 bg-white/40 border border-transparent'
                          }`}
                        />
                      ))}
                    </div>
                  )}
                </>
              )}
            </div>
          </div>
        </section>

        {/* ABOUT & HISTORY SECTION (Cream Surface Background) */}
        <section className="relative z-20 py-24 px-6 md:px-12 bg-surface border-t border-accent/20">
          <div className="max-w-6xl mx-auto space-y-20">
            
            {/* Header */}
            <div className="text-center space-y-4">
              <h2 className="font-display text-3xl md:text-5xl text-dark tracking-widest uppercase">
                About & History
              </h2>
              <div className="w-24 h-[2px] bg-accent mx-auto" />
              <p className="font-body text-muted text-sm md:text-base max-w-2xl mx-auto">
                Placeholder content for school background, legacy, and academic pillars. Edit this section to add specific details later.
              </p>
            </div>

            {/* Split Grid: Legacy & Pillars */}
            <div className="grid grid-cols-1 lg:grid-cols-12 gap-12 items-start">
              
              {/* Left Column: Legacy History (7 cols) */}
              <div className="lg:col-span-7 space-y-6">
                <div className="border-l-4 border-accent pl-6 py-2">
                  <h3 className="font-display text-xl md:text-2xl text-primary-dk uppercase tracking-wider">
                    Our Legacy & Heritage
                  </h3>
                </div>
                <div className="font-body text-dark/95 text-base md:text-lg leading-relaxed space-y-6">
                  <p>
                    Lorem ipsum dolor sit amet, consectetur adipiscing elit. Ut elit tellus, luctus nec ullamcorper mattis, pulvinar dapibus leo. Proin elementum, lorem ac varius porttitor, diam felis convallis nisl, nec maximus lorem eros nec dolor.
                  </p>
                  <p>
                    Nullam quis rhoncus diam. Proin vel nisl ac massa elementum dictum eget vel ipsum. Suspendisse potenti. In pretium dolor vitae erat eleifend, vel interdum nisl dictum. Aliquam convallis nulla vitae rhoncus efficitur.
                  </p>
                  <p>
                    Curabitur eleifend arcu id finibus sodales. Cras scelerisque rhoncus dolor, ac aliquet ex tristique sit amet. Mauris tincidunt felis vitae nunc tincidunt vestibulum. Integer ultrices lacus sed leo tristique elementum.
                  </p>
                </div>
              </div>

              {/* Right Column: Mission & Vision Cards (5 cols) */}
              <div className="lg:col-span-5 flex flex-col gap-6">
                
                {/* Vision Card */}
                <div className="bg-white border border-primary/10 hover:border-accent rounded-xl p-8 transition-all duration-300 hover:scale-[1.02] shadow-md hover:shadow-lg group">
                  <h4 className="font-display text-lg text-primary uppercase tracking-wider mb-3 group-hover:text-primary-dk transition-colors duration-200">
                    Our Vision
                  </h4>
                  <p className="font-body text-dark/80 text-sm md:text-base leading-relaxed">
                    Lorem ipsum dolor sit amet, consectetur adipiscing elit. Sed do eiusmod tempor incididunt ut labore et dolore magna aliqua.
                  </p>
                </div>

                {/* Mission Card */}
                <div className="bg-white border border-primary/10 hover:border-accent rounded-xl p-8 transition-all duration-300 hover:scale-[1.02] shadow-md hover:shadow-lg group">
                  <h4 className="font-display text-lg text-primary uppercase tracking-wider mb-3 group-hover:text-primary-dk transition-colors duration-200">
                    Our Mission
                  </h4>
                  <p className="font-body text-dark/80 text-sm md:text-base leading-relaxed">
                    Ut enim ad minim veniam, quis nostrud exercitation ullamco laboris nisi ut aliquip ex ea commodo consequat.
                  </p>
                </div>

                {/* Values Badge */}
                <div className="bg-gradient-to-r from-primary/10 to-accent/5 border border-primary/20 rounded-xl p-8 text-center">
                  <span className="font-display text-xs text-primary uppercase tracking-widest block mb-2">Core Foundations</span>
                  <p className="font-display text-lg text-primary-dk font-semibold tracking-widest uppercase">
                    Resilience • Service • Integrity
                  </p>
                </div>

              </div>

            </div>
          </div>
        </section>

        {/* INTERACTIVE PORTAL FEATURES SHOWCASE SECTION */}
        <section className="relative z-20 py-24 px-5 bg-white border-t border-accent/20 border-b border-accent/20 text-dark w-full overflow-hidden">
          {/* Background Ambient Glows */}
          <div className="absolute top-1/2 left-1/2 -translate-x-1/2 -translate-y-1/2 w-[35rem] h-[35rem] bg-primary/[0.04] rounded-full blur-[120px] pointer-events-none" />
          <div className="absolute bottom-0 right-10 w-[20rem] h-[20rem] bg-accent/[0.03] rounded-full blur-[90px] pointer-events-none" />

          <div className="w-full max-w-[1550px] mx-auto">
            {/* Header */}
            <div className="text-center space-y-4 mb-20">
              <motion.div
                initial={{ opacity: 0, y: 15 }}
                whileInView={{ opacity: 1, y: 0 }}
                viewport={{ once: true }}
                className="inline-flex items-center gap-1.5 px-3 py-1 bg-accent/15 border border-accent/30 rounded-full text-xs uppercase tracking-widest text-accent font-bold"
              >
                <Sparkles className="h-3 w-3" />
                Portal Ecosystem Showcase
              </motion.div>
              <h2 className="font-display text-3xl md:text-5xl text-dark tracking-widest uppercase">
                Explore Portal Features
              </h2>
              <div className="w-24 h-[2px] bg-accent mx-auto" />
              <p className="font-body text-muted text-sm md:text-base max-w-2xl mx-auto leading-relaxed">
                Interact with our real-time simulator mockups below to explore the core functionalities built directly into the RVFMHS administrative portal.
              </p>
            </div>

            {/* Split Simulator Grid */}
            <div className="grid grid-cols-1 lg:grid-cols-12 gap-10 items-stretch">
              
              {/* Left Column: Feature Selection Cards */}
              <div className="lg:col-span-5 flex flex-col gap-6">
                {[
                  {
                    id: 'directory',
                    title: 'Student Directory',
                    subtitle: 'Student & Section Search',
                    desc: 'Search for active classes, adviser names, and access complete student rosters dynamically.',
                    icon: Search,
                    link: '/home/find-section'
                  },
                  {
                    id: 'wall',
                    title: 'The School Wall',
                    subtitle: 'Freedom & Campus Boards',
                    desc: 'An open campus communication wall. Includes announcements, anonymous confessions (Freedom Wall) with auto-expiry, comments, and a custom sticker creator tray.',
                    icon: MessageSquare,
                    link: '/home/wall'
                  },
                  {
                    id: 'calendar',
                    title: 'Event Calendar',
                    subtitle: 'Activity Planner',
                    desc: 'View parent-teacher assemblies, exam weeks, and holidays on an interactive calendar. Administrators can publish events with details directly.',
                    icon: Calendar,
                    link: '/home/wall'
                  },
                  {
                    id: 'admin',
                    title: 'Admin Console',
                    subtitle: 'System Control Panel',
                    desc: 'Secure control center for administrators to register staff, manage sections, edit student details, and monitor live system terminal logs.',
                    icon: Terminal,
                    link: '/home/admin'
                  }
                ].map((feat) => {
                  const IconComp = feat.icon
                  const isActive = activeFeature === feat.id

                  return (
                    <motion.div
                      key={feat.id}
                      onClick={() => setActiveFeature(feat.id)}
                      whileHover={{ x: 4, scale: 1.01 }}
                      className={`cursor-pointer rounded-2xl p-6 border transition-all duration-300 relative overflow-hidden group flex gap-5 items-start ${
                        isActive
                          ? 'bg-gradient-to-r from-primary/10 to-accent/5 border-accent shadow-md'
                          : 'bg-surface border-primary-dk/10 hover:bg-primary/[0.03] hover:border-primary-dk/20'
                      }`}
                    >
                      {/* Active Left Indicator Glow */}
                      {isActive && (
                        <div className="absolute top-0 left-0 w-1 h-full bg-accent" />
                      )}

                      {/* Icon Container */}
                      <div className={`p-3 rounded-xl border transition-all duration-300 ${
                        isActive
                          ? 'bg-accent/20 border-accent text-accent'
                          : 'bg-white border-primary-dk/10 text-primary group-hover:border-primary-dk/20'
                      }`}>
                        <IconComp className="h-6 w-6" />
                      </div>

                      {/* Content */}
                      <div className="flex-1 space-y-1">
                        <div className="flex justify-between items-center">
                          <h3 className="font-display font-bold text-sm md:text-base uppercase tracking-wider text-dark">
                            {feat.title}
                          </h3>
                          <span className="text-[10px] font-body text-accent/80 uppercase font-semibold">
                            {feat.subtitle}
                          </span>
                        </div>
                        <p className="font-body text-xs text-muted leading-relaxed">
                          {feat.desc}
                        </p>
                      </div>

                      {/* Action Arrow */}
                      <div className="self-center">
                        <ArrowRight className={`h-4.5 w-4.5 transition-transform duration-300 ${
                          isActive ? 'text-accent translate-x-1' : 'text-muted/45 group-hover:text-primary'
                        }`} />
                      </div>
                    </motion.div>
                  )
                })}
              </div>

              {/* Right Column: Dynamic Mockup Simulator Stage */}
              <div className="lg:col-span-7 bg-[#050C07] border border-primary-dk/30 rounded-3xl p-8 relative flex flex-col justify-between shadow-[0_10px_35px_rgba(0,0,0,0.4)] min-h-[460px] overflow-hidden">
                {/* Visual Glow Header inside Simulator */}
                <div className="absolute top-0 left-0 w-full h-[3px] bg-gradient-to-r from-primary via-accent to-primary" />
                
                {/* Simulator Header */}
                <div className="flex justify-between items-center border-b border-white/5 pb-4 mb-5 select-none">
                  <div className="flex items-center gap-2.5">
                    <div className="flex gap-1.5">
                      <span className="h-3 w-3 rounded-full bg-red-500/80 inline-block" />
                      <span className="h-3 w-3 rounded-full bg-amber-500/80 inline-block" />
                      <span className="h-3 w-3 rounded-full bg-green-500/80 inline-block" />
                    </div>
                    <span className="text-xs font-mono text-white/50 tracking-wider">PORTAL_SIMULATOR://{activeFeature.toUpperCase()}_STAGE</span>
                  </div>
                  <div className="flex items-center gap-1.5">
                    <span className="h-2 w-2 rounded-full bg-green-400 animate-pulse" />
                    <span className="text-[10px] font-mono text-green-400 uppercase tracking-widest font-semibold">Live System</span>
                  </div>
                </div>

                {/* Simulator Screen */}
                <div className="flex-1 flex flex-col justify-between">
                  <AnimatePresence mode="wait">
                    <motion.div
                      key={activeFeature}
                      initial={{ opacity: 0, scale: 0.98, y: 5 }}
                      animate={{ opacity: 1, scale: 1, y: 0 }}
                      exit={{ opacity: 0, scale: 0.98, y: -5 }}
                      transition={{ duration: 0.3 }}
                      className="w-full flex-1"
                    >
                      
                      {/* 1. DIRECTORY PREVIEW */}
                      {activeFeature === 'directory' && (
                        <div className="space-y-5">
                          <div className="flex items-center gap-3 bg-white/5 border border-white/10 rounded-xl p-3">
                            <Search className="h-4.5 w-4.5 text-white/55" />
                            <input
                              type="text"
                              readOnly
                              value={simQuery}
                              placeholder="Search sections, strands, advisers..."
                              className="bg-transparent text-sm text-white focus:outline-none w-full cursor-default font-body"
                            />
                            {simQuery && (
                              <span className="text-[10px] bg-accent/20 border border-accent/40 text-accent font-bold px-2 py-0.5 rounded uppercase select-none animate-pulse">
                                Searching
                              </span>
                            )}
                          </div>
                          
                          <div className="flex gap-2 flex-wrap">
                            {['All', 'Grade 7', 'Grade 8', 'Grade 9', 'Grade 10'].map((g) => (
                              <button
                                key={g}
                                onClick={() => setSelectedGrade(g)}
                                className={`px-3.5 py-1.5 rounded-lg text-xs font-semibold border transition-all cursor-pointer ${
                                  selectedGrade === g 
                                    ? 'bg-primary text-white border-primary-dk shadow' 
                                    : 'bg-white/5 text-white/70 border-white/10 hover:bg-white/10'
                                }`}
                              >
                                {g}
                              </button>
                            ))}
                          </div>

                          <div className="space-y-2.5 max-h-[220px] overflow-y-auto pr-1">
                            {[
                              { grade: 7, name: 'Sampaguita', adviser: 'Ma. Clara Santos', strand: '—' },
                              { grade: 7, name: 'Ilang-Ilang', adviser: 'Jose Reyes', strand: '—' },
                              { grade: 8, name: 'Narra', adviser: 'Ana Dela Cruz', strand: '—' },
                              { grade: 8, name: 'Molave', adviser: 'Ben Torres', strand: '—' },
                              { grade: 9, name: 'Acacia', adviser: 'Carmen Flores', strand: '—' },
                              { grade: 9, name: 'Banaba', adviser: 'Diego Ramos', strand: '—' },
                              { grade: 10, name: 'Mahogany', adviser: 'Elena Cruz', strand: '—' },
                              { grade: 10, name: 'Yakal', adviser: 'Felix Mendoza', strand: '—' }
                            ]
                              .filter((s) => {
                                const gradeMatch = selectedGrade === 'All' || s.grade === parseInt(selectedGrade.replace('Grade ', ''));
                                const queryMatch = !simQuery || s.strand.toLowerCase().includes(simQuery.toLowerCase()) || s.name.toLowerCase().includes(simQuery.toLowerCase()) || s.adviser.toLowerCase().includes(simQuery.toLowerCase());
                                return gradeMatch && queryMatch;
                              })
                              .map((s) => (
                                <div key={s.name} className="bg-white/5 border border-white/10 hover:border-accent/20 rounded-xl p-3 flex justify-between items-center transition-all duration-200">
                                  <div>
                                    <div className="font-display text-sm text-white font-semibold">Grade {s.grade} — {s.name}</div>
                                    <div className="text-xs text-white/50 font-body">Adviser: {s.adviser}</div>
                                  </div>
                                  <span className={`text-[10px] uppercase font-bold px-2 py-0.5 rounded ${s.strand !== '—' ? 'bg-primary/20 text-accent border border-primary/30' : 'bg-white/10 text-white/60'}`}>
                                    {s.strand === '—' ? 'JHS' : s.strand}
                                  </span>
                                </div>
                              ))}
                          </div>
                        </div>
                      )}

                      {/* 2. SCHOOL WALL PREVIEW */}
                      {activeFeature === 'wall' && (
                        <div className="space-y-4">
                          <div className="bg-[#0e1913] border border-primary-dk/30 rounded-xl p-4 space-y-3">
                            <div className="flex justify-between items-center text-xs">
                              <span className="text-accent font-semibold flex items-center gap-1">
                                <span className="h-1.5 w-1.5 rounded-full bg-red-400 inline-block animate-pulse" />
                                Confession #491 (Anonymous)
                              </span>
                              <span className="text-white/40 text-[10px] flex items-center gap-1">
                                <Clock className="h-3 w-3" /> 2h ago
                              </span>
                            </div>
                            <p className="text-white/95 font-body text-xs leading-relaxed">
                              "To the student who returned my lost scientific calculator in Room 501 yesterday, thank you so much! You saved my grade! 😭🙏"
                            </p>
                            <div className="flex gap-4 items-center border-t border-white/5 pt-2.5 text-xs text-white/50 select-none">
                              <button 
                                onClick={() => setLikes(likes + 1)}
                                className="flex items-center gap-1 hover:text-red-400 text-red-500/80 transition-colors cursor-pointer"
                              >
                                <Heart className="h-3.5 w-3.5 fill-current text-red-500" />
                                <span>{likes}</span>
                              </button>
                              <span className="flex items-center gap-1">
                                <MessageSquare className="h-3.5 w-3.5" />
                                <span>{comments.length}</span>
                              </span>
                            </div>
                          </div>

                          <div className="space-y-2 max-h-[120px] overflow-y-auto border-t border-white/5 pt-2.5 pr-1">
                            {comments.map((c, i) => (
                              <div key={i} className="text-xs bg-white/5 rounded-lg p-2 font-body text-white/90">
                                <div className="font-semibold text-[10px] text-accent/80 mb-0.5">{c.author}</div>
                                <div>{c.content}</div>
                              </div>
                            ))}
                          </div>

                          <form 
                            onSubmit={(e) => {
                              e.preventDefault();
                              if (!inputVal.trim()) return;
                              setComments([...comments, { author: 'You (Visitor)', content: inputVal, created: 'Just now' }]);
                              setInputVal('');
                            }}
                            className="flex items-center gap-2"
                          >
                            <div className="relative flex-1">
                              <input
                                type="text"
                                value={inputVal}
                                onChange={(e) => setInputVal(e.target.value)}
                                placeholder="Type a mock comment..."
                                className="w-full bg-white/5 border border-white/10 rounded-xl py-2 px-3 text-xs text-white placeholder-white/40 focus:outline-none focus:border-accent font-body"
                              />
                              <button 
                                type="button"
                                onClick={() => setStickerTrayOpen(!stickerTrayOpen)}
                                className="absolute right-2.5 top-1/2 -translate-y-1/2 text-white/40 hover:text-accent focus:outline-none cursor-pointer"
                              >
                                <Smile className="h-4 w-4" />
                              </button>
                            </div>
                            <button type="submit" className="bg-primary hover:bg-primary-dk text-white p-2 rounded-xl border border-primary-dk transition-colors cursor-pointer">
                              <Send className="h-3.5 w-3.5" />
                            </button>
                          </form>

                          {stickerTrayOpen && (
                            <div className="bg-[#121c16] border border-primary-dk/30 rounded-xl p-2 flex gap-2 flex-wrap items-center">
                              {['👍', '❤️', '🌟', '😭', '🔥', '🎓', '📚'].map(emoji => (
                                <button
                                  key={emoji}
                                  type="button"
                                  onClick={() => {
                                    setComments([...comments, { author: 'You (Visitor)', content: emoji, created: 'Just now' }]);
                                    setStickerTrayOpen(false);
                                  }}
                                  className="hover:scale-125 transition-transform text-sm p-1 focus:outline-none cursor-pointer"
                                >
                                  {emoji}
                                </button>
                              ))}
                            </div>
                          )}
                        </div>
                      )}

                      {/* 3. CALENDAR PREVIEW */}
                      {activeFeature === 'calendar' && (
                        <div className="space-y-4">
                          <div className="flex justify-between items-center text-xs font-display font-bold uppercase tracking-wider text-white/60 select-none">
                            <span>June 2026</span>
                            <span className="text-accent flex items-center gap-1">
                              <Calendar className="h-3.5 w-3.5" /> Victors Calendar
                            </span>
                          </div>
                          
                          <div className="grid grid-cols-7 gap-1 text-center text-[10px] text-white/40 font-semibold font-body">
                            {['S', 'M', 'T', 'W', 'T', 'F', 'S'].map((day, idx) => (
                              <div key={idx}>{day}</div>
                            ))}
                          </div>

                          <div className="grid grid-cols-7 gap-1 text-center font-body text-xs">
                            {Array.from({ length: 30 }, (_, i) => {
                              const dayNum = i + 1;
                              const hasEvent = dayNum === 12 || dayNum === 18 || dayNum === 25;
                              const isActive = activeDay === dayNum;
                              
                              return (
                                <button
                                  key={dayNum}
                                  type="button"
                                  onClick={() => {
                                    if (hasEvent) setActiveDay(dayNum);
                                  }}
                                  className={`h-8 w-8 mx-auto rounded-lg flex items-center justify-center relative font-semibold transition-all ${
                                    isActive 
                                      ? 'bg-accent text-dark font-bold scale-105 shadow-md' 
                                      : hasEvent
                                        ? 'bg-primary/20 text-primary border border-primary-dk/45 cursor-pointer hover:bg-primary/30'
                                        : 'text-white/60 hover:bg-white/5 cursor-default'
                                  }`}
                                >
                                  {dayNum}
                                  {hasEvent && !isActive && (
                                    <span className="absolute bottom-0.5 h-1 w-1 rounded-full bg-accent animate-ping" />
                                  )}
                                </button>
                              );
                            })}
                          </div>

                          <AnimatePresence mode="wait">
                            {activeDay && (
                              <motion.div
                                key={activeDay}
                                initial={{ opacity: 0, y: 5 }}
                                animate={{ opacity: 1, y: 0 }}
                                exit={{ opacity: 0, y: -5 }}
                                className="bg-white/5 border border-white/10 rounded-xl p-3 text-xs space-y-1"
                              >
                                <div className="flex justify-between items-center text-[10px] font-display font-bold uppercase text-accent">
                                  <span>{activeDay === 12 ? 'National Holiday' : activeDay === 18 ? 'School Meeting' : 'Exams Week'}</span>
                                  <span>June {activeDay}, 2026</span>
                                </div>
                                <h4 className="font-display font-bold text-white text-sm">
                                  {activeDay === 12 ? 'Independence Day' : activeDay === 18 ? 'PTA General Assembly' : 'Term Examinations'}
                                </h4>
                                <p className="text-white/65 leading-relaxed font-body">
                                  {activeDay === 12 
                                    ? 'No classes scheduled on all levels in observance of Independence Day.' 
                                    : activeDay === 18 
                                      ? 'PTA meeting at the gym. Agenda: exam schedules, grading guidelines, and student portal briefings.'
                                      : 'Prepare your permit and study well. Exam schedules are set between 7:30 AM to 12:30 NN.'}
                                </p>
                                <div className="flex justify-between text-[10px] text-white/40 pt-1 font-body">
                                  <span>Venue: {activeDay === 12 ? 'N/A' : activeDay === 18 ? 'Gymnasium' : 'Classrooms'}</span>
                                  <span>Time: {activeDay === 12 ? 'All Day' : activeDay === 18 ? '9:00 AM' : '7:30 AM'}</span>
                                </div>
                              </motion.div>
                            )}
                          </AnimatePresence>
                        </div>
                      )}

                      {/* 4. ADMIN PREVIEW */}
                      {activeFeature === 'admin' && (
                        <div className="space-y-4">
                          <div className="flex gap-2 justify-between flex-wrap">
                            {[
                              { label: 'Sync DB', type: 'sync' },
                              { label: 'Audit Security', type: 'audit' },
                              { label: 'Promote Staff', type: 'promote' }
                            ].map((btn) => (
                              <button
                                key={btn.label}
                                type="button"
                                onClick={() => {
                                  if (btn.type === 'sync') {
                                    setTerminalLines([
                                      '[SYS] Running database integrity checks...',
                                      '[SYS] Checking schemas for table "posts" -> OK',
                                      '[SYS] Checking schemas for table "events" -> OK',
                                      '[SYS] Found cached SQLite dev DB: 815KB.',
                                      '[MIGRATE] Running table auto-migrations...',
                                      '[SEED] Checked: 12 sections and 8 student profiles exist.',
                                      '[SYS] Database sync successful.'
                                    ]);
                                  } else if (btn.type === 'audit') {
                                    setTerminalLines([
                                      `[AUDIT] Timestamp ${new Date().toLocaleTimeString()} - Scanning auth logs...`,
                                      '[AUDIT] SUCCESS: verified role "super_admin" (admin@rvfmhs.edu.ph)',
                                      '[AUDIT] Security status -> 100% HEALTHY',
                                      '[SYS] Active connections: 4 staff administrators online.'
                                    ]);
                                  } else {
                                    setTerminalLines([
                                      '[ROLE] Processing user promotion request...',
                                      '[ROLE] Promoting email: librarian@rvfmhs.edu.ph',
                                      '[ROLE] Access Level Updated: "user" -> "admin"',
                                      '[SYS] Permissions updated.'
                                    ]);
                                  }
                                }}
                                className="flex-1 bg-white/5 hover:bg-white/10 border border-white/10 hover:border-accent/40 hover:text-accent text-[10px] uppercase font-bold py-1.5 px-2.5 rounded-lg transition-colors cursor-pointer text-white text-center focus:outline-none"
                              >
                                {btn.label}
                              </button>
                            ))}
                          </div>

                          <div className="bg-black/90 rounded-xl border border-primary-dk/40 p-4 min-h-[180px] font-mono text-[10.5px] leading-relaxed text-green-400 overflow-y-auto space-y-1 shadow-inner select-all">
                            {terminalLines.map((line, idx) => (
                              <div key={idx} className={line.startsWith('[SYS]') ? 'text-blue-400' : line.startsWith('[AUDIT]') ? 'text-amber-400 font-semibold' : line.startsWith('[ROLE]') ? 'text-purple-400' : 'text-green-400'}>
                                {line}
                              </div>
                            ))}
                            <div className="flex items-center gap-1.5 mt-1">
                              <span className="text-white/60">rvfmhs-admin@root:~$</span>
                              <span className="w-1.5 h-3 bg-green-400 animate-pulse" />
                            </div>
                          </div>
                        </div>
                      )}

                    </motion.div>
                  </AnimatePresence>
                </div>

                {/* Simulator Footer Launch Call-To-Action */}
                <div className="border-t border-white/5 pt-5 mt-5 flex justify-between items-center">
                  <span className="text-xs text-white/50 font-body">Ready to test in real life?</span>
                  <Link
                    to={
                      activeFeature === 'directory' ? '/home/find-section' :
                      activeFeature === 'wall' || activeFeature === 'calendar' ? '/home/wall' : '/home/admin'
                    }
                    className="flex items-center gap-2 px-5 py-2.5 bg-accent hover:bg-accent/80 text-dark font-display text-xs font-bold uppercase tracking-wider rounded-xl transition-all hover:scale-[1.02] shadow-[0_0_15px_rgba(212,168,39,0.2)] focus:outline-none"
                  >
                    Launch Component &rarr;
                  </Link>
                </div>
              </div>

            </div>
          </div>
        </section>

      </main>
      <Footer />
    </PageWrapper>
  )
}
