import React, { createContext, useContext, useState, useEffect } from 'react'
import axios from 'axios'
import toast from 'react-hot-toast'

const API_URL = 'http://localhost:5000/api'

interface User {
  id: string
  email: string
  role: 'BORROWER' | 'BANK' | 'LENDER' | 'ADMIN'
  firstName?: string
  lastName?: string
  walletAddress?: string
}

interface AuthContextType {
  user: User | null
  isAuthenticated: boolean
  login: (email: string, password: string) => Promise<void>
  register: (data: RegisterData) => Promise<void>
  logout: () => void
  linkWallet: (address: string) => Promise<void>
}

interface RegisterData {
  email: string
  password: string
  role: 'BORROWER' | 'BANK' | 'LENDER'
  firstName?: string
  lastName?: string
  bankName?: string
  bankCode?: string
}

const AuthContext = createContext<AuthContextType | undefined>(undefined)

export const useAuth = () => {
  const context = useContext(AuthContext)
  if (!context) {
    throw new Error('useAuth must be used within AuthProvider')
  }
  return context
}

export const AuthProvider: React.FC<{ children: React.ReactNode }> = ({ children }) => {
  const [user, setUser] = useState<User | null>(null)
  const [isAuthenticated, setIsAuthenticated] = useState(false)

  useEffect(() => {
    // Check for existing token
    const token = localStorage.getItem('token')
    if (token) {
      fetchProfile(token)
    }
  }, [])

  const fetchProfile = async (token: string) => {
    try {
      const response = await axios.get(`${API_URL}/auth/profile`, {
        headers: { Authorization: `Bearer ${token}` }
      })
      setUser(response.data.user)
      setIsAuthenticated(true)
    } catch (error) {
      localStorage.removeItem('token')
      setUser(null)
      setIsAuthenticated(false)
    }
  }

  const login = async (email: string, password: string) => {
    try {
      const response = await axios.post(`${API_URL}/auth/login`, { email, password })
      const { token, user } = response.data
      
      localStorage.setItem('token', token)
      setUser(user)
      setIsAuthenticated(true)
      toast.success(`Welcome back, ${user.email}!`)
    } catch (error: any) {
      const message = error.response?.data?.error || 'Login failed'
      toast.error(message)
      throw error
    }
  }

  const register = async (data: RegisterData) => {
    try {
      const response = await axios.post(`${API_URL}/auth/register`, data)
      const { token, user } = response.data
      
      localStorage.setItem('token', token)
      setUser(user)
      setIsAuthenticated(true)
      toast.success('Registration successful!')
    } catch (error: any) {
      const message = error.response?.data?.error || 'Registration failed'
      toast.error(message)
      throw error
    }
  }

  const logout = () => {
    localStorage.removeItem('token')
    setUser(null)
    setIsAuthenticated(false)
    toast.success('Logged out successfully')
  }

  const linkWallet = async (address: string) => {
    const token = localStorage.getItem('token')
    if (!token) throw new Error('Not authenticated')

    try {
      const response = await axios.post(
        `${API_URL}/auth/link-wallet`,
        { walletAddress: address },
        { headers: { Authorization: `Bearer ${token}` } }
      )
      setUser(response.data.user)
      toast.success('Wallet linked successfully!')
    } catch (error: any) {
      const message = error.response?.data?.error || 'Failed to link wallet'
      toast.error(message)
      throw error
    }
  }

  return (
    <AuthContext.Provider value={{ user, isAuthenticated, login, register, logout, linkWallet }}>
      {children}
    </AuthContext.Provider>
  )
}
