"use client"

import { useState, useEffect } from "react"
import { motion } from "framer-motion"
import { Button } from "@/components/ui/button"
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card"
import { Badge } from "@/components/ui/badge"
import { Progress } from "@/components/ui/progress"
import {
  Camera,
  MapPin,
  CheckCircle,
  Star,
  TrendingUp,
  Award,
  FileText,
  Bell,
  Settings,
  LogOut,
  Plus,
  Loader2,
  AlertCircle,
} from "lucide-react"
import Link from "next/link"
import { ProtectedRoute } from "@/components/ProtectedRoute"
import { useAuth } from "@/lib/auth"
import { reportService, type Report } from "@/lib/reports"
import { userService, type UserStats } from "@/lib/user"
import { Alert, AlertDescription } from "@/components/ui/alert"

function DashboardContent() {
  const { user, logout } = useAuth()
  const [loading, setLoading] = useState(true)
  const [error, setError] = useState("")
  const [userStats, setUserStats] = useState<UserStats | null>(null)
  const [recentReports, setRecentReports] = useState<Report[]>([])
  const [notifications, setNotifications] = useState<any[]>([])

  useEffect(() => {
    loadDashboardData()
  }, [])

  const loadDashboardData = async () => {
    try {
      setLoading(true)

      // Load user stats, recent reports, and notifications in parallel
      const [statsResult, reportsResult, notificationsResult] = await Promise.all([
        userService.getUserStats(),
        reportService.getUserReports({ limit: 3 }),
        userService.getNotifications({ limit: 3 }),
      ])

      setUserStats(statsResult)
      setRecentReports(reportsResult.reports || [])
      setNotifications(notificationsResult || [])
    } catch (err) {
      console.error("Failed to load dashboard data:", err)
      setError("Failed to load dashboard data. Please refresh the page.")
    } finally {
      setLoading(false)
    }
  }

  const getScoreColor = (score: number) => {
    if (score >= 200) return "text-yellow-600 bg-yellow-100"
    if (score >= 100) return "text-green-600 bg-green-100"
    if (score >= 50) return "text-blue-600 bg-blue-100"
    return "text-red-600 bg-red-100"
  }

  const getScoreLevel = (score: number) => {
    if (score >= 200) return "Gold Citizen"
    if (score >= 100) return "Active Citizen"
    if (score >= 50) return "Contributing Citizen"
    return "New Citizen"
  }

  const getStatusColor = (status: string) => {
    switch (status.toLowerCase()) {
      case "resolved":
      case "closed":
        return "bg-green-100 text-green-800"
      case "in_progress":
        return "bg-blue-100 text-blue-800"
      case "under_review":
        return "bg-yellow-100 text-yellow-800"
      case "assigned":
        return "bg-purple-100 text-purple-800"
      default:
        return "bg-gray-100 text-gray-800"
    }
  }

  const getPriorityColor = (priority: string) => {
    switch (priority.toLowerCase()) {
      case "urgent":
        return "bg-red-100 text-red-800"
      case "high":
        return "bg-orange-100 text-orange-800"
      case "medium":
        return "bg-yellow-100 text-yellow-800"
      case "low":
        return "bg-green-100 text-green-800"
      default:
        return "bg-gray-100 text-gray-800"
    }
  }

  const formatDate = (dateString: string) => {
    return new Date(dateString).toLocaleDateString("en-IN", {
      year: "numeric",
      month: "short",
      day: "numeric",
    })
  }

  const formatNotificationTime = (dateString: string) => {
    const now = new Date()
    const notificationDate = new Date(dateString)
    const diffInHours = Math.floor((now.getTime() - notificationDate.getTime()) / (1000 * 60 * 60))

    if (diffInHours < 1) return "Just now"
    if (diffInHours < 24) return `${diffInHours} hours ago`
    const diffInDays = Math.floor(diffInHours / 24)
    return `${diffInDays} day${diffInDays > 1 ? "s" : ""} ago`
  }

  const handleLogout = async () => {
    try {
      await logout()
    } catch (error) {
      console.error("Logout failed:", error)
    }
  }

  if (loading) {
    return (
      <div className="min-h-screen bg-gradient-to-br from-orange-50 via-white to-blue-50 flex items-center justify-center">
        <Card className="p-8">
          <CardContent className="flex flex-col items-center space-y-4">
            <Loader2 className="w-12 h-12 text-orange-500 animate-spin" />
            <div className="text-center">
              <h3 className="text-lg font-semibold text-gray-900">Loading Dashboard</h3>
              <p className="text-gray-600">Please wait while we fetch your data...</p>
            </div>
          </CardContent>
        </Card>
      </div>
    )
  }

  return (
    <div className="min-h-screen bg-gradient-to-br from-orange-50 via-white to-blue-50">
      {/* Header */}
      <header className="bg-white/80 backdrop-blur-md border-b border-orange-100 sticky top-0 z-50">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="flex justify-between items-center h-16">
            <Link href="/" className="flex items-center space-x-3">
              <div className="w-8 h-8 bg-gradient-to-br from-orange-500 to-orange-600 rounded-lg flex items-center justify-center">
                <FileText className="w-5 h-5 text-white" />
              </div>
              <span className="text-xl font-bold text-gray-900">Civic Reporter</span>
            </Link>

            <div className="flex items-center space-x-4">
              <span className="text-sm text-gray-600 hidden sm:block">Welcome, {user?.fullName || "Citizen"}</span>
              <Button variant="ghost" size="sm">
                <Bell className="w-4 h-4" />
              </Button>
              <Button variant="ghost" size="sm">
                <Settings className="w-4 h-4" />
              </Button>
              <Button variant="ghost" size="sm" onClick={handleLogout}>
                <LogOut className="w-4 h-4" />
              </Button>
            </div>
          </div>
        </div>
      </header>

      <div className="max-w-7xl mx-auto py-8 px-4 sm:px-6 lg:px-8">
        {/* Welcome Section */}
        <div className="mb-8">
          <h1 className="text-3xl font-bold text-gray-900 mb-2">
            Welcome back, {user?.fullName?.split(" ")[0] || "Citizen"}!
          </h1>
          <p className="text-gray-600">Continue making a difference in your community</p>
        </div>

        {error && (
          <Alert className="border-red-200 bg-red-50 mb-6">
            <AlertCircle className="w-4 h-4 text-red-600" />
            <AlertDescription className="text-red-700">{error}</AlertDescription>
          </Alert>
        )}

        <div className="grid grid-cols-1 lg:grid-cols-3 gap-8">
          {/* Main Content */}
          <div className="lg:col-span-2 space-y-6">
            {/* Quick Actions */}
            <Card className="border-orange-200">
              <CardHeader>
                <CardTitle className="flex items-center">
                  <Plus className="w-5 h-5 mr-2 text-orange-500" />
                  Quick Actions
                </CardTitle>
                <CardDescription>Report new issues or track existing ones</CardDescription>
              </CardHeader>

              <CardContent>
                <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                  <Link href="/report">
                    <Button className="w-full h-20 bg-orange-500 hover:bg-orange-600 text-white flex-col space-y-2">
                      <Camera className="w-6 h-6" />
                      <span>Report New Issue</span>
                    </Button>
                  </Link>

                  <Link href="/reports">
                    <Button
                      variant="outline"
                      className="w-full h-20 border-blue-300 hover:bg-blue-50 flex-col space-y-2 bg-transparent"
                    >
                      <MapPin className="w-6 h-6 text-blue-600" />
                      <span>Track Reports</span>
                    </Button>
                  </Link>
                </div>
              </CardContent>
            </Card>

            {/* Recent Reports */}
            <Card className="border-blue-200">
              <CardHeader>
                <CardTitle className="flex items-center">
                  <FileText className="w-5 h-5 mr-2 text-blue-500" />
                  Your Recent Reports
                </CardTitle>
                <CardDescription>Track the status of your submitted issues</CardDescription>
              </CardHeader>

              <CardContent>
                <div className="space-y-4">
                  {recentReports.length > 0 ? (
                    recentReports.map((report, index) => (
                      <motion.div
                        key={report.id}
                        initial={{ opacity: 0, y: 20 }}
                        animate={{ opacity: 1, y: 0 }}
                        transition={{ duration: 0.5, delay: index * 0.1 }}
                      >
                        <Link href={`/status/${report.id}`}>
                          <Card className="hover:shadow-md transition-shadow cursor-pointer">
                            <CardContent className="p-4">
                              <div className="flex items-center justify-between mb-3">
                                <div className="flex items-center space-x-3">
                                  <Badge variant="outline" className="text-xs">
                                    #{report.id}
                                  </Badge>
                                  <Badge className={getStatusColor(report.status)}>
                                    {report.status.replace("_", " ")}
                                  </Badge>
                                  <Badge className={getPriorityColor(report.priority)}>{report.priority}</Badge>
                                </div>
                                <span className="text-xs text-gray-500">{formatDate(report.createdAt)}</span>
                              </div>

                              <h4 className="font-medium text-gray-900 mb-2">{report.category}</h4>

                              <div className="flex items-center text-sm text-gray-600">
                                <MapPin className="w-4 h-4 mr-1" />
                                {report.location.address}
                              </div>
                            </CardContent>
                          </Card>
                        </Link>
                      </motion.div>
                    ))
                  ) : (
                    <div className="text-center py-8 text-gray-500">
                      <FileText className="w-12 h-12 mx-auto mb-4 text-gray-300" />
                      <p>No reports yet. Start by reporting your first civic issue!</p>
                      <Link href="/report">
                        <Button className="mt-4 bg-orange-500 hover:bg-orange-600 text-white">
                          Report Your First Issue
                        </Button>
                      </Link>
                    </div>
                  )}
                </div>

                {recentReports.length > 0 && (
                  <div className="mt-4 text-center">
                    <Link href="/reports">
                      <Button variant="outline">View All Reports</Button>
                    </Link>
                  </div>
                )}
              </CardContent>
            </Card>

            {/* Community Impact */}
            <Card className="border-green-200">
              <CardHeader>
                <CardTitle className="flex items-center">
                  <TrendingUp className="w-5 h-5 mr-2 text-green-500" />
                  Your Community Impact
                </CardTitle>
                <CardDescription>See how your reports have improved the community</CardDescription>
              </CardHeader>

              <CardContent>
                <div className="grid grid-cols-2 md:grid-cols-4 gap-4">
                  <div className="text-center">
                    <div className="text-2xl font-bold text-blue-600">{userStats?.reportsSubmitted || 0}</div>
                    <p className="text-sm text-gray-600">Reports Submitted</p>
                  </div>

                  <div className="text-center">
                    <div className="text-2xl font-bold text-green-600">{userStats?.issuesResolved || 0}</div>
                    <p className="text-sm text-gray-600">Issues Resolved</p>
                  </div>

                  <div className="text-center">
                    <div className="text-2xl font-bold text-orange-600">#{userStats?.communityRank || "N/A"}</div>
                    <p className="text-sm text-gray-600">Community Rank</p>
                  </div>

                  <div className="text-center">
                    <div className="text-2xl font-bold text-purple-600">{userStats?.streakDays || 0}</div>
                    <p className="text-sm text-gray-600">Day Streak</p>
                  </div>
                </div>
              </CardContent>
            </Card>
          </div>

          {/* Sidebar */}
          <div className="space-y-6">
            {/* Society Score */}
            <Card className="border-yellow-200">
              <CardHeader>
                <CardTitle className="flex items-center">
                  <Star className="w-5 h-5 mr-2 text-yellow-500" />
                  Society Score
                </CardTitle>
                <CardDescription>Your civic engagement rating</CardDescription>
              </CardHeader>

              <CardContent>
                <div className="text-center space-y-4">
                  <div
                    className={`inline-flex items-center px-4 py-2 rounded-full ${getScoreColor(userStats?.societyScore || 0)}`}
                  >
                    <Award className="w-5 h-5 mr-2" />
                    <span className="font-bold text-lg">{userStats?.societyScore || 0}</span>
                  </div>

                  <div>
                    <h3 className="font-semibold text-gray-900">{getScoreLevel(userStats?.societyScore || 0)}</h3>
                    <p className="text-sm text-gray-600">Current Status</p>
                  </div>

                  <div className="space-y-2">
                    <div className="flex justify-between text-sm">
                      <span>Progress to Gold</span>
                      <span>{userStats?.societyScore || 0}/200</span>
                    </div>
                    <Progress value={((userStats?.societyScore || 0) / 200) * 100} className="h-2" />
                  </div>

                  <div className="text-xs text-gray-500 space-y-1">
                    <p>• Report issues: +50 points</p>
                    <p>• Verify resolutions: +10 points</p>
                    <p>• Community engagement: +25 points</p>
                  </div>
                </div>
              </CardContent>
            </Card>

            {/* Achievements */}
            <Card className="border-purple-200">
              <CardHeader>
                <CardTitle className="flex items-center">
                  <Award className="w-5 h-5 mr-2 text-purple-500" />
                  Recent Achievements
                </CardTitle>
              </CardHeader>

              <CardContent>
                <div className="space-y-3">
                  {userStats?.achievements && userStats.achievements.length > 0 ? (
                    userStats.achievements.slice(0, 3).map((achievement, index) => (
                      <div key={index} className="flex items-center space-x-3 p-2 bg-green-50 rounded-lg">
                        <CheckCircle className="w-6 h-6 text-green-600" />
                        <div>
                          <h4 className="text-sm font-medium">{achievement.title}</h4>
                          <p className="text-xs text-gray-600">{achievement.description}</p>
                        </div>
                      </div>
                    ))
                  ) : (
                    <div className="text-center py-4 text-gray-500">
                      <Award className="w-8 h-8 mx-auto mb-2 text-gray-300" />
                      <p className="text-sm">No achievements yet. Start reporting to earn badges!</p>
                    </div>
                  )}
                </div>
              </CardContent>
            </Card>

            {/* Notifications */}
            <Card className="border-gray-200">
              <CardHeader>
                <CardTitle className="flex items-center">
                  <Bell className="w-5 h-5 mr-2 text-gray-500" />
                  Recent Notifications
                </CardTitle>
              </CardHeader>

              <CardContent>
                <div className="space-y-3">
                  {notifications.length > 0 ? (
                    notifications.map((notification, index) => (
                      <div
                        key={index}
                        className={`p-3 rounded-lg ${
                          notification.type === "update"
                            ? "bg-blue-50"
                            : notification.type === "resolved"
                              ? "bg-green-50"
                              : notification.type === "score"
                                ? "bg-yellow-50"
                                : "bg-gray-50"
                        }`}
                      >
                        <p
                          className={`text-sm font-medium ${
                            notification.type === "update"
                              ? "text-blue-900"
                              : notification.type === "resolved"
                                ? "text-green-900"
                                : notification.type === "score"
                                  ? "text-yellow-900"
                                  : "text-gray-900"
                          }`}
                        >
                          {notification.title}
                        </p>
                        <p
                          className={`text-xs ${
                            notification.type === "update"
                              ? "text-blue-700"
                              : notification.type === "resolved"
                                ? "text-green-700"
                                : notification.type === "score"
                                  ? "text-yellow-700"
                                  : "text-gray-700"
                          }`}
                        >
                          {notification.message}
                        </p>
                        <p className="text-xs text-gray-500 mt-1">{formatNotificationTime(notification.createdAt)}</p>
                      </div>
                    ))
                  ) : (
                    <div className="text-center py-4 text-gray-500">
                      <Bell className="w-8 h-8 mx-auto mb-2 text-gray-300" />
                      <p className="text-sm">No notifications yet.</p>
                    </div>
                  )}
                </div>
              </CardContent>
            </Card>
          </div>
        </div>
      </div>
    </div>
  )
}

export default function DashboardClientPage() {
  return (
    <ProtectedRoute>
      <DashboardContent />
    </ProtectedRoute>
  )
}
