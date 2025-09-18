"use client"

import { useState } from "react"
import { motion } from "framer-motion"
import { Button } from "@/components/ui/button"
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card"
import { Input } from "@/components/ui/input"
import { Badge } from "@/components/ui/badge"
import { Progress } from "@/components/ui/progress"
import { Search, MapPin, Clock, CheckCircle, AlertCircle, User, Calendar, ArrowLeft, ExternalLink } from "lucide-react"
import Link from "next/link"

// Mock data for demonstration
const mockReports = [
  {
    id: "RPT-2025-001234",
    title: "Broken Street Light on MG Road",
    status: "In Progress",
    progress: 75,
    location: "MG Road, Sector 14, Gurgaon",
    submittedDate: "2025-01-15",
    expectedResolution: "2025-01-25",
    assignedTo: "Municipal Corporation",
    priority: "Medium",
    category: "Infrastructure",
  },
  {
    id: "RPT-2025-005678",
    title: "Pothole on Highway 48",
    status: "Resolved",
    progress: 100,
    location: "Highway 48, Near Metro Station",
    submittedDate: "2025-01-10",
    expectedResolution: "2025-01-20",
    assignedTo: "PWD Department",
    priority: "High",
    category: "Roads",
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

export default function TrackPage() {
  const [searchQuery, setSearchQuery] = useState("")
  const [searchResults, setSearchResults] = useState<typeof mockReports>([])
  const [isSearching, setIsSearching] = useState(false)

  const handleSearch = async () => {
    if (!searchQuery.trim()) return

    setIsSearching(true)
    // Simulate API call
    setTimeout(() => {
      const results = mockReports.filter(
        (report) =>
          report.id.toLowerCase().includes(searchQuery.toLowerCase()) ||
          report.title.toLowerCase().includes(searchQuery.toLowerCase()),
      )
      setSearchResults(results)
      setIsSearching(false)
    }, 1000)
  }

  return (
    <div className="min-h-screen bg-gradient-to-br from-blue-50 via-white to-orange-50">
      {/* Header */}
      <div className="bg-white/80 backdrop-blur-md border-b border-blue-100">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-6">
          <div className="flex items-center justify-between">
            <div className="flex items-center space-x-4">
              <Link href="/">
                <Button variant="ghost" size="sm">
                  <ArrowLeft className="w-4 h-4 mr-2" />
                  Back to Home
                </Button>
              </Link>
              <div>
                <h1 className="text-2xl font-bold text-gray-900">Track Your Report</h1>
                <p className="text-gray-600">Monitor the status of your civic reports</p>
              </div>
            </div>
          </div>
        </div>
      </div>

      <div className="max-w-4xl mx-auto px-4 sm:px-6 lg:px-8 py-8">
        {/* Search Section */}
        <Card className="mb-8">
          <CardHeader>
            <CardTitle className="flex items-center">
              <Search className="w-5 h-5 mr-2 text-blue-600" />
              Search Your Report
            </CardTitle>
          </CardHeader>
          <CardContent>
            <div className="flex gap-4">
              <Input
                placeholder="Enter Report ID (e.g., RPT-2025-001234) or keywords..."
                value={searchQuery}
                onChange={(e) => setSearchQuery(e.target.value)}
                onKeyPress={(e) => e.key === "Enter" && handleSearch()}
                className="flex-1"
              />
              <Button onClick={handleSearch} disabled={isSearching} className="bg-blue-600 hover:bg-blue-700">
                {isSearching ? "Searching..." : "Search"}
              </Button>
            </div>
            <p className="text-sm text-gray-500 mt-2">
              Don't have a Report ID?{" "}
              <Link href="/dashboard" className="text-blue-600 hover:underline">
                View all your reports
              </Link>
            </p>
          </CardContent>
        </Card>

        {/* Search Results */}
        {searchResults.length > 0 && (
          <div className="space-y-6">
            <h2 className="text-xl font-semibold text-gray-900">Search Results</h2>
            {searchResults.map((report, index) => (
              <motion.div
                key={report.id}
                initial={{ opacity: 0, y: 20 }}
                animate={{ opacity: 1, y: 0 }}
                transition={{ duration: 0.5, delay: index * 0.1 }}
              >
                <Card className="overflow-hidden">
                  <CardHeader className="pb-4">
                    <div className="flex items-start justify-between">
                      <div>
                        <CardTitle className="text-lg">{report.title}</CardTitle>
                        <p className="text-sm text-gray-600 mt-1">Report ID: {report.id}</p>
                      </div>
                      <div className="flex gap-2">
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
                    <div className="grid grid-cols-1 md:grid-cols-2 gap-4 text-sm">
                      <div className="flex items-center">
                        <MapPin className="w-4 h-4 mr-2 text-gray-400" />
                        <span className="text-gray-600">Location:</span>
                        <span className="ml-2 font-medium">{report.location}</span>
                      </div>
                      <div className="flex items-center">
                        <User className="w-4 h-4 mr-2 text-gray-400" />
                        <span className="text-gray-600">Assigned to:</span>
                        <span className="ml-2 font-medium">{report.assignedTo}</span>
                      </div>
                      <div className="flex items-center">
                        <Calendar className="w-4 h-4 mr-2 text-gray-400" />
                        <span className="text-gray-600">Submitted:</span>
                        <span className="ml-2 font-medium">{report.submittedDate}</span>
                      </div>
                      <div className="flex items-center">
                        <Clock className="w-4 h-4 mr-2 text-gray-400" />
                        <span className="text-gray-600">Expected Resolution:</span>
                        <span className="ml-2 font-medium">{report.expectedResolution}</span>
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
                      {report.status === "Resolved" && (
                        <Button variant="outline" size="sm" className="text-green-600 border-green-200 bg-transparent">
                          <CheckCircle className="w-4 h-4 mr-2" />
                          Provide Feedback
                        </Button>
                      )}
                    </div>
                  </CardContent>
                </Card>
              </motion.div>
            ))}
          </div>
        )}

        {/* No Results */}
        {searchQuery && searchResults.length === 0 && !isSearching && (
          <Card className="text-center py-12">
            <CardContent>
              <AlertCircle className="w-12 h-12 text-gray-400 mx-auto mb-4" />
              <h3 className="text-lg font-medium text-gray-900 mb-2">No Reports Found</h3>
              <p className="text-gray-600 mb-4">
                We couldn't find any reports matching "{searchQuery}". Please check your Report ID or try different
                keywords.
              </p>
              <div className="flex gap-2 justify-center">
                <Link href="/report">
                  <Button className="bg-orange-500 hover:bg-orange-600">Submit New Report</Button>
                </Link>
                <Link href="/dashboard">
                  <Button variant="outline">View Dashboard</Button>
                </Link>
              </div>
            </CardContent>
          </Card>
        )}

        {/* Help Section */}
        {!searchQuery && (
          <Card className="mt-8">
            <CardHeader>
              <CardTitle>Need Help?</CardTitle>
            </CardHeader>
            <CardContent>
              <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                <div>
                  <h4 className="font-medium mb-2">How to Track Your Report</h4>
                  <ul className="text-sm text-gray-600 space-y-1">
                    <li>• Enter your Report ID in the search box above</li>
                    <li>• You can also search by keywords from your report title</li>
                    <li>• Check your email for the Report ID sent after submission</li>
                  </ul>
                </div>
                <div>
                  <h4 className="font-medium mb-2">Report Status Meanings</h4>
                  <ul className="text-sm text-gray-600 space-y-1">
                    <li>
                      • <strong>Pending:</strong> Report received, awaiting review
                    </li>
                    <li>
                      • <strong>In Progress:</strong> Work has started on your issue
                    </li>
                    <li>
                      • <strong>Resolved:</strong> Issue has been fixed
                    </li>
                  </ul>
                </div>
              </div>
            </CardContent>
          </Card>
        )}
      </div>
    </div>
  )
}
