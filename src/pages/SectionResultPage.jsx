import { useState, useEffect } from 'react'
import { useParams, useNavigate } from 'react-router-dom'
import { Users } from 'lucide-react'
import Footer from '../components/Footer'
import PageWrapper from '../components/PageWrapper'

export default function SectionResultPage() {
  const { sectionId } = useParams()
  const navigate = useNavigate()

  // Dynamic states
  const [section, setSection] = useState(null)
  const [students, setStudents] = useState([])
  const [loading, setLoading] = useState(true)
  const [error, setError] = useState(false)

  useEffect(() => {
    if (!sectionId) return
    setLoading(true)
    setError(false)
    
    // Fetch section details first
    fetch(`/api/sections/${sectionId}`)
      .then(res => {
        if (!res.ok) throw new Error('Section not found')
        return res.json()
      })
      .then(secData => {
        setSection(secData)
        // Fetch students roster in this section
        return fetch(`/api/sections/${sectionId}/students`)
      })
      .then(res => {
        if (!res) return // bypassed if section fetch failed
        if (!res.ok) throw new Error('Failed to retrieve students roster')
        return res.json()
      })
      .then(studentData => {
        if (studentData) {
          setStudents(studentData)
        }
      })
      .catch((err) => {
        console.warn('API lookup error:', err)
        setError(true)
      })
      .finally(() => {
        setLoading(false)
      })
  }, [sectionId])

  // Guard: Loading state
  if (loading) {
    return (
      <PageWrapper>
        <div className="min-h-screen bg-surface flex flex-col items-center justify-center pt-24 px-6 text-center">
          <p className="font-display text-2xl text-dark mb-4 animate-pulse">Loading class roster...</p>
          <div className="h-1 w-24 bg-primary/20 rounded overflow-hidden">
            <div className="h-full bg-primary animate-loading-bar" style={{ width: '40%' }}></div>
          </div>
        </div>
        <Footer />
      </PageWrapper>
    )
  }

  // Guard: Section not found or error
  if (error || !section) {
    return (
      <PageWrapper>
        <div className="min-h-screen bg-surface flex flex-col items-center justify-center pt-24 px-6 text-center">
          <p className="font-display text-2xl text-red-500 mb-6">Section placement details not found.</p>
          <button 
            onClick={() => navigate('/home/find-section')} 
            className="font-body text-primary hover:text-primary-dk font-semibold underline underline-offset-4 cursor-pointer"
          >
            &larr; Back to Search
          </button>
        </div>
        <Footer />
      </PageWrapper>
    )
  }

  return (
    <PageWrapper>
      <div className="min-h-screen bg-surface pt-32 pb-24 px-6">
        <div className="max-w-2xl mx-auto">

          {/* Back button */}
          <button
            onClick={() => navigate('/home/find-section')}
            className="flex items-center gap-2 font-body text-sm text-muted hover:text-primary mb-10 transition-colors focus:outline-none cursor-pointer"
          >
            &larr; Back to Search
          </button>

          {/* Result card */}
          <div className="bg-white rounded-2xl shadow-xl p-6 md:p-10 border border-primary/5">

            {/* Grade badge */}
            <span className="inline-block bg-primary text-white text-xs font-body font-semibold rounded-full px-3.5 py-1">
              Grade {section.grade}
            </span>

            {/* Section name */}
            <h1 className="font-display text-3xl md:text-4xl text-dark mt-4 mb-2">
              Grade {section.grade} — {section.name}
            </h1>

            {/* Gold accent divider */}
            <div className="h-0.5 w-16 bg-accent mb-8" />

            {/* Details */}
            <dl className="grid grid-cols-1 sm:grid-cols-2 gap-y-5 gap-x-8 font-body text-sm border-b border-surface pb-8">
              <div>
                <dt className="text-muted mb-1 text-xs uppercase tracking-wider font-semibold">Strand / Track</dt>
                <dd className="text-dark font-semibold text-base">{section.strand || '—'}</dd>
              </div>
              <div>
                <dt className="text-muted mb-1 text-xs uppercase tracking-wider font-semibold">Class Adviser</dt>
                <dd className="text-dark font-semibold text-base">{section.adviser}</dd>
              </div>
              <div>
                <dt className="text-muted mb-1 text-xs uppercase tracking-wider font-semibold">School Year</dt>
                <dd className="text-dark font-semibold text-base">S.Y. 2026–2027</dd>
              </div>
            </dl>

            {/* Roster display */}
            <div className="mt-8">
              <h2 className="font-display text-lg text-dark font-bold mb-4 flex items-center gap-2">
                <Users className="h-4.5 w-4.5 text-primary" />
                Students Roster
              </h2>
              
              {students.length === 0 ? (
                <p className="text-muted italic text-sm py-4">No students currently enrolled in this section.</p>
              ) : (
                <ol className="list-decimal list-inside font-body text-sm text-dark space-y-2.5">
                  {students.map((student, i) => (
                    <li key={student.id || i} className="text-muted hover:text-dark transition-colors duration-150 py-1 border-b border-surface last:border-0 flex justify-between items-center pr-2">
                      <span className="ml-2 font-medium text-dark uppercase">{student.name}</span>
                      <span className="text-[10px] uppercase font-body text-muted tracking-wider select-none">LRN: {student.lrn}</span>
                    </li>
                  ))}
                </ol>
              )}
            </div>

          </div>
        </div>
      </div>
      <Footer />
    </PageWrapper>
  )
}
