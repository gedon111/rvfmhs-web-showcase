import { useState, useEffect, useRef } from 'react'
import { motion, AnimatePresence } from 'framer-motion'
import { 
  MessageSquare, Image as ImageIcon, Trash2, User, Clock, Sparkles, Lock, 
  Camera, X, RefreshCw, Pin, Bookmark, Video, Send, Heart, ArrowUp, ArrowDown, 
  ThumbsUp, ThumbsDown, Info, ShieldAlert, Check, Flame
} from 'lucide-react'
import { useAuth } from '../context/AuthContext'
import PageWrapper from '../components/PageWrapper'
import Footer from '../components/Footer'

// Helper to compress image before base64 conversion
const compressImage = (file) => {
  return new Promise((resolve) => {
    const img = new Image()
    img.src = URL.createObjectURL(file)
    img.onload = () => {
      const canvas = document.createElement('canvas')
      const maxDim = 1200
      let width = img.width
      let height = img.height

      if (width > maxDim || height > maxDim) {
        if (width > height) {
          height = Math.round((height * maxDim) / width)
          width = maxDim
        } else {
          width = Math.round((width * maxDim) / height)
          height = maxDim
        }
      }

      canvas.width = width
      canvas.height = height
      const ctx = canvas.getContext('2d')
      ctx.drawImage(img, 0, 0, width, height)
      canvas.toBlob((blob) => {
        const reader = new FileReader()
        reader.onloadend = () => {
          resolve(reader.result)
        }
        reader.readAsDataURL(blob)
      }, 'image/jpeg', 0.8)
    }
  })
}

export default function SchoolWallPage() {
  const { isLoggedIn, openDrawer, userEmail, userRole, isSuperAdmin } = useAuth()
  const isAdmin = userRole === 'admin' || userRole === 'super_admin'

  // Social Feed States
  const [activeTab, setActiveTab] = useState('school') // 'school' | 'freedom' | 'community' | 'student_leader'
  const [isAnonymous, setIsAnonymous] = useState(true) // For Freedom Wall confessions
  const [posts, setPosts] = useState([])
  const [loading, setLoading] = useState(false)
  const [refreshing, setRefreshing] = useState(false)
  const [errorMsg, setErrorMsg] = useState('')
  const [successMsg, setSuccessMsg] = useState('')

  // Topics States (Community Feed Only)
  const [topics, setTopics] = useState([])
  const [selectedTopic, setSelectedTopic] = useState('All')
  const [showTopicForm, setShowTopicForm] = useState(false)
  const [newTopicName, setNewTopicName] = useState('')
  const [newTopicSlug, setNewTopicSlug] = useState('')

  // Create Post Form States
  const [postTitle, setPostTitle] = useState('') // Admins only
  const [content, setContent] = useState('')
  const [imageData, setImageData] = useState(null)
  const [videoData, setVideoData] = useState(null)
  const [mediaLoading, setMediaLoading] = useState(false)
  const [posting, setPosting] = useState(false)

  // Comments Column States
  const [activePostId, setActivePostId] = useState(null)
  const [commentsList, setCommentsList] = useState([])
  const [commentsLoading, setCommentsLoading] = useState(false)
  const [commentInput, setCommentInput] = useState('')
  const [commentReplyTo, setCommentReplyTo] = useState(null) // { commentId, author_email }
  
  // Super-Admin Post Audit Metadata Overlay
  const [auditMetadata, setAuditMetadata] = useState(null) // { id, ip_address, device_info, ... }
  const [auditLoading, setAuditLoading] = useState(false)

  // Media zoom preview overlay
  const [mediaPreviewUrl, setMediaPreviewUrl] = useState(null)

  // Delete moderation
  const [deleteConfirmId, setDeleteConfirmId] = useState(null)

  // Fetch feed posts
  const fetchFeed = async (showIndicator = false, wallType = activeTab, topicSlug = selectedTopic) => {
    if (showIndicator) setRefreshing(true)
    else setLoading(true)
    setErrorMsg('')
    try {
      const headers = { 'x-admin-email': userEmail || '' }
      let url = `/api/posts?wall_type=${wallType}`
      if (wallType === 'community' && topicSlug !== 'All') {
        url += `&topic_slug=${topicSlug}`
      }
      const res = await fetch(url, { headers })
      if (!res.ok) throw new Error('Failed to load social wall feed.')
      const data = await res.json()
      if (Array.isArray(data)) {
        setPosts(data)
        // Select first post comments by default if activePostId is not set
        if (data.length > 0 && !activePostId) {
          setActivePostId(data[0].id)
        }
      }
    } catch (err) {
      setErrorMsg(err.message)
    } finally {
      setLoading(false)
      setRefreshing(false)
    }
  }

  // Fetch Community feed Topics
  const fetchTopics = async () => {
    try {
      const headers = { 'x-admin-email': userEmail || '' }
      const res = await fetch('/api/topics', { headers })
      if (res.ok) {
        const data = await res.json()
        setTopics(data)
      }
    } catch (err) {}
  }

  // Poll for posts
  useEffect(() => {
    if (isLoggedIn) {
      fetchFeed(false, activeTab, selectedTopic)
      if (activeTab === 'community') {
        fetchTopics()
      }
      const interval = setInterval(() => {
        fetchFeed(true, activeTab, selectedTopic)
      }, 10000)
      return () => clearInterval(interval)
    }
  }, [isLoggedIn, activeTab, selectedTopic])

  // Fetch comments of selected post
  useEffect(() => {
    if (activePostId && isLoggedIn) {
      fetchComments(activePostId)
    }
  }, [activePostId, isLoggedIn])

  const fetchComments = async (postId) => {
    setCommentsLoading(true)
    try {
      const headers = { 'x-admin-email': userEmail || '' }
      const res = await fetch(`/api/posts/${postId}/comments`, { headers })
      if (res.ok) {
        const data = await res.json()
        setCommentsList(data)
      }
    } catch (err) {}
    finally {
      setCommentsLoading(false)
    }
  }

  // Publish new post
  const handlePostSubmit = async (e) => {
    e.preventDefault()
    if (!content.trim() && !imageData && !videoData) return

    setPosting(true)
    setErrorMsg('')
    setSuccessMsg('')

    try {
      const res = await fetch('/api/posts', {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
          'x-admin-email': userEmail
        },
        body: JSON.stringify({
          title: activeTab === 'school' && isAdmin && postTitle ? postTitle : null,
          content: content,
          image_data: imageData,
          video_data: videoData,
          wall_type: activeTab,
          is_anonymous: activeTab === 'freedom' ? isAnonymous : false,
          topic_slug: activeTab === 'community' && selectedTopic !== 'All' ? selectedTopic : null
        })
      })

      const data = await res.json()
      if (!res.ok) throw new Error(data.detail || 'Failed to submit post.')

      setSuccessMsg(activeTab === 'school' && isAdmin && postTitle ? 'Announcement pinned and shared successfully!' : 'Post shared successfully!')
      setContent('')
      setPostTitle('')
      setImageData(null)
      setVideoData(null)
      fetchFeed(false, activeTab, selectedTopic)

      setTimeout(() => setSuccessMsg(''), 3000)
    } catch (err) {
      setErrorMsg(err.message)
    } finally {
      setPosting(false)
    }
  }

  // Instagram-style post Liking
  const handlePostLike = async (postId) => {
    try {
      const res = await fetch(`/api/posts/${postId}/like`, {
        method: 'POST',
        headers: { 'x-admin-email': userEmail }
      })
      if (res.ok) {
        const updatedPost = await res.json()
        setPosts(prev => prev.map(p => p.id === postId ? updatedPost : p))
      }
    } catch (err) {}
  }

  // Reddit-style post Upvote/Downvote (Community Feed only)
  const handlePostVote = async (postId, voteType) => {
    try {
      const res = await fetch(`/api/posts/${postId}/vote`, {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
          'x-admin-email': userEmail
        },
        body: JSON.stringify({ vote_type: voteType })
      })
      if (res.ok) {
        const updatedPost = await res.json()
        setPosts(prev => prev.map(p => p.id === postId ? updatedPost : p))
      }
    } catch (err) {}
  }

  // Comment Likes/Dislikes
  const handleCommentVote = async (commentId, voteType) => {
    try {
      const res = await fetch(`/api/comments/${commentId}/vote`, {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
          'x-admin-email': userEmail
        },
        body: JSON.stringify({ vote_type: voteType })
      })
      if (res.ok) {
        const updatedComment = await res.json()
        setCommentsList(prev => prev.map(c => c.id === commentId ? updatedComment : c))
      }
    } catch (err) {}
  }

  // Comment submission (Flat structure with replies mention)
  const handleCommentSubmit = async (e) => {
    e.preventDefault()
    if (!commentInput.trim()) return

    try {
      const text = commentInput.trim()
      const parentId = commentReplyTo ? commentReplyTo.parent_id : null
      const replyToName = commentReplyTo ? commentReplyTo.author_email : null

      const res = await fetch(`/api/posts/${activePostId}/comments`, {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
          'x-admin-email': userEmail
        },
        body: JSON.stringify({
          content: text,
          parent_id: parentId,
          reply_to_name: replyToName
        })
      })

      if (res.ok) {
        setCommentInput('')
        setCommentReplyTo(null)
        fetchComments(activePostId)
      }
    } catch (err) {}
  }

  // Propose a new Topic (Community Feed only)
  const handleProposeTopic = async (e) => {
    e.preventDefault()
    if (!newTopicName.trim() || !newTopicSlug.trim()) return
    setErrorMsg('')
    try {
      const res = await fetch('/api/topics', {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
          'x-admin-email': userEmail
        },
        body: JSON.stringify({
          id: newTopicSlug.trim(),
          name: newTopicName.trim()
        })
      })
      if (res.ok) {
        setSuccessMsg('Topic proposal submitted! Awaiting administrator approval.')
        setNewTopicName('')
        setNewTopicSlug('')
        setShowTopicForm(false)
        fetchTopics()
        setTimeout(() => setSuccessMsg(''), 3000)
      } else {
        const data = await res.json()
        throw new Error(data.detail || 'Failed to submit topic.')
      }
    } catch (err) {
      setErrorMsg(err.message)
    }
  }

  // Approve a proposed Topic (Admins only)
  const handleApproveTopic = async (topicId) => {
    try {
      const res = await fetch(`/api/topics/${topicId}/approve`, {
        method: 'PUT',
        headers: { 'x-admin-email': userEmail }
      })
      if (res.ok) {
        setSuccessMsg('Topic approved successfully!')
        fetchTopics()
        setTimeout(() => setSuccessMsg(''), 3000)
      }
    } catch (err) {}
  }

  // Super-Admin Post Audit Metadata Fetch
  const handleFetchAudit = async (postId) => {
    setAuditLoading(true)
    setAuditMetadata(null)
    try {
      const res = await fetch(`/api/superadmin/posts/${postId}/audit`, {
        headers: { 'x-admin-email': userEmail }
      })
      if (res.ok) {
        const data = await res.json()
        setAuditMetadata(data)
      }
    } catch (err) {}
    finally {
      setAuditLoading(false)
    }
  }

  // Delete post
  const handlePostDelete = async (postId) => {
    setErrorMsg('')
    try {
      const res = await fetch(`/api/posts/${postId}`, {
        method: 'DELETE',
        headers: { 'x-admin-email': userEmail }
      })
      if (!res.ok) throw new Error('Failed to delete post.')
      setSuccessMsg('Post permanently deleted.')
      setDeleteConfirmId(null)
      fetchFeed(false, activeTab, selectedTopic)
      setTimeout(() => setSuccessMsg(''), 3000)
    } catch (err) {
      setErrorMsg(err.message)
    }
  }

  // Handle Client File processing
  const handleFileSelection = async (e) => {
    const file = e.target.files[0]
    if (!file) return
    setErrorMsg('')
    const isImage = file.type.startsWith('image/')
    const isVideo = file.type.startsWith('video/')
    if (!isImage && !isVideo) {
      setErrorMsg('Invalid file: Please upload an image or video.')
      return
    }
    setMediaLoading(true)
    try {
      if (isImage) {
        const compressedBase64 = await compressImage(file)
        setImageData(compressedBase64)
        setVideoData(null)
      } else if (isVideo) {
        const reader = new FileReader()
        reader.onloadend = () => {
          setVideoData(reader.result)
          setImageData(null)
        }
        reader.readAsDataURL(file)
      }
    } catch (err) {
      setErrorMsg('Error processing media file upload.')
    } finally {
      setMediaLoading(false)
    }
  }

  // Date formatting helpers
  const formatPostDate = (dateString) => {
    try {
      const date = new Date(dateString.endsWith('Z') ? dateString : dateString + 'Z')
      return date.toLocaleDateString('en-US', {
        month: 'short',
        day: 'numeric',
        hour: 'numeric',
        minute: '2-digit',
        hour12: true,
        timeZone: 'Asia/Manila'
      })
    } catch (e) {
      return dateString
    }
  }

  return (
    <PageWrapper>
      {/* Hero Header Banner */}
      <section className="bg-dark text-white py-20 text-center relative overflow-hidden">
        <div className="absolute inset-0 bg-[radial-gradient(circle_at_bottom_left,rgba(26,107,60,0.15),transparent_60%)] pointer-events-none" />
        <div className="absolute inset-0 bg-[radial-gradient(circle_at_top_right,rgba(209,163,55,0.08),transparent_50%)] pointer-events-none" />
        
        <div className="max-w-5xl mx-auto px-6 relative z-10 space-y-4">
          <motion.div
            initial={{ opacity: 0, scale: 0.95 }}
            animate={{ opacity: 1, scale: 1 }}
            className="inline-flex items-center gap-2 px-3 py-1 bg-primary/20 border border-primary/30 rounded-full text-xs uppercase tracking-widest text-primary-light font-body font-bold mb-2 text-white"
          >
            <Sparkles className="h-3.5 w-3.5 text-accent" />
            Interactive School Wall Portal
          </motion.div>
          <h1 className="font-display text-4xl md:text-5xl lg:text-6xl uppercase tracking-widest leading-tight">
            The School Wall
          </h1>
          <p className="font-body text-muted text-sm md:text-base max-w-xl mx-auto leading-relaxed">
            Double-column feeds layout. Pinned announcements, anonymous confessions, community boards with topic catalogs, and active student leader reports.
          </p>
        </div>
      </section>

      {/* Main Container Section */}
      <section className="bg-surface py-10 min-h-[600px]">
        <div className="max-w-7xl mx-auto px-4 md:px-6">
          {!isLoggedIn ? (
            /* Restricted for visitors */
            <motion.div
              initial={{ opacity: 0, y: 15 }}
              animate={{ opacity: 1, y: 0 }}
              className="bg-white/80 backdrop-blur-md rounded-3xl p-12 text-center shadow-xl border border-primary/5 space-y-6 max-w-lg mx-auto"
            >
              <div className="h-16 w-16 bg-primary/10 border border-accent/30 rounded-full flex items-center justify-center mx-auto mb-2">
                <Lock className="h-7 w-7 text-accent" />
              </div>
              <h2 className="font-display text-2xl uppercase tracking-wider text-dark font-bold">
                Registered Access Only
              </h2>
              <p className="font-body text-sm text-muted leading-relaxed">
                The school wall feeds are protected. Please sign in or register your verified adviser or student account to enter the wall portal.
              </p>
              <button
                onClick={openDrawer}
                className="w-full py-3.5 bg-primary hover:bg-primary-dk text-white font-body font-bold tracking-wide rounded-xl shadow-lg border border-primary-dk transition-all hover:scale-[1.02] cursor-pointer"
              >
                Sign In / Register Account
              </button>
            </motion.div>
          ) : (
            /* Main Double-Column Layout */
            <div className="space-y-6">
              
              {/* Tab Navigation */}
              <div className="flex justify-center border-b border-primary/10 pb-4 mb-2">
                <div className="bg-white/85 backdrop-blur-md border border-primary/5 rounded-2xl p-1.5 shadow-sm inline-flex gap-2 flex-wrap justify-center">
                  <button
                    onClick={() => {
                      setActiveTab('school')
                      setSelectedTopic('All')
                      setPosts([])
                    }}
                    className={`px-4 py-2 rounded-xl font-display text-[10px] md:text-xs font-bold uppercase tracking-wider transition-all duration-200 cursor-pointer ${
                      activeTab === 'school' ? 'bg-primary text-white shadow-md' : 'text-muted hover:text-primary hover:bg-primary/5'
                    }`}
                  >
                    📢 School Wall
                  </button>
                  <button
                    onClick={() => {
                      setActiveTab('freedom')
                      setSelectedTopic('All')
                      setPosts([])
                    }}
                    className={`px-4 py-2 rounded-xl font-display text-[10px] md:text-xs font-bold uppercase tracking-wider transition-all duration-200 cursor-pointer ${
                      activeTab === 'freedom' ? 'bg-primary text-white shadow-md' : 'text-muted hover:text-primary hover:bg-primary/5'
                    }`}
                  >
                    💬 Freedom Wall
                  </button>
                  <button
                    onClick={() => {
                      setActiveTab('community')
                      setSelectedTopic('All')
                      setPosts([])
                    }}
                    className={`px-4 py-2 rounded-xl font-display text-[10px] md:text-xs font-bold uppercase tracking-wider transition-all duration-200 cursor-pointer ${
                      activeTab === 'community' ? 'bg-primary text-white shadow-md' : 'text-muted hover:text-primary hover:bg-primary/5'
                    }`}
                  >
                    🤝 Community Feed
                  </button>
                  <button
                    onClick={() => {
                      setActiveTab('student_leader')
                      setSelectedTopic('All')
                      setPosts([])
                    }}
                    className={`px-4 py-2 rounded-xl font-display text-[10px] md:text-xs font-bold uppercase tracking-wider transition-all duration-200 cursor-pointer ${
                      activeTab === 'student_leader' ? 'bg-primary text-white shadow-md' : 'text-muted hover:text-primary hover:bg-primary/5'
                    }`}
                  >
                    👑 Student Leader
                  </button>
                </div>
              </div>

              {/* Status alerts */}
              {errorMsg && (
                <div className="bg-red-500/10 border border-red-500/30 text-red-700 p-3 text-xs font-body text-center rounded-xl max-w-xl mx-auto">
                  {errorMsg}
                </div>
              )}
              {successMsg && (
                <div className="bg-green-50 border border-green-500/20 text-green-700 p-3 text-xs font-body text-center rounded-xl max-w-xl mx-auto">
                  {successMsg}
                </div>
              )}

              {/* Topics filtering bar (Community Feed only) */}
              {activeTab === 'community' && (
                <div className="bg-white rounded-2xl border border-primary-dk/5 p-4 flex flex-wrap gap-2 items-center justify-between shadow-sm">
                  <div className="flex gap-2 flex-wrap items-center">
                    <span className="text-[10px] uppercase font-bold text-muted font-body tracking-wider mr-2">Topics:</span>
                    <button
                      onClick={() => setSelectedTopic('All')}
                      className={`px-3 py-1.5 rounded-full text-xs font-body transition-all border cursor-pointer ${
                        selectedTopic === 'All' ? 'bg-accent border-accent text-dark font-semibold' : 'bg-surface text-muted border-primary-dk/10 hover:bg-primary/5'
                      }`}
                    >
                      All Topics
                    </button>
                    {topics.map(t => (
                      <div key={t.id} className="relative group inline-flex items-center">
                        <button
                          onClick={() => setSelectedTopic(t.id)}
                          className={`px-3 py-1.5 rounded-full text-xs font-body transition-all border cursor-pointer ${
                            selectedTopic === t.id ? 'bg-accent border-accent text-dark font-semibold' : 'bg-surface text-muted border-primary-dk/10 hover:bg-primary/5'
                          }`}
                        >
                          #{t.name} {!t.is_approved && '(Pending)'}
                        </button>
                        {isAdmin && !t.is_approved && (
                          <button
                            onClick={() => handleApproveTopic(t.id)}
                            className="ml-1 bg-green-500 hover:bg-green-600 text-white text-[9px] font-bold px-1.5 py-0.5 rounded cursor-pointer"
                          >
                            Approve
                          </button>
                        )}
                      </div>
                    ))}
                  </div>

                  <button
                    onClick={() => setShowTopicForm(!showTopicForm)}
                    className="text-xs text-primary font-body font-bold hover:text-primary-dk underline underline-offset-4 cursor-pointer"
                  >
                    + Propose New Topic
                  </button>
                </div>
              )}

              {/* Topic Proposal Form */}
              <AnimatePresence>
                {showTopicForm && activeTab === 'community' && (
                  <motion.form
                    initial={{ height: 0, opacity: 0 }}
                    animate={{ height: 'auto', opacity: 1 }}
                    exit={{ height: 0, opacity: 0 }}
                    onSubmit={handleProposeTopic}
                    className="bg-white rounded-2xl border border-primary-dk/5 p-5 max-w-md mx-auto space-y-3 shadow-md"
                  >
                    <h4 className="font-display text-xs text-dark font-bold uppercase tracking-wider">Propose Community Topic</h4>
                    <div className="space-y-2">
                      <input
                        type="text"
                        required
                        placeholder="Topic Name (e.g. Lost & Found)"
                        value={newTopicName}
                        onChange={e => {
                          setNewTopicName(e.target.value)
                          setNewTopicSlug(e.target.value.toLowerCase().replace(/[^a-z0-9]+/g, '-'))
                        }}
                        className="w-full px-3 py-2 bg-surface/50 border border-primary-dk/10 rounded-xl text-xs font-body placeholder-muted/65 focus:outline-none focus:ring-1 focus:ring-primary focus:border-transparent transition-all"
                      />
                      <input
                        type="text"
                        required
                        placeholder="topic-slug"
                        value={newTopicSlug}
                        onChange={e => setNewTopicSlug(e.target.value.toLowerCase().replace(/[^a-z0-9]+/g, '-'))}
                        className="w-full px-3 py-2 bg-surface/50 border border-primary-dk/10 rounded-xl text-xs font-mono placeholder-muted/65 focus:outline-none focus:ring-1 focus:ring-primary focus:border-transparent transition-all"
                      />
                    </div>
                    <div className="flex gap-2 justify-end pt-1">
                      <button
                        type="submit"
                        className="px-4 py-1.5 bg-primary hover:bg-primary-dk text-white text-xs font-display font-bold uppercase rounded-lg transition-colors cursor-pointer"
                      >
                        Submit Proposal
                      </button>
                      <button
                        type="button"
                        onClick={() => setShowTopicForm(false)}
                        className="px-3 py-1.5 bg-transparent border border-white/10 text-muted text-xs rounded-lg hover:bg-surface cursor-pointer"
                      >
                        Cancel
                      </button>
                    </div>
                  </motion.form>
                )}
              </AnimatePresence>

              {/* Grid split double columns */}
              <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 items-start">
                
                {/* LEFT COLUMN: Feed & Composer (60% width equivalent -> 7 cols) */}
                <div className="lg:col-span-7 space-y-6">
                  
                  {/* COMPOSER */}
                  {activeTab === 'school' && !isAdmin ? (
                    <div className="bg-white rounded-3xl p-6 shadow-sm border border-primary/5 text-center space-y-4">
                      <div className="h-12 w-12 bg-primary/10 border border-primary/20 rounded-full flex items-center justify-center mx-auto">
                        <Lock className="h-5 w-5 text-primary" />
                      </div>
                      <div className="space-y-1">
                        <h4 className="font-display text-sm font-bold text-dark uppercase tracking-wider">Official Announcements Only</h4>
                        <p className="font-body text-xs text-muted max-w-xs mx-auto">
                          Only verified school administrators can publish notices on the official School Wall.
                        </p>
                      </div>
                    </div>
                  ) : (
                    <div className="bg-white rounded-3xl p-5 shadow-sm border border-primary/5 space-y-4">
                      <h3 className="font-display font-semibold text-dark text-xs uppercase tracking-wider flex items-center gap-2">
                        <MessageSquare className="h-4.5 w-4.5 text-primary" />
                        {activeTab === 'school' ? 'Publish Announcement' : activeTab === 'freedom' ? 'Publish to Freedom Wall' : activeTab === 'community' ? 'Publish to Community Feed' : 'Publish Student Leader Update'}
                      </h3>

                      <form onSubmit={handlePostSubmit} className="space-y-4">
                        {activeTab === 'school' && isAdmin && (
                          <div>
                            <input
                              type="text"
                              value={postTitle}
                              onChange={e => setPostTitle(e.target.value)}
                              placeholder="Announcement Title (Auto-Pins Post)..."
                              className="w-full px-4 py-2 bg-surface/50 border border-primary-dk/10 rounded-xl font-display text-xs text-dark placeholder-muted/50 focus:outline-none focus:ring-1 focus:ring-primary transition-all"
                            />
                          </div>
                        )}

                        <textarea
                          required
                          value={content}
                          onChange={e => setContent(e.target.value)}
                          placeholder={
                            activeTab === 'school' ? 'Write a new administrative announcement...' :
                            activeTab === 'freedom' ? 'Confess anonymously to the Freedom Wall (expires in 7 days)...' :
                            activeTab === 'community' ? 'Share your thoughts, review notes, or ask topics...' : 'Submit student organization activity updates...'
                          }
                          maxLength="1000"
                          rows="3"
                          className="w-full px-4 py-3 bg-surface/50 border border-primary-dk/10 rounded-2xl font-body text-xs text-dark placeholder-muted/60 focus:outline-none focus:ring-1 focus:ring-primary transition-all resize-none"
                        />

                        {mediaLoading && (
                          <div className="py-2 text-center text-[10px] text-muted animate-pulse">
                            Processing media file...
                          </div>
                        )}

                        {imageData && (
                          <div className="relative inline-block">
                            <img src={imageData} alt="Upload preview" className="h-28 object-cover rounded-xl" />
                            <button type="button" onClick={() => setImageData(null)} className="absolute -top-2 -right-2 bg-red-500 text-white rounded-full p-1"><X className="h-3 w-3" /></button>
                          </div>
                        )}

                        {videoData && (
                          <div className="relative inline-block bg-dark px-4 py-2 rounded-xl text-white text-xs">
                            Video Selected
                            <button type="button" onClick={() => setVideoData(null)} className="absolute -top-2 -right-2 bg-red-500 text-white rounded-full p-1"><X className="h-3 w-3" /></button>
                          </div>
                        )}

                        <div className="flex justify-between items-center border-t border-surface pt-3">
                          <label className="flex items-center gap-1.5 text-muted hover:text-primary cursor-pointer text-xs font-body">
                            <Camera className="h-4.5 w-4.5" /> Attach Media
                            <input type="file" accept="image/*,video/*" onChange={handleFileSelection} className="hidden" />
                          </label>

                          <div className="flex items-center gap-3">
                            {activeTab === 'freedom' && (
                              <label className="flex items-center gap-1.5 text-xs text-muted font-body cursor-pointer">
                                <input type="checkbox" checked={isAnonymous} onChange={e => setIsAnonymous(e.target.checked)} className="rounded border-primary/20 text-primary cursor-pointer" />
                                Post Anonymously
                              </label>
                            )}

                            <button
                              type="submit"
                              disabled={posting || mediaLoading}
                              className="px-4 py-2 bg-primary hover:bg-primary-dk text-white text-xs font-display font-bold uppercase rounded-lg transition-colors cursor-pointer disabled:opacity-50"
                            >
                              {posting ? 'Posting...' : 'Share Post'}
                            </button>
                          </div>
                        </div>
                      </form>
                    </div>
                  )}

                  {/* FEED LISTINGS */}
                  <div className="space-y-4">
                    {activeTab === 'student_leader' && (
                      <div className="bg-gradient-to-r from-primary/10 to-accent/5 border border-accent rounded-3xl p-6 text-left space-y-4 shadow-md relative overflow-hidden">
                        <div className="absolute top-0 right-0 p-2.5 bg-accent/25 border-b border-l border-accent/40 text-accent font-display text-[9px] uppercase font-bold rounded-bl-xl tracking-widest flex items-center gap-1">
                          <Pin className="h-3 w-3" /> Pinned Thread
                        </div>
                        
                        <div className="space-y-1">
                          <h3 className="font-display font-bold text-xs uppercase tracking-wider text-primary flex items-center gap-1.5">
                            🔥 Student Organization Activeness & Officers Roster
                          </h3>
                          <p className="font-body text-[11px] text-muted leading-relaxed">
                            Real-time student leader participation records, campaigns, and monthly activity spotlights.
                          </p>
                        </div>

                        <div className="space-y-4 divide-y divide-primary-dk/5">
                          {/* Supreme Secondary Learner Government (SSLG) */}
                          <div className="space-y-3 pt-3 first:pt-0 first:border-t-0">
                            <div className="flex justify-between items-center">
                              <span className="font-display font-bold text-xs uppercase tracking-wide text-dark">
                                Supreme Secondary Learner Government (SSLG)
                              </span>
                              <span className="text-[10px] text-muted font-body">Est. 1998</span>
                            </div>
                            <div className="grid grid-cols-1 md:grid-cols-2 gap-3">
                              <div className="bg-white/85 p-3.5 rounded-2xl border border-primary-dk/5 space-y-1 shadow-sm">
                                <div className="flex justify-between items-center text-xs">
                                  <span className="font-bold text-dark font-body">FAITH JANNY BIANCA DELA CRUZ</span>
                                  <span className="text-[9px] px-1.5 py-0.5 rounded bg-primary/15 text-primary font-display font-bold uppercase">President</span>
                                </div>
                                <p className="text-[10px] font-body text-muted leading-relaxed">
                                  Led the general PTA student integration framework and waste management audits.
                                </p>
                                <div className="flex justify-between items-center text-[9px] font-mono pt-1">
                                  <span className="text-muted">Activeness:</span>
                                  <span className="text-green-600 font-bold flex items-center gap-0.5">
                                    <Flame className="h-3 w-3 fill-current text-orange-500 animate-pulse" /> Highly Active
                                  </span>
                                </div>
                              </div>
                              <div className="bg-white/85 p-3.5 rounded-2xl border border-primary-dk/5 space-y-1 shadow-sm">
                                <div className="flex justify-between items-center text-xs">
                                  <span className="font-bold text-dark font-body">JUAN CARLOS A. SANTOS</span>
                                  <span className="text-[9px] px-1.5 py-0.5 rounded bg-primary/15 text-primary font-display font-bold uppercase">Vice President</span>
                                </div>
                                <p className="text-[10px] font-body text-muted leading-relaxed">
                                  Organized the intramurals team rosters and led leadership camps.
                                </p>
                                <div className="flex justify-between items-center text-[9px] font-mono pt-1">
                                  <span className="text-muted">Activeness:</span>
                                  <span className="text-green-600 font-bold flex items-center gap-0.5">
                                    <Flame className="h-3 w-3 fill-current text-orange-500 animate-pulse" /> Highly Active
                                  </span>
                                </div>
                              </div>
                            </div>
                          </div>

                          {/* The Victors Science Society (VSS) */}
                          <div className="space-y-3 pt-3">
                            <div className="flex justify-between items-center">
                              <span className="font-display font-bold text-xs uppercase tracking-wide text-dark">
                                The Victors Science Society (VSS)
                              </span>
                              <span className="text-[10px] text-muted font-body">Est. 2004</span>
                            </div>
                            <div className="grid grid-cols-1 md:grid-cols-2 gap-3">
                              <div className="bg-white/85 p-3.5 rounded-2xl border border-primary-dk/5 space-y-1 shadow-sm">
                                <div className="flex justify-between items-center text-xs">
                                  <span className="font-bold text-dark font-body">ISAAC NEWTON D. MENDOZA</span>
                                  <span className="text-[9px] px-1.5 py-0.5 rounded bg-primary/15 text-primary font-display font-bold uppercase">President</span>
                                </div>
                                <p className="text-[10px] font-body text-muted leading-relaxed">
                                  Hosted weekly subject review groups for physics and organic chemistry.
                                </p>
                                <div className="flex justify-between items-center text-[9px] font-mono pt-1">
                                  <span className="text-muted">Activeness:</span>
                                  <span className="text-green-600 font-bold flex items-center gap-0.5">
                                    <Flame className="h-3 w-3 fill-current text-orange-500 animate-pulse" /> Highly Active
                                  </span>
                                </div>
                              </div>
                              <div className="bg-white/85 p-3.5 rounded-2xl border border-primary-dk/5 space-y-1 shadow-sm">
                                <div className="flex justify-between items-center text-xs">
                                  <span className="font-bold text-dark font-body">MARIE SKLODOWSKA S. CURIE</span>
                                  <span className="text-[9px] px-1.5 py-0.5 rounded bg-primary/15 text-primary font-display font-bold uppercase">Secretary</span>
                                </div>
                                <p className="text-[10px] font-body text-muted leading-relaxed">
                                  Drafted laboratory safety manuals and won the regional Science Olympiad.
                                </p>
                                <div className="flex justify-between items-center text-[9px] font-mono pt-1">
                                  <span className="text-muted">Activeness:</span>
                                  <span className="text-green-600 font-bold flex items-center gap-0.5">
                                    <Flame className="h-3 w-3 fill-current text-orange-500 animate-pulse" /> Highly Active
                                  </span>
                                </div>
                              </div>
                            </div>
                          </div>
                        </div>
                      </div>
                    )}

                    {posts.length === 0 ? (
                      activeTab === 'student_leader' ? (
                        <p className="text-center italic font-body text-muted py-10 bg-white/50 rounded-2xl border border-primary-dk/5 text-xs">
                          No student leader updates posted yet.
                        </p>
                      ) : (
                        <p className="text-center italic font-body text-muted py-20 bg-white rounded-3xl border border-primary/5 shadow-inner">
                          {loading ? 'Retrieving wall timeline...' : 'No posts shared yet on this feed.'}
                        </p>
                      )
                    ) : (
                      posts.map(post => (
                        <div
                          key={post.id}
                          id={`post-${post.id}`}
                          onClick={() => setActivePostId(post.id)}
                          className={`bg-white rounded-2xl p-5 border transition-all duration-300 relative text-left space-y-4 cursor-pointer hover:shadow-md ${
                            activePostId === post.id ? 'border-primary ring-2 ring-primary/10 shadow-md' : 'border-primary-dk/5'
                          }`}
                        >
                          {/* Post Header */}
                          <div className="flex justify-between items-start">
                            <div className="flex gap-2.5 items-center">
                              <div className="h-9 w-9 bg-primary/10 border border-primary/20 rounded-full flex items-center justify-center shrink-0">
                                <User className="h-4.5 w-4.5 text-primary" />
                              </div>
                              <div>
                                <div className="flex flex-wrap items-center gap-1.5">
                                  <span className="font-semibold text-dark text-xs truncate max-w-[150px]">
                                    {post.author_email}
                                  </span>
                                  <span className={`text-[8px] font-body font-bold uppercase px-1.5 py-0.5 rounded border ${
                                    post.author_role === 'super_admin' ? 'bg-accent/10 border-accent/20 text-accent' : 'bg-primary/10 border-primary/20 text-primary'
                                  }`}>
                                    {post.author_role === 'super_admin' ? '👑 Super Admin' : post.author_role === 'admin' ? '🛡️ Admin' : '👤 Student'}
                                  </span>
                                  {post.is_pinned && (
                                    <span className="bg-primary text-white text-[8px] font-bold px-1.5 py-0.5 rounded flex items-center gap-0.5">
                                      <Pin className="h-2 w-2" /> Pinned
                                    </span>
                                  )}
                                  {post.topic_slug && (
                                    <span className="bg-accent/15 border border-accent/20 text-accent text-[8.5px] font-bold px-2 py-0.5 rounded-full">
                                      #{post.topic_slug}
                                    </span>
                                  )}
                                </div>
                                <div className="flex items-center gap-1 text-[9.5px] text-muted font-body mt-0.5">
                                  <Clock className="h-3 w-3" />
                                  <span>{formatPostDate(post.created_at)}</span>
                                </div>
                              </div>
                            </div>

                            <div className="flex items-center gap-1">
                              {/* Super Admin Audit Trail Trigger */}
                              {isSuperAdmin && (
                                <button
                                  onClick={(e) => {
                                    e.stopPropagation()
                                    handleFetchAudit(post.id)
                                  }}
                                  className="p-1 hover:bg-surface rounded text-muted hover:text-accent focus:outline-none shrink-0"
                                  title="Audit Post Identity & Device"
                                >
                                  <Info className="h-4 w-4" />
                                </button>
                              )}
                              {isAdmin && (
                                <button
                                  onClick={(e) => {
                                    e.stopPropagation()
                                    setDeleteConfirmId(post.id)
                                  }}
                                  className="p-1 hover:bg-red-50 text-muted hover:text-red-500 rounded-lg transition-all focus:outline-none shrink-0"
                                >
                                  <Trash2 className="h-4 w-4" />
                                </button>
                              )}
                            </div>
                          </div>

                          {/* Post Title */}
                          {post.title && (
                            <div className="border-l-2 border-accent pl-3">
                              <h4 className="font-display text-xs font-bold uppercase tracking-wider text-dark leading-snug">
                                {post.title}
                              </h4>
                            </div>
                          )}

                          {/* Post Content */}
                          <p className="font-body text-xs text-dark leading-relaxed whitespace-pre-line">
                            {post.content}
                          </p>

                          {/* Media Attached */}
                          {post.media_type && (
                            <div className="overflow-hidden rounded-xl border border-surface shadow-inner max-h-[220px] w-full bg-dark flex items-center justify-center relative">
                              {post.media_type === 'image' ? (
                                <img
                                  src={`/api/posts/${post.id}/media`}
                                  alt="Attached post content"
                                  onClick={(e) => {
                                    e.stopPropagation()
                                    setMediaPreviewUrl(`/api/posts/${post.id}/media`)
                                  }}
                                  className="w-full h-full object-cover cursor-zoom-in max-h-[220px]"
                                  loading="lazy"
                                />
                              ) : (
                                <video
                                  src={`/api/posts/${post.id}/media`}
                                  className="w-full max-h-[220px]"
                                  controls
                                  preload="none"
                                />
                              )}
                            </div>
                          )}

                          {/* Action Bar */}
                          <div className="flex justify-between items-center border-t border-surface pt-3 text-xs text-muted select-none">
                            {/* Upvotes/Downvotes for community wall, Hearts for others */}
                            {post.wall_type === 'community' ? (
                              <div className="flex items-center gap-1 text-[11px]">
                                <button
                                  onClick={(e) => {
                                    e.stopPropagation()
                                    handlePostVote(post.id, post.user_vote === 1 ? 0 : 1)
                                  }}
                                  className={`p-1 hover:bg-surface rounded transition-colors cursor-pointer ${
                                    post.user_vote === 1 ? 'text-accent font-bold scale-110' : ''
                                  }`}
                                  title="Upvote"
                                >
                                  <ArrowUp className="h-4.5 w-4.5" />
                                </button>
                                <span className={`font-semibold min-w-4 text-center ${
                                  post.user_vote === 1 ? 'text-accent' : post.user_vote === -1 ? 'text-red-500' : 'text-dark/80'
                                }`}>
                                  {post.upvotes_count - post.downvotes_count}
                                </span>
                                <button
                                  onClick={(e) => {
                                    e.stopPropagation()
                                    handlePostVote(post.id, post.user_vote === -1 ? 0 : -1)
                                  }}
                                  className={`p-1 hover:bg-surface rounded transition-colors cursor-pointer ${
                                    post.user_vote === -1 ? 'text-red-500 font-bold scale-110' : ''
                                  }`}
                                  title="Downvote"
                                >
                                  <ArrowDown className="h-4.5 w-4.5" />
                                </button>
                              </div>
                            ) : (
                              <button
                                onClick={(e) => {
                                  e.stopPropagation()
                                  handlePostLike(post.id)
                                }}
                                className={`flex items-center gap-1.5 py-1 px-2.5 rounded-lg transition-colors cursor-pointer hover:bg-surface ${
                                  post.user_like ? 'text-red-500 font-bold scale-[1.03]' : ''
                                }`}
                              >
                                <Heart className={`h-4.5 w-4.5 ${post.user_like ? 'fill-current' : ''}`} />
                                <span>{post.likes_count}</span>
                              </button>
                            )}

                            <span className="flex items-center gap-1.5">
                              <MessageSquare className="h-4 w-4" />
                              <span>Comments</span>
                            </span>
                          </div>
                        </div>
                      ))
                    )}
                  </div>

                </div>

                {/* RIGHT COLUMN: Interactive Comments Detail Panel (40% width equivalent -> 5 cols) */}
                <div className="lg:col-span-5 lg:sticky lg:top-24 max-h-[85vh] flex flex-col bg-white rounded-3xl border border-primary-dk/5 shadow-xl p-5 overflow-hidden">
                  
                  {activePostId ? (
                    <>
                      <div className="border-b border-surface pb-3 mb-4 flex justify-between items-center select-none">
                        <h3 className="font-display font-bold text-dark text-sm uppercase tracking-wider flex items-center gap-2">
                          <MessageSquare className="h-4.5 w-4.5 text-primary" />
                          Discussion Comments
                        </h3>
                        <span className="text-[10px] uppercase font-body font-semibold text-muted bg-surface px-2 py-0.5 rounded">
                          Roster: {commentsList.length}
                        </span>
                      </div>

                      {/* Comments Feed list */}
                      <div className="flex-1 overflow-y-auto space-y-3.5 max-h-[360px] md:max-h-[480px] pr-1 pb-4">
                        {commentsLoading ? (
                          <p className="text-center italic text-xs text-muted py-10 animate-pulse">Loading comments stream...</p>
                        ) : commentsList.length === 0 ? (
                          <p className="text-center italic text-xs text-muted py-12">No comments shared. Share the first comment below!</p>
                        ) : (
                          commentsList.map(c => (
                            <div key={c.id} className="bg-surface/50 border border-primary-dk/5 rounded-xl p-3.5 space-y-2 hover:bg-surface transition-colors">
                              
                              {/* Comment Header */}
                              <div className="flex justify-between items-center text-[10px]">
                                <div className="flex items-center gap-1.5">
                                  <strong className="font-bold text-dark font-body uppercase">{c.author_email}</strong>
                                  <span className={`text-[8px] font-bold px-1 rounded uppercase bg-primary/10 text-primary`}>
                                    {c.author_role}
                                  </span>
                                </div>
                                <span className="text-muted font-body">{formatPostDate(c.created_at)}</span>
                              </div>

                              {/* Comment Text with reply prefix if applicable */}
                              <p className="font-body text-xs text-dark leading-relaxed">
                                {c.reply_to_name && (
                                  <span className="text-primary font-bold mr-1.5">
                                    @{c.reply_to_name.split('@')[0]}
                                  </span>
                                )}
                                {c.content}
                              </p>

                              {/* Action reaction button bar */}
                              <div className="flex justify-between items-center border-t border-primary-dk/5 pt-2 mt-2 select-none">
                                <div className="flex gap-2 items-center text-[10px]">
                                  {/* Likes button */}
                                  <button
                                    onClick={() => handleCommentVote(c.id, c.user_vote === 1 ? 0 : 1)}
                                    className={`flex items-center gap-1.5 p-1 rounded hover:bg-surface cursor-pointer ${
                                      c.user_vote === 1 ? 'text-primary font-bold' : 'text-muted'
                                    }`}
                                  >
                                    <ThumbsUp className="h-3.5 w-3.5" />
                                    <span>{c.likes_count}</span>
                                  </button>
                                  {/* Dislikes button */}
                                  <button
                                    onClick={() => handleCommentVote(c.id, c.user_vote === -1 ? 0 : -1)}
                                    className={`flex items-center gap-1.5 p-1 rounded hover:bg-surface cursor-pointer ${
                                      c.user_vote === -1 ? 'text-red-500 font-bold' : 'text-muted'
                                    }`}
                                  >
                                    <ThumbsDown className="h-3.5 w-3.5" />
                                    <span>{c.dislikes_count}</span>
                                  </button>
                                </div>

                                <div className="flex gap-2 items-center">
                                  <button
                                    onClick={() => setCommentReplyTo({ parent_id: c.parent_id || c.id, author_email: c.author_email })}
                                    className="text-[10px] font-body text-primary font-bold hover:underline cursor-pointer"
                                  >
                                    Reply
                                  </button>
                                  {(isAdmin || userEmail === c.author_email) && (
                                    <button
                                      onClick={() => handleCommentDelete(c.id, activePostId)}
                                      className="p-1 hover:bg-red-50 rounded text-muted hover:text-red-500 cursor-pointer"
                                      title="Delete comment"
                                    >
                                      <Trash2 className="h-3.5 w-3.5" />
                                    </button>
                                  )}
                                </div>
                              </div>

                            </div>
                          ))
                        )}
                      </div>

                      {/* Reply Target tag info */}
                      {commentReplyTo && (
                        <div className="bg-primary/5 border border-primary/20 rounded-xl p-2.5 flex justify-between items-center text-[10px] font-body text-primary mb-2 select-none">
                          <span>Replying to <strong>@{commentReplyTo.author_email.split('@')[0]}</strong></span>
                          <button onClick={() => setCommentReplyTo(null)} className="text-muted hover:text-dark">
                            <X className="h-3.5 w-3.5" />
                          </button>
                        </div>
                      )}

                      {/* Comments Input Box */}
                      <form onSubmit={handleCommentSubmit} className="flex gap-2 border-t border-surface pt-3">
                        <input
                          type="text"
                          required
                          value={commentInput}
                          onChange={e => setCommentInput(e.target.value)}
                          placeholder={commentReplyTo ? `Reply to @${commentReplyTo.author_email.split('@')[0]}...` : "Write a comment..."}
                          className="flex-1 bg-surface/50 border border-primary-dk/10 rounded-xl px-3 py-2 text-xs font-body focus:outline-none focus:ring-1 focus:ring-primary"
                        />
                        <button
                          type="submit"
                          className="p-2 bg-primary hover:bg-primary-dk text-white border border-primary-dk rounded-xl transition-colors cursor-pointer"
                        >
                          <Send className="h-3.5 w-3.5" />
                        </button>
                      </form>
                    </>
                  ) : (
                    <div className="h-full flex flex-col items-center justify-center text-center p-6 select-none py-24 text-muted">
                      <MessageSquare className="h-8 w-8 text-white/20 mb-3" />
                      <p className="text-xs font-body max-w-[180px]">
                        Select any post from the timeline on the left to load its comments roster.
                      </p>
                    </div>
                  )}

                </div>

              </div>

            </div>
          )}
        </div>
      </section>

      {/* Relocated Wall Guidelines Section at the Bottom */}
      {isLoggedIn && (
        <section className="bg-white border-t border-primary-dk/10 py-12 px-6">
          <div className="max-w-6xl mx-auto grid grid-cols-1 md:grid-cols-3 gap-8 text-left">
            <div className="space-y-3 bg-surface/50 p-6 rounded-2xl border border-primary-dk/5 shadow-sm">
              <h3 className="font-display font-bold text-xs uppercase tracking-wider text-primary flex items-center gap-1.5">
                <Lock className="h-4 w-4 text-accent" /> Confessional Privacy
              </h3>
              <p className="font-body text-[11px] text-muted leading-relaxed">
                Freedom Wall confessions are anonymous to students. Regular posts automatically expire and are purged from database records in exactly <strong>7 days</strong>.
              </p>
            </div>
            
            <div className="space-y-3 bg-surface/50 p-6 rounded-2xl border border-primary-dk/5 shadow-sm">
              <h3 className="font-display font-bold text-xs uppercase tracking-wider text-primary flex items-center gap-1.5">
                <ShieldAlert className="h-4 w-4 text-accent" /> Moderation Standards
              </h3>
              <p className="font-body text-[11px] text-muted leading-relaxed">
                Respect peers. Hateful conduct, target harassment, or leaking school data will violate student agreements. Real email mappings are archived for super-admin audit logs.
              </p>
            </div>

            <div className="space-y-3 bg-surface/50 p-6 rounded-2xl border border-primary-dk/5 shadow-sm">
              <h3 className="font-display font-bold text-xs uppercase tracking-wider text-primary flex items-center gap-1.5">
                <Sparkles className="h-4 w-4 text-accent" /> Community Engagement
              </h3>
              <p className="font-body text-[11px] text-muted leading-relaxed">
                Propose topics on community feeds to discuss academics, arts, or sports. Only approved topics by administrators will show on public filter bars.
              </p>
            </div>
          </div>
        </section>
      )}

      {/* MEDIA FULL VIEW MODAL */}
      <AnimatePresence>
        {mediaPreviewUrl && (
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            onClick={() => setMediaPreviewUrl(null)}
            className="fixed inset-0 z-50 bg-black/90 flex items-center justify-center p-6 cursor-zoom-out"
          >
            <div className="relative max-w-4xl max-h-[85vh]">
              <img src={mediaPreviewUrl} alt="Attached content preview enlarged" className="w-full h-full object-contain rounded-lg" />
            </div>
          </motion.div>
        )}
      </AnimatePresence>

      {/* DELETE CONFIRMATION MODAL */}
      <AnimatePresence>
        {deleteConfirmId && (
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            className="fixed inset-0 z-50 bg-black/60 backdrop-blur-sm flex items-center justify-center p-6"
          >
            <div className="bg-white rounded-3xl p-6 md:p-8 max-w-md w-full text-center space-y-4 shadow-2xl border border-red-500/10">
              <div className="h-12 w-12 bg-red-100 text-red-600 rounded-full flex items-center justify-center mx-auto">
                <ShieldAlert className="h-6 w-6" />
              </div>
              <h3 className="font-display text-lg uppercase tracking-wider font-bold text-dark">Confirm Roster Deletion</h3>
              <p className="font-body text-xs text-muted leading-relaxed">
                Are you sure you want to permanently delete this post? This operation will also clean up all comments and cannot be undone.
              </p>
              <div className="flex gap-3 pt-2">
                <button
                  onClick={() => handlePostDelete(deleteConfirmId)}
                  className="flex-1 py-2 bg-red-600 hover:bg-red-700 text-white font-display text-xs font-bold uppercase rounded-xl shadow-lg transition-transform hover:scale-[1.02]"
                >
                  Confirm Delete
                </button>
                <button
                  onClick={() => setDeleteConfirmId(null)}
                  className="flex-1 py-2 bg-transparent border border-primary/20 text-muted font-display text-xs uppercase rounded-xl hover:bg-surface"
                >
                  Cancel
                </button>
              </div>
            </div>
          </motion.div>
        )}
      </AnimatePresence>

      {/* SUPER-ADMIN POST AUDIT TRAIL LOG MODAL */}
      <AnimatePresence>
        {auditMetadata && (
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            className="fixed inset-0 z-50 bg-black/60 backdrop-blur-sm flex items-center justify-center p-6"
          >
            <div className="bg-dark/95 border border-primary-dk/35 text-white rounded-3xl p-6 md:p-8 max-w-lg w-full space-y-5 shadow-2xl">
              <div className="flex justify-between items-center border-b border-white/5 pb-3">
                <div className="flex items-center gap-2 text-accent">
                  <ShieldAlert className="h-5 w-5" />
                  <h3 className="font-display text-sm uppercase tracking-wider font-semibold">Post Security Audit Log</h3>
                </div>
                <button onClick={() => setAuditMetadata(null)} className="text-white/40 hover:text-white">
                  <X className="h-4 w-4" />
                </button>
              </div>

              <div className="space-y-3 font-mono text-[11px] text-white/90">
                <div className="bg-white/5 p-3 rounded-lg border border-white/10 space-y-1.5">
                  <div className="flex justify-between">
                    <span className="text-white/50">Post ID:</span>
                    <span className="text-accent font-bold">#{auditMetadata.id}</span>
                  </div>
                  <div className="flex justify-between">
                    <span className="text-white/50">Real Author:</span>
                    <span className="text-white font-bold">{auditMetadata.author_email}</span>
                  </div>
                  <div className="flex justify-between">
                    <span className="text-white/50">Upload Time:</span>
                    <span>{formatPostDate(auditMetadata.created_at)}</span>
                  </div>
                </div>

                <div className="bg-white/5 p-3 rounded-lg border border-white/10 space-y-1.5">
                  <div className="flex justify-between">
                    <span className="text-white/50">IP Address:</span>
                    <span className="text-green-400 font-bold">{auditMetadata.ip_address}</span>
                  </div>
                  <div className="flex flex-col pt-1">
                    <span className="text-white/50 mb-1">User-Agent / Device:</span>
                    <span className="bg-black/40 p-2 rounded border border-white/5 text-[9.5px] leading-normal break-all max-h-[80px] overflow-y-auto">
                      {auditMetadata.device_info}
                    </span>
                  </div>
                </div>
              </div>

              <div className="pt-2 text-center text-[10px] font-body text-muted leading-relaxed uppercase select-none">
                🔒 Data Privacy Act (DPA) Controlled Administrative Log
              </div>
            </div>
          </motion.div>
        )}
      </AnimatePresence>

    </PageWrapper>
  )
}
