import { useState, useEffect, useRef } from 'react'
import { motion, AnimatePresence } from 'framer-motion'
import { ShieldAlert, Plus, Edit, Trash2, Database, Users, GraduationCap, ArrowRight, RefreshCw, KeyRound, MapPin, UserCheck, Calendar, Lock, Terminal, FileText, CheckCircle, XCircle, Copy, Check, Image } from 'lucide-react'
import { useAuth } from '../context/AuthContext'
import PageWrapper from '../components/PageWrapper'
import Footer from '../components/Footer'

export default function AdminPage() {
  const { isLoggedIn, userEmail, isSuperAdmin, openDrawer, refreshTrigger, triggerRefresh } = useAuth()
  const [activeTab, setActiveTab] = useState('sections') // 'sections' | 'students' | 'users'

  // User Management & System Logs States
  const [users, setUsers] = useState([])
  const [adminRequests, setAdminRequests] = useState([])
  const [deleteConfirmUser, setDeleteConfirmUser] = useState(null)
  
  // User Creation Fields
  const [userEmailField, setUserEmailField] = useState('')
  const [userPasswordField, setUserPasswordField] = useState('')
  const [userRoleField, setUserRoleField] = useState('admin')
  const [userVerifyField, setUserVerifyField] = useState(true)

  // Terminal & Logs States
  const [logConsoleActive, setLogConsoleActive] = useState('backend') // 'backend' | 'frontend'
  const [logsList, setLogsList] = useState([])
  const [logAutoScroll, setLogAutoScroll] = useState(true)
  const [copiedIndex, setCopiedIndex] = useState(null) // for copy clipboard feedback
  const [logConsoleLoading, setLogConsoleLoading] = useState(false)
  
  // Google Drive Folder Sync States
  const [syncFolderId, setSyncFolderId] = useState('1jJK8e0JvodBw2L2h5IEQUsTkaekYfJWs')
  const [syncLoading, setSyncLoading] = useState(false)
  const [syncLogs, setSyncLogs] = useState([])
  
  // Billboard Management States
  const [billboardImages, setBillboardImages] = useState([])
  const [isDragging, setIsDragging] = useState(false)
  const [uploadProgress, setUploadProgress] = useState(null)
  const fileInputRef = useRef(null)
  
  const terminalEndRef = useRef(null)

  // Fetch registered administrators (Super Admin only)
  const fetchUsers = () => {
    if (!isSuperAdmin) return
    fetch('/api/users', {
      headers: { 'x-admin-email': userEmail }
    })
      .then(res => res.json())
      .then(data => {
        if (Array.isArray(data)) {
          setUsers(data)
        }
      })
      .catch(() => setErrorMsg('Failed to load registered administrator accounts.'))
  }

  // Fetch admin access applications (Super Admin only)
  const fetchAdminRequests = () => {
    if (!isSuperAdmin) return
    fetch('/api/admin-requests', {
      headers: { 'x-admin-email': userEmail }
    })
      .then(res => res.json())
      .then(data => {
        if (Array.isArray(data)) {
          setAdminRequests(data)
        }
      })
      .catch(() => {})
  }

  const handleApproveRequest = async (requestId) => {
    setErrorMsg('')
    setSuccessMsg('')
    try {
      const res = await fetch(`/api/admin-requests/${requestId}`, {
        method: 'PUT',
        headers: {
          'Content-Type': 'application/json',
          'x-admin-email': userEmail
        },
        body: JSON.stringify({ status: 'approved' })
      })
      const data = await res.json()
      if (!res.ok) {
        throw new Error(data.detail || 'Failed to approve request.')
      }
      setSuccessMsg('Admin access request approved successfully!')
      fetchAdminRequests()
      fetchUsers()
      triggerRefresh()
    } catch (err) {
      setErrorMsg(err.message)
    }
  }

  const handleRejectRequest = async (requestId) => {
    setErrorMsg('')
    setSuccessMsg('')
    try {
      const res = await fetch(`/api/admin-requests/${requestId}`, {
        method: 'PUT',
        headers: {
          'Content-Type': 'application/json',
          'x-admin-email': userEmail
        },
        body: JSON.stringify({ status: 'rejected' })
      })
      const data = await res.json()
      if (!res.ok) {
        throw new Error(data.detail || 'Failed to reject request.')
      }
      setSuccessMsg('Admin access request rejected.')
      fetchAdminRequests()
      triggerRefresh()
    } catch (err) {
      setErrorMsg(err.message)
    }
  }

  // Fetch terminal logs (Super Admin only)
  const fetchLogs = () => {
    if (!isSuperAdmin) return
    setLogConsoleLoading(true)
    const endpoint = logConsoleActive === 'backend' ? '/api/logs/backend' : '/api/logs/frontend'
    fetch(endpoint, {
      headers: { 'x-admin-email': userEmail }
    })
      .then(res => res.json())
      .then(data => {
        if (data && Array.isArray(data.logs)) {
          setLogsList(data.logs)
        }
      })
      .catch(() => {})
      .finally(() => setLogConsoleLoading(false))
  }

  // Dynamic Data Lists
  // Fetch Google Sheets Sync Config
  const fetchSyncConfig = () => {
    if (!isSuperAdmin) return
    fetch('/api/sync/config', {
      headers: { 'x-admin-email': userEmail }
    })
      .then(res => res.json())
      .then(data => {
        if (data && data.folder_id) {
          setSyncFolderId(data.folder_id)
        }
      })
      .catch(() => {})
  }

  // Save Google Sheets Sync Config
  const handleSaveSyncConfig = async (e) => {
    e.preventDefault()
    setErrorMsg('')
    setSuccessMsg('')
    try {
      const res = await fetch('/api/sync/config', {
        method: 'PUT',
        headers: {
          'Content-Type': 'application/json',
          'x-admin-email': userEmail
        },
        body: JSON.stringify({ folder_id: syncFolderId })
      })
      const data = await res.json()
      if (!res.ok) throw new Error(data.detail || 'Failed to save sync configuration.')
      setSuccessMsg('Google Drive Folder ID updated successfully!')
      setTimeout(() => setSuccessMsg(''), 3000)
    } catch (err) {
      setErrorMsg(err.message)
    }
  }

  // Trigger Google Sheets Sync execution
  const handleTriggerSync = async () => {
    setErrorMsg('')
    setSuccessMsg('')
    setSyncLoading(true)
    setSyncLogs(prev => [
      `[${new Date().toLocaleTimeString()}] Initializing synchronization...`,
      `--> Reading target Google Drive folder ID: ${syncFolderId}`
    ])
    
    try {
      const res = await fetch('/api/sync/drive', {
        method: 'POST',
        headers: { 'x-admin-email': userEmail }
      })
      
      const data = await res.json()
      if (!res.ok) throw new Error(data.detail || 'Spreadsheet sync failed.')
      
      setSuccessMsg('Rosters sync complete! Database updated successfully.')
      setSyncLogs(prev => [
        ...prev,
        `[${new Date().toLocaleTimeString()}] SUCCESS: Database sync finished successfully!`,
        `--> Total Synced Sections: ${data.total_sections}`,
        `--> Total Synced Students: ${data.total_students}`,
        `----------------------------------------`,
        ...data.details.map(d => `[${d.section_id.toUpperCase()}] Synced ${d.students_count} students (Adviser: ${d.adviser})`)
      ])
      triggerRefresh()
      setTimeout(() => setSuccessMsg(''), 4000)
    } catch (err) {
      setErrorMsg(err.message)
      setSyncLogs(prev => [...prev, `[${new Date().toLocaleTimeString()}] ERROR: ${err.message}`])
    } finally {
      setSyncLoading(false)
    }
  }

  // Fetch Billboard active slides
  const fetchBillboardImages = () => {
    fetch('/api/billboard-images')
      .then(res => res.json())
      .then(data => {
        if (Array.isArray(data)) {
          setBillboardImages(data)
        }
      })
      .catch(() => {})
  }

  // Upload Billboard Image
  const uploadImage = async (file) => {
    setErrorMsg('')
    setSuccessMsg('')
    setUploadProgress({ name: file.name, percent: 10, status: 'Reading file...' })
    
    const reader = new FileReader()
    reader.onload = async () => {
      setUploadProgress({ name: file.name, percent: 50, status: 'Uploading...' })
      try {
        const res = await fetch('/api/billboard-images/upload', {
          method: 'POST',
          headers: {
            'Content-Type': 'application/json',
            'x-admin-email': userEmail
          },
          body: JSON.stringify({
            filename: file.name,
            image_data: reader.result
          })
        })
        const data = await res.json()
        if (!res.ok) throw new Error(data.detail || 'Upload failed')
        
        setUploadProgress({ name: file.name, percent: 100, status: 'Done!' })
        setSuccessMsg(`Image "${file.name}" uploaded successfully!`)
        fetchBillboardImages()
        setTimeout(() => {
          setUploadProgress(null)
          setSuccessMsg('')
        }, 3000)
      } catch (err) {
        setErrorMsg(err.message)
        setUploadProgress(null)
      }
    }
    reader.onerror = () => {
      setErrorMsg('Failed to read file.')
      setUploadProgress(null)
    }
    reader.readAsDataURL(file)
  }

  // Billboard drag & drop handlers
  const handleDragOver = (e) => {
    e.preventDefault()
    setIsDragging(true)
  }
  const handleDragLeave = () => {
    setIsDragging(false)
  }
  const handleDrop = (e) => {
    e.preventDefault()
    setIsDragging(false)
    const files = e.dataTransfer.files
    if (files && files.length > 0) {
      uploadImage(files[0])
    }
  }
  const handleFileSelect = (e) => {
    const files = e.target.files
    if (files && files.length > 0) {
      uploadImage(files[0])
    }
  }

  // Delete Billboard Image
  const handleDeleteBillboardImage = async (filename) => {
    setErrorMsg('')
    setSuccessMsg('')
    try {
      const res = await fetch(`/api/billboard-images/${filename}`, {
        method: 'DELETE',
        headers: {
          'x-admin-email': userEmail
        }
      })
      const data = await res.json()
      if (!res.ok) throw new Error(data.detail || 'Delete failed')
      
      setSuccessMsg(`Image deleted successfully!`)
      fetchBillboardImages()
      setTimeout(() => setSuccessMsg(''), 3000)
    } catch (err) {
      setErrorMsg(err.message)
    }
  }

  const [sections, setSections] = useState([])
  const [students, setStudents] = useState([])
  const [selectedSectionId, setSelectedSectionId] = useState('')
  const [loading, setLoading] = useState(false)
  const [errorMsg, setErrorMsg] = useState('')
  const [successMsg, setSuccessMsg] = useState('')

  // Section Form Fields
  const [sectionIdEdit, setSectionIdEdit] = useState(null) // null for create, slug string for edit
  const [secSlugId, setSecSlugId] = useState('')
  const [secGrade, setSecGrade] = useState('7')
  const [secName, setSecName] = useState('')
  const [secStrand, setSecStrand] = useState('—')
  const [secAdviser, setSecAdviser] = useState('')

  // Student Form Fields
  const [studName, setStudName] = useState('')
  const [studLrn, setStudLrn] = useState('')

  // Modals / Overlays
  const [deleteConfirmSec, setDeleteConfirmSec] = useState(null) // section object to delete
  const [deleteConfirmStud, setDeleteConfirmStud] = useState(null) // student object to delete

  // Fetch sections
  const fetchSections = () => {
    setLoading(true)
    fetch('/api/sections')
      .then(res => res.json())
      .then(data => {
        setSections(data)
        if (data.length > 0 && !selectedSectionId) {
          setSelectedSectionId(data[0].id)
        }
      })
      .catch(() => setErrorMsg('Failed to load sections from the database.'))
      .finally(() => setLoading(false))
  }

  // Fetch students under selected section
  const fetchStudents = (sectionId) => {
    if (!sectionId) return
    setLoading(true)
    fetch(`/api/sections/${sectionId}/students`)
      .then(res => res.json())
      .then(data => setStudents(data))
      .catch(() => setErrorMsg('Failed to load students.'))
      .finally(() => setLoading(false))
  }

  // Sync with Auth Context refresh trigger
  useEffect(() => {
    if (isLoggedIn) {
      fetchSections()
      fetchBillboardImages()
    }
  }, [isLoggedIn, refreshTrigger])

  useEffect(() => {
    if (isLoggedIn && activeTab === 'billboard') {
      fetchBillboardImages()
    }
  }, [isLoggedIn, activeTab, refreshTrigger])

  // Auto-generate Slug ID for new sections as they type name/select grade
  useEffect(() => {
    if (sectionIdEdit === null) {
      setSecSlugId(`g${secGrade}-${secName.toLowerCase().trim().replace(/\s+/g, '-')}`)
    }
  }, [secGrade, secName, sectionIdEdit])

  useEffect(() => {
    if (isLoggedIn && selectedSectionId) {
      fetchStudents(selectedSectionId)
    }
  }, [isLoggedIn, selectedSectionId, refreshTrigger])

  // Sync User list & Logging session (polling every 3.5s)
  useEffect(() => {
    if (isLoggedIn && isSuperAdmin && activeTab === 'users') {
      fetchUsers()
      fetchAdminRequests()
      fetchLogs()
      fetchSyncConfig()
      
      const interval = setInterval(() => {
        fetchLogs()
      }, 3500)
      return () => clearInterval(interval)
    }
  }, [isLoggedIn, isSuperAdmin, activeTab, logConsoleActive, refreshTrigger])

  // Auto-scroll logic for simulated terminal
  useEffect(() => {
    if (logAutoScroll && terminalEndRef.current) {
      terminalEndRef.current.scrollIntoView({ behavior: 'smooth' })
    }
  }, [logsList, logAutoScroll])

  // --- USER ADMINISTRATION MUTATIONS ---

  const handleUserCreate = async (e) => {
    e.preventDefault()
    setErrorMsg('')
    setSuccessMsg('')

    if (!userEmailField || !userPasswordField) {
      setErrorMsg('Email and password fields are required.')
      return
    }

    try {
      const res = await fetch('/api/users', {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
          'x-admin-email': userEmail
        },
        body: JSON.stringify({
          email: userEmailField,
          password: userPasswordField,
          role: userRoleField,
          is_verified: userVerifyField
        })
      })

      const data = await res.json()
      if (!res.ok) {
        throw new Error(data.detail || 'Failed to create new staff account.')
      }

      setSuccessMsg(`Account '${userEmailField}' created successfully!`)
      setUserEmailField('')
      setUserPasswordField('')
      triggerRefresh()
    } catch (err) {
      setErrorMsg(err.message)
    }
  }

  const handleToggleUserRole = async (targetUser) => {
    setErrorMsg('')
    setSuccessMsg('')
    const targetRole = targetUser.role === 'super_admin' ? 'admin' : 'super_admin'

    try {
      const res = await fetch(`/api/users/${targetUser.id}/role`, {
        method: 'PUT',
        headers: {
          'Content-Type': 'application/json',
          'x-admin-email': userEmail
        },
        body: JSON.stringify({ role: targetRole })
      })

      const data = await res.json()
      if (!res.ok) {
        throw new Error(data.detail || 'Failed to modify account privilege.')
      }

      setSuccessMsg(`Account '${targetUser.email}' promoted to ${targetRole.toUpperCase()}!`)
      triggerRefresh()
    } catch (err) {
      setErrorMsg(err.message)
    }
  }

  const handleToggleUserVerify = async (targetUser) => {
    setErrorMsg('')
    setSuccessMsg('')
    const nextStatus = !targetUser.is_verified

    try {
      const res = await fetch(`/api/users/${targetUser.id}/verify`, {
        method: 'PUT',
        headers: {
          'Content-Type': 'application/json',
          'x-admin-email': userEmail
        },
        body: JSON.stringify({ is_verified: nextStatus })
      })

      const data = await res.json()
      if (!res.ok) {
        throw new Error(data.detail || 'Failed to modify active status.')
      }

      setSuccessMsg(`Account '${targetUser.email}' ${nextStatus ? 'activated' : 'deactivated'} successfully!`)
      triggerRefresh()
    } catch (err) {
      setErrorMsg(err.message)
    }
  }

  const handleDeleteUserConfirm = async () => {
    if (!deleteConfirmUser) return
    setErrorMsg('')

    try {
      const res = await fetch(`/api/users/${deleteConfirmUser.id}`, {
        method: 'DELETE',
        headers: {
          'x-admin-email': userEmail
        }
      })

      const data = await res.json()
      if (!res.ok) {
        throw new Error(data.detail || 'Failed to delete user account.')
      }

      setSuccessMsg(`Account '${deleteConfirmUser.email}' deleted from database roster!`)
      setDeleteConfirmUser(null)
      triggerRefresh()
    } catch (err) {
      setErrorMsg(err.message)
    }
  }

  // Clipboard copy handler for CLI Guide
  const handleCopyCommand = (cmdText, index) => {
    navigator.clipboard.writeText(cmdText)
    setCopiedIndex(index)
    setTimeout(() => {
      setCopiedIndex(null)
    }, 1500)
  }

  // --- SECTIONS SUBMISSIONS ---

  const handleSectionSubmit = async (e) => {
    e.preventDefault()
    setErrorMsg('')
    setSuccessMsg('')

    if (!isSuperAdmin) {
      setErrorMsg('Permission Denied: Creating sections requires Super Admin privileges.')
      return
    }

    if (!secName || !secAdviser || !secSlugId) {
      setErrorMsg('All fields are required.')
      return
    }

    const payload = {
      id: secSlugId.toLowerCase().trim().replace(/\s+/g, '-'),
      grade: parseInt(secGrade),
      name: secName,
      strand: secGrade >= 11 ? secStrand : '—',
      adviser: secAdviser
    }

    try {
      const url = sectionIdEdit ? `/api/sections/${sectionIdEdit}` : '/api/sections'
      const method = sectionIdEdit ? 'PUT' : 'POST'

      const res = await fetch(url, {
        method: method,
        headers: { 
          'Content-Type': 'application/json',
          'x-admin-email': userEmail
        },
        body: JSON.stringify(payload)
      })

      const data = await res.json()
      if (!res.ok) {
        throw new Error(data.detail || 'Failed to save section.')
      }

      setSuccessMsg(sectionIdEdit ? 'Section updated successfully!' : 'Section created successfully!')
      resetSectionForm()
      triggerRefresh()
    } catch (err) {
      setErrorMsg(err.message)
    }
  }

  const handleEditSectionClick = (sec) => {
    if (!isSuperAdmin) return
    setSectionIdEdit(sec.id)
    setSecSlugId(sec.id)
    setSecGrade(String(sec.grade))
    setSecName(sec.name)
    setSecStrand(sec.strand)
    setSecAdviser(sec.adviser)
    window.scrollTo({ top: 320, behavior: 'smooth' })
  }

  const handleDeleteSectionConfirm = async () => {
    if (!deleteConfirmSec) return
    setErrorMsg('')
    
    try {
      const res = await fetch(`/api/sections/${deleteConfirmSec.id}`, {
        method: 'DELETE',
        headers: {
          'x-admin-email': userEmail
        }
      })

      const data = await res.json()
      if (!res.ok) {
        throw new Error(data.detail || 'Failed to delete section.')
      }

      setSuccessMsg(`Section ${deleteConfirmSec.name} deleted!`)
      setDeleteConfirmSec(null)
      if (selectedSectionId === deleteConfirmSec.id) {
        setSelectedSectionId('')
      }
      triggerRefresh()
    } catch (err) {
      setErrorMsg(err.message)
    }
  }

  const resetSectionForm = () => {
    setSectionIdEdit(null)
    setSecSlugId('')
    setSecGrade('7')
    setSecName('')
    setSecStrand('—')
    setSecAdviser('')
  }

  // --- STUDENTS SUBMISSIONS ---

  const handleStudentSubmit = async (e) => {
    e.preventDefault()
    setErrorMsg('')
    setSuccessMsg('')

    if (!selectedSectionId) {
      setErrorMsg('Please select or create a section first.')
      return
    }

    if (!studName || !studLrn) {
      setErrorMsg('All student fields are required.')
      return
    }

    if (studLrn.length !== 12 || isNaN(studLrn)) {
      setErrorMsg('LRN must be a valid 12-digit number.')
      return
    }

    const activeSec = sections.find(s => s.id === selectedSectionId)
    if (!activeSec) return

    const payload = {
      name: studName.toUpperCase(),
      lrn: studLrn,
      grade_level: `GRADE ${activeSec.grade}`,
      section_name: activeSec.name,
      adviser_name: activeSec.adviser,
      section_id: activeSec.id
    }

    try {
      const res = await fetch('/api/students', {
        method: 'POST',
        headers: { 
          'Content-Type': 'application/json',
          'x-admin-email': userEmail
        },
        body: JSON.stringify(payload)
      })

      if (!res.ok) {
        const data = await res.json()
        throw new Error(data.detail || 'Failed to save student.')
      }

      setSuccessMsg('Student roster updated successfully!')
      setStudName('')
      setStudLrn('')
      triggerRefresh()
    } catch (err) {
      setErrorMsg(err.message)
    }
  }

  const handleDeleteStudentConfirm = async () => {
    if (!deleteConfirmStud) return
    setErrorMsg('')

    try {
      const res = await fetch(`/api/students/${deleteConfirmStud.id}`, {
        method: 'DELETE',
        headers: {
          'x-admin-email': userEmail
        }
      })

      if (!res.ok) {
        throw new Error('Failed to remove student from roster.')
      }

      setSuccessMsg(`Student deleted successfully.`)
      setDeleteConfirmStud(null)
      triggerRefresh()
    } catch (err) {
      setErrorMsg(err.message)
    }
  }

  // --- RENDERING ROUTINES ---

  if (!isLoggedIn) {
    /* ACCESS DENIED GATES */
    return (
      <PageWrapper>
        <div className="min-h-screen bg-dark flex flex-col items-center justify-center pt-24 px-6 text-center">
          <motion.div 
            initial={{ scale: 0.9, opacity: 0 }}
            animate={{ scale: 1, opacity: 1 }}
            className="max-w-md w-full bg-dark/60 backdrop-blur-md rounded-2xl p-8 border border-accent/30 shadow-2xl relative overflow-hidden"
          >
            <div className="absolute top-0 left-0 w-full h-1 bg-gradient-to-r from-accent via-primary to-accent" />
            <ShieldAlert className="h-14 w-14 text-accent mx-auto mb-6" />
            <h1 className="font-display text-2xl text-white uppercase tracking-widest mb-3">
              Access Restricted
            </h1>
            <p className="font-body text-muted text-sm leading-relaxed mb-8">
              Administrative portal actions are encrypted. Please sign in with a verified email address to manage sections and student rosters.
            </p>
            <button
              onClick={openDrawer}
              className="px-8 py-3 bg-primary hover:bg-primary-dk text-white font-body font-semibold text-sm rounded-xl tracking-wider transition-all hover:scale-105 inline-flex items-center gap-2 shadow-lg border border-primary-dk cursor-pointer"
            >
              <KeyRound className="h-4.5 w-4.5" />
              Sign In with Email
            </button>
          </motion.div>
        </div>
        <Footer />
      </PageWrapper>
    )
  }

  return (
    <PageWrapper>
      <div className="min-h-screen bg-surface pt-32 pb-24 px-6">
        <div className="max-w-7xl mx-auto">
          
          {/* Hero Banner header */}
          <div className="bg-dark/95 text-white rounded-3xl p-8 md:p-12 mb-10 border border-primary-dk/30 shadow-xl flex flex-col md:flex-row md:justify-between md:items-center gap-6">
            <div>
              <span className="inline-block bg-accent/20 border border-accent/40 text-accent text-xs font-body font-bold uppercase rounded-full px-3 py-1 mb-3.5 tracking-wider">
                Admin Console
              </span>
              <h1 className="font-display text-3.5xl md:text-4.5xl uppercase tracking-wide">
                Portal Management
              </h1>
              <p className="font-body text-muted text-sm mt-2 max-w-xl">
                Configure sections list, room assignments, class advisers, and update enrolled student records.
              </p>
            </div>
            <button 
              onClick={() => triggerRefresh()}
              className="self-start md:self-auto p-3.5 bg-white/5 hover:bg-white/10 text-accent rounded-xl border border-white/10 hover:border-accent/40 transition-all flex items-center gap-2 cursor-pointer focus:outline-none"
              title="Refresh Database lists"
            >
              <RefreshCw className={`h-4.5 w-4.5 ${loading ? 'animate-spin' : ''}`} />
              <span className="text-xs font-body font-semibold tracking-wide">Sync Live DB</span>
            </button>
          </div>

          {/* Feedback banners */}
          <AnimatePresence>
            {errorMsg && (
              <motion.div
                initial={{ opacity: 0, y: -10 }}
                animate={{ opacity: 1, y: 0 }}
                exit={{ opacity: 0, y: -10 }}
                className="bg-red-500/10 border border-red-500/30 text-red-400 p-4 rounded-xl text-sm font-body mb-6 text-center font-semibold"
              >
                {errorMsg}
              </motion.div>
            )}
            {successMsg && (
              <motion.div
                initial={{ opacity: 0, y: -10 }}
                animate={{ opacity: 1, y: 0 }}
                exit={{ opacity: 0, y: -10 }}
                className="bg-primary/10 border border-primary/30 text-accent p-4 rounded-xl text-sm font-body mb-6 text-center"
              >
                {successMsg}
              </motion.div>
            )}
          </AnimatePresence>

          {/* Dynamic Tab Selectors */}
          <div className="flex border-b border-primary-dk/10 mb-8 gap-6 overflow-x-auto whitespace-nowrap">
            <button
              onClick={() => setActiveTab('sections')}
              className={`pb-4 font-display font-bold text-sm uppercase tracking-wider relative focus:outline-none cursor-pointer ${
                activeTab === 'sections' ? 'text-primary' : 'text-muted hover:text-dark'
              }`}
            >
              <span className="flex items-center gap-2">
                <Database className="h-4.5 w-4.5" />
                Manage Sections ({sections.length})
              </span>
              {activeTab === 'sections' && (
                <motion.div layoutId="activeTab" className="absolute bottom-0 left-0 w-full h-0.5 bg-primary" />
              )}
            </button>

            <button
              onClick={() => setActiveTab('students')}
              className={`pb-4 font-display font-bold text-sm uppercase tracking-wider relative focus:outline-none cursor-pointer ${
                activeTab === 'students' ? 'text-primary' : 'text-muted hover:text-dark'
              }`}
            >
              <span className="flex items-center gap-2">
                <Users className="h-4.5 w-4.5" />
                Manage Roster ({students.length})
              </span>
              {activeTab === 'students' && (
                <motion.div layoutId="activeTab" className="absolute bottom-0 left-0 w-full h-0.5 bg-primary" />
              )}
            </button>

            <button
              onClick={() => setActiveTab('billboard')}
              className={`pb-4 font-display font-bold text-sm uppercase tracking-wider relative focus:outline-none cursor-pointer ${
                activeTab === 'billboard' ? 'text-primary' : 'text-muted hover:text-dark'
              }`}
            >
              <span className="flex items-center gap-2">
                <Image className="h-4.5 w-4.5" />
                Manage Billboard
              </span>
              {activeTab === 'billboard' && (
                <motion.div layoutId="activeTab" className="absolute bottom-0 left-0 w-full h-0.5 bg-primary" />
              )}
            </button>

            {isSuperAdmin && (
              <button
                onClick={() => setActiveTab('users')}
                className={`pb-4 font-display font-bold text-sm uppercase tracking-wider relative focus:outline-none cursor-pointer ${
                  activeTab === 'users' ? 'text-primary' : 'text-muted hover:text-dark'
                }`}
              >
                <span className="flex items-center gap-2">
                  <KeyRound className="h-4.5 w-4.5" />
                  Manage Staff ({users.length})
                </span>
                {activeTab === 'users' && (
                  <motion.div layoutId="activeTab" className="absolute bottom-0 left-0 w-full h-0.5 bg-primary" />
                )}
              </button>
            )}
          </div>

          {/* TAB 1: MANAGE SECTIONS PANEL */}
          {activeTab === 'sections' && (
            <div className="grid grid-cols-1 lg:grid-cols-3 gap-8 items-start">
              
              {/* List grid */}
              <div className="lg:col-span-2 space-y-4">
                <h3 className="font-display font-bold text-dark text-lg mb-4 flex items-center gap-2">
                  <Database className="h-5 w-5 text-primary" />
                  Active Classes Directory
                </h3>
                {sections.length === 0 ? (
                  <p className="text-center font-body italic text-muted py-10 bg-white rounded-2xl border border-primary/5">
                    No sections loaded. Create one in the right sidebar panel!
                  </p>
                ) : (
                  <div className="bg-white rounded-2xl shadow-md border border-primary/5 overflow-hidden">
                    <table className="w-full text-left font-body text-sm divide-y divide-surface">
                      <thead className="bg-surface text-muted text-xs uppercase tracking-wider font-semibold">
                        <tr>
                          <th className="px-6 py-4">Section ID / slug</th>
                          <th className="px-6 py-4">Grade & Name</th>
                          <th className="px-6 py-4">Strand</th>
                          <th className="px-6 py-4">Class Adviser</th>
                          <th className="px-6 py-4 text-right">Actions</th>
                        </tr>
                      </thead>
                      <tbody className="divide-y divide-surface">
                        {sections.map((sec) => (
                          <tr key={sec.id} className="hover:bg-surface/30 transition-colors">
                            <td className="px-6 py-4 font-semibold text-muted text-xs">{sec.id}</td>
                            <td className="px-6 py-4">
                              <div className="font-semibold text-dark text-base">Grade {sec.grade}</div>
                              <div className="text-xs text-muted font-display">{sec.name}</div>
                            </td>
                            <td className="px-6 py-4">
                              <span className={`inline-block px-2.5 py-0.5 rounded text-xs font-semibold ${
                                sec.strand === 'STEM' ? 'bg-blue-100 text-blue-700' :
                                sec.strand === 'ABM' ? 'bg-orange-100 text-orange-700' :
                                'bg-gray-100 text-gray-600'
                              }`}>
                                {sec.strand}
                              </span>
                            </td>
                            <td className="px-6 py-4">
                              <div className="text-dark font-medium">{sec.adviser}</div>
                            </td>
                            <td className="px-6 py-4 text-right space-x-2">
                              {!isSuperAdmin ? (
                                <span 
                                  className="inline-block p-2 text-muted/30 bg-surface/50 rounded-lg cursor-not-allowed" 
                                  title="Requires Super Admin permissions to modify sections"
                                >
                                  <Lock className="h-4.5 w-4.5 text-muted/40" />
                                </span>
                              ) : (
                                <>
                                  <button
                                    onClick={() => handleEditSectionClick(sec)}
                                    className="p-2 text-primary hover:bg-primary/5 rounded-lg transition-colors cursor-pointer focus:outline-none"
                                    title="Edit section details"
                                  >
                                    <Edit className="h-4.5 w-4.5" />
                                  </button>
                                  <button
                                    onClick={() => setDeleteConfirmSec(sec)}
                                    className="p-2 text-red-500 hover:bg-red-50 rounded-lg transition-colors cursor-pointer focus:outline-none"
                                    title="Delete section"
                                  >
                                    <Trash2 className="h-4.5 w-4.5" />
                                  </button>
                                </>
                              )}
                            </td>
                          </tr>
                        ))}
                      </tbody>
                    </table>
                  </div>
                )}
              </div>

              {/* Add / Edit Form Panel */}
              <div className="bg-white rounded-2xl p-6 shadow-md border border-primary/5 space-y-6">
                <div className="border-b border-surface pb-4">
                  <h3 className="font-display font-bold text-dark text-lg flex items-center gap-2">
                    <Plus className="h-5 w-5 text-accent" />
                    {sectionIdEdit ? 'Modify Section Card' : 'Add New Section'}
                  </h3>
                  <p className="text-xs text-muted font-body mt-1">
                    {sectionIdEdit ? `Modifying slug ID: ${sectionIdEdit}` : 'Forms slug automatically on submit'}
                  </p>
                </div>

                {!isSuperAdmin ? (
                  /* LOCK PANEL FOR NON-SUPER ADMINS */
                  <div className="bg-accent/5 border border-accent/30 rounded-2xl p-6 text-center space-y-4 shadow-sm select-none">
                    <KeyRound className="h-10 w-10 text-accent mx-auto" />
                    <h4 className="font-display text-sm text-accent uppercase tracking-wider font-bold">Privilege Restriction</h4>
                    <p className="font-body text-xs text-muted leading-relaxed">
                      Creating or editing school sections requires **Super Admin** authorization. 
                      Standard Staff Admins are authorized for student directory roster management only.
                    </p>
                    <div className="h-[1px] w-8 bg-accent/30 mx-auto" />
                    <p className="text-[10px] text-muted italic font-body">Contact your portal administrator to request role promotion.</p>
                  </div>
                ) : (
                  <form onSubmit={handleSectionSubmit} className="space-y-4">
                    <div>
                      <label className="block text-xs uppercase tracking-wider text-muted font-body mb-2 font-semibold">Grade Level</label>
                      <select
                        value={secGrade}
                        onChange={e => setSecGrade(e.target.value)}
                        className="w-full py-2.5 px-3 bg-white border border-primary-dk/20 rounded-xl font-body text-sm focus:outline-none focus:ring-2 focus:ring-primary focus:border-transparent transition-all"
                      >
                        {[7, 8, 9, 10, 11, 12].map(g => (
                          <option key={g} value={g}>Grade {g}</option>
                        ))}
                      </select>
                    </div>

                    <div>
                      <label className="block text-xs uppercase tracking-wider text-muted font-body mb-2 font-semibold">Section Name</label>
                      <input
                        type="text"
                        required
                        value={secName}
                        onChange={e => setSecName(e.target.value)}
                        placeholder="e.g. Sampaguita, Narra, STEM-A"
                        className="w-full py-2.5 px-3 bg-white border border-primary-dk/20 rounded-xl font-body text-sm placeholder-muted/50 focus:outline-none focus:ring-2 focus:ring-primary focus:border-transparent transition-all"
                      />
                    </div>

                    <div>
                      <label className="block text-xs uppercase tracking-wider text-muted font-body mb-2 font-semibold">Section Slug ID</label>
                      <input
                        type="text"
                        required
                        value={secSlugId}
                        onChange={e => setSecSlugId(e.target.value.toLowerCase().replace(/\s+/g, '-'))}
                        placeholder="e.g. g7-sampaguita"
                        className="w-full py-2.5 px-3 bg-white border border-primary-dk/20 rounded-xl font-body text-sm font-semibold text-primary focus:outline-none focus:ring-2 focus:ring-primary focus:border-transparent transition-all"
                      />
                    </div>

                    {secGrade >= 11 && (
                      <div>
                        <label className="block text-xs uppercase tracking-wider text-muted font-body mb-2 font-semibold">Senior High Track / Strand</label>
                        <select
                          value={secStrand}
                          onChange={e => setSecStrand(e.target.value)}
                          className="w-full py-2.5 px-3 bg-white border border-primary-dk/20 rounded-xl font-body text-sm focus:outline-none focus:ring-2 focus:ring-primary focus:border-transparent transition-all"
                        >
                          <option value="STEM">STEM (Science, Tech, Engr, Math)</option>
                          <option value="ABM">ABM (Accountancy, Business, Management)</option>
                          <option value="HUMSS">HUMSS (Humanities & Social Sciences)</option>
                          <option value="GAS">GAS (General Academic Strand)</option>
                          <option value="TVL">TVL (Technical-Vocational Livelihood)</option>
                        </select>
                      </div>
                    )}

                    <div>
                      <label className="block text-xs uppercase tracking-wider text-muted font-body mb-2 font-semibold">Class Adviser Name</label>
                      <input
                        type="text"
                        required
                        value={secAdviser}
                        onChange={e => setSecAdviser(e.target.value)}
                        placeholder="e.g. Ma. Clara Santos"
                        className="w-full py-2.5 px-3 bg-white border border-primary-dk/20 rounded-xl font-body text-sm placeholder-muted/50 focus:outline-none focus:ring-2 focus:ring-primary focus:border-transparent transition-all"
                      />
                    </div>

                    <div className="flex gap-3 pt-3">
                      <button
                        type="submit"
                        className="flex-1 py-3 bg-primary hover:bg-primary-dk text-white font-body font-semibold rounded-xl transition-all cursor-pointer text-center text-sm shadow-md border border-primary-dk"
                      >
                        {sectionIdEdit ? 'Save Changes' : 'Create Section'}
                      </button>
                      {sectionIdEdit && (
                        <button
                          type="button"
                          onClick={resetSectionForm}
                          className="py-3 px-4 bg-transparent border border-primary-dk/20 text-muted hover:text-dark font-body rounded-xl transition-all cursor-pointer text-sm"
                        >
                          Cancel
                        </button>
                      )}
                    </div>
                  </form>
                )}
              </div>
            </div>
          )}

          {/* TAB 2: MANAGE STUDENTS PANEL */}
          {activeTab === 'students' && (
            <div className="grid grid-cols-1 lg:grid-cols-3 gap-8 items-start">
              
              {/* Student table list */}
              <div className="lg:col-span-2 space-y-4">
                <div className="flex flex-col sm:flex-row sm:justify-between sm:items-center gap-4 border-b border-primary-dk/5 pb-4">
                  <h3 className="font-display font-bold text-dark text-lg flex items-center gap-2">
                    <Users className="h-5 w-5 text-primary" />
                    Roster Directory
                  </h3>
                  
                  {/* Select Section Roster */}
                  <div className="flex items-center gap-2">
                    <span className="text-xs uppercase font-body text-muted font-bold tracking-wider">Active Section:</span>
                    <select
                      value={selectedSectionId}
                      onChange={e => setSelectedSectionId(e.target.value)}
                      className="py-1.5 px-3 bg-white border border-primary-dk/20 rounded-lg font-body text-xs focus:outline-none focus:ring-1 focus:ring-primary focus:border-transparent transition-all"
                    >
                      {sections.map(sec => (
                        <option key={sec.id} value={sec.id}>Grade {sec.grade} — {sec.name}</option>
                      ))}
                    </select>
                  </div>
                </div>

                {!selectedSectionId ? (
                  <p className="text-center font-body italic text-muted py-10 bg-white rounded-2xl border border-primary/5">
                    Create a Section first to manage student rosters!
                  </p>
                ) : students.length === 0 ? (
                  <p className="text-center font-body italic text-muted py-10 bg-white rounded-2xl border border-primary/5">
                    No students currently assigned to this section. Register one in the right panel!
                  </p>
                ) : (
                  <div className="bg-white rounded-2xl shadow-md border border-primary/5 overflow-hidden">
                    <table className="w-full text-left font-body text-sm divide-y divide-surface">
                      <thead className="bg-surface text-muted text-xs uppercase tracking-wider font-semibold">
                        <tr>
                          <th className="px-6 py-4">Database ID</th>
                          <th className="px-6 py-4">Full Student Name</th>
                          <th className="px-6 py-4">12-Digit LRN</th>
                          <th className="px-6 py-4 text-right">Actions</th>
                        </tr>
                      </thead>
                      <tbody className="divide-y divide-surface">
                        {students.map((stud) => (
                          <tr key={stud.id} className="hover:bg-surface/30 transition-colors">
                            <td className="px-6 py-4 font-semibold text-muted text-xs">#{stud.id}</td>
                            <td className="px-6 py-4 font-bold text-dark text-base uppercase">{stud.name}</td>
                            <td className="px-6 py-4 text-xs font-semibold font-body tracking-wider text-muted">{stud.lrn}</td>
                            <td className="px-6 py-4 text-right">
                              <button
                                onClick={() => setDeleteConfirmStud(stud)}
                                className="p-2 text-red-500 hover:bg-red-50 rounded-lg transition-colors cursor-pointer focus:outline-none"
                                title="Remove student from roster"
                              >
                                <Trash2 className="h-4.5 w-4.5" />
                              </button>
                            </td>
                          </tr>
                        ))}
                      </tbody>
                    </table>
                  </div>
                )}
              </div>

              {/* Register Student form */}
              <div className="bg-white rounded-2xl p-6 shadow-md border border-primary/5 space-y-6">
                <div className="border-b border-surface pb-4">
                  <h3 className="font-display font-bold text-dark text-lg flex items-center gap-2">
                    <Plus className="h-5 w-5 text-accent" />
                    Register Student
                  </h3>
                  <p className="text-xs text-muted font-body mt-1">
                    Inherits adviser properties dynamically
                  </p>
                </div>

                <form onSubmit={handleStudentSubmit} className="space-y-4">
                  {/* Select Section Roster Input */}
                  <div>
                    <label className="block text-xs uppercase tracking-wider text-muted font-body mb-2 font-semibold">Assign Section</label>
                    <select
                      value={selectedSectionId}
                      onChange={e => setSelectedSectionId(e.target.value)}
                      className="w-full py-2.5 px-3 bg-white border border-primary-dk/20 rounded-xl font-body text-sm focus:outline-none focus:ring-2 focus:ring-primary focus:border-transparent transition-all"
                    >
                      {sections.map(sec => (
                        <option key={sec.id} value={sec.id}>Grade {sec.grade} — {sec.name}</option>
                      ))}
                    </select>
                  </div>

                  <div>
                    <label className="block text-xs uppercase tracking-wider text-muted font-body mb-2 font-semibold">Student Name (LAST, FIRST M.I.)</label>
                    <input
                      type="text"
                      required
                      value={studName}
                      onChange={e => setStudName(e.target.value)}
                      placeholder="e.g. DELA CRUZ, FAITH JANNY B."
                      className="w-full py-2.5 px-3 bg-white border border-primary-dk/20 rounded-xl font-body text-sm placeholder-muted/50 focus:outline-none focus:ring-2 focus:ring-primary focus:border-transparent transition-all uppercase"
                    />
                  </div>

                  <div>
                    <label className="block text-xs uppercase tracking-wider text-muted font-body mb-2 font-semibold">12-Digit LRN</label>
                    <input
                      type="text"
                      required
                      maxLength="12"
                      value={studLrn}
                      onChange={e => setStudLrn(e.target.value)}
                      placeholder="e.g. 101010101010"
                      className="w-full py-2.5 px-3 bg-white border border-primary-dk/20 rounded-xl font-body text-sm placeholder-muted/50 focus:outline-none focus:ring-2 focus:ring-primary focus:border-transparent transition-all"
                    />
                  </div>

                  <button
                    type="submit"
                    disabled={!selectedSectionId}
                    className="w-full py-3 bg-primary hover:bg-primary-dk text-white font-body font-semibold rounded-xl transition-all cursor-pointer text-center text-sm shadow-md border border-primary-dk disabled:opacity-50 disabled:hover:scale-100"
                  >
                    Add Student to Roster
                  </button>
                </form>
              </div>
            </div>
          )}

          {/* TAB 3: MANAGE STAFF & SYSTEM CONTROL PANEL */}
          {activeTab === 'users' && isSuperAdmin && (
            <div className="space-y-12">
              <div className="grid grid-cols-1 lg:grid-cols-3 gap-8 items-start">
                
                {/* Staff Roster Directory Table */}
                <div className="lg:col-span-2 space-y-4">
                  <h3 className="font-display font-bold text-dark text-lg mb-4 flex items-center gap-2">
                    <Users className="h-5 w-5 text-primary" />
                    Administrative Staff Accounts
                  </h3>
                  
                  <div className="bg-white rounded-2xl shadow-md border border-primary/5 overflow-hidden">
                    <table className="w-full text-left font-body text-sm divide-y divide-surface">
                      <thead className="bg-surface text-muted text-xs uppercase tracking-wider font-semibold">
                        <tr>
                          <th className="px-6 py-4">Database ID</th>
                          <th className="px-6 py-4">Staff Email Address</th>
                          <th className="px-6 py-4">Verification Status</th>
                          <th className="px-6 py-4">Role Authorization</th>
                          <th className="px-6 py-4 text-right">Roster Actions</th>
                        </tr>
                      </thead>
                      <tbody className="divide-y divide-surface">
                        {users.map((u) => (
                          <tr key={u.id} className="hover:bg-surface/30 transition-colors">
                            <td className="px-6 py-4 font-semibold text-muted text-xs">#{u.id}</td>
                            <td className="px-6 py-4 font-semibold text-dark text-sm">{u.email}</td>
                            <td className="px-6 py-4">
                              <span className={`inline-flex items-center gap-1.5 px-3 py-1 rounded-full text-xs font-semibold ${
                                u.is_verified 
                                  ? 'bg-green-100 text-green-700' 
                                  : 'bg-red-100 text-red-700'
                              }`}>
                                {u.is_verified ? (
                                  <>
                                    <CheckCircle className="h-3.5 w-3.5" /> Verified
                                  </>
                                ) : (
                                  <>
                                    <XCircle className="h-3.5 w-3.5" /> Unverified
                                  </>
                                )}
                              </span>
                            </td>
                            <td className="px-6 py-4">
                              <span className={`inline-block px-3 py-0.5 rounded text-xs font-semibold uppercase tracking-wider border ${
                                u.role === 'super_admin' 
                                  ? 'bg-accent/15 border-accent/40 text-accent font-bold' 
                                  : 'bg-primary/10 border-primary-dk/20 text-primary-dk font-medium'
                              }`}>
                                {u.role === 'super_admin' ? '👑 Super Admin' : '🛡️ Staff Admin'}
                              </span>
                            </td>
                            <td className="px-6 py-4 text-right space-x-2 whitespace-nowrap">
                              {/* Verification Toggle */}
                              <button
                                onClick={() => handleToggleUserVerify(u)}
                                className={`px-2.5 py-1.5 rounded-lg text-xs font-body font-semibold transition-colors focus:outline-none cursor-pointer ${
                                  u.is_verified 
                                    ? 'bg-red-50 text-red-600 hover:bg-red-100' 
                                    : 'bg-green-50 text-green-600 hover:bg-green-100'
                                }`}
                                title={u.is_verified ? 'Deactivate Account' : 'Activate Account'}
                              >
                                {u.is_verified ? 'Deactivate' : 'Activate'}
                              </button>
                              
                              {/* Privilege Toggle */}
                              <button
                                onClick={() => handleToggleUserRole(u)}
                                className="px-2.5 py-1.5 bg-surface hover:bg-primary-dk/10 text-primary-dk rounded-lg text-xs font-body font-semibold transition-colors focus:outline-none cursor-pointer"
                                title={u.role === 'super_admin' ? 'Demote Account' : 'Promote Account'}
                              >
                                {u.role === 'super_admin' ? 'Demote' : 'Promote'}
                              </button>
                              
                              {/* Delete Account */}
                              <button
                                onClick={() => setDeleteConfirmUser(u)}
                                className="p-2 text-red-500 hover:bg-red-50 rounded-lg transition-colors cursor-pointer focus:outline-none"
                                title="Delete account"
                              >
                                <Trash2 className="h-4.5 w-4.5" />
                              </button>
                            </td>
                          </tr>
                        ))}
                      </tbody>
                    </table>
                  </div>

                  {/* Access Applications (Request Queue) */}
                  <div className="space-y-4 pt-4">
                    <h3 className="font-display font-bold text-dark text-lg mb-4 flex items-center gap-2">
                      <ShieldAlert className="h-5 w-5 text-accent animate-pulse" />
                      Staff Admin Access Applications
                    </h3>
                    
                    <div className="bg-white rounded-2xl shadow-md border border-primary/5 overflow-hidden">
                      {adminRequests.length === 0 ? (
                        <div className="p-8 text-center text-muted font-body text-sm">
                          No administrative access applications are currently on file.
                        </div>
                      ) : (
                        <div className="overflow-x-auto">
                          <table className="w-full text-left font-body text-sm divide-y divide-surface">
                            <thead className="bg-surface text-muted text-xs uppercase tracking-wider font-semibold">
                              <tr>
                                <th className="px-6 py-4">Applicant</th>
                                <th className="px-6 py-4">Designation</th>
                                <th className="px-6 py-4">Justification</th>
                                <th className="px-6 py-4">Status</th>
                                <th className="px-6 py-4 text-right">Actions</th>
                              </tr>
                            </thead>
                            <tbody className="divide-y divide-surface">
                              {adminRequests.map((req) => (
                                <tr key={req.id} className="hover:bg-surface/30 transition-colors">
                                  <td className="px-6 py-4">
                                    <div className="font-semibold text-dark text-sm">{req.full_name}</div>
                                    <div className="text-muted text-xs italic">{req.user_email}</div>
                                  </td>
                                  <td className="px-6 py-4 font-medium text-dark text-xs bg-surface/10">{req.designation}</td>
                                  <td className="px-6 py-4 max-w-xs text-xs text-muted leading-relaxed truncate" title={req.justification}>
                                    {req.justification}
                                  </td>
                                  <td className="px-6 py-4">
                                    <span className={`inline-flex items-center gap-1 px-2.5 py-0.5 rounded-full text-xs font-semibold uppercase tracking-wider ${
                                      req.status === 'approved'
                                        ? 'bg-green-100 text-green-700'
                                        : req.status === 'rejected'
                                        ? 'bg-red-100 text-red-700'
                                        : 'bg-yellow-100 text-yellow-700 animate-pulse'
                                    }`}>
                                      {req.status === 'approved' ? 'Approved' : req.status === 'rejected' ? 'Rejected' : 'Pending'}
                                    </span>
                                  </td>
                                  <td className="px-6 py-4 text-right space-x-2 whitespace-nowrap">
                                    {req.status === 'pending' ? (
                                      <>
                                        <button
                                          onClick={() => handleApproveRequest(req.id)}
                                          className="px-2.5 py-1 bg-green-500 hover:bg-green-600 text-white rounded-lg text-xs font-body font-semibold transition-colors focus:outline-none cursor-pointer"
                                        >
                                          Approve
                                        </button>
                                        <button
                                          onClick={() => handleRejectRequest(req.id)}
                                          className="px-2.5 py-1 bg-red-500 hover:bg-red-600 text-white rounded-lg text-xs font-body font-semibold transition-colors focus:outline-none cursor-pointer"
                                        >
                                          Reject
                                        </button>
                                      </>
                                    ) : (
                                      <span className="text-xs text-muted font-semibold italic">Processed</span>
                                    )}
                                  </td>
                                </tr>
                              ))}
                            </tbody>
                          </table>
                        </div>
                      )}
                    </div>
                  </div>
                </div>

                {/* Right Column Wrapper containing Staff Account & Spreadsheet Sync Panels */}
                <div className="space-y-8">
                  
                  {/* Direct Register Staff Account Form */}
                  <div className="bg-white rounded-2xl p-6 shadow-md border border-primary/5 space-y-6">
                    <div className="border-b border-surface pb-4">
                      <h3 className="font-display font-bold text-dark text-lg flex items-center gap-2">
                        <Plus className="h-5 w-5 text-accent" />
                        Add Staff Account
                      </h3>
                      <p className="text-xs text-muted font-body mt-1">
                        Directly register pre-verified administrative accounts
                      </p>
                    </div>

                    <form onSubmit={handleUserCreate} className="space-y-4">
                      <div>
                        <label className="block text-xs uppercase tracking-wider text-muted font-body mb-2 font-semibold">Email Address</label>
                        <input
                          type="email"
                          required
                          value={userEmailField}
                          onChange={e => setUserEmailField(e.target.value)}
                          placeholder="e.g. librarian@rvfmhs.edu.ph"
                          className="w-full py-2.5 px-3 bg-white border border-primary-dk/20 rounded-xl font-body text-sm placeholder-muted/50 focus:outline-none focus:ring-2 focus:ring-primary focus:border-transparent transition-all"
                        />
                      </div>

                      <div>
                        <label className="block text-xs uppercase tracking-wider text-muted font-body mb-2 font-semibold">Default Password</label>
                        <input
                          type="text"
                          required
                          value={userPasswordField}
                          onChange={e => setUserPasswordField(e.target.value)}
                          placeholder="e.g. staffpass123"
                          className="w-full py-2.5 px-3 bg-white border border-primary-dk/20 rounded-xl font-body text-sm placeholder-muted/50 focus:outline-none focus:ring-2 focus:ring-primary focus:border-transparent transition-all"
                        />
                      </div>

                      <div>
                        <label className="block text-xs uppercase tracking-wider text-muted font-body mb-2 font-semibold">System Privilege Role</label>
                        <select
                          value={userRoleField}
                          onChange={e => setUserRoleField(e.target.value)}
                          className="w-full py-2.5 px-3 bg-white border border-primary-dk/20 rounded-xl font-body text-sm focus:outline-none focus:ring-2 focus:ring-primary focus:border-transparent transition-all"
                        >
                          <option value="admin">Staff Admin (Roster management only)</option>
                          <option value="super_admin">Super Admin (Full controls)</option>
                        </select>
                      </div>

                      <div>
                        <label className="block text-xs uppercase tracking-wider text-muted font-body mb-2 font-semibold">Account Status</label>
                        <select
                          value={userVerifyField ? 'true' : 'false'}
                          onChange={e => setUserVerifyField(e.target.value === 'true')}
                          className="w-full py-2.5 px-3 bg-white border border-primary-dk/20 rounded-xl font-body text-sm focus:outline-none focus:ring-2 focus:ring-primary focus:border-transparent transition-all"
                        >
                          <option value="true">Pre-verified (Bypasses OTP security)</option>
                          <option value="false">Unverified (Requires email/terminal OTP passcode)</option>
                        </select>
                      </div>

                      <button
                        type="submit"
                        className="w-full py-3 bg-primary hover:bg-primary-dk text-white font-body font-semibold rounded-xl transition-all cursor-pointer text-center text-sm shadow-md border border-primary-dk"
                      >
                        Seed Admin Account
                      </button>
                    </form>
                  </div>

                  {/* Google Sheets Spreadsheet Synchronization Panel */}
                  <div className="bg-white rounded-2xl p-6 shadow-md border border-primary/5 space-y-6">
                    <div className="border-b border-surface pb-4">
                      <h3 className="font-display font-bold text-dark text-lg flex items-center gap-2">
                        <Database className="h-5 w-5 text-accent" />
                        Google Drive Folder Sync
                      </h3>
                      <p className="text-xs text-muted font-body mt-1">
                        Download student spreadsheets from folder & seed into database
                      </p>
                    </div>

                    <form onSubmit={handleSaveSyncConfig} className="space-y-4">
                      <div>
                        <label className="block text-xs uppercase tracking-wider text-muted font-body mb-2 font-semibold">Google Drive Folder ID</label>
                        <input
                          type="text"
                          required
                          value={syncFolderId}
                          onChange={e => setSyncFolderId(e.target.value)}
                          placeholder="Folder ID..."
                          className="w-full py-2.5 px-3 bg-white border border-primary-dk/20 rounded-xl font-body text-sm placeholder-muted/50 focus:outline-none focus:ring-2 focus:ring-primary focus:border-transparent transition-all font-mono"
                        />
                      </div>
                      
                      <div className="flex gap-2">
                        <button
                          type="submit"
                          className="flex-1 py-2 bg-transparent hover:bg-primary-dk/5 text-primary border border-primary/30 font-body font-bold rounded-lg transition-all text-xs cursor-pointer text-center"
                        >
                          Save Config
                        </button>
                        <button
                          type="button"
                          disabled={syncLoading}
                          onClick={handleTriggerSync}
                          className="flex-1 py-2 bg-accent hover:bg-accent/80 text-dark font-body font-bold rounded-lg transition-all text-xs cursor-pointer text-center disabled:opacity-50 flex items-center justify-center gap-1.5"
                        >
                          {syncLoading ? (
                            <>
                              <RefreshCw className="h-3 w-3 animate-spin" /> Syncing...
                            </>
                          ) : (
                            "Sync Now"
                          )}
                        </button>
                      </div>
                    </form>

                    {/* Sync Logs Console Display */}
                    {syncLogs.length > 0 && (
                      <div className="space-y-2 pt-2">
                        <span className="block text-[10px] uppercase tracking-wider text-muted font-bold">Sync Activity Logs</span>
                        <div className="p-3 bg-dark text-green-400 font-mono text-[10px] rounded-xl h-[150px] overflow-y-auto whitespace-pre-wrap leading-relaxed select-text">
                          {syncLogs.map((log, idx) => (
                            <div key={idx} className="border-b border-white/5 pb-1 mb-1 last:border-0 last:pb-0 last:mb-0">
                              {log}
                            </div>
                          ))}
                        </div>
                      </div>
                    )}
                  </div>

                </div>
              </div>

              {/* Live Terminal & Interactive CLI Guide Split Panel */}
              <div className="grid grid-cols-1 xl:grid-cols-5 gap-8">
                
                {/* Simulated Live Terminal Console */}
                <div className="xl:col-span-3 bg-dark/95 border border-primary-dk/30 rounded-2xl shadow-xl overflow-hidden flex flex-col justify-between">
                  {/* Console Header Frame */}
                  <div className="p-4 bg-dark border-b border-primary-dk/20 flex justify-between items-center select-none">
                    <div className="flex gap-2">
                      <span className="w-3.5 h-3.5 rounded-full bg-red-500 inline-block" />
                      <span className="w-3.5 h-3.5 rounded-full bg-yellow-500 inline-block" />
                      <span className="w-3.5 h-3.5 rounded-full bg-green-500 inline-block" />
                    </div>
                    <div className="flex items-center gap-2.5 text-xs text-white/50 font-mono tracking-wider font-semibold">
                      <Terminal className="h-4.5 w-4.5 text-accent animate-pulse" />
                      SYSTEM MONITOR & LIVE LOG STREAMER
                    </div>
                    <button 
                      onClick={fetchLogs}
                      className="p-1 text-white/40 hover:text-accent rounded transition-colors focus:outline-none cursor-pointer"
                      title="Sync terminal logs"
                    >
                      <RefreshCw className={`h-4 w-4 ${logConsoleLoading ? 'animate-spin' : ''}`} />
                    </button>
                  </div>

                  {/* Console Sub-Selector Tabs */}
                  <div className="flex bg-dark/80 border-b border-primary-dk/10 text-xs font-mono select-none">
                    <button
                      onClick={() => {
                        setLogConsoleActive('backend')
                        setLogsList([])
                      }}
                      className={`px-6 py-3 border-r border-primary-dk/25 font-bold tracking-wide transition-colors focus:outline-none cursor-pointer ${
                        logConsoleActive === 'backend' ? 'bg-black text-green-400 border-b-2 border-accent' : 'text-white/40 hover:text-white/80'
                      }`}
                    >
                      backend_server.log
                    </button>
                    <button
                      onClick={() => {
                        setLogConsoleActive('frontend')
                        setLogsList([])
                      }}
                      className={`px-6 py-3 border-r border-primary-dk/25 font-bold tracking-wide transition-colors focus:outline-none cursor-pointer ${
                        logConsoleActive === 'frontend' ? 'bg-black text-green-400 border-b-2 border-accent' : 'text-white/40 hover:text-white/80'
                      }`}
                    >
                      frontend_server.log
                    </button>
                  </div>

                  {/* Log console display terminal output */}
                  <div className="p-6 bg-black text-green-400 font-mono text-xs overflow-y-auto h-[280px] whitespace-pre-wrap leading-relaxed select-text scrollbar-thin scrollbar-thumb-green-800 scrollbar-track-black">
                    {logsList.length === 0 ? (
                      <div className="text-white/20 italic animate-pulse">Initializing socket log feed, listening for logs...</div>
                    ) : (
                      logsList.map((logLine, idx) => (
                        <div key={idx} className="hover:bg-white/5 px-2 py-0.5 rounded transition-colors">
                          {logLine}
                        </div>
                      ))
                    )}
                    <div ref={terminalEndRef} />
                  </div>

                  {/* Console Controls Footer */}
                  <div className="p-4 bg-dark/95 border-t border-primary-dk/20 flex flex-wrap justify-between items-center gap-4 text-xs font-mono text-white/50 select-none">
                    <label className="flex items-center gap-2 hover:text-white transition-colors cursor-pointer">
                      <input
                        type="checkbox"
                        checked={logAutoScroll}
                        onChange={e => setLogAutoScroll(e.target.checked)}
                        className="rounded border-primary-dk text-primary focus:ring-0 cursor-pointer"
                      />
                      <span>auto_scroll_to_bottom = {logAutoScroll ? 'true' : 'false'}</span>
                    </label>

                    <div className="flex gap-4">
                      <button
                        onClick={() => {
                          const logText = logsList.join('\n')
                          navigator.clipboard.writeText(logText)
                          setCopiedIndex('terminal')
                          setTimeout(() => setCopiedIndex(null), 1500)
                        }}
                        className="flex items-center gap-1.5 px-3 py-1.5 bg-white/5 hover:bg-white/10 hover:text-white rounded border border-white/5 hover:border-white/15 transition-all focus:outline-none cursor-pointer"
                      >
                        {copiedIndex === 'terminal' ? (
                          <>
                            <Check className="h-3.5 w-3.5 text-accent" /> Copied!
                          </>
                        ) : (
                          <>
                            <Copy className="h-3.5 w-3.5" /> copy_buffer
                          </>
                        )}
                      </button>
                      <button
                        onClick={() => setLogsList([])}
                        className="px-3 py-1.5 bg-white/5 hover:bg-red-500/10 hover:text-red-400 rounded border border-white/5 hover:border-red-500/20 transition-all focus:outline-none cursor-pointer"
                      >
                        clear_screen
                      </button>
                    </div>
                  </div>
                </div>

                {/* Interactive CLI Command Guide / Cheatsheet */}
                <div className="xl:col-span-2 bg-white border border-primary/5 rounded-2xl p-6 shadow-md flex flex-col justify-between">
                  <div className="space-y-4">
                    <h3 className="font-display font-bold text-dark text-lg flex items-center gap-2">
                      <FileText className="h-5 w-5 text-accent" />
                      Terminal Command Guide
                    </h3>
                    <p className="text-xs text-muted font-body">
                      Copy and paste common administrative commands directly into your system terminals.
                    </p>

                    <div className="space-y-3 pt-2">
                      {[
                        {
                          title: "🐳 Start MySQL Database (Docker)",
                          desc: "Initializes database container on port 3306.",
                          cmd: "docker start rvfmhs-mysql"
                        },
                        {
                          title: "👑 Promote User to Super Admin",
                          desc: "Grants full section and staff privileges.",
                          cmd: "python -m app.set_super target_email@example.com"
                        },
                        {
                          title: "🌱 Manually Seed Roster Data",
                          desc: "Restores standard sections and dummy students.",
                          cmd: "python -m app.seed"
                        },
                        {
                          title: "⚡ Enable Frontend Live Logging (Windows)",
                          desc: "Redirects Vite dev logs to backend pipeline.",
                          cmd: "npm run dev | Tee-Object -FilePath frontend.log"
                        },
                        {
                          title: "🐧 Enable Frontend Live Logging (Linux/Mac)",
                          desc: "Binds server process output to standard log file.",
                          cmd: "npm run dev > frontend.log 2>&1"
                        }
                      ].map((item, idx) => (
                        <div key={idx} className="p-3 bg-surface rounded-xl border border-primary-dk/5 space-y-2">
                          <div className="flex justify-between items-start">
                            <div>
                              <div className="text-xs font-semibold text-dark font-body">{item.title}</div>
                              <div className="text-[10px] text-muted font-body leading-relaxed mt-0.5">{item.desc}</div>
                            </div>
                            <button
                              onClick={() => handleCopyCommand(item.cmd, idx)}
                              className="p-1.5 text-muted hover:text-accent rounded-lg bg-white shadow-sm border border-primary-dk/5 hover:border-accent/30 transition-all focus:outline-none cursor-pointer"
                              title="Copy command to clipboard"
                            >
                              {copiedIndex === idx ? (
                                <Check className="h-3.5 w-3.5 text-accent" />
                              ) : (
                                <Copy className="h-3.5 w-3.5" />
                              )}
                            </button>
                          </div>
                          <div className="p-2 bg-dark/95 text-white/90 rounded font-mono text-[10px] select-all overflow-x-auto whitespace-nowrap scrollbar-none">
                            {item.cmd}
                          </div>
                        </div>
                      ))}
                    </div>
                  </div>
                </div>

              </div>
            </div>
          )}

          {/* TAB 4: MANAGE BILLBOARD PANEL */}
          {activeTab === 'billboard' && (
            <div className="grid grid-cols-1 lg:grid-cols-3 gap-8 items-start">
              
              {/* Active Slides Gallery */}
              <div className="lg:col-span-2 space-y-4">
                <h3 className="font-display font-bold text-dark text-lg mb-4 flex items-center gap-2">
                  <Image className="h-5 w-5 text-primary" />
                  Active Billboard Slides ({billboardImages.length})
                </h3>
                
                {billboardImages.length === 0 ? (
                  <div className="bg-white rounded-2xl p-8 text-center text-muted font-body text-sm border border-primary/5">
                    No images are currently published on the homepage billboard.
                  </div>
                ) : (
                  <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                    {billboardImages.map((img) => (
                      <div key={img} className="group relative bg-white rounded-2xl shadow-md border border-primary/5 overflow-hidden flex flex-col justify-between transition-all hover:shadow-lg">
                        <div className="relative aspect-video bg-dark flex items-center justify-center overflow-hidden">
                          <img
                            src={`/billboard/${img}`}
                            alt={img}
                            className="w-full h-full object-cover transition-transform duration-300 group-hover:scale-105"
                          />
                        </div>
                        <div className="p-4 flex items-center justify-between gap-3 bg-surface/20">
                          <span className="font-mono text-xs text-muted truncate max-w-[70%]" title={img}>
                            {img}
                          </span>
                          <button
                            onClick={() => handleDeleteBillboardImage(img)}
                            className="p-2 text-red-500 hover:bg-red-50 hover:text-red-700 rounded-lg transition-colors cursor-pointer focus:outline-none"
                            title="Delete image"
                          >
                            <Trash2 className="h-4.5 w-4.5" />
                          </button>
                        </div>
                      </div>
                    ))}
                  </div>
                )}
              </div>

              {/* Upload Drag & Drop Panel */}
              <div className="space-y-6">
                <div className="bg-white rounded-2xl p-6 shadow-md border border-primary/5 space-y-6">
                  <div className="border-b border-surface pb-4">
                    <h3 className="font-display font-bold text-dark text-lg flex items-center gap-2">
                      <Plus className="h-5 w-5 text-accent" />
                      Upload Slide Image
                    </h3>
                    <p className="text-xs text-muted font-body mt-1">
                      Drag & drop or select image files (.png, .jpg, .jpeg, .webp, .svg)
                    </p>
                  </div>

                  {/* HTML5 Drag and Drop zone */}
                  <div
                    onDragOver={handleDragOver}
                    onDragLeave={handleDragLeave}
                    onDrop={handleDrop}
                    onClick={() => fileInputRef.current.click()}
                    className={`border-2 border-dashed rounded-2xl p-8 text-center cursor-pointer transition-all flex flex-col items-center justify-center min-h-[200px] gap-3 ${
                      isDragging
                        ? 'border-accent bg-accent/5'
                        : 'border-primary/20 hover:border-primary bg-surface/10 hover:bg-surface/30'
                    }`}
                  >
                    <input
                      type="file"
                      ref={fileInputRef}
                      className="hidden"
                      accept=".png,.jpg,.jpeg,.webp,.svg"
                      onChange={handleFileSelect}
                    />
                    <Plus className={`h-10 w-10 text-muted transition-transform duration-300 ${isDragging ? 'scale-125 text-accent' : 'group-hover:scale-110'}`} />
                    <span className="font-display text-sm text-dark font-bold">
                      {isDragging ? 'Drop it here!' : 'Drag & Drop your photo here'}
                    </span>
                    <span className="text-xs text-muted font-body">
                      or click to browse local files
                    </span>
                  </div>

                  {uploadProgress && (
                    <div className="bg-surface/50 border border-primary-dk/5 rounded-xl p-4 space-y-2">
                      <div className="flex justify-between items-center text-xs">
                        <span className="text-muted font-body font-semibold truncate max-w-[80%]">{uploadProgress.name}</span>
                        <span className="text-accent font-bold">{uploadProgress.status}</span>
                      </div>
                      {uploadProgress.percent > 0 && (
                        <div className="h-1.5 w-full bg-primary/10 rounded-full overflow-hidden">
                          <div className="h-full bg-accent transition-all duration-300" style={{ width: `${uploadProgress.percent}%` }}></div>
                        </div>
                      )}
                    </div>
                  )}

                </div>
              </div>

            </div>
          )}

        </div>
      </div>

      {/* CONFIRM SECTION DELETE MODAL OVERLAY */}
      <AnimatePresence>
        {deleteConfirmSec && (
          <div className="fixed inset-0 z-[110] flex items-center justify-center p-6">
            <motion.div
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              exit={{ opacity: 0 }}
              onClick={() => setDeleteConfirmSec(null)}
              className="absolute inset-0 bg-dark/60 backdrop-blur-xs"
            />
            <motion.div
              initial={{ scale: 0.95, opacity: 0 }}
              animate={{ scale: 1, opacity: 1 }}
              exit={{ scale: 0.95, opacity: 0 }}
              className="max-w-md w-full bg-white rounded-2xl p-8 border border-primary/5 shadow-2xl relative z-10 text-center"
            >
              <h4 className="font-display text-xl text-dark uppercase mb-3">Delete Section?</h4>
              <p className="font-body text-sm text-muted leading-relaxed mb-6">
                Are you sure you want to delete **Grade {deleteConfirmSec.grade} — {deleteConfirmSec.name}**? 
                <br />
                <span className="text-red-500 font-bold">WARNING:</span> This action will automatically delete all students enrolled in this section from the database roster!
              </p>
              <div className="flex gap-4">
                <button
                  onClick={handleDeleteSectionConfirm}
                  className="flex-1 py-3 bg-red-600 hover:bg-red-700 text-white font-body font-semibold text-sm rounded-xl cursor-pointer"
                >
                  Yes, Delete Roster
                </button>
                <button
                  onClick={() => setDeleteConfirmSec(null)}
                  className="flex-1 py-3 bg-transparent border border-primary-dk/20 text-muted hover:text-dark font-body text-sm rounded-xl cursor-pointer"
                >
                  Cancel
                </button>
              </div>
            </motion.div>
          </div>
        )}
      </AnimatePresence>

      {/* CONFIRM STUDENT DELETE MODAL OVERLAY */}
      <AnimatePresence>
        {deleteConfirmStud && (
          <div className="fixed inset-0 z-[110] flex items-center justify-center p-6">
            <motion.div
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              exit={{ opacity: 0 }}
              onClick={() => setDeleteConfirmStud(null)}
              className="absolute inset-0 bg-dark/60 backdrop-blur-xs"
            />
            <motion.div
              initial={{ scale: 0.95, opacity: 0 }}
              animate={{ scale: 1, opacity: 1 }}
              exit={{ scale: 0.95, opacity: 0 }}
              className="max-w-md w-full bg-white rounded-2xl p-8 border border-primary/5 shadow-2xl relative z-10 text-center"
            >
              <h4 className="font-display text-xl text-dark uppercase mb-3">Remove Student?</h4>
              <p className="font-body text-sm text-muted leading-relaxed mb-6">
                Are you sure you want to remove **{deleteConfirmStud.name}** from the active section roster?
              </p>
              <div className="flex gap-4">
                <button
                  onClick={handleDeleteStudentConfirm}
                  className="flex-1 py-3 bg-red-600 hover:bg-red-700 text-white font-body font-semibold text-sm rounded-xl cursor-pointer"
                >
                  Yes, Delete Record
                </button>
                <button
                  onClick={() => setDeleteConfirmStud(null)}
                  className="flex-1 py-3 bg-transparent border border-primary-dk/20 text-muted hover:text-dark font-body text-sm rounded-xl cursor-pointer"
                >
                  Cancel
                </button>
              </div>
            </motion.div>
          </div>
        )}
      </AnimatePresence>

      {/* CONFIRM USER DELETE MODAL OVERLAY */}
      <AnimatePresence>
        {deleteConfirmUser && (
          <div className="fixed inset-0 z-[110] flex items-center justify-center p-6">
            <motion.div
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              exit={{ opacity: 0 }}
              onClick={() => setDeleteConfirmUser(null)}
              className="absolute inset-0 bg-dark/60 backdrop-blur-xs"
            />
            <motion.div
              initial={{ scale: 0.95, opacity: 0 }}
              animate={{ scale: 1, opacity: 1 }}
              exit={{ scale: 0.95, opacity: 0 }}
              className="max-w-md w-full bg-white rounded-2xl p-8 border border-primary/5 shadow-2xl relative z-10 text-center"
            >
              <h4 className="font-display text-xl text-dark uppercase mb-3">Delete Staff Account?</h4>
              <p className="font-body text-sm text-muted leading-relaxed mb-6">
                Are you sure you want to permanently delete the administrator account **{deleteConfirmUser.email}**?
                <br />
                <span className="text-red-500 font-bold">WARNING:</span> This action cannot be undone. They will immediately lose all administrative dashboard access.
              </p>
              <div className="flex gap-4">
                <button
                  onClick={handleDeleteUserConfirm}
                  className="flex-1 py-3 bg-red-600 hover:bg-red-700 text-white font-body font-semibold text-sm rounded-xl cursor-pointer"
                >
                  Yes, Delete Account
                </button>
                <button
                  onClick={() => setDeleteConfirmUser(null)}
                  className="flex-1 py-3 bg-transparent border border-primary-dk/20 text-muted hover:text-dark font-body text-sm rounded-xl cursor-pointer"
                >
                  Cancel
                </button>
              </div>
            </motion.div>
          </div>
        )}
      </AnimatePresence>

      <Footer />
    </PageWrapper>
  )
}
