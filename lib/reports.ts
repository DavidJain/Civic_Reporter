import { authService } from "./auth"

export interface Report {
  id: string
  userId: string
  category: string
  description: string
  media: string[]
  location: {
    latitude: number
    longitude: number
    address: string
    accuracy: number
  }
  status: "submitted" | "under_review" | "assigned" | "in_progress" | "resolved" | "verified" | "closed"
  priority: "low" | "medium" | "high" | "urgent"
  createdAt: string
  updatedAt: string
  estimatedCompletion: string
  slaDays: number
  assignedTeam?: {
    id: string
    name: string
    contact: string
    leader: string
  }
  activities: Activity[]
}

export interface Activity {
  id: string
  type: "status_change" | "assignment" | "update" | "comment"
  message: string
  timestamp: string
  actor: string
  metadata?: Record<string, any>
}

export interface ReportSubmission {
  description: string
  media: File[]
  location: {
    latitude: number
    longitude: number
    address: string
    accuracy: number
  }
}

class ReportService {
  private readonly API_BASE = "/api/reports"
  private readonly REPORTS_KEY = "civic_reporter_reports"

  private getReports(): Report[] {
    if (typeof window !== "undefined") {
      const reports = localStorage.getItem(this.REPORTS_KEY)
      return reports ? JSON.parse(reports) : []
    }
    return []
  }

  private saveReports(reports: Report[]) {
    if (typeof window !== "undefined") {
      localStorage.setItem(this.REPORTS_KEY, JSON.stringify(reports))
    }
  }

  // Submit new report with media upload
  async submitReport(data: ReportSubmission): Promise<{ success: boolean; reportId?: string; message: string }> {
    try {
      const reports = this.getReports()
      const reportId = `RPT${Date.now()}`

      const newReport: Report = {
        id: reportId,
        userId: authService.getCurrentUser()?.then((user) => user?.id) || "anonymous",
        category: "General", // Will be updated when category is added to submission
        description: data.description,
        media: data.media.map((file) => URL.createObjectURL(file)), // Store as blob URLs for demo
        location: {
          latitude: data.location.latitude,
          longitude: data.location.longitude,
          address: data.location.address,
          accuracy: data.location.accuracy,
        },
        status: "submitted",
        priority: "medium",
        createdAt: new Date().toISOString(),
        updatedAt: new Date().toISOString(),
        estimatedCompletion: new Date(Date.now() + 7 * 24 * 60 * 60 * 1000).toISOString(), // 7 days from now
        slaDays: 7,
        activities: [
          {
            id: `ACT${Date.now()}`,
            type: "status_change",
            message: "Report submitted successfully",
            timestamp: new Date().toISOString(),
            actor: "System",
          },
        ],
      }

      reports.push(newReport)
      this.saveReports(reports)

      return {
        success: true,
        reportId: reportId,
        message: "Report submitted successfully!",
      }
    } catch (error) {
      return { success: false, message: "Failed to submit report. Please try again." }
    }
  }

  // Get user's reports with pagination
  async getUserReports(
    options: {
      limit?: number
      offset?: number
      status?: string
    } = {},
  ): Promise<{ reports: Report[]; total: number }> {
    try {
      const params = new URLSearchParams()
      if (options.limit) params.append("limit", options.limit.toString())
      if (options.offset) params.append("offset", options.offset.toString())
      if (options.status) params.append("status", options.status)

      const response = await fetch(`${this.API_BASE}/my-reports?${params}`, {
        headers: authService.getAuthHeader(),
      })

      if (response.ok) {
        const result = await response.json()
        return { reports: result.reports || [], total: result.total || 0 }
      }
      return { reports: [], total: 0 }
    } catch (error) {
      console.error("Failed to fetch reports:", error)
      return { reports: [], total: 0 }
    }
  }

  // Get specific report details
  async getReport(id: string): Promise<Report | null> {
    try {
      const response = await fetch(`${this.API_BASE}/${id}`, {
        headers: authService.getAuthHeader(),
      })

      if (response.ok) {
        const result = await response.json()
        return result.report
      }
      return null
    } catch (error) {
      console.error("Failed to fetch report:", error)
      return null
    }
  }

  // Get report activities/timeline
  async getReportActivities(id: string): Promise<Activity[]> {
    try {
      const response = await fetch(`${this.API_BASE}/${id}/activities`, {
        headers: authService.getAuthHeader(),
      })

      if (response.ok) {
        const result = await response.json()
        return result.activities || []
      }
      return []
    } catch (error) {
      console.error("Failed to fetch activities:", error)
      return []
    }
  }

  // Download final report PDF
  async downloadReport(id: string): Promise<void> {
    try {
      const response = await fetch(`${this.API_BASE}/${id}/export`, {
        headers: authService.getAuthHeader(),
      })

      if (response.ok) {
        const blob = await response.blob()
        const url = window.URL.createObjectURL(blob)
        const a = document.createElement("a")
        a.href = url
        a.download = `civic-report-${id}.pdf`
        document.body.appendChild(a)
        a.click()
        window.URL.revokeObjectURL(url)
        document.body.removeChild(a)
      }
    } catch (error) {
      console.error("Failed to download report:", error)
    }
  }

  // Calculate days remaining based on SLA
  calculateDaysRemaining(report: Report): number {
    const now = new Date()
    const estimatedCompletion = new Date(report.estimatedCompletion)
    const diffTime = estimatedCompletion.getTime() - now.getTime()
    const diffDays = Math.ceil(diffTime / (1000 * 60 * 60 * 24))
    return Math.max(0, diffDays)
  }

  // Get progress percentage based on status
  getProgressPercentage(status: Report["status"]): number {
    const statusMap = {
      submitted: 0,
      under_review: 20,
      assigned: 40,
      in_progress: 60,
      resolved: 80,
      verified: 100,
      closed: 100,
    }
    return statusMap[status] || 0
  }
}

export const reportService = new ReportService()
