import { useState, useEffect } from 'react'
import { motion, AnimatePresence } from 'framer-motion'
import { Award, Trophy, Star, Shield, Edit3, ShieldAlert, Sparkles } from 'lucide-react'
import { useAuth } from '../context/AuthContext'
import PageWrapper from '../components/PageWrapper'
import Footer from '../components/Footer'
import PageBuilder from '../components/PageBuilder'

export default function AchievementsPage() {
  const { isLoggedIn, userRole } = useAuth()
  const isAdmin = userRole === 'admin' || userRole === 'super_admin'

  const [layout, setLayout] = useState([])
  const [loading, setLoading] = useState(true)
  const [showBuilder, setShowBuilder] = useState(false)
  const [activeCategory, setActiveCategory] = useState('All')
  const [activeRecipient, setActiveRecipient] = useState('All')

  // Core Achievements Data
  const achievements = [
    { id: 1, title: 'Lorem Ipsum Honor I', description: 'Lorem ipsum dolor sit amet, consectetur adipiscing elit. Sed do eiusmod tempor incididunt ut labore et dolore magna aliqua.', category: 'Academics', recipient_type: 'student', recipient_name: 'Lorem Ipsum Student', date: 'Month DD, YYYY' },
    { id: 2, title: 'Lorem Ipsum Award II', description: 'Ut enim ad minim veniam, quis nostrud exercitation ullamco laboris nisi ut aliquip ex ea commodo consequat.', category: 'Professional', recipient_type: 'teacher', recipient_name: 'Lorem Ipsum Adviser', date: 'Month DD, YYYY' },
    { id: 3, title: 'Lorem Ipsum Award III', description: 'Duis aute irure dolor in reprehenderit in voluptate velit esse cillum dolore eu fugiat nulla pariatur.', category: 'Sports', recipient_type: 'student', recipient_name: 'Lorem Ipsum Student', date: 'Month DD, YYYY' },
    { id: 4, title: 'Lorem Ipsum Award IV', description: 'Excepteur sint occaecat cupidatat non proident, sunt in culpa qui officia deserunt mollit anim id est laborum.', category: 'Leadership', recipient_type: 'student', recipient_name: 'Lorem Ipsum Student', date: 'Month DD, YYYY' },
    { id: 5, title: 'Lorem Ipsum Award V', description: 'Sed ut perspiciatis unde omnis iste natus error sit voluptatem accusantium doloremque laudantium.', category: 'Professional', recipient_type: 'teacher', recipient_name: 'Lorem Ipsum Adviser', date: 'Month DD, YYYY' },
    { id: 6, title: 'Lorem Ipsum Award VI', description: 'Nemo enim ipsam voluptatem quia voluptas sit aspernatur aut odit aut fugit, sed quia consequuntur magni dolores.', category: 'Arts', recipient_type: 'student', recipient_name: 'Lorem Ipsum Student', date: 'Month DD, YYYY' }
  ]

  useEffect(() => {
    fetchLayout()
  }, [])

  const fetchLayout = async () => {
    setLoading(true)
    try {
      const res = await fetch('/api/layouts/achievements')
      if (res.ok) {
        const data = await res.json()
        setLayout(JSON.parse(data.layout_json))
      } else {
        throw new Error('Fallback to default layout')
      }
    } catch (err) {
      // Default Fallback Layout structure
      setLayout([
        { id: 'ach-hero', type: 'hero', title: 'RVFMHS Achievements', subtitle: 'Honoring the outstanding milestones, academic excellence, and sports victories of our students and faculty.', alignment: 'center', theme: 'dark' },
        { id: 'ach-gallery', type: 'gallery', title: 'Victors Roster & Records', showFilters: true }
      ])
    } finally {
      setLoading(false)
    }
  }

  const filteredAchievements = achievements.filter(ach => {
    const catMatch = activeCategory === 'All' || ach.category === activeCategory
    const recMatch = activeRecipient === 'All' || ach.recipient_type === activeRecipient
    return catMatch && recMatch
  })

  return (
    <PageWrapper>
      <div className="min-h-screen bg-surface flex flex-col justify-between pt-[60px]">
        
        {/* Admin Builder Toggle bar */}
        {isAdmin && (
          <div className="bg-dark/95 border-b border-primary-dk/30 py-3 px-6 flex justify-between items-center text-white relative z-40">
            <span className="text-xs font-mono font-semibold text-accent flex items-center gap-1.5 animate-pulse">
              <Shield className="h-4 w-4" /> SECURE PAGE DESIGN GATE
            </span>
            <button
              onClick={() => setShowBuilder(!showBuilder)}
              className="flex items-center gap-1.5 px-3 py-1.5 bg-accent/25 hover:bg-accent/40 border border-accent/40 text-accent font-display text-xs font-bold uppercase rounded-lg transition-all focus:outline-none cursor-pointer"
            >
              <Edit3 className="h-3.5 w-3.5" /> {showBuilder ? 'Close Page Builder' : 'Open Page Builder'}
            </button>
          </div>
        )}

        {/* Builder Panel Container */}
        <AnimatePresence>
          {showBuilder && isAdmin && (
            <motion.div
              initial={{ height: 0, opacity: 0 }}
              animate={{ height: 'auto', opacity: 1 }}
              exit={{ height: 0, opacity: 0 }}
              className="bg-dark border-b border-primary-dk/30 px-6 py-8 overflow-hidden z-30"
            >
              <div className="max-w-6xl mx-auto">
                <PageBuilder pageId="achievements" onSaveSuccess={(newLayout) => setLayout(newLayout)} />
              </div>
            </motion.div>
          )}
        </AnimatePresence>

        {/* Render Modular Page Layout blocks */}
        <div className="flex-1 w-full pb-10">
          {loading ? (
            <div className="flex flex-col items-center justify-center py-32 space-y-3">
              <div className="h-8 w-8 border-4 border-accent border-t-transparent rounded-full animate-spin" />
              <span className="text-muted text-sm font-body">Loading achievements layout...</span>
            </div>
          ) : (
            layout.map((block) => {
              
              // 1. HERO BLOCK RENDER
              if (block.type === 'hero') {
                return (
                  <section 
                    key={block.id}
                    className={`py-28 text-center relative overflow-hidden ${
                      block.theme === 'dark' 
                        ? 'bg-[radial-gradient(ellipse_at_top,_var(--tw-gradient-stops))] from-[#011A0E] via-[#050C07] to-[#000000] text-white border-b border-primary-dk/20' 
                        : 'bg-white text-dark border-b border-primary-dk/10'
                    }`}
                  >
                    <div className="absolute inset-0 bg-[radial-gradient(circle_at_bottom_left,rgba(26,107,60,0.1),transparent_60%)] pointer-events-none" />
                    <div className="max-w-4xl mx-auto px-6 relative z-10 space-y-4">
                      <h1 className="font-display text-4xl md:text-5xl lg:text-6xl uppercase tracking-widest leading-tight">
                        {block.title}
                      </h1>
                      {block.subtitle && (
                        <p className={`font-body text-sm md:text-base max-w-xl mx-auto leading-relaxed ${block.theme === 'dark' ? 'text-muted' : 'text-dark/70'}`}>
                          {block.subtitle}
                        </p>
                      )}
                    </div>
                  </section>
                )
              }

              // 2. SPOTLIGHT FEATURE BLOCK RENDER
              if (block.type === 'spotlight') {
                return (
                  <section key={block.id} className="max-w-6xl mx-auto px-6 py-12">
                    <div className="bg-gradient-to-r from-primary/10 to-accent/5 border border-primary/20 rounded-3xl p-8 md:p-12 relative overflow-hidden flex flex-col md:flex-row gap-8 items-center">
                      <div className="absolute top-0 right-0 p-3 bg-accent/20 border-b border-l border-primary/20 text-accent font-display text-[10px] uppercase font-bold rounded-bl-xl tracking-widest flex items-center gap-1">
                        <Sparkles className="h-3 w-3" /> Spotlight
                      </div>
                      
                      <div className="h-28 w-28 md:h-36 md:w-36 bg-white border-2 border-accent rounded-full flex items-center justify-center shadow-lg shrink-0">
                        <Trophy className="h-14 w-14 md:h-18 md:w-18 text-accent animate-pulse" />
                      </div>

                      <div className="space-y-3 text-center md:text-left">
                        <h2 className="font-display text-2xl text-primary-dk uppercase tracking-wider font-bold">
                          {block.title}
                        </h2>
                        {block.subtitle && (
                          <p className="font-body text-sm text-dark/80 italic leading-relaxed">
                            {block.subtitle}
                          </p>
                        )}
                        <p className="font-body text-xs text-muted">
                          Spotlight is configured modularly by the school registrar and administrators.
                        </p>
                      </div>
                    </div>
                  </section>
                )
              }

              // 3. GALLERY / LIST RENDER
              if (block.type === 'gallery') {
                return (
                  <section key={block.id} className="max-w-6xl mx-auto px-6 py-8">
                    <div className="text-center md:text-left mb-10 border-b border-primary/10 pb-5">
                      <h2 className="font-display text-2xl md:text-3xl text-dark uppercase tracking-wider font-bold">
                        {block.title || 'Hall of Fame'}
                      </h2>
                    </div>

                    {/* Filters */}
                    {block.showFilters && (
                      <div className="flex flex-col gap-4 md:flex-row justify-between mb-8">
                        {/* Recipient Filter */}
                        <div className="flex gap-2 justify-center">
                          {['All', 'student', 'teacher'].map(type => (
                            <button
                              key={type}
                              onClick={() => setActiveRecipient(type)}
                              className={`px-4 py-1.5 rounded-lg text-xs font-display font-bold uppercase border transition-all cursor-pointer ${
                                activeRecipient === type
                                  ? 'bg-primary text-white border-primary-dk shadow'
                                  : 'bg-white text-muted hover:text-dark border-primary-dk/15 hover:bg-primary/5'
                              }`}
                            >
                              {type === 'All' ? 'All Roles' : type + 's'}
                            </button>
                          ))}
                        </div>

                        {/* Category Filter */}
                        <div className="flex gap-2 flex-wrap justify-center">
                          {['All', 'Academics', 'Sports', 'Arts', 'Leadership', 'Professional'].map(cat => (
                            <button
                              key={cat}
                              onClick={() => setActiveCategory(cat)}
                              className={`px-3 py-1 rounded-full text-xs font-body transition-all border cursor-pointer ${
                                activeCategory === cat
                                  ? 'bg-accent border-accent text-dark font-semibold'
                                  : 'bg-white text-muted border-primary-dk/10 hover:bg-surface'
                              }`}
                            >
                              {cat}
                            </button>
                          ))}
                        </div>
                      </div>
                    )}

                    {/* Achievements Grid */}
                    {filteredAchievements.length === 0 ? (
                      <p className="text-center italic font-body text-muted py-14">
                        No records match the filter selections.
                      </p>
                    ) : (
                      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
                        <AnimatePresence mode="popLayout">
                          {filteredAchievements.map((ach) => (
                            <motion.div
                              key={ach.id}
                              layout
                              initial={{ opacity: 0, y: 15 }}
                              animate={{ opacity: 1, y: 0 }}
                              exit={{ opacity: 0, scale: 0.95 }}
                              className="bg-white rounded-2xl border border-primary-dk/5 p-6 hover:shadow-xl transition-all duration-300 flex flex-col justify-between group hover:border-accent"
                            >
                              <div className="space-y-3">
                                <div className="flex justify-between items-start">
                                  <span className="text-[10px] uppercase font-bold tracking-widest px-2 py-0.5 bg-primary/10 border border-primary/20 text-primary rounded-full font-display">
                                    {ach.category}
                                  </span>
                                  <span className="text-[10px] uppercase text-muted font-body font-semibold">
                                    {ach.date}
                                  </span>
                                </div>
                                <h3 className="font-display text-base text-dark uppercase tracking-wide group-hover:text-primary transition-colors font-bold">
                                  {ach.title}
                                </h3>
                                <p className="font-body text-xs text-muted leading-relaxed">
                                  {ach.description}
                                </p>
                              </div>

                              <div className="border-t border-surface pt-4 mt-5 flex items-center justify-between">
                                <span className="font-body text-xs text-dark/80 font-bold uppercase">
                                  {ach.recipient_name}
                                </span>
                                <span className="text-[10px] uppercase tracking-wider text-muted font-body">
                                  {ach.recipient_type === 'teacher' ? '👩‍🏫 Adviser' : '🎓 Student'}
                                </span>
                              </div>
                            </motion.div>
                          ))}
                        </AnimatePresence>
                      </div>
                    )}
                  </section>
                )
              }

              return null
            })
          )}
        </div>

      </div>
      <Footer />
    </PageWrapper>
  )
}
