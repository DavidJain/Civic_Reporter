import { authService } from "./auth"

export interface UserStats {
  societyScore: number
  reportsSubmitted: number
  issuesResolved: number
  communityRank: number
  streakDays: number
  achievements: Achievement[]
}

export interface Achievement {
  id: string
  title: string
  description: string
  icon: string
  earnedAt: string
}

export interface Notification {
  id: string
  type: "update" | "resolved" | "score" | "general"
  title: string
  message: string
  createdAt: string
  read: boolean
  reportId?: string
}

class UserService {
  private readonly API_BASE = "/api/user"

  // Get user statistics and achievements
  async getUserStats(): Promise<UserStats> {
    try {
      const response = await fetch(`${this.API_BASE}/stats`, {
        headers: authService.getAuthHeader(),
      })

      if (response.ok) {
        const result = await response.json()
        return result.stats
      }

      // Return default stats if API fails
      return {
        societyScore: 0,
        reportsSubmitted: 0,
        issuesResolved: 0,
        communityRank: 0,
        streakDays: 0,
        achievements: [],
      }
    } catch (error) {
      console.error("Failed to fetch user stats:", error)
      return {
        societyScore: 0,
        reportsSubmitted: 0,
        issuesResolved: 0,
        communityRank: 0,
        streakDays: 0,
        achievements: [],
      }
    }
  }

  // Get user notifications
  async getNotifications(options: { limit?: number; unreadOnly?: boolean } = {}): Promise<Notification[]> {
    try {
      const params = new URLSearchParams()
      if (options.limit) params.append("limit", options.limit.toString())
      if (options.unreadOnly) params.append("unread_only", "true")

      const response = await fetch(`${this.API_BASE}/notifications?${params}`, {
        headers: authService.getAuthHeader(),
      })

      if (response.ok) {
        const result = await response.json()
        return result.notifications || []
      }
      return []
    } catch (error) {
      console.error("Failed to fetch notifications:", error)
      return []
    }
  }

  // Mark notification as read
  async markNotificationRead(notificationId: string): Promise<boolean> {
    try {
      const response = await fetch(`${this.API_BASE}/notifications/${notificationId}/read`, {
        method: "POST",
        headers: authService.getAuthHeader(),
      })

      return response.ok
    } catch (error) {
      console.error("Failed to mark notification as read:", error)
      return false
    }
  }

  // Update user profile
  async updateProfile(data: {
    fullName?: string
    mobile?: string
    email?: string
    photo?: File
  }): Promise<{ success: boolean; message: string }> {
    try {
      const formData = new FormData()
      Object.entries(data).forEach(([key, value]) => {
        if (value !== undefined) {
          formData.append(key, value)
        }
      })

      const response = await fetch(`${this.API_BASE}/profile`, {
        method: "PUT",
        headers: authService.getAuthHeader(),
        body: formData,
      })

      return await response.json()
    } catch (error) {
      return { success: false, message: "Failed to update profile. Please try again." }
    }
  }

  // Get leaderboard data
  async getLeaderboard(limit = 10): Promise<{
    users: Array<{
      id: string
      fullName: string
      societyScore: number
      rank: number
      reportsSubmitted: number
    }>
  }> {
    try {
      const response = await fetch(`${this.API_BASE}/leaderboard?limit=${limit}`, {
        headers: authService.getAuthHeader(),
      })

      if (response.ok) {
        return await response.json()
      }
      return { users: [] }
    } catch (error) {
      console.error("Failed to fetch leaderboard:", error)
      return { users: [] }
    }
  }

  // Submit feedback/rating
  async submitFeedback(data: {
    reportId: string
    rating: number
    comment?: string
  }): Promise<{ success: boolean; message: string }> {
    try {
      const response = await fetch(`${this.API_BASE}/feedback`, {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
          ...authService.getAuthHeader(),
        },
        body: JSON.stringify(data),
      })

      return await response.json()
    } catch (error) {
      return { success: false, message: "Failed to submit feedback. Please try again." }
    }
  }
}

export const userService = new UserService()
