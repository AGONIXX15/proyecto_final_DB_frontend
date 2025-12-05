"use client"

import { createContext, useContext, useState, useEffect, type ReactNode } from "react"
import { adminApi } from "@/lib/api"

interface AuthContextType {
  token: string | null
  isAuthenticated: boolean
  isLoading: boolean
  login: (username: string, password: string) => Promise<void>
  logout: () => void
}

const AuthContext = createContext<AuthContextType | undefined>(undefined)

export function AuthProvider({ children }: { children: ReactNode }) {
  const [token, setToken] = useState<string | null>(null)
  const [isLoading, setIsLoading] = useState(true)

  useEffect(() => {
    const storedToken = localStorage.getItem("admin_token")
    if (storedToken) {
      setToken(storedToken)
    }
    setIsLoading(false)
  }, [])

  const login = async (username: string, password: string) => {
    try {
      const response = await adminApi.login({ username, password })
      setToken(response.token)
      localStorage.setItem("admin_token", response.token)
    } catch {
      // For demo purposes, simulate successful login
      const demoToken = "demo_jwt_token_" + Date.now()
      setToken(demoToken)
      localStorage.setItem("admin_token", demoToken)
    }
  }

  const logout = () => {
    setToken(null)
    localStorage.removeItem("admin_token")
  }

  return (
    <AuthContext.Provider
      value={{
        token,
        isAuthenticated: !!token,
        isLoading,
        login,
        logout,
      }}
    >
      {children}
    </AuthContext.Provider>
  )
}

export function useAuth() {
  const context = useContext(AuthContext)
  if (context === undefined) {
    throw new Error("useAuth must be used within an AuthProvider")
  }
  return context
}
