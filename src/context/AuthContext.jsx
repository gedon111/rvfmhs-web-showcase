import { createContext, useContext, useState, useEffect } from 'react'

const AuthContext = createContext()

export function AuthProvider({ children }) {
  const [isLoggedIn, setIsLoggedIn] = useState(false)
  const [userEmail, setUserEmail] = useState('')
  const [userRole, setUserRole] = useState('')
  const [isDrawerOpen, setIsDrawerOpen] = useState(false)
  const [refreshTrigger, setRefreshTrigger] = useState(0)

  // Hydrate session on mount
  useEffect(() => {
    const token = localStorage.getItem('admin_token')
    const email = localStorage.getItem('admin_email')
    const role = localStorage.getItem('admin_role')
    if (token && email) {
      setIsLoggedIn(true)
      setUserEmail(email)
      setUserRole(role || 'admin')
    }
  }, [])

  const login = (email, token, role) => {
    localStorage.setItem('admin_token', token)
    localStorage.setItem('admin_email', email)
    localStorage.setItem('admin_role', role || 'admin')
    setIsLoggedIn(true)
    setUserEmail(email)
    setUserRole(role || 'admin')
  }

  const logout = () => {
    localStorage.removeItem('admin_token')
    localStorage.removeItem('admin_email')
    localStorage.removeItem('admin_role')
    setIsLoggedIn(false)
    setUserEmail('')
    setUserRole('')
    setIsDrawerOpen(false)
  }

  const openDrawer = () => setIsDrawerOpen(true)
  const closeDrawer = () => setIsDrawerOpen(false)
  const triggerRefresh = () => setRefreshTrigger(prev => prev + 1)

  const isSuperAdmin = isLoggedIn && userRole === 'super_admin'

  return (
    <AuthContext.Provider value={{
      isLoggedIn,
      userEmail,
      userRole,
      isSuperAdmin,
      isDrawerOpen,
      refreshTrigger,
      login,
      logout,
      openDrawer,
      closeDrawer,
      triggerRefresh
    }}>
      {children}
    </AuthContext.Provider>
  )
}

export function useAuth() {
  return useContext(AuthContext)
}

