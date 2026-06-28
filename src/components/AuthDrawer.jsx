import { useState, useEffect } from 'react'
import { useNavigate } from 'react-router-dom'
import { motion, AnimatePresence } from 'framer-motion'
import { X, Lock, Mail, Eye, EyeOff, ShieldCheck, Database, Award, Users, KeyRound, UserCheck, ShieldAlert } from 'lucide-react'
import { useAuth } from '../context/AuthContext'

export default function AuthDrawer() {
  const { isDrawerOpen, closeDrawer, isLoggedIn, userEmail, userRole, login, logout, refreshTrigger, triggerRefresh } = useAuth()
  
  // Toggles between SignIn, Register, and OTP Verification views
  const [isRegister, setIsRegister] = useState(false)
  const [isVerifying, setIsVerifying] = useState(false)
  
  // Form Fields
  const [email, setEmail] = useState('')
  const [password, setPassword] = useState('')
  const [confirmPassword, setConfirmPassword] = useState('')
  const [otp, setOtp] = useState('')
  const [showPassword, setShowPassword] = useState(false)
  
  // UI Indicators
  const [loading, setLoading] = useState(false)
  const [error, setError] = useState('')
  const [successMsg, setSuccessMsg] = useState('')
  
  // DB Metrics
  const [stats, setStats] = useState({ sections: 0, students: 0 })
  
  // Admin Request status for regular users
  const [adminRequest, setAdminRequest] = useState(null)
  const [reqFullName, setReqFullName] = useState('')
  const [reqDesignation, setReqDesignation] = useState('')
  const [reqJustification, setReqJustification] = useState('')
  const [reqLoading, setReqLoading] = useState(false)
  const [reqError, setReqError] = useState('')
  const [reqSuccess, setReqSuccess] = useState('')
  const [showReqForm, setShowReqForm] = useState(false)

  const navigate = useNavigate()

  // Fetch user's own admin request status if userRole is 'user'
  useEffect(() => {
    if (isLoggedIn && userRole === 'user' && isDrawerOpen) {
      setReqLoading(true)
      fetch('/api/admin-requests/my-status', {
        headers: { 'x-admin-email': userEmail }
      })
        .then(res => {
          if (res.ok) return res.json()
          return null
        })
        .then(data => {
          setAdminRequest(data)
        })
        .catch(() => {})
        .finally(() => setReqLoading(false))
    }
  }, [isLoggedIn, userRole, isDrawerOpen, userEmail, refreshTrigger])

  const handleRequestSubmit = async (e) => {
    e.preventDefault()
    setReqError('')
    setReqSuccess('')
    setReqLoading(true)

    try {
      const res = await fetch('/api/admin-requests', {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
          'x-admin-email': userEmail
        },
        body: JSON.stringify({
          full_name: reqFullName,
          designation: reqDesignation,
          justification: reqJustification
        })
      })

      const data = await res.json()
      if (!res.ok) {
        throw new Error(data.detail || 'Failed to submit request.')
      }

      setReqSuccess('Admin application submitted successfully!')
      setAdminRequest(data)
      setReqFullName('')
      setReqDesignation('')
      setReqJustification('')
      setShowReqForm(false)
      triggerRefresh()
    } catch (err) {
      setReqError(err.message)
    } finally {
      setReqLoading(false)
    }
  }

  // Reset fields on drawer toggle
  useEffect(() => {
    if (!isDrawerOpen) {
      setEmail('')
      setPassword('')
      setConfirmPassword('')
      setOtp('')
      setError('')
      setSuccessMsg('')
      setIsVerifying(false)
    }
  }, [isDrawerOpen])

  // Fetch live stats when authenticated
  useEffect(() => {
    if (isLoggedIn && isDrawerOpen) {
      fetch('/api/sections')
        .then(res => res.json())
        .then(sectionsData => {
          let totalStudents = 0
          const studentPromises = sectionsData.map(sec => 
            fetch(`/api/sections/${sec.id}/students`)
              .then(res => res.json())
              .then(studentsData => {
                totalStudents += studentsData.length
              })
              .catch(() => {})
          )
          
          Promise.all(studentPromises).then(() => {
            setStats({
              sections: sectionsData.length,
              students: totalStudents
            })
          })
        })
        .catch(() => {
          setStats({ sections: 12, students: 8 })
        })
    }
  }, [isLoggedIn, isDrawerOpen, refreshTrigger])

  const handleLogin = async (e) => {
    e.preventDefault()
    setError('')
    setLoading(true)

    try {
      const response = await fetch('/api/auth/login', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ email, password })
      })

      const data = await response.json()
      if (!response.ok) {
        throw new Error(data.detail || 'Failed to authenticate admin.')
      }

      login(data.email, data.token, data.role)
      setSuccessMsg('Logged in successfully!')
      setTimeout(() => {
        setSuccessMsg('')
      }, 1500)
    } catch (err) {
      setError(err.message)
      if (err.message.toLowerCase().includes("not verified")) {
        setTimeout(() => {
          setIsVerifying(true)
          setError('')
        }, 1800)
      }
    } finally {
      setLoading(false)
    }
  }

  const handleRegister = async (e) => {
    e.preventDefault()
    setError('')
    setLoading(true)

    if (password !== confirmPassword) {
      setError('Passwords do not match.')
      setLoading(false)
      return
    }

    try {
      const response = await fetch('/api/auth/register', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ email, password })
      })

      const data = await response.json()
      if (!response.ok) {
        throw new Error(data.detail || 'Registration failed.')
      }

      setSuccessMsg('One-Time Passcode generated! Please check your email or terminal console.')
      setTimeout(() => {
        setSuccessMsg('')
        setIsVerifying(true)
      }, 1800)
    } catch (err) {
      setError(err.message)
    } finally {
      setLoading(false)
    }
  }

  const handleVerify = async (e) => {
    e.preventDefault()
    setError('')
    setLoading(true)

    if (otp.length !== 6 || isNaN(otp)) {
      setError('Please enter a valid 6-digit passcode.')
      setLoading(false)
      return
    }

    try {
      const response = await fetch('/api/auth/verify', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ email, otp })
      })

      const data = await response.json()
      if (!response.ok) {
        throw new Error(data.detail || 'Verification code invalid or expired.')
      }

      setSuccessMsg('Account successfully verified!')
      setTimeout(() => {
        login(data.email, data.token, data.role)
        setSuccessMsg('')
        setIsVerifying(false)
        setIsRegister(false)
        setOtp('')
      }, 1500)
    } catch (err) {
      setError(err.message)
    } finally {
      setLoading(false)
    }
  }

  const handleSignOut = () => {
    logout()
    navigate('/home')
  }

  const handleAdminDashboardRedirect = () => {
    closeDrawer()
    navigate('/home/admin')
  }

  return (
    <AnimatePresence>
      {isDrawerOpen && (
        <>
          {/* Frosted glass overlay backdrop */}
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            onClick={closeDrawer}
            className="fixed inset-0 z-[100] bg-dark/60 backdrop-blur-sm"
          />

          {/* Sliding Panel */}
          <motion.div
            initial={{ x: '100%' }}
            animate={{ x: 0 }}
            exit={{ x: '100%' }}
            transition={{ type: 'spring', damping: 30, stiffness: 260 }}
            className="fixed top-0 right-0 h-full w-full sm:w-[420px] bg-dark/95 border-l border-primary-dk/30 z-[101] shadow-2xl flex flex-col justify-between overflow-y-auto"
          >
            {/* Header */}
            <div className="p-6 flex justify-between items-center border-b border-primary-dk/20">
              <div className="flex items-center gap-2.5">
                <Lock className="text-accent h-5 w-5" />
                <span className="font-display font-bold text-lg tracking-wider text-white">
                  {isLoggedIn ? 'ADMIN HUB' : isVerifying ? 'VERIFY SECURITY' : isRegister ? 'PORTAL REGISTER' : 'PORTAL SECURE SIGN-IN'}
                </span>
              </div>
              <button
                onClick={closeDrawer}
                className="text-white/60 hover:text-accent p-1.5 rounded-lg transition-colors focus:outline-none"
              >
                <X className="h-5 w-5" />
              </button>
            </div>

            {/* Content Area */}
            <div className="flex-1 px-8 py-10">
              {isLoggedIn ? (
                userRole === 'user' ? (
                  /* STANDARD MEMBER / USER HUD PANEL */
                  <motion.div 
                    initial={{ opacity: 0, y: 10 }}
                    animate={{ opacity: 1, y: 0 }}
                    className="space-y-6 text-center"
                  >
                    <div className="flex flex-col items-center">
                      <div className="h-16 w-16 bg-white/10 border border-white/20 rounded-full flex items-center justify-center mb-3">
                        <Users className="h-9 w-9 text-white" />
                      </div>
                      <h3 className="font-display text-lg text-white font-semibold">Welcome Member</h3>
                      <p className="font-body text-xs text-muted mt-1 italic">{userEmail}</p>
                      
                      {/* Dynamic Role Badge */}
                      <div className="mt-3.5">
                        <span className="inline-block px-3.5 py-1 text-[10px] uppercase tracking-wider font-body font-bold rounded-full border border-white/15 bg-white/5 text-white/95">
                          👤 Standard Member
                        </span>
                      </div>
                      <div className="h-[2px] w-12 bg-accent mt-5 mb-2" />
                    </div>

                    {/* School Wall Access */}
                    <div className="space-y-4">
                      <button
                        onClick={() => {
                          closeDrawer()
                          navigate('/home/wall')
                        }}
                        className="w-full py-3.5 bg-primary hover:bg-primary-dk text-white font-body font-semibold tracking-wide rounded-xl shadow-lg border border-primary-dk transition-all hover:scale-[1.02] flex justify-center items-center gap-2 focus:outline-none cursor-pointer"
                      >
                        Explore School Wall Feed
                      </button>
                    </div>

                    {/* Admin Access Application Card */}
                    <div className="bg-dark/50 border border-primary-dk/35 rounded-xl p-5 text-left space-y-4 shadow-md">
                      {reqError && (
                        <div className="bg-red-500/10 border border-red-500/30 text-red-400 p-2.5 rounded-lg text-xs font-body text-center">
                          {reqError}
                        </div>
                      )}
                      {reqSuccess && (
                        <div className="bg-primary/10 border border-primary/30 text-accent p-2.5 rounded-lg text-xs font-body text-center">
                          {reqSuccess}
                        </div>
                      )}

                      {!showReqForm && (!adminRequest || adminRequest.status === 'rejected') && (
                        <div className="space-y-3">
                          <h4 className="font-display text-sm font-semibold text-white">Adviser Admin Access</h4>
                          <p className="font-body text-xs text-muted leading-relaxed">
                            Are you a class adviser, teacher, or registrar? Request administrative permissions to manage rosters and configure classroom listings.
                          </p>
                          {adminRequest && adminRequest.status === 'rejected' && (
                            <div className="bg-red-500/5 border border-red-500/20 text-red-400/80 p-2.5 rounded-lg text-[10px] font-body">
                              ⚠️ Your previous request was rejected. Please resubmit with clearer justification details.
                            </div>
                          )}
                          <button
                            onClick={() => {
                              setShowReqForm(true)
                              setReqError('')
                              setReqSuccess('')
                            }}
                            className="w-full py-2 bg-transparent border border-accent/40 text-accent hover:bg-accent/10 font-body text-xs font-semibold rounded-lg transition-all focus:outline-none cursor-pointer text-center"
                          >
                            Apply for Admin Access
                          </button>
                        </div>
                      )}

                      {showReqForm && (
                        <form onSubmit={handleRequestSubmit} className="space-y-3">
                          <h4 className="font-display text-sm font-semibold text-white">Apply for Admin Role</h4>
                          
                          <div className="space-y-1">
                            <label className="block text-[10px] uppercase tracking-wider text-muted font-body font-semibold">Full Name</label>
                            <input
                              type="text"
                              required
                              value={reqFullName}
                              onChange={e => setReqFullName(e.target.value)}
                              placeholder="e.g. Dela Cruz, Juan A."
                              className="w-full px-3 py-2 bg-dark/80 border border-primary-dk/30 rounded-lg font-body text-xs text-white placeholder-white/35 focus:outline-none focus:ring-1 focus:ring-primary focus:border-transparent transition-all"
                            />
                          </div>

                          <div className="space-y-1">
                            <label className="block text-[10px] uppercase tracking-wider text-muted font-body font-semibold">School Designation</label>
                            <input
                              type="text"
                              required
                              value={reqDesignation}
                              onChange={e => setReqDesignation(e.target.value)}
                              placeholder="e.g. Grade 10 Adviser / Registrar Staff"
                              className="w-full px-3 py-2 bg-dark/80 border border-primary-dk/30 rounded-lg font-body text-xs text-white placeholder-white/35 focus:outline-none focus:ring-1 focus:ring-primary focus:border-transparent transition-all"
                            />
                          </div>

                          <div className="space-y-1">
                            <label className="block text-[10px] uppercase tracking-wider text-muted font-body font-semibold">Justification Reason</label>
                            <textarea
                              required
                              value={reqJustification}
                              onChange={e => setReqJustification(e.target.value)}
                              placeholder="Explain why your account needs administrative database write permissions..."
                              rows="3"
                              className="w-full px-3 py-2 bg-dark/80 border border-primary-dk/30 rounded-lg font-body text-xs text-white placeholder-white/35 focus:outline-none focus:ring-1 focus:ring-primary focus:border-transparent transition-all resize-none"
                            />
                          </div>

                          <div className="flex gap-2 pt-1">
                            <button
                              type="submit"
                              disabled={reqLoading}
                              className="flex-1 py-1.5 bg-accent hover:bg-accent/80 text-dark font-body text-xs font-bold rounded-lg transition-all focus:outline-none cursor-pointer text-center"
                            >
                              {reqLoading ? 'Submitting...' : 'Submit'}
                            </button>
                            <button
                              type="button"
                              onClick={() => {
                                setShowReqForm(false)
                                setReqError('')
                              }}
                              className="flex-1 py-1.5 bg-transparent border border-white/10 hover:border-white/20 text-white/85 font-body text-xs rounded-lg transition-all focus:outline-none cursor-pointer text-center"
                            >
                              Cancel
                            </button>
                          </div>
                        </form>
                      )}

                      {adminRequest && adminRequest.status === 'pending' && (
                        <div className="space-y-3">
                          <h4 className="font-display text-sm font-semibold text-white flex items-center gap-1.5">
                            <span className="animate-pulse h-2 w-2 rounded-full bg-yellow-400" />
                            Application Status
                          </h4>
                          <div className="bg-yellow-400/5 border border-yellow-400/20 rounded-lg p-3 space-y-2">
                            <div className="flex justify-between items-center text-[10px] uppercase font-semibold text-yellow-400">
                              <span>Under Review</span>
                              <span>⏳ Pending</span>
                            </div>
                            <div className="text-[11px] font-body text-muted leading-relaxed">
                              Your request submitted on <strong>{new Date(adminRequest.created_at).toLocaleDateString()}</strong> is pending review by the Super Admin.
                            </div>
                          </div>
                        </div>
                      )}
                    </div>

                    <button
                      onClick={closeDrawer}
                      className="w-full py-3 bg-transparent border border-white/10 hover:border-white/20 text-white/80 hover:text-white font-body text-sm rounded-xl transition-all focus:outline-none cursor-pointer"
                    >
                      Browse General School Website
                    </button>
                  </motion.div>
                ) : (
                  /* AUTHORIZED HUD PANEL */
                  <motion.div 
                    initial={{ opacity: 0, y: 10 }}
                    animate={{ opacity: 1, y: 0 }}
                    className="space-y-8 text-center"
                  >
                    <div className="flex flex-col items-center">
                      <div className="h-16 w-16 bg-primary/20 border border-accent/40 rounded-full flex items-center justify-center mb-3">
                        <ShieldCheck className="h-9 w-9 text-accent" />
                      </div>
                      <h3 className="font-display text-lg text-white font-semibold">Welcome Admin</h3>
                      <p className="font-body text-xs text-muted mt-1 italic">{userEmail}</p>
                      
                      {/* Dynamic Role Badge */}
                      <div className="mt-3.5">
                        <span className={`inline-block px-3.5 py-1 text-[10px] uppercase tracking-wider font-body font-bold rounded-full border ${
                          userRole === 'super_admin' 
                            ? 'bg-accent/15 border-accent/40 text-accent' 
                            : 'bg-primary/20 border-primary-dk/40 text-primary-light text-white'
                        }`}>
                          {userRole === 'super_admin' ? '👑 Super Admin' : '🛡️ Staff Admin'}
                        </span>
                      </div>
                      <div className="h-[2px] w-12 bg-accent mt-5 mb-2" />
                    </div>

                    {/* DB Stats Counters */}
                    <div className="bg-dark/50 border border-primary-dk/35 rounded-xl p-6 grid grid-cols-2 gap-4 divide-x divide-primary-dk/20 shadow-md">
                      <div className="flex flex-col items-center">
                        <Award className="h-5 w-5 text-accent mb-2" />
                        <span className="text-2xl font-bold font-display text-white">{stats.sections}</span>
                        <span className="text-[10px] uppercase text-muted tracking-wider mt-1">Sections</span>
                      </div>
                      <div className="flex flex-col items-center">
                        <Users className="h-5 w-5 text-accent mb-2" />
                        <span className="text-2xl font-bold font-display text-white">{stats.students}</span>
                        <span className="text-[10px] uppercase text-muted tracking-wider mt-1">Students</span>
                      </div>
                    </div>

                    {/* Actions Grid */}
                    <div className="space-y-4 pt-4">
                      <button
                        onClick={handleAdminDashboardRedirect}
                        className="w-full py-3.5 bg-primary hover:bg-primary-dk text-white font-body font-semibold tracking-wide rounded-xl shadow-lg border border-primary-dk transition-all hover:scale-[1.02] focus:outline-none cursor-pointer"
                      >
                        Open Administrative Dashboard
                      </button>
                      <button
                        onClick={() => {
                          closeDrawer()
                          navigate('/home/wall')
                        }}
                        className="w-full py-3 bg-transparent border border-white/10 hover:border-white/20 text-white/80 hover:text-white font-body text-sm rounded-xl transition-all focus:outline-none cursor-pointer"
                      >
                        Explore School Wall
                      </button>
                    </div>
                  </motion.div>
                )
              ) : isVerifying ? (
                /* 6-DIGIT OTP VERIFICATION VIEW */
                <motion.div
                  initial={{ opacity: 0, x: 20 }}
                  animate={{ opacity: 1, x: 0 }}
                  className="space-y-6"
                >
                  <div className="text-center space-y-2">
                    <div className="h-14 w-14 bg-accent/15 border border-accent/30 rounded-full flex items-center justify-center mx-auto mb-4">
                      <KeyRound className="h-7 w-7 text-accent" />
                    </div>
                    <h3 className="font-display text-base text-white uppercase tracking-wider font-semibold">Verify Passcode</h3>
                    <p className="font-body text-xs text-muted leading-relaxed">
                      Enter the 6-digit administrative verification passcode sent to **{email}**.
                    </p>
                  </div>

                  {error && (
                    <motion.div
                      initial={{ opacity: 0, scale: 0.95 }}
                      animate={{ opacity: 1, scale: 1 }}
                      className="bg-red-500/10 border border-red-500/30 text-red-400 p-3 rounded-lg text-xs font-body text-center"
                    >
                      {error}
                    </motion.div>
                  )}

                  {successMsg && (
                    <motion.div
                      initial={{ opacity: 0, scale: 0.95 }}
                      animate={{ opacity: 1, scale: 1 }}
                      className="bg-primary/10 border border-primary/30 text-accent p-3 rounded-lg text-xs font-body text-center animate-pulse"
                    >
                      {successMsg}
                    </motion.div>
                  )}

                  <form onSubmit={handleVerify} className="space-y-6">
                    {/* Centered Passcode Field */}
                    <div className="space-y-2">
                      <label className="block text-center text-xs uppercase tracking-wider text-muted font-body mb-2 font-semibold">
                        Enter 6-Digit Code
                      </label>
                      <input
                        type="text"
                        maxLength="6"
                        required
                        value={otp}
                        onChange={(e) => setOtp(e.target.value.replace(/\D/g, ''))}
                        placeholder="000000"
                        className="w-full py-4 bg-dark/60 border border-primary-dk/40 rounded-xl font-display font-bold text-2xl text-accent text-center placeholder-white/10 tracking-[0.8em] pl-[0.8em] focus:outline-none focus:ring-2 focus:ring-primary focus:border-transparent transition-all"
                      />
                    </div>

                    <button
                      type="submit"
                      disabled={loading}
                      className="w-full py-3.5 bg-primary hover:bg-primary-dk text-white font-body font-semibold tracking-wide rounded-xl shadow-lg border border-primary-dk transition-all hover:scale-[1.02] flex justify-center items-center gap-2 focus:outline-none cursor-pointer"
                    >
                      {loading ? (
                        <span className="h-5 w-5 border-2 border-white border-t-transparent rounded-full animate-spin" />
                      ) : (
                        'Verify & Sign In'
                      )}
                    </button>
                  </form>

                  <div className="text-center pt-2">
                    <button
                      type="button"
                      onClick={() => {
                        setIsVerifying(false)
                        setError('')
                      }}
                      className="font-body text-xs text-muted hover:text-white underline underline-offset-4 transition-colors focus:outline-none cursor-pointer"
                    >
                      &larr; Back to Registration
                    </button>
                  </div>
                </motion.div>
              ) : (
                /* AUTHENTICATION FORM (LOGIN / REGISTER) */
                <div className="space-y-6">
                  {error && (
                    <motion.div
                      initial={{ opacity: 0, scale: 0.95 }}
                      animate={{ opacity: 1, scale: 1 }}
                      className="bg-red-500/10 border border-red-500/30 text-red-400 p-3 rounded-lg text-xs font-body text-center"
                    >
                      {error}
                    </motion.div>
                  )}

                  {successMsg && (
                    <motion.div
                      initial={{ opacity: 0, scale: 0.95 }}
                      animate={{ opacity: 1, scale: 1 }}
                      className="bg-primary/10 border border-primary/30 text-accent p-3 rounded-lg text-xs font-body text-center"
                    >
                      {successMsg}
                    </motion.div>
                  )}

                  <form onSubmit={isRegister ? handleRegister : handleLogin} className="space-y-5">
                    {/* Email Input */}
                    <div>
                      <label className="block text-xs uppercase tracking-wider text-muted font-body mb-2 font-semibold">
                        Email Address
                      </label>
                      <div className="relative">
                        <Mail className="absolute left-3 top-3 h-4.5 w-4.5 text-muted" />
                        <input
                          type="email"
                          required
                          value={email}
                          onChange={(e) => setEmail(e.target.value)}
                          placeholder="e.g. admin@rvfmhs.edu.ph"
                          className="w-full pl-10 pr-4 py-3 bg-dark border border-primary-dk/30 rounded-xl font-body text-sm text-white placeholder-white/30 focus:outline-none focus:ring-2 focus:ring-primary focus:border-transparent transition-all"
                        />
                      </div>
                    </div>

                    {/* Password Input */}
                    <div>
                      <label className="block text-xs uppercase tracking-wider text-muted font-body mb-2 font-semibold">
                        Password
                      </label>
                      <div className="relative">
                        <Lock className="absolute left-3 top-3 h-4.5 w-4.5 text-muted" />
                        <input
                          type={showPassword ? 'text' : 'password'}
                          required
                          value={password}
                          onChange={(e) => setPassword(e.target.value)}
                          placeholder="••••••••"
                          className="w-full pl-10 pr-10 py-3 bg-dark border border-primary-dk/30 rounded-xl font-body text-sm text-white placeholder-white/30 focus:outline-none focus:ring-2 focus:ring-primary focus:border-transparent transition-all"
                        />
                        <button
                          type="button"
                          onClick={() => setShowPassword(!showPassword)}
                          className="absolute right-3 top-3 text-white/40 hover:text-accent focus:outline-none"
                        >
                          {showPassword ? <EyeOff className="h-4.5 w-4.5" /> : <Eye className="h-4.5 w-4.5" />}
                        </button>
                      </div>
                    </div>

                    {/* Confirm Password (Register State Only) */}
                    {isRegister && (
                      <motion.div
                        initial={{ opacity: 0, height: 0 }}
                        animate={{ opacity: 1, height: 'auto' }}
                        className="space-y-2"
                      >
                        <label className="block text-xs uppercase tracking-wider text-muted font-body mb-2 font-semibold">
                          Confirm Password
                        </label>
                        <div className="relative">
                          <Lock className="absolute left-3 top-3 h-4.5 w-4.5 text-muted" />
                          <input
                            type={showPassword ? 'text' : 'password'}
                            required
                            value={confirmPassword}
                            onChange={(e) => setConfirmPassword(e.target.value)}
                            placeholder="••••••••"
                            className="w-full pl-10 pr-4 py-3 bg-dark border border-primary-dk/30 rounded-xl font-body text-sm text-white placeholder-white/30 focus:outline-none focus:ring-2 focus:ring-primary focus:border-transparent transition-all"
                          />
                        </div>
                      </motion.div>
                    )}

                    {/* Submit Button */}
                    <button
                      type="submit"
                      disabled={loading}
                      className="w-full py-3.5 bg-primary hover:bg-primary-dk text-white font-body font-semibold tracking-wide rounded-xl shadow-lg border border-primary-dk transition-all hover:scale-[1.02] flex justify-center items-center gap-2 focus:outline-none disabled:opacity-50 disabled:hover:scale-100 cursor-pointer"
                    >
                      {loading ? (
                        <span className="h-5 w-5 border-2 border-white border-t-transparent rounded-full animate-spin" />
                      ) : isRegister ? (
                        'Register Secure Account'
                      ) : (
                        'Verify & Secure Sign In'
                      )}
                    </button>
                  </form>

                  {/* Toggle Form Trigger */}
                  <div className="text-center pt-4 flex flex-col gap-2.5">
                    <button
                      onClick={() => {
                        setIsRegister(!isRegister)
                        setError('')
                      }}
                      className="font-body text-xs text-accent hover:text-accent/80 underline underline-offset-4 transition-colors focus:outline-none cursor-pointer"
                    >
                      {isRegister ? 'Already have an account? Sign In' : 'Need administrative privileges? Register'}
                    </button>
                    {!isRegister && (
                      <button
                        onClick={() => {
                          setIsVerifying(true)
                          setError('')
                        }}
                        className="font-body text-xs text-muted hover:text-white underline underline-offset-4 transition-colors focus:outline-none cursor-pointer"
                      >
                        Enter verification code for unverified account
                      </button>
                    )}
                  </div>
                </div>
              )}
            </div>

            {/* Footer / Sign Out bar */}
            {isLoggedIn && (
              <div className="p-6 bg-dark border-t border-primary-dk/20 flex justify-between items-center text-xs font-body">
                <span className="text-muted">SECURE CONNECTION ENABLED</span>
                <button
                  onClick={handleSignOut}
                  className="text-red-400 hover:text-red-300 font-semibold transition-colors focus:outline-none cursor-pointer"
                >
                  SIGN OUT
                </button>
              </div>
            )}
          </motion.div>
        </>
      )}
    </AnimatePresence>
  )
}
