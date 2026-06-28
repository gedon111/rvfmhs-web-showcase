import { useState, useEffect } from 'react'
import { motion, AnimatePresence } from 'framer-motion'
import { Layout, Plus, Trash2, ArrowUp, ArrowDown, Save, Edit, RefreshCw, X } from 'lucide-react'

export default function PageBuilder({ pageId, onSaveSuccess }) {
  const [layout, setLayout] = useState([])
  const [loading, setLoading] = useState(true)
  const [errorMsg, setErrorMsg] = useState('')
  const [successMsg, setSuccessMsg] = useState('')
  const [editingBlockId, setEditingBlockId] = useState(null)
  
  // Active block values for edit form
  const [editTitle, setEditTitle] = useState('')
  const [editSubtitle, setEditSubtitle] = useState('')
  const [editAlignment, setEditAlignment] = useState('center')
  const [editTheme, setEditTheme] = useState('dark')

  useEffect(() => {
    fetchLayout()
  }, [pageId])

  const fetchLayout = async () => {
    setLoading(true)
    setErrorMsg('')
    try {
      const res = await fetch(`/api/layouts/${pageId}`)
      if (!res.ok) throw new Error('Failed to load page layout.')
      const data = await res.json()
      setLayout(JSON.parse(data.layout_json))
    } catch (err) {
      setErrorMsg(err.message)
    } finally {
      setLoading(false)
    }
  }

  const handleAddBlock = (type) => {
    const newBlock = {
      id: `${type}-${Date.now()}`,
      type,
      title: type === 'hero' ? 'New Hero Banner' : type === 'gallery' ? 'Award Showcase' : 'New Block Title',
      subtitle: type === 'hero' ? 'Add your subtitle text here' : '',
      alignment: 'center',
      theme: 'dark'
    }
    setLayout(prev => [...prev, newBlock])
  }

  const handleDeleteBlock = (blockId) => {
    setLayout(prev => prev.filter(b => b.id !== blockId))
    if (editingBlockId === blockId) setEditingBlockId(null)
  }

  const handleMoveBlock = (index, direction) => {
    if (index + direction < 0 || index + direction >= layout.length) return
    const updated = [...layout]
    const temp = updated[index]
    updated[index] = updated[index + direction]
    updated[index + direction] = temp
    setLayout(updated)
  }

  const handleStartEdit = (block) => {
    setEditingBlockId(block.id)
    setEditTitle(block.title || '')
    setEditSubtitle(block.subtitle || '')
    setEditAlignment(block.alignment || 'center')
    setEditTheme(block.theme || 'dark')
  }

  const handleSaveBlockEdit = () => {
    setLayout(prev => prev.map(b => {
      if (b.id === editingBlockId) {
        return {
          ...b,
          title: editTitle,
          subtitle: editSubtitle,
          alignment: editAlignment,
          theme: editTheme
        }
      }
      return b
    }))
    setEditingBlockId(null)
  }

  const handleSaveLayout = async () => {
    setErrorMsg('')
    setSuccessMsg('')
    const token = localStorage.getItem('admin_token')
    const email = localStorage.getItem('admin_email')
    
    try {
      const res = await fetch(`/api/layouts/${pageId}`, {
        method: 'PUT',
        headers: {
          'Content-Type': 'application/json',
          'x-admin-email': email || ''
        },
        body: JSON.stringify({ layout_json: JSON.stringify(layout) })
      })

      if (!res.ok) {
        const data = await res.json()
        throw new Error(data.detail || 'Failed to save page layout.')
      }

      setSuccessMsg('Page layout updated successfully!')
      if (onSaveSuccess) onSaveSuccess(layout)
      setTimeout(() => setSuccessMsg(''), 3000)
    } catch (err) {
      setErrorMsg(err.message)
    }
  }

  if (loading) {
    return (
      <div className="flex flex-col items-center justify-center py-10 space-y-3">
        <RefreshCw className="h-6 w-6 text-accent animate-spin" />
        <span className="text-white/60 text-xs font-body">Loading layout modules...</span>
      </div>
    )
  }

  return (
    <div className="bg-dark/80 border border-primary-dk/30 rounded-2xl p-6 space-y-6">
      <div className="flex justify-between items-center border-b border-white/5 pb-4">
        <div className="flex items-center gap-2">
          <Layout className="text-accent h-5 w-5" />
          <h3 className="font-display font-semibold text-white uppercase text-sm tracking-wider">
            Modular Page Builder ({pageId})
          </h3>
        </div>
        <button
          onClick={handleSaveLayout}
          className="flex items-center gap-1.5 px-4 py-2 bg-primary hover:bg-primary-dk text-white text-xs font-display font-bold uppercase rounded-lg transition-all focus:outline-none cursor-pointer"
        >
          <Save className="h-3.5 w-3.5" /> Save Layout
        </button>
      </div>

      {errorMsg && (
        <div className="bg-red-500/10 border border-red-500/30 text-red-400 p-3 rounded-lg text-xs font-body text-center">
          {errorMsg}
        </div>
      )}

      {successMsg && (
        <div className="bg-primary/10 border border-primary/30 text-accent p-3 rounded-lg text-xs font-body text-center">
          {successMsg}
        </div>
      )}

      <div className="grid grid-cols-1 md:grid-cols-12 gap-6">
        {/* Left Side: Blocks List */}
        <div className="md:col-span-7 space-y-3">
          <div className="text-xs uppercase font-body font-bold text-muted tracking-wider mb-2">
            Layout Modules Sequence
          </div>

          {layout.length === 0 ? (
            <p className="text-white/40 italic text-xs font-body py-10 text-center">
              No layout blocks added. Click one of the buttons below to begin.
            </p>
          ) : (
            <div className="space-y-3 max-h-[380px] overflow-y-auto pr-1">
              {layout.map((block, idx) => (
                <div
                  key={block.id}
                  className="bg-white/5 border border-white/10 rounded-xl p-3 flex justify-between items-center transition-all hover:bg-white/10"
                >
                  <div className="space-y-0.5">
                    <span className="text-[10px] uppercase font-bold text-accent bg-accent/15 px-2 py-0.5 rounded mr-2">
                      {block.type}
                    </span>
                    <strong className="text-white text-xs font-body">{block.title || 'Untitled Block'}</strong>
                  </div>

                  <div className="flex items-center gap-1">
                    <button
                      onClick={() => handleStartEdit(block)}
                      className="p-1.5 hover:bg-white/10 rounded-lg text-white/60 hover:text-accent transition-colors"
                      title="Edit Module properties"
                    >
                      <Edit className="h-3.5 w-3.5" />
                    </button>
                    <button
                      disabled={idx === 0}
                      onClick={() => handleMoveBlock(idx, -1)}
                      className="p-1.5 hover:bg-white/10 rounded-lg text-white/60 hover:text-white transition-colors disabled:opacity-20"
                    >
                      <ArrowUp className="h-3.5 w-3.5" />
                    </button>
                    <button
                      disabled={idx === layout.length - 1}
                      onClick={() => handleMoveBlock(idx, 1)}
                      className="p-1.5 hover:bg-white/10 rounded-lg text-white/60 hover:text-white transition-colors disabled:opacity-20"
                    >
                      <ArrowDown className="h-3.5 w-3.5" />
                    </button>
                    <button
                      onClick={() => handleDeleteBlock(block.id)}
                      className="p-1.5 hover:bg-white/10 rounded-lg text-white/60 hover:text-red-400 transition-colors"
                    >
                      <Trash2 className="h-3.5 w-3.5" />
                    </button>
                  </div>
                </div>
              ))}
            </div>
          )}

          {/* Add Module Controls */}
          <div className="border-t border-white/5 pt-4">
            <div className="text-[10px] uppercase tracking-wider text-muted font-body font-bold mb-2.5">
              + Append New Module Block
            </div>
            <div className="flex gap-2 flex-wrap">
              {['hero', 'spotlight', 'gallery', 'orgs_list', 'participation_showcase'].map(type => (
                <button
                  key={type}
                  onClick={() => handleAddBlock(type)}
                  className="px-2.5 py-1.5 bg-white/5 hover:bg-accent/15 border border-white/10 hover:border-accent/40 text-white hover:text-accent text-[10px] uppercase tracking-wide font-bold rounded-lg transition-colors cursor-pointer"
                >
                  {type.replace('_', ' ')}
                </button>
              ))}
            </div>
          </div>
        </div>

        {/* Right Side: Edit Form Overlay */}
        <div className="md:col-span-5 border-l border-white/5 pl-0 md:pl-6 pt-6 md:pt-0">
          <AnimatePresence mode="wait">
            {editingBlockId ? (
              <motion.div
                initial={{ opacity: 0, x: 10 }}
                animate={{ opacity: 1, x: 0 }}
                exit={{ opacity: 0, x: 10 }}
                className="space-y-4"
              >
                <div className="flex justify-between items-center">
                  <div className="text-xs uppercase font-body font-bold text-accent tracking-wider">
                    Edit Module Settings
                  </div>
                  <button
                    onClick={() => setEditingBlockId(null)}
                    className="text-white/40 hover:text-white"
                  >
                    <X className="h-4 w-4" />
                  </button>
                </div>

                <div className="space-y-3 font-body text-xs text-white/80">
                  <div className="space-y-1">
                    <label className="block text-[10px] uppercase tracking-wider text-muted font-bold">Module Title</label>
                    <input
                      type="text"
                      value={editTitle}
                      onChange={e => setEditTitle(e.target.value)}
                      className="w-full px-3 py-2 bg-dark/60 border border-primary-dk/30 rounded-lg text-white font-body focus:outline-none focus:ring-1 focus:ring-primary focus:border-transparent transition-all"
                    />
                  </div>

                  <div className="space-y-1">
                    <label className="block text-[10px] uppercase tracking-wider text-muted font-bold">Module Subtitle / Desc</label>
                    <textarea
                      value={editSubtitle}
                      onChange={e => setEditSubtitle(e.target.value)}
                      rows="3"
                      className="w-full px-3 py-2 bg-dark/60 border border-primary-dk/30 rounded-lg text-white font-body focus:outline-none focus:ring-1 focus:ring-primary focus:border-transparent transition-all resize-none"
                    />
                  </div>

                  <div className="grid grid-cols-2 gap-3">
                    <div className="space-y-1">
                      <label className="block text-[10px] uppercase tracking-wider text-muted font-bold">Alignment</label>
                      <select
                        value={editAlignment}
                        onChange={e => setEditAlignment(e.target.value)}
                        className="w-full px-3 py-2 bg-dark/60 border border-primary-dk/30 rounded-lg text-white focus:outline-none cursor-pointer"
                      >
                        <option value="left">Left</option>
                        <option value="center">Center</option>
                        <option value="right">Right</option>
                      </select>
                    </div>

                    <div className="space-y-1">
                      <label className="block text-[10px] uppercase tracking-wider text-muted font-bold">Theme</label>
                      <select
                        value={editTheme}
                        onChange={e => setEditTheme(e.target.value)}
                        className="w-full px-3 py-2 bg-dark/60 border border-primary-dk/30 rounded-lg text-white focus:outline-none cursor-pointer"
                      >
                        <option value="light">Light Cream</option>
                        <option value="dark">Dark Forest</option>
                      </select>
                    </div>
                  </div>

                  <button
                    type="button"
                    onClick={handleSaveBlockEdit}
                    className="w-full py-2 bg-accent hover:bg-accent/80 text-dark font-display font-bold uppercase tracking-wider text-[11px] rounded-lg transition-all cursor-pointer text-center"
                  >
                    Apply Changes
                  </button>
                </div>
              </motion.div>
            ) : (
              <div className="h-full flex flex-col items-center justify-center text-center p-6 border border-dashed border-white/10 rounded-2xl select-none py-14">
                <Edit className="h-7 w-7 text-white/20 mb-3" />
                <p className="text-[11px] font-body text-muted leading-relaxed max-w-[180px]">
                  Click the edit pencil icon on any module block on the left to configure its properties here.
                </p>
              </div>
            )}
          </AnimatePresence>
        </div>
      </div>
    </div>
  )
}
