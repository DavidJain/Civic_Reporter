"use client"

import { createContext, useContext, useState, useEffect, type ReactNode } from "react"

export interface User {
  id: string
  fullName: string
  mobile: string
  email: string
  idType: string
  idNumber: string
  photo?: string
  societyScore: number
  createdAt: string
}

export interface AuthResponse {
  success: boolean
  user?: User
  token?: string
  message?: string
}

class AuthService {
  private readonly STORAGE_KEY = "civic_reporter_user"
  private readonly USERS_KEY = "civic_reporter_users"

  // Mock users database in localStorage
  private getUsers(): User[] {
    if (typeof window !== "undefined") {
      const users = localStorage.getItem(this.USERS_KEY)
      return users ? JSON.parse(users) : []
    }
    return []
  }

  private saveUsers(users: User[]) {
    if (typeof window !== "undefined") {
      localStorage.setItem(this.USERS_KEY, JSON.stringify(users))
    }
  }

  private setCurrentUser(user: User) {
    if (typeof window !== "undefined") {
      localStorage.setItem(this.STORAGE_KEY, JSON.stringify(user))
    }
  }

  private removeCurrentUser() {
    if (typeof window !== "undefined") {
      localStorage.removeItem(this.STORAGE_KEY)
    }
  }

  // Register new user with client-side validation
  async register(data: {
    idType: string
    idNumber: string
    fullName: string
    mobile: string
    email: string
    password: string
    photo: File
  }): Promise<AuthResponse> {
    try {
      const users = this.getUsers()

      // Check if user already exists
      const existingUser = users.find(
        (user) => user.mobile === data.mobile || user.email === data.email || user.idNumber === data.idNumber,
      )

      if (existingUser) {
        return { success: false, message: "User already exists with this mobile, email, or ID number." }
      }

      // Create new user
      const newUser: User = {
        id: Date.now().toString(),
        fullName: data.fullName,
        mobile: data.mobile,
        email: data.email,
        idType: data.idType,
        idNumber: data.idNumber,
        photo: data.photo ? URL.createObjectURL(data.photo) : undefined,
        societyScore: 100, // Starting score
        createdAt: new Date().toISOString(),
      }

      // Save to mock database
      users.push(newUser)
      this.saveUsers(users)
      this.setCurrentUser(newUser)

      return { success: true, user: newUser, message: "Registration successful!" }
    } catch (error) {
      return { success: false, message: "Registration failed. Please try again." }
    }
  }

  // Login with identifier (mock OTP process)
  async login(identifier: string): Promise<{ success: boolean; message: string }> {
    try {
      const users = this.getUsers()
      const user = users.find((u) => u.mobile === identifier || u.email === identifier || u.idNumber === identifier)

      if (!user) {
        return { success: false, message: "No account found with this identifier." }
      }

      // Mock OTP sent successfully
      return { success: true, message: "OTP sent successfully!" }
    } catch (error) {
      return { success: false, message: "Login failed. Please try again." }
    }
  }

  // Verify OTP (mock verification - accepts any 6-digit code)
  async verifyOTP(identifier: string, otp: string): Promise<AuthResponse> {
    try {
      if (otp.length !== 6 || !/^\d{6}$/.test(otp)) {
        return { success: false, message: "Please enter a valid 6-digit OTP." }
      }

      const users = this.getUsers()
      const user = users.find((u) => u.mobile === identifier || u.email === identifier || u.idNumber === identifier)

      if (!user) {
        return { success: false, message: "User not found." }
      }

      this.setCurrentUser(user)
      return { success: true, user, message: "Login successful!" }
    } catch (error) {
      return { success: false, message: "OTP verification failed. Please try again." }
    }
  }

  // Get current user from localStorage
  async getCurrentUser(): Promise<User | null> {
    if (typeof window !== "undefined") {
      const userData = localStorage.getItem(this.STORAGE_KEY)
      return userData ? JSON.parse(userData) : null
    }
    return null
  }

  // Logout and clear session
  logout() {
    this.removeCurrentUser()
    if (typeof window !== "undefined") {
      window.location.href = "/"
    }
  }

  getAuthHeader(): Record<string, string> {
    if (typeof window !== "undefined") {
      const userData = localStorage.getItem(this.STORAGE_KEY)
      if (userData) {
        const user = JSON.parse(userData)
        return {
          Authorization: `Bearer ${user.id}`,
          "Content-Type": "application/json",
        }
      }
    }
    return {}
  }
}

export const authService = new AuthService()

interface AuthContextType {
  user: User | null
  loading: boolean
  login: (identifier: string) => Promise<{ success: boolean; message: string }>
  verifyOTP: (identifier: string, otp: string) => Promise<AuthResponse>
  logout: () => Promise<void>
  register: (data: {
    idType: string
    idNumber: string
    fullName: string
    mobile: string
    email: string
    password: string
    photo: File
  }) => Promise<AuthResponse>
}

const AuthContext = createContext<AuthContextType | undefined>(undefined)

export function AuthProvider({ children }: { children: ReactNode }) {
  const [user, setUser] = useState<User | null>(null)
  const [loading, setLoading] = useState(true)

  useEffect(() => {
    checkAuthStatus()
  }, [])

  const checkAuthStatus = async () => {
    try {
      const currentUser = await authService.getCurrentUser()
      setUser(currentUser)
    } catch (error) {
      console.error("Auth check failed:", error)
    } finally {
      setLoading(false)
    }
  }

  const login = async (identifier: string) => {
    return await authService.login(identifier)
  }

  const verifyOTP = async (identifier: string, otp: string) => {
    const result = await authService.verifyOTP(identifier, otp)
    if (result.success && result.user) {
      setUser(result.user)
    }
    return result
  }

  const register = async (data: {
    idType: string
    idNumber: string
    fullName: string
    mobile: string
    email: string
    password: string
    photo: File
  }) => {
    const result = await authService.register(data)
    if (result.success && result.user) {
      setUser(result.user)
    }
    return result
  }

  const logout = async () => {
    authService.logout()
    setUser(null)
  }

  return (
    <AuthContext.Provider
      value={{
        user,
        loading,
        login,
        verifyOTP,
        logout,
        register,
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
