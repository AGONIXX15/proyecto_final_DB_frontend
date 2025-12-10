"use client"

import { createContext, useContext, useState, useEffect, type ReactNode } from "react"
import { api } from "@/lib/api"

type UserRole = "admin" | "vendedor"

interface DecodedToken {
  id: number
  username: string
  rol: UserRole
  exp: number
}

function decodeJWT(token: string): DecodedToken | null {
  try {
    const base64Url = token.split(".")[1]
    if (!base64Url) return null
    const base64 = base64Url.replace(/-/g, "+").replace(/_/g, "/")
    const jsonPayload = decodeURIComponent(
      atob(base64)
        .split("")
        .map((c) => "%" + ("00" + c.charCodeAt(0).toString(16)).slice(-2))
        .join(""),
    )
    return JSON.parse(jsonPayload)
  } catch {
    return null
  }
}

interface AuthContextType {
  token: string | null
  isAuthenticated: boolean
  isLoading: boolean
  role: UserRole | null
  username: string | null
  login: (username: string, password: string) => Promise<void>
  logout: () => void
}

const AuthContext = createContext<AuthContextType | undefined>(undefined)

export function AuthProvider({ children }: { children: ReactNode }) {
  const [token, setToken] = useState<string | null>(null)
  const [isLoading, setIsLoading] = useState(true)
  const [role, setRole] = useState<UserRole | null>(null)
  const [username, setUsername] = useState<string | null>(null)

  const processToken = (tokenValue: string | null) => {
    if (!tokenValue) {
      setRole(null)
      setUsername(null)
      return
    }

    const decoded = decodeJWT(tokenValue)
    if (decoded) {
      setRole(decoded.rol)
      setUsername(decoded.username)
    } else {
      // Fallback para desarrollo/demo
      setRole("admin")
      setUsername("demo")
    }
  }

  useEffect(() => {
    const storedToken = localStorage.getItem("token")
    if (storedToken) {
      setToken(storedToken)
      processToken(storedToken)
    }
    setIsLoading(false)
  }, [])

  const login = async (username: string, password: string) => {
    const response = await api.admins.login({ username, password })
    const newToken = response.token
    setToken(newToken)
    localStorage.setItem("token", newToken)
    processToken(newToken)
  }

  const logout = () => {
    setToken(null)
    setRole(null)
    setUsername(null)
    localStorage.removeItem("token")
  }

  return (
    <AuthContext.Provider
      value={{
        token,
        isAuthenticated: !!token,
        isLoading,
        role,
        username,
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
