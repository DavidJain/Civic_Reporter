"use client"

import { useState, useEffect } from "react"
import { motion } from "framer-motion"
import { Button } from "@/components/ui/button"
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card"
import { Badge } from "@/components/ui/badge"
import { Input } from "@/components/ui/input"
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select"
import { Progress } from "@/components/ui/progress"
import { Search, Filter, MapPin, Calendar, Clock, User, ArrowLeft, Plus, ExternalLink, Download } from "lucide-react"
import Link from "next/link"
import { useAuth } from "@/lib/auth"

// Mock data for user reports
const mockUserReports = [
  {
    id: "RPT-2025-001234",
    title: "Broken Street Light on MG Road",
    status: "In Progress",
    progress: 75,
    location: "MG Road, Sector 14, Gurgaon",
    category: "Infrastructure",
    priority: "Medium",
    submittedDate: "2025-01-15",
    expectedResolution: "2025-01-25",
    assignedTo: "Municipal Corporation",
    description: "Street light has been non-functional for 3 days, causing safety concerns for pedestrians.",
  },
  {
    id: "RPT-2025-005678",
    title: "Pothole on Highway 48",
    status: "Resolved",
    progress: 100,
    location: "Highway 48, Near Metro Station",
    category: "Roads",
    priority: "High",
    submittedDate: "2025-01-10",
    expectedResolution: "2025-01-20",
    assignedTo: "PWD Department",
    description: "Large pothole causing vehicle damage and traffic congestion.",
  },
  {
    id: "RPT-2025-009876",
    title: "Garbage Collection Issue",
    status: "Pending",
    progress: 25,
    location: "Green Park Extension, Block A",
    category: "Sanitation",
    priority: "Low",
    submittedDate: "2025-01-18",
    expectedResolution: "2025-01-28",
    assignedTo: "Sanitation Department",
    description: "Garbage not collected for 4 days in residential area.",
  },
]

const getStatusColor = (status: string) => {
  switch (status.toLowerCase()) {
    case "resolved":
      return "bg-green-100 text-green-800"
    case "in progress":
      return "bg-blue-100 text-blue-800"
    case "pending":
      return "bg-yellow-100 text-yellow-800"
    default:
      return "bg-gray-100 text-gray-800"
  }
}

const getPriorityColor = (priority: string) => {
  switch (priority.toLowerCase()) {
    case "high":
      return "bg-red-100 text-red-800"
    case "medium":
      return "bg-orange-100 text-orange-800"
    case "low":
      return "bg-green-100 text-green-800"
    default:
      return "bg-gray-100 text-gray-800"
  }
}

export default function ReportsPage() {
  const { user } = useAuth()
  const [reports, setReports] = useState(mockUserReports)
  const [filteredReports, setFilteredReports] = useState(mockUserReports)
  const [searchQuery, setSearchQuery] = useState("")
  const [statusFilter, setStatusFilter] = useState("all")
  const [categoryFilter, setCategoryFilter] = useState("all")

  useEffect(() => {
    let filtered = reports

    // Apply search filter
    if (searchQuery) {
      filtered = filtered.filter(
        (report) =>
          report.title.toLowerCase().includes(searchQuery.toLowerCase()) ||
          report.id.toLowerCase().includes(searchQuery.toLowerCase()) ||
          report.location.toLowerCase().includes(searchQuery.toLowerCase()),
      )
    }

    // Apply status filter
    if (statusFilter !== "all") {
      filtered = filtered.filter((report) => report.status.toLowerCase() === statusFilter.toLowerCase())
    }

    // Apply category filter
    if (categoryFilter !== "all") {
      filtered = filtered.filter((report) => report.category.toLowerCase() === categoryFilter.toLowerCase())
    }

    setFilteredReports(filtered)
  }, [searchQuery, statusFilter, categoryFilter, reports])

  const getStats = () => {
    const total = reports.length
    const resolved = reports.filter((r) => r.status === "Resolved").length
    const inProgress = reports.filter((r) => r.status === "In Progress").length
    const pending = reports.filter((r) => r.status === "Pending").length

    return { total, resolved, inProgress, pending }
  }

  const stats = getStats()

  return (
    <div className="min-h-screen bg-gradient-to-br from-blue-50 via-white to-orange-50">
      {/* Header */}
      <div className="bg-white/80 backdrop-blur-md border-b border-blue-100">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-6">
          <div className="flex items-center justify-between">
            <div className="flex items-center space-x-4">
              <Link href="/dashboard">
                <Button variant="ghost" size="sm">
                  <ArrowLeft className="w-4 h-4 mr-2" />
                  Back to Dashboard
                </Button>
              </Link>
              <div>
                <h1 className="text-2xl font-bold text-gray-900">My Reports</h1>
                <p className="text-gray-600">Track and manage all your submitted reports</p>
              </div>
            </div>
            <Link href="/report">
              <Button className="bg-orange-500 hover:bg-orange-600">
                <Plus className="w-4 h-4 mr-2" />
                New Report
              </Button>
            </Link>
          </div>
        </div>
      </div>

      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8">
        {/* Statistics Cards */}
        <div className="grid grid-cols-1 md:grid-cols-4 gap-6 mb-8">
          <Card>
            <CardContent className="p-6 text-center">
              <div className="text-2xl font-bold text-gray-900 mb-1">{stats.total}</div>
              <p className="text-gray-600">Total Reports</p>
            </CardContent>
          </Card>
          <Card>
            <CardContent className="p-6 text-center">
              <div className="text-2xl font-bold text-green-600 mb-1">{stats.resolved}</div>
              <p className="text-gray-600">Resolved</p>
            </CardContent>
          </Card>
          <Card>
            <CardContent className="p-6 text-center">
              <div className="text-2xl font-bold text-blue-600 mb-1">{stats.inProgress}</div>
              <p className="text-gray-600">In Progress</p>
            </CardContent>
          </Card>
          <Card>
            <CardContent className="p-6 text-center">
              <div className="text-2xl font-bold text-yellow-600 mb-1">{stats.pending}</div>
              <p className="text-gray-600">Pending</p>
            </CardContent>
          </Card>
        </div>

        {/* Filters */}
        <Card className="mb-6">
          <CardHeader>
            <CardTitle className="flex items-center">
              <Filter className="w-5 h-5 mr-2" />
              Filter Reports
            </CardTitle>
          </CardHeader>
          <CardContent>
            <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
              <div className="relative">
                <Search className="absolute left-3 top-3 h-4 w-4 text-gray-400" />
                <Input
                  placeholder="Search reports..."
                  value={searchQuery}
                  onChange={(e) => setSearchQuery(e.target.value)}
                  className="pl-10"
                />
              </div>
              <Select value={statusFilter} onValueChange={setStatusFilter}>
                <SelectTrigger>
                  <SelectValue placeholder="Filter by status" />
                </SelectTrigger>
                <SelectContent>
                  <SelectItem value="all">All Status</SelectItem>
                  <SelectItem value="pending">Pending</SelectItem>
                  <SelectItem value="in progress">In Progress</SelectItem>
                  <SelectItem value="resolved">Resolved</SelectItem>
                </SelectContent>
              </Select>
              <Select value={categoryFilter} onValueChange={setCategoryFilter}>
                <SelectTrigger>
                  <SelectValue placeholder="Filter by category" />
                </SelectTrigger>
                <SelectContent>
                  <SelectItem value="all">All Categories</SelectItem>
                  <SelectItem value="infrastructure">Infrastructure</SelectItem>
                  <SelectItem value="roads">Roads</SelectItem>
                  <SelectItem value="sanitation">Sanitation</SelectItem>
                  <SelectItem value="water">Water</SelectItem>
                  <SelectItem value="electricity">Electricity</SelectItem>
                </SelectContent>
              </Select>
            </div>
          </CardContent>
        </Card>

        {/* Reports List */}
        <div className="space-y-6">
          {filteredReports.length > 0 ? (
            filteredReports.map((report, index) => (
              <motion.div
                key={report.id}
                initial={{ opacity: 0, y: 20 }}
                animate={{ opacity: 1, y: 0 }}
                transition={{ duration: 0.5, delay: index * 0.1 }}
              >
                <Card className="overflow-hidden hover:shadow-lg transition-shadow">
                  <CardHeader className="pb-4">
                    <div className="flex items-start justify-between">
                      <div className="flex-1">
                        <CardTitle className="text-lg mb-2">{report.title}</CardTitle>
                        <p className="text-sm text-gray-600 mb-2">{report.description}</p>
                        <p className="text-xs text-gray-500">Report ID: {report.id}</p>
                      </div>
                      <div className="flex flex-col gap-2 ml-4">
                        <Badge className={getStatusColor(report.status)}>{report.status}</Badge>
                        <Badge className={getPriorityColor(report.priority)}>{report.priority}</Badge>
                      </div>
                    </div>
                  </CardHeader>
                  <CardContent className="space-y-4">
                    {/* Progress Bar */}
                    <div>
                      <div className="flex justify-between text-sm mb-2">
                        <span className="text-gray-600">Progress</span>
                        <span className="font-medium">{report.progress}%</span>
                      </div>
                      <Progress value={report.progress} className="h-2" />
                    </div>

                    {/* Details Grid */}
                    <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-4 text-sm">
                      <div className="flex items-center">
                        <MapPin className="w-4 h-4 mr-2 text-gray-400" />
                        <div>
                          <span className="text-gray-600 block">Location</span>
                          <span className="font-medium">{report.location}</span>
                        </div>
                      </div>
                      <div className="flex items-center">
                        <User className="w-4 h-4 mr-2 text-gray-400" />
                        <div>
                          <span className="text-gray-600 block">Assigned to</span>
                          <span className="font-medium">{report.assignedTo}</span>
                        </div>
                      </div>
                      <div className="flex items-center">
                        <Calendar className="w-4 h-4 mr-2 text-gray-400" />
                        <div>
                          <span className="text-gray-600 block">Submitted</span>
                          <span className="font-medium">{report.submittedDate}</span>
                        </div>
                      </div>
                      <div className="flex items-center">
                        <Clock className="w-4 h-4 mr-2 text-gray-400" />
                        <div>
                          <span className="text-gray-600 block">Expected</span>
                          <span className="font-medium">{report.expectedResolution}</span>
                        </div>
                      </div>
                    </div>

                    {/* Action Buttons */}
                    <div className="flex gap-2 pt-2">
                      <Link href={`/status/${report.id}`}>
                        <Button variant="outline" size="sm">
                          <ExternalLink className="w-4 h-4 mr-2" />
                          View Details
                        </Button>
                      </Link>
                      <Button variant="outline" size="sm">
                        <Download className="w-4 h-4 mr-2" />
                        Download PDF
                      </Button>
                    </div>
                  </CardContent>
                </Card>
              </motion.div>
            ))
          ) : (
            <Card className="text-center py-12">
              <CardContent>
                <div className="text-gray-400 mb-4">
                  <Search className="w-12 h-12 mx-auto" />
                </div>
                <h3 className="text-lg font-medium text-gray-900 mb-2">No Reports Found</h3>
                <p className="text-gray-600 mb-4">
                  {searchQuery || statusFilter !== "all" || categoryFilter !== "all"
                    ? "No reports match your current filters. Try adjusting your search criteria."
                    : "You haven't submitted any reports yet. Start by reporting a civic issue."}
                </p>
                <div className="flex gap-2 justify-center">
                  <Link href="/report">
                    <Button className="bg-orange-500 hover:bg-orange-600">
                      <Plus className="w-4 h-4 mr-2" />
                      Submit New Report
                    </Button>
                  </Link>
                  {(searchQuery || statusFilter !== "all" || categoryFilter !== "all") && (
                    <Button
                      variant="outline"
                      onClick={() => {
                        setSearchQuery("")
                        setStatusFilter("all")
                        setCategoryFilter("all")
                      }}
                    >
                      Clear Filters
                    </Button>
                  )}
                </div>
              </CardContent>
            </Card>
          )}
        </div>
      </div>
    </div>
  )
}
