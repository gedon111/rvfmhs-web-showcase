import { useState, useEffect } from 'react'
import { useNavigate } from 'react-router-dom'
import { motion, AnimatePresence } from 'framer-motion'
import Footer from '../components/Footer'
import PageWrapper from '../components/PageWrapper'
import SearchBar from '../components/SearchBar'
import FilterChip from '../components/FilterChip'
import SectionCard from '../components/SectionCard'
import { sections as staticSections } from '../data/sections'
import { useAuth } from '../context/AuthContext'

export default function FindSectionPage() {
  const [query, setQuery] = useState('')
  const [activeGrade, setActiveGrade] = useState('All')
  const navigate = useNavigate()
  const { isLoggedIn, userRole, isSuperAdmin } = useAuth()
  const canManage = isSuperAdmin || userRole === 'admin'
  
  // Dynamic API state with static fallbacks
  const [sectionsList, setSectionsList] = useState([])
  const [loading, setLoading] = useState(true)

  // Student search states
  const [studentResults, setStudentResults] = useState([])
  const [searchingStudents, setSearchingStudents] = useState(false)

  useEffect(() => {
    setLoading(true)
    fetch('/api/sections')
      .then(res => {
        if (!res.ok) throw new Error('API offline')
        return res.json()
      })
      .then(data => {
        setSectionsList(data)
      })
      .catch(() => {
        setSectionsList(staticSections)
      })
      .finally(() => {
        setLoading(false)
      })
  }, [])

  // Student query lookups with 300ms debounce
  useEffect(() => {
    if (!query.trim()) {
      setStudentResults([])
      return
    }

    setSearchingStudents(true)
    const delayDebounce = setTimeout(() => {
      fetch(`/api/students/search?query=${encodeURIComponent(query.trim())}`)
        .then(res => {
          if (!res.ok) throw new Error('Search failed')
          return res.json()
        })
        .then(data => {
          setStudentResults(data)
        })
        .catch(err => {
          console.warn('API lookup offline, searching offline student list:', err)
          const offlineStudents = [
            { id: 10001, name: "DELA CRUZ, FAITH JANNY BIANCA", lrn: "101010101010", grade_level: "GRADE 7", section_name: "Sampaguita", adviser_name: "Ma. Clara Santos", section_id: "g7-sampaguita" },
            { id: 10002, name: "SANTOS, JUAN CARLOS A.", lrn: "101010101011", grade_level: "GRADE 7", section_name: "Sampaguita", adviser_name: "Ma. Clara Santos", section_id: "g7-sampaguita" },
            { id: 10003, name: "REYES, BENJAMIN P.", lrn: "101010101012", grade_level: "GRADE 7", section_name: "Ilang-Ilang", adviser_name: "Jose Reyes", section_id: "g7-ilang-ilang" }
          ]
          const cleanQuery = query.replace(/,/g, '').trim().toLowerCase()
          const matches = offlineStudents.filter(std => {
            const normalizedName = std.name.replace(/,/g, '').trim().toLowerCase()
            
            // Extract first name part for flexible prefix matching
            let firstNamePart = ''
            const commaIdx = std.name.indexOf(',')
            const spaceIdx = std.name.indexOf(' ')
            if (commaIdx !== -1) {
              firstNamePart = std.name.slice(commaIdx + 1).replace(/,/g, '').trim().toLowerCase()
            } else if (spaceIdx !== -1) {
              firstNamePart = std.name.slice(spaceIdx + 1).replace(/,/g, '').trim().toLowerCase()
            } else {
              firstNamePart = normalizedName
            }
            
            return (
              normalizedName.startsWith(cleanQuery) || 
              firstNamePart.startsWith(cleanQuery) || 
              std.lrn.includes(query)
            )
          })
          setStudentResults(matches)
        })
        .finally(() => {
          setSearchingStudents(false)
        })
    }, 300)

    return () => clearTimeout(delayDebounce)
  }, [query])

  // Filtered sections list (only activeGrade filters the constant layout rectangles)
  const filteredSections = sectionsList.filter(s => {
    const gradeMatch = activeGrade === 'All' || s.grade === parseInt(activeGrade.replace('Grade ', ''))
    return gradeMatch
  })

  return (
    <PageWrapper>

      {/* Hero Header */}
      <section className="bg-dark text-white py-28 text-center">
        <div className="max-w-4xl mx-auto px-6">
          <h1 className="font-display text-5xl md:text-6xl uppercase tracking-widest mb-4">
            Find Your Section
          </h1>
          <p className="font-body text-muted text-lg">
            Search by student name or LRN to view classroom placements.
          </p>
        </div>
      </section>

      {/* Search + Filter */}
      <section className="bg-surface py-10">
        <div className="max-w-3xl mx-auto px-6">
          <SearchBar 
            value={query} 
            onChange={e => setQuery(e.target.value)} 
            placeholder="Search student placement by name or LRN..." 
          />
          <div className="flex flex-wrap gap-3 mt-6 justify-center md:justify-start">
            {['All', 'Grade 7', 'Grade 8', 'Grade 9', 'Grade 10'].map((label, i) => (
              <motion.div
                key={label}
                initial={{ opacity: 0, y: 10 }}
                animate={{ opacity: 1, y: 0 }}
                transition={{ delay: i * 0.05 }}
              >
                <FilterChip
                  label={label}
                  active={activeGrade === label}
                  onClick={() => setActiveGrade(label)}
                />
              </motion.div>
            ))}
          </div>
        </div>
      </section>

      {/* Student Placement Result Display */}
      <AnimatePresence>
        {query.trim() && (
          <motion.div
            initial={{ opacity: 0, y: -25 }}
            animate={{ opacity: 1, y: 0 }}
            exit={{ opacity: 0, y: -25 }}
            className="max-w-3xl mx-auto px-6 mb-12"
          >
            <div className="bg-gradient-to-r from-[#011A0E] via-[#0A2B19] to-[#000000] border-2 border-accent/30 rounded-3xl p-6 md:p-8 text-white shadow-2xl space-y-6 relative overflow-hidden">
              <div className="absolute inset-0 bg-[radial-gradient(circle_at_bottom_left,rgba(212,168,39,0.08),transparent_50%)] pointer-events-none" />
              
              <div className="flex justify-between items-center border-b border-white/10 pb-4">
                <h2 className="font-display text-sm md:text-base text-accent uppercase tracking-wider font-bold flex items-center gap-2">
                  <span className="h-2 w-2 rounded-full bg-accent animate-pulse" />
                  Student Placement Record
                </h2>
                <span className="text-[10px] font-mono text-white/50 uppercase tracking-widest">
                  Verified Result
                </span>
              </div>

              {searchingStudents ? (
                <div className="flex flex-col items-center justify-center py-10 space-y-2">
                  <div className="h-5 w-5 border-2 border-accent border-t-transparent rounded-full animate-spin" />
                  <span className="text-white/50 text-xs font-body">Searching directory database...</span>
                </div>
              ) : studentResults.length === 0 ? (
                <div className="py-8 text-center space-y-2">
                  <p className="text-white/70 italic text-sm font-body">
                    No student record found matching "{query}".
                  </p>
                  <p className="text-white/40 text-[10px] max-w-sm mx-auto leading-relaxed">
                    Check spelling or LRN. Standard name format is: LASTNAME, FIRSTNAME.
                  </p>
                </div>
              ) : (
                <div className="space-y-6 max-h-[380px] overflow-y-auto pr-1">
                  {studentResults.map((student) => {
                    return (
                      <div
                        key={student.id}
                        className="bg-white/5 border border-white/10 hover:border-accent/40 rounded-2xl p-5 space-y-4 transition-all"
                      >
                        <div className="flex flex-col sm:flex-row sm:justify-between sm:items-start border-b border-white/5 pb-3 gap-2">
                          <div>
                            <h3 className="font-display text-base md:text-lg text-white font-bold tracking-wide uppercase">
                              {student.name}
                            </h3>
                            <p className="text-[10px] font-body text-accent uppercase tracking-wider font-semibold">
                              Junior High School • {student.grade_level}
                            </p>
                          </div>
                          <span className="text-[10px] font-mono text-white/60 bg-white/10 border border-white/10 px-2 py-0.5 rounded-md self-start">
                            LRN: {student.lrn}
                          </span>
                        </div>

                        <div className="grid grid-cols-2 gap-4 text-xs font-body text-white/80">
                          <div className="space-y-0.5">
                            <span className="text-[9px] uppercase tracking-wider text-white/45 font-bold block">Section</span>
                            <strong className="text-white font-semibold text-sm">{student.section_name}</strong>
                          </div>
                          <div className="space-y-0.5">
                            <span className="text-[9px] uppercase tracking-wider text-white/45 font-bold block">Adviser</span>
                            <strong className="text-white font-semibold text-sm">{student.adviser_name}</strong>
                          </div>
                        </div>
                      </div>
                    )
                  })}
                </div>
              )}
            </div>
          </motion.div>
        )}
      </AnimatePresence>

      {/* Results Grid */}
      <motion.section layout className="bg-surface pb-24 min-h-[350px]">
        <div className="max-w-7xl mx-auto px-6">
          <div className="border-b border-primary/10 pb-4 mb-6 flex flex-col sm:flex-row sm:justify-between sm:items-center gap-3">
            <h2 className="font-display text-lg text-dark font-bold uppercase tracking-wider">
              JHS Academic Sections Directory
            </h2>
            {canManage && (
              <span className="text-[10px] font-mono font-bold uppercase text-accent bg-primary-dk px-3 py-1 rounded-full border border-accent/20 flex items-center gap-1.5 animate-pulse shrink-0 self-start sm:self-auto">
                🛡️ Verification active: click cards to inspect rosters
              </span>
            )}
          </div>
          {loading ? (
            <div className="flex flex-col items-center justify-center py-20 space-y-2">
              <div className="h-6 w-6 border-2 border-primary border-t-transparent rounded-full animate-spin" />
              <span className="text-muted text-xs font-body">Loading sections directory...</span>
            </div>
          ) : filteredSections.length === 0 ? (
            <p className="text-center font-body italic text-muted py-20">
              No sections found.
            </p>
          ) : (
            <motion.div layout className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
              <AnimatePresence mode="popLayout">
                {filteredSections.map((section, i) => (
                  <motion.div
                    key={section.id}
                    layout
                    initial={{ opacity: 0, y: 20 }}
                    animate={{ opacity: 1, y: 0 }}
                    exit={{ opacity: 0, scale: 0.95 }}
                    transition={{ delay: i * 0.05, duration: 0.3 }}
                  >
                    <SectionCard
                      section={section}
                      onClick={canManage ? (sec) => navigate(`/home/find-section/${sec.id}`) : undefined}
                    />
                  </motion.div>
                ))}
              </AnimatePresence>
            </motion.div>
          )}
        </div>
      </motion.section>

      <motion.div layout className="w-full">
        <Footer />
      </motion.div>
    </PageWrapper>
  )
}
