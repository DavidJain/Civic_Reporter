"use client"

import { useState, useEffect } from "react"
import { motion } from "framer-motion"
import { Button } from "@/components/ui/button"
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card"
import { Badge } from "@/components/ui/badge"
import { Progress } from "@/components/ui/progress"
import {
  CheckCircle,
  Clock,
  User,
  MapPin,
  Camera,
  Share2,
  Download,
  MessageCircle,
  Star,
  AlertCircle,
  Truck,
  FileText,
  Phone,
  Loader2,
} from "lucide-react"
import Link from "next/link"
import { useParams } from "next/navigation"
import { ProtectedRoute } from "@/components/ProtectedRoute"
import { reportService, type Report } from "@/lib/reports"
import { Alert, AlertDescription } from "@/components/ui/alert"

const STATUS_STEPS = [
  { id: "submitted", label: "Submitted", icon: FileText },
  { id: "under_review", label: "Under Review", icon: User },
  { id: "assigned", label: "Team Assigned", icon: Truck },
  { id: "in_progress", label: "In Progress", icon: Clock },
  { id: "resolved", label: "Resolved", icon: CheckCircle },
  { id: "verified", label: "Verified", icon: Star },
  { id: "closed", label: "Closed", icon: CheckCircle },
]

function StatusPageContent() {
  const params = useParams()
  const reportId = params.id as string

  const [report, setReport] = useState<Report | null>(null)
  const [loading, setLoading] = useState(true)
  const [error, setError] = useState("")
  const [refreshing, setRefreshing] = useState(false)

  useEffect(() => {
    loadReport()

    // Set up polling for real-time updates
    const interval = setInterval(loadReport, 30000) // Poll every 30 seconds

    return () => clearInterval(interval)
  }, [reportId])

  const loadReport = async () => {
    try {
      setRefreshing(true)
      const reportData = await reportService.getReport(reportId)

      if (reportData) {
        setReport(reportData)
        setError("")
      } else {
        setError("Report not found or you don't have permission to view it.")
      }
    } catch (err) {
      console.error("Failed to load report:", err)
      setError("Failed to load report. Please try again.")
    } finally {
      setLoading(false)
      setRefreshing(false)
    }
  }

  const getStatusColor = (status: string) => {
    switch (status) {
      case "submitted":
        return "bg-blue-500"
      case "under_review":
        return "bg-yellow-500"
      case "assigned":
        return "bg-orange-500"
      case "in_progress":
        return "bg-purple-500"
      case "resolved":
        return "bg-green-500"
      case "verified":
        return "bg-green-600"
      case "closed":
        return "bg-gray-500"
      default:
        return "bg-gray-300"
    }
  }

  const getPriorityColor = (priority: string) => {
    switch (priority.toLowerCase()) {
      case "urgent":
        return "bg-red-100 text-red-800 border-red-200"
      case "high":
        return "bg-orange-100 text-orange-800 border-orange-200"
      case "medium":
        return "bg-yellow-100 text-yellow-800 border-yellow-200"
      case "low":
        return "bg-green-100 text-green-800 border-green-200"
      default:
        return "bg-gray-100 text-gray-800 border-gray-200"
    }
  }

  const formatDate = (dateString: string) => {
    return new Date(dateString).toLocaleString("en-IN", {
      year: "numeric",
      month: "short",
      day: "numeric",
      hour: "2-digit",
      minute: "2-digit",
    })
  }

  const getCurrentStatusIndex = () => {
    if (!report) return 0
    return STATUS_STEPS.findIndex((step) => step.id === report.status)
  }

  const getProgressPercentage = () => {
    if (!report) return 0
    return reportService.getProgressPercentage(report.status)
  }

  const getDaysRemaining = () => {
    if (!report) return 0
    return reportService.calculateDaysRemaining(report)
  }

  const shareReport = () => {
    if (navigator.share) {
      navigator.share({
        title: "Civic Reporter - Issue Status",
        text: `Track my civic issue report: ${reportId}`,
        url: window.location.href,
      })
    } else {
      navigator.clipboard.writeText(window.location.href)
      alert("Link copied to clipboard!")
    }
  }

  const downloadReport = async () => {
    if (!report) return

    try {
      await reportService.downloadReport(report.id)
    } catch (error) {
      console.error("Failed to download report:", error)
      alert("Failed to download report. Please try again.")
    }
  }

  if (loading) {
    return (
      <div className="min-h-screen bg-gradient-to-br from-orange-50 via-white to-blue-50 flex items-center justify-center">
        <Card className="p-8">
          <CardContent className="flex flex-col items-center space-y-4">
            <Loader2 className="w-12 h-12 text-orange-500 animate-spin" />
            <div className="text-center">
              <h3 className="text-lg font-semibold text-gray-900">Loading Report</h3>
              <p className="text-gray-600">Please wait while we fetch your report details...</p>
            </div>
          </CardContent>
        </Card>
      </div>
    )
  }

  if (error && !report) {
    return (
      <div className="min-h-screen bg-gradient-to-br from-orange-50 via-white to-blue-50 flex items-center justify-center p-4">
        <Card className="max-w-md w-full">
          <CardContent className="p-8 text-center">
            <AlertCircle className="w-16 h-16 text-red-500 mx-auto mb-4" />
            <h3 className="text-xl font-semibold text-gray-900 mb-2">Report Not Found</h3>
            <p className="text-gray-600 mb-6">{error}</p>
            <div className="space-y-3">
              <Button onClick={loadReport} className="w-full">
                Try Again
              </Button>
              <Link href="/dashboard">
                <Button variant="outline" className="w-full bg-transparent">
                  Go to Dashboard
                </Button>
              </Link>
            </div>
          </CardContent>
        </Card>
      </div>
    )
  }

  if (!report) return null

  const currentStatusIndex = getCurrentStatusIndex()

  return (
    <div className="min-h-screen bg-gradient-to-br from-orange-50 via-white to-blue-50 py-8 px-4 sm:px-6 lg:px-8">
      <div className="max-w-4xl mx-auto">
        {/* Header */}
        <div className="text-center mb-8">
          <Link href="/dashboard" className="inline-flex items-center text-gray-600 hover:text-gray-900 mb-6">
            ← Back to Dashboard
          </Link>

          <div className="flex items-center justify-center space-x-4 mb-4">
            <h1 className="text-3xl font-bold text-gray-900">Report Status</h1>
            {refreshing && <Loader2 className="w-5 h-5 text-orange-500 animate-spin" />}
          </div>
          <p className="text-gray-600">Track your civic issue report progress</p>
        </div>

        {error && (
          <Alert className="border-yellow-200 bg-yellow-50 mb-6">
            <AlertCircle className="w-4 h-4 text-yellow-600" />
            <AlertDescription className="text-yellow-700">{error}</AlertDescription>
          </Alert>
        )}

        <div className="grid grid-cols-1 lg:grid-cols-3 gap-8">
          {/* Main Status Column */}
          <div className="lg:col-span-2 space-y-6">
            {/* Report Overview */}
            <Card className="border-orange-200">
              <CardHeader>
                <div className="flex items-center justify-between">
                  <div>
                    <CardTitle className="flex items-center">
                      <FileText className="w-5 h-5 mr-2 text-orange-500" />
                      Report #{report.id}
                    </CardTitle>
                    <CardDescription className="mt-1">Submitted on {formatDate(report.createdAt)}</CardDescription>
                  </div>
                  <div className="flex space-x-2">
                    <Button size="sm" variant="outline" onClick={shareReport}>
                      <Share2 className="w-4 h-4 mr-1" />
                      Share
                    </Button>
                    {(report.status === "closed" || report.status === "verified") && (
                      <Button size="sm" variant="outline" onClick={downloadReport}>
                        <Download className="w-4 h-4 mr-1" />
                        Download PDF
                      </Button>
                    )}
                  </div>
                </div>
              </CardHeader>

              <CardContent>
                <div className="space-y-4">
                  <div className="flex items-center justify-between">
                    <Badge className={getPriorityColor(report.priority)}>{report.priority} Priority</Badge>
                    <Badge variant="outline" className="border-blue-200 text-blue-700">
                      {report.category}
                    </Badge>
                  </div>

                  <div>
                    <h3 className="font-medium text-gray-900 mb-2">Issue Description</h3>
                    <p className="text-gray-700">{report.description}</p>
                  </div>

                  <div className="flex items-start space-x-2">
                    <MapPin className="w-4 h-4 text-gray-500 mt-1" />
                    <span className="text-sm text-gray-600">{report.location.address}</span>
                  </div>

                  {/* Media Gallery */}
                  {report.media && report.media.length > 0 && (
                    <div>
                      <h3 className="font-medium text-gray-900 mb-2">Evidence</h3>
                      <div className="grid grid-cols-2 md:grid-cols-3 gap-2">
                        {report.media.map((mediaUrl, index) => (
                          <img
                            key={index}
                            src={mediaUrl || "/placeholder.svg"}
                            alt={`Evidence ${index + 1}`}
                            className="w-full h-24 object-cover rounded-lg border"
                          />
                        ))}
                      </div>
                    </div>
                  )}
                </div>
              </CardContent>
            </Card>

            {/* Progress Tracker */}
            <Card className="border-blue-200">
              <CardHeader>
                <CardTitle className="flex items-center">
                  <Clock className="w-5 h-5 mr-2 text-blue-500" />
                  Progress Tracker
                </CardTitle>
                <CardDescription>Current status and timeline of your report</CardDescription>
              </CardHeader>

              <CardContent>
                <div className="space-y-6">
                  <div>
                    <div className="flex justify-between text-sm text-gray-600 mb-2">
                      <span>Progress</span>
                      <span>{Math.round(getProgressPercentage())}% Complete</span>
                    </div>
                    <Progress value={getProgressPercentage()} className="h-2" />
                  </div>

                  <div className="space-y-4">
                    {STATUS_STEPS.map((step, index) => {
                      const Icon = step.icon
                      const isCompleted = index <= currentStatusIndex
                      const isCurrent = index === currentStatusIndex

                      return (
                        <motion.div
                          key={step.id}
                          initial={{ opacity: 0, x: -20 }}
                          animate={{ opacity: 1, x: 0 }}
                          transition={{ duration: 0.5, delay: index * 0.1 }}
                          className="flex items-center space-x-4"
                        >
                          <div
                            className={`w-10 h-10 rounded-full flex items-center justify-center ${
                              isCompleted ? getStatusColor(step.id) + " text-white" : "bg-gray-200 text-gray-500"
                            }`}
                          >
                            <Icon className="w-5 h-5" />
                          </div>

                          <div className="flex-1">
                            <h4
                              className={`font-medium ${
                                isCurrent ? "text-gray-900" : isCompleted ? "text-gray-700" : "text-gray-500"
                              }`}
                            >
                              {step.label}
                            </h4>
                            {isCurrent && <p className="text-sm text-blue-600 font-medium">Current Status</p>}
                          </div>

                          {isCompleted && <CheckCircle className="w-5 h-5 text-green-500" />}
                        </motion.div>
                      )
                    })}
                  </div>
                </div>
              </CardContent>
            </Card>

            {/* Updates Timeline */}
            <Card className="border-green-200">
              <CardHeader>
                <CardTitle className="flex items-center">
                  <MessageCircle className="w-5 h-5 mr-2 text-green-500" />
                  Updates & Communications
                </CardTitle>
                <CardDescription>Real-time updates from the assigned team</CardDescription>
              </CardHeader>

              <CardContent>
                <div className="space-y-4">
                  {report.activities.length > 0 ? (
                    report.activities.map((activity, index) => (
                      <motion.div
                        key={activity.id}
                        initial={{ opacity: 0, y: 20 }}
                        animate={{ opacity: 1, y: 0 }}
                        transition={{ duration: 0.5, delay: index * 0.1 }}
                        className="border-l-4 border-blue-200 pl-4 py-2"
                      >
                        <div className="flex items-center justify-between mb-2">
                          <span className="text-sm font-medium text-gray-900">{activity.actor}</span>
                          <span className="text-xs text-gray-500">{formatDate(activity.timestamp)}</span>
                        </div>
                        <p className="text-gray-700">{activity.message}</p>
                      </motion.div>
                    ))
                  ) : (
                    <div className="text-center py-8 text-gray-500">
                      <MessageCircle className="w-12 h-12 mx-auto mb-4 text-gray-300" />
                      <p>No updates yet. Check back later for progress updates.</p>
                    </div>
                  )}
                </div>
              </CardContent>
            </Card>
          </div>

          {/* Sidebar */}
          <div className="space-y-6">
            {/* Assigned Team */}
            {report.assignedTeam && (
              <Card className="border-purple-200">
                <CardHeader>
                  <CardTitle className="flex items-center text-lg">
                    <User className="w-5 h-5 mr-2 text-purple-500" />
                    Assigned Team
                  </CardTitle>
                </CardHeader>

                <CardContent>
                  <div className="space-y-4">
                    <div>
                      <h4 className="font-medium text-gray-900">{report.assignedTeam.name}</h4>
                      <p className="text-sm text-gray-600">Responsible Department</p>
                    </div>

                    <div>
                      <h4 className="font-medium text-gray-900">{report.assignedTeam.leader}</h4>
                      <p className="text-sm text-gray-600">Team Leader</p>
                    </div>

                    <div className="flex items-center space-x-2">
                      <Phone className="w-4 h-4 text-gray-500" />
                      <span className="text-sm text-gray-600">{report.assignedTeam.contact}</span>
                    </div>

                    <Button size="sm" className="w-full bg-purple-500 hover:bg-purple-600 text-white">
                      <MessageCircle className="w-4 h-4 mr-2" />
                      Contact Team
                    </Button>
                  </div>
                </CardContent>
              </Card>
            )}

            {/* Timeline */}
            <Card className="border-yellow-200">
              <CardHeader>
                <CardTitle className="flex items-center text-lg">
                  <Clock className="w-5 h-5 mr-2 text-yellow-500" />
                  Timeline
                </CardTitle>
              </CardHeader>

              <CardContent>
                <div className="space-y-3">
                  <div>
                    <h4 className="font-medium text-gray-900">Estimated Completion</h4>
                    <p className="text-sm text-gray-600">{formatDate(report.estimatedCompletion)}</p>
                  </div>

                  <div>
                    <h4 className="font-medium text-gray-900">Days Remaining</h4>
                    <p className="text-sm text-gray-600">{getDaysRemaining()} days</p>
                  </div>

                  <div>
                    <h4 className="font-medium text-gray-900">SLA Target</h4>
                    <p className="text-sm text-gray-600">{report.slaDays} days from submission</p>
                  </div>
                </div>
              </CardContent>
            </Card>

            {/* Quick Actions */}
            <Card className="border-gray-200">
              <CardHeader>
                <CardTitle className="text-lg">Quick Actions</CardTitle>
              </CardHeader>

              <CardContent>
                <div className="space-y-3">
                  <Button variant="outline" className="w-full justify-start bg-transparent">
                    <Camera className="w-4 h-4 mr-2" />
                    Add More Evidence
                  </Button>

                  <Button variant="outline" className="w-full justify-start bg-transparent">
                    <AlertCircle className="w-4 h-4 mr-2" />
                    Report Issue with Resolution
                  </Button>

                  <Link href="/report">
                    <Button variant="outline" className="w-full justify-start bg-transparent">
                      <FileText className="w-4 h-4 mr-2" />
                      Submit New Report
                    </Button>
                  </Link>
                </div>
              </CardContent>
            </Card>

            {/* Satisfaction Survey */}
            {(report.status === "resolved" || report.status === "verified" || report.status === "closed") && (
              <Card className="border-green-200 bg-green-50">
                <CardHeader>
                  <CardTitle className="flex items-center text-lg">
                    <Star className="w-5 h-5 mr-2 text-green-500" />
                    Rate Our Service
                  </CardTitle>
                </CardHeader>

                <CardContent>
                  <p className="text-sm text-gray-600 mb-4">How satisfied are you with the resolution process?</p>

                  <div className="flex space-x-2 mb-4">
                    {[1, 2, 3, 4, 5].map((rating) => (
                      <Button key={rating} size="sm" variant="outline" className="w-10 h-10 p-0 bg-transparent">
                        <Star className="w-4 h-4" />
                      </Button>
                    ))}
                  </div>

                  <Button size="sm" className="w-full bg-green-500 hover:bg-green-600 text-white">
                    Submit Feedback
                  </Button>
                </CardContent>
              </Card>
            )}
          </div>
        </div>
      </div>
    </div>
  )
}

export default function StatusPage() {
  return (
    <ProtectedRoute>
      <StatusPageContent />
    </ProtectedRoute>
  )
}
