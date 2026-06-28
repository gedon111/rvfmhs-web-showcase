import { useState, useEffect } from 'react'
import { motion, AnimatePresence } from 'framer-motion'
import { Award, Users, Shield, Edit3, ArrowRight, UserCheck, Flame, BookOpen } from 'lucide-react'
import { useAuth } from '../context/AuthContext'
import PageWrapper from '../components/PageWrapper'
import Footer from '../components/Footer'
import PageBuilder from '../components/PageBuilder'

export default function StudentLeadersPage() {
  const { isLoggedIn, userRole } = useAuth()
  const isAdmin = userRole === 'admin' || userRole === 'super_admin'

  const [layout, setLayout] = useState([])
  const [loading, setLoading] = useState(true)
  const [showBuilder, setShowBuilder] = useState(false)
  const [selectedOrgId, setSelectedOrgId] = useState(null)

  // Core Student Orgs Data
  const organizations = [
    {
      id: 1,
      name: 'Lorem Ipsum Student Organization I',
      acronym: 'LISO I',
      description: 'Lorem ipsum dolor sit amet, consectetur adipiscing elit. Sed do eiusmod tempor incididunt ut labore et dolore magna aliqua. Ut enim ad minim veniam, quis nostrud exercitation ullamco laboris.',
      adviser: 'Lorem Ipsum Adviser',
      established: 2026,
      members: [
        { name: 'LOREM IPSUM OFFICER I', role: 'President', status: 'Active', contribution: 'Lorem ipsum dolor sit amet, consectetur adipiscing elit. Integer nec odio.' },
        { name: 'LOREM IPSUM OFFICER II', role: 'Vice President', status: 'Active', contribution: 'Sed cursus ante dapibus diam. Sed nisi. Nulla quis sem at nibh elementum imperdiet.' }
      ],
      achievements: [
        { title: 'Lorem Ipsum Achievement I', date: 'Month YYYY', desc: 'Duis aute irure dolor in reprehenderit in voluptate velit.' }
      ]
    },
    {
      id: 2,
      name: 'Lorem Ipsum Student Organization II',
      acronym: 'LISO II',
      description: 'Excepteur sint occaecat cupidatat non proident, sunt in culpa qui officia deserunt mollit anim id est laborum. Section data is currently pending allocation.',
      adviser: 'Lorem Ipsum Adviser',
      established: 2026,
      members: [
        { name: 'LOREM IPSUM OFFICER III', role: 'President', status: 'Active', contribution: 'Nemo enim ipsam voluptatem quia voluptas sit aspernatur aut odit aut fugit.' },
        { name: 'LOREM IPSUM OFFICER IV', role: 'Secretary', status: 'Active', contribution: 'Neque porro quisquam est, qui dolorem ipsum quia dolor sit amet.' }
      ],
      achievements: [
        { title: 'Lorem Ipsum Achievement II', date: 'Month YYYY', desc: 'Ut enim ad minima veniam, quis nostrum exercitationem ullam.' }
      ]
    }
  ]

  useEffect(() => {
    fetchLayout()
  }, [])

  const fetchLayout = async () => {
    setLoading(true)
    try {
      const res = await fetch('/api/layouts/student_leaders')
      if (res.ok) {
        const data = await res.json()
        setLayout(JSON.parse(data.layout_json))
      } else {
        throw new Error('Fallback')
      }
    } catch (err) {
      setLayout([
        { id: 'lead-hero', type: 'hero', title: 'Student Leadership Portal', subtitle: 'Discover our active student organizations, dynamic student leaders, and community participations.', alignment: 'center', theme: 'dark' },
        { id: 'lead-orgs', type: 'orgs_list', title: 'Active Student Organizations' }
      ])
    } finally {
      setLoading(false)
    }
  }

  const selectedOrg = organizations.find(o => o.id === selectedOrgId)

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
                <PageBuilder pageId="student_leaders" onSaveSuccess={(newLayout) => setLayout(newLayout)} />
              </div>
            </motion.div>
          )}
        </AnimatePresence>

        {/* Render Modular Page Layout blocks */}
        <div className="flex-1 w-full pb-16">
          {loading ? (
            <div className="flex flex-col items-center justify-center py-32 space-y-3">
              <div className="h-8 w-8 border-4 border-accent border-t-transparent rounded-full animate-spin" />
              <span className="text-muted text-sm font-body">Loading portal layout...</span>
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

              // 2. ORGS LIST BLOCK RENDER
              if (block.type === 'orgs_list') {
                return (
                  <section key={block.id} className="max-w-6xl mx-auto px-6 py-12">
                    <div className="text-center md:text-left mb-10 border-b border-primary/10 pb-5">
                      <h2 className="font-display text-2xl md:text-3xl text-dark uppercase tracking-wider font-bold">
                        {block.title || 'Student Organizations'}
                      </h2>
                    </div>

                    <div className="grid grid-cols-1 md:grid-cols-2 gap-8 items-start">
                      {/* Left: Orgs Roster List */}
                      <div className="space-y-4">
                        {organizations.map(org => (
                          <div
                            key={org.id}
                            onClick={() => setSelectedOrgId(org.id)}
                            className={`p-6 rounded-2xl border transition-all duration-200 cursor-pointer flex gap-5 items-center group ${
                              selectedOrgId === org.id
                                ? 'bg-gradient-to-r from-primary/10 to-accent/5 border-accent shadow-md'
                                : 'bg-white border-primary/10 hover:border-primary/25 hover:shadow-lg'
                            }`}
                          >
                            <div className={`h-12 w-12 rounded-xl flex items-center justify-center font-display font-bold uppercase text-lg ${
                              selectedOrgId === org.id ? 'bg-accent/20 text-accent border border-accent/30' : 'bg-primary/10 text-primary border border-primary/10'
                            }`}>
                              {org.acronym}
                            </div>
                            <div className="flex-1 space-y-0.5">
                              <h3 className="font-display font-bold text-sm md:text-base text-dark uppercase tracking-wider group-hover:text-primary transition-colors">
                                {org.name}
                              </h3>
                              <p className="font-body text-xs text-muted">
                                Adviser: {org.adviser} • Est. {org.established}
                              </p>
                            </div>
                            <ArrowRight className={`h-4.5 w-4.5 transition-transform ${selectedOrgId === org.id ? 'text-accent translate-x-1' : 'text-muted'}`} />
                          </div>
                        ))}
                      </div>

                      {/* Right: Expandable Details Section */}
                      <div className="bg-white rounded-3xl border border-primary-dk/5 shadow-xl p-6 md:p-8 min-h-[300px]">
                        {selectedOrg ? (
                          <div className="space-y-6">
                            <div>
                              <div className="flex items-center gap-2">
                                <span className="px-2 py-0.5 bg-accent/20 text-accent font-display text-[10px] uppercase font-bold border border-accent/20 rounded">
                                  {selectedOrg.acronym}
                                </span>
                                <span className="text-[10px] uppercase text-muted font-body">Est. {selectedOrg.established}</span>
                              </div>
                              <h3 className="font-display text-xl text-dark uppercase tracking-wider font-bold mt-2">
                                {selectedOrg.name}
                              </h3>
                              <p className="font-body text-xs text-muted leading-relaxed mt-2.5">
                                {selectedOrg.description}
                              </p>
                            </div>

                            {/* Org Achievements */}
                            {selectedOrg.achievements && (
                              <div className="border-t border-surface pt-4">
                                <h4 className="font-display text-xs text-primary font-bold uppercase tracking-wider mb-2.5 flex items-center gap-1.5">
                                  <Award className="h-4 w-4" /> Org Achievements
                                </h4>
                                {selectedOrg.achievements.map((ach, i) => (
                                  <div key={i} className="text-xs font-body text-dark/90 bg-surface/50 border border-primary-dk/5 rounded-xl p-3">
                                    <div className="font-bold">{ach.title}</div>
                                    <div className="text-[10px] text-muted mt-0.5">{ach.date} — {ach.desc}</div>
                                  </div>
                                ))}
                              </div>
                            )}

                            {/* Active Members & Participations */}
                            <div className="border-t border-surface pt-4">
                              <h4 className="font-display text-xs text-primary font-bold uppercase tracking-wider mb-2.5 flex items-center gap-1.5">
                                <Users className="h-4 w-4" /> Officers & Roster
                              </h4>
                              <div className="space-y-3 max-h-[220px] overflow-y-auto pr-1">
                                {selectedOrg.members.map((m, i) => (
                                  <div key={i} className="bg-surface/30 border border-primary-dk/5 rounded-xl p-3.5 space-y-1">
                                    <div className="flex justify-between items-center text-xs">
                                      <span className="font-bold text-dark font-body uppercase">{m.name}</span>
                                      <span className="text-[10px] px-2 py-0.5 rounded-full bg-primary/10 border border-primary/20 text-primary font-display font-bold uppercase">{m.role}</span>
                                    </div>
                                    <p className="text-[11px] font-body text-muted leading-relaxed">
                                      {m.contribution}
                                    </p>
                                    <div className="flex justify-between items-center text-[10px] font-mono text-muted pt-1">
                                      <span>Participation Status:</span>
                                      <span className="text-green-600 font-bold flex items-center gap-1">
                                        <Flame className="h-3.5 w-3.5 fill-current text-orange-500 animate-bounce" /> {m.status}
                                      </span>
                                    </div>
                                  </div>
                                ))}
                              </div>
                            </div>

                          </div>
                        ) : (
                          <div className="h-full flex flex-col items-center justify-center text-center p-6 select-none py-20">
                            <Users className="h-10 w-10 text-white/20 text-muted/30 mb-3" />
                            <p className="text-xs font-body text-muted max-w-[200px]">
                              Select a student organization from the list on the left to inspect its active leaders, member rosters, and achievements.
                            </p>
                          </div>
                        )}
                      </div>
                    </div>
                  </section>
                )
              }

              // 3. PARTICIPATION BLOCK
              if (block.type === 'participation_showcase') {
                return (
                  <section key={block.id} className="max-w-6xl mx-auto px-6 py-6">
                    <div className="bg-dark/95 border border-primary-dk/30 rounded-3xl p-8 relative overflow-hidden flex flex-col md:flex-row gap-8 items-center text-white">
                      <div className="absolute top-0 right-0 p-3 bg-primary/20 border-b border-l border-primary-dk/20 text-primary-light text-white font-display text-[10px] uppercase font-bold rounded-bl-xl tracking-widest flex items-center gap-1">
                        <Flame className="h-3 w-3 text-orange-400" /> Leader Spotlight
                      </div>
                      
                      <div className="h-28 w-28 md:h-36 md:w-36 bg-white/10 border-2 border-accent rounded-full flex items-center justify-center shadow-lg shrink-0">
                        <UserCheck className="h-14 w-14 md:h-18 md:w-18 text-accent animate-pulse" />
                      </div>

                      <div className="space-y-3 text-center md:text-left">
                        <h2 className="font-display text-2xl text-accent uppercase tracking-wider font-bold">
                          {block.title || 'Leadership Spotlights'}
                        </h2>
                        {block.subtitle && (
                          <p className="font-body text-sm text-white/80 italic leading-relaxed">
                            {block.subtitle}
                          </p>
                        )}
                        <p className="font-body text-xs text-white/50">
                          Configure leadership layouts in the builder to showcase SSLG campaigns or other achievements.
                        </p>
                      </div>
                    </div>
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
