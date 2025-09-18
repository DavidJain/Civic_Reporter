"use client"

import { useState, useEffect } from "react"
import { motion } from "framer-motion"
import { Button } from "@/components/ui/button"
import { Card, CardContent } from "@/components/ui/card"
import { Badge } from "@/components/ui/badge"
import {
  MapPin,
  Camera,
  Users,
  CheckCircle,
  TrendingUp,
  Shield,
  Star,
  ArrowRight,
  Play,
  Award,
  Clock,
  Target,
} from "lucide-react"
import Link from "next/link"

// Live statistics simulation
const useLiveStats = () => {
  const [stats, setStats] = useState({
    issuesResolved: 12847,
    activeUsers: 3421,
    responseTime: 24,
    satisfaction: 4.8,
  })

  useEffect(() => {
    const interval = setInterval(() => {
      setStats((prev) => ({
        issuesResolved: prev.issuesResolved + Math.floor(Math.random() * 3),
        activeUsers: prev.activeUsers + Math.floor(Math.random() * 5) - 2,
        responseTime: Math.max(12, prev.responseTime + Math.floor(Math.random() * 3) - 1),
        satisfaction: Math.min(5, Math.max(4.5, prev.satisfaction + (Math.random() - 0.5) * 0.1)),
      }))
    }, 3000)

    return () => clearInterval(interval)
  }, [])

  return stats
}

export default function HomePage() {
  const stats = useLiveStats()

  return (
    <div className="min-h-screen bg-gradient-to-br from-orange-50 via-white to-blue-50">
      {/* Navigation */}
      <nav className="bg-white/80 backdrop-blur-md border-b border-orange-100 sticky top-0 z-50">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="flex justify-between items-center h-16">
            <div className="flex items-center space-x-3">
              <div className="w-10 h-10 bg-gradient-to-br from-orange-500 to-orange-600 rounded-lg flex items-center justify-center">
                <Shield className="w-6 h-6 text-white" />
              </div>
              <div>
                <h1 className="text-xl font-bold text-gray-900">Civic Reporter</h1>
                <p className="text-xs text-orange-600">Government of India</p>
              </div>
            </div>

            <div className="flex items-center space-x-4">
              <Link href="/login">
                <Button variant="ghost" className="text-gray-700 hover:text-orange-600">
                  Login
                </Button>
              </Link>
              <Link href="/register">
                <Button className="bg-orange-500 hover:bg-orange-600 text-white">Get Started</Button>
              </Link>
            </div>
          </div>
        </div>
      </nav>

      {/* Hero Section */}
      <section className="relative py-20 px-4 sm:px-6 lg:px-8">
        <div className="max-w-7xl mx-auto">
          <div className="text-center">
            <motion.div initial={{ opacity: 0, y: 20 }} animate={{ opacity: 1, y: 0 }} transition={{ duration: 0.8 }}>
              <Badge className="mb-6 bg-orange-100 text-orange-800 hover:bg-orange-200">
                🇮🇳 Transforming India's Civic Engagement
              </Badge>

              <h1 className="text-4xl md:text-6xl font-bold text-gray-900 mb-6 text-balance">
                Be the Change. <span className="text-orange-500">Report.</span>{" "}
                <span className="text-blue-600">Resolve.</span> <span className="text-green-600">Revolutionize.</span>
              </h1>

              <p className="text-xl text-gray-600 mb-8 max-w-3xl mx-auto text-pretty">
                India's most advanced AI-powered civic engagement platform. Report issues, track resolutions, and build
                a better community through transparent governance.
              </p>

              <div className="flex flex-col sm:flex-row gap-4 justify-center items-center">
                <Link href="/report">
                  <Button size="lg" className="bg-orange-500 hover:bg-orange-600 text-white px-8 py-4 text-lg">
                    <Camera className="w-5 h-5 mr-2" />
                    Report an Issue
                  </Button>
                </Link>

                <Link href="/track">
                  <Button
                    size="lg"
                    variant="outline"
                    className="border-blue-500 text-blue-600 hover:bg-blue-50 px-8 py-4 text-lg bg-transparent"
                  >
                    <MapPin className="w-5 h-5 mr-2" />
                    Track Report
                  </Button>
                </Link>
              </div>
            </motion.div>
          </div>
        </div>
      </section>

      {/* Live Statistics */}
      <section className="py-16 px-4 sm:px-6 lg:px-8 bg-white/50">
        <div className="max-w-7xl mx-auto">
          <div className="text-center mb-12">
            <h2 className="text-3xl font-bold text-gray-900 mb-4">Real-Time Impact</h2>
            <p className="text-gray-600">Live statistics from across India</p>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-4 gap-6">
            <motion.div
              initial={{ opacity: 0, scale: 0.9 }}
              animate={{ opacity: 1, scale: 1 }}
              transition={{ duration: 0.5 }}
            >
              <Card className="text-center p-6 border-green-200 bg-green-50">
                <CardContent className="p-0">
                  <CheckCircle className="w-12 h-12 text-green-600 mx-auto mb-4" />
                  <div className="text-3xl font-bold text-green-700 mb-2">{stats.issuesResolved.toLocaleString()}</div>
                  <p className="text-green-600 font-medium">Issues Resolved Today</p>
                </CardContent>
              </Card>
            </motion.div>

            <motion.div
              initial={{ opacity: 0, scale: 0.9 }}
              animate={{ opacity: 1, scale: 1 }}
              transition={{ duration: 0.5, delay: 0.1 }}
            >
              <Card className="text-center p-6 border-blue-200 bg-blue-50">
                <CardContent className="p-0">
                  <Users className="w-12 h-12 text-blue-600 mx-auto mb-4" />
                  <div className="text-3xl font-bold text-blue-700 mb-2">{stats.activeUsers.toLocaleString()}</div>
                  <p className="text-blue-600 font-medium">Active Change-Makers</p>
                </CardContent>
              </Card>
            </motion.div>

            <motion.div
              initial={{ opacity: 0, scale: 0.9 }}
              animate={{ opacity: 1, scale: 1 }}
              transition={{ duration: 0.5, delay: 0.2 }}
            >
              <Card className="text-center p-6 border-orange-200 bg-orange-50">
                <CardContent className="p-0">
                  <Clock className="w-12 h-12 text-orange-600 mx-auto mb-4" />
                  <div className="text-3xl font-bold text-orange-700 mb-2">{stats.responseTime}h</div>
                  <p className="text-orange-600 font-medium">Avg Response Time</p>
                </CardContent>
              </Card>
            </motion.div>

            <motion.div
              initial={{ opacity: 0, scale: 0.9 }}
              animate={{ opacity: 1, scale: 1 }}
              transition={{ duration: 0.5, delay: 0.3 }}
            >
              <Card className="text-center p-6 border-yellow-200 bg-yellow-50">
                <CardContent className="p-0">
                  <Star className="w-12 h-12 text-yellow-600 mx-auto mb-4" />
                  <div className="text-3xl font-bold text-yellow-700 mb-2">{stats.satisfaction.toFixed(1)}</div>
                  <p className="text-yellow-600 font-medium">Citizen Satisfaction</p>
                </CardContent>
              </Card>
            </motion.div>
          </div>
        </div>
      </section>

      {/* How It Works */}
      <section className="py-16 px-4 sm:px-6 lg:px-8">
        <div className="max-w-7xl mx-auto">
          <div className="text-center mb-12">
            <h2 className="text-3xl font-bold text-gray-900 mb-4">How It Works</h2>
            <p className="text-gray-600">Simple, transparent, and effective</p>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-3 gap-8">
            <motion.div
              initial={{ opacity: 0, y: 20 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ duration: 0.6 }}
              className="text-center"
            >
              <div className="w-16 h-16 bg-orange-100 rounded-full flex items-center justify-center mx-auto mb-6">
                <Camera className="w-8 h-8 text-orange-600" />
              </div>
              <h3 className="text-xl font-semibold text-gray-900 mb-4">1. Report Issues</h3>
              <p className="text-gray-600">
                Take photos, record videos, or upload evidence of civic issues. Our AI automatically categorizes and
                routes your report.
              </p>
            </motion.div>

            <motion.div
              initial={{ opacity: 0, y: 20 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ duration: 0.6, delay: 0.2 }}
              className="text-center"
            >
              <div className="w-16 h-16 bg-blue-100 rounded-full flex items-center justify-center mx-auto mb-6">
                <Target className="w-8 h-8 text-blue-600" />
              </div>
              <h3 className="text-xl font-semibold text-gray-900 mb-4">2. Track Progress</h3>
              <p className="text-gray-600">
                Real-time updates on your report status. See exactly who's working on your issue and when it will be
                resolved.
              </p>
            </motion.div>

            <motion.div
              initial={{ opacity: 0, y: 20 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ duration: 0.6, delay: 0.4 }}
              className="text-center"
            >
              <div className="w-16 h-16 bg-green-100 rounded-full flex items-center justify-center mx-auto mb-6">
                <Award className="w-8 h-8 text-green-600" />
              </div>
              <h3 className="text-xl font-semibold text-gray-900 mb-4">3. Earn Recognition</h3>
              <p className="text-gray-600">
                Build your Society Score through positive civic engagement. Get priority service and community
                recognition.
              </p>
            </motion.div>
          </div>
        </div>
      </section>

      {/* Trust Indicators */}
      <section className="py-16 px-4 sm:px-6 lg:px-8 bg-gray-50">
        <div className="max-w-7xl mx-auto">
          <div className="text-center mb-12">
            <h2 className="text-3xl font-bold text-gray-900 mb-4">Trusted by Citizens</h2>
            <p className="text-gray-600">Certified by Government of India</p>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-3 gap-8">
            <Card className="p-6">
              <CardContent className="p-0">
                <Shield className="w-12 h-12 text-green-600 mb-4" />
                <h3 className="text-lg font-semibold text-gray-900 mb-2">Government Certified</h3>
                <p className="text-gray-600">
                  Official platform certified by the Government of India with military-grade security and data
                  protection.
                </p>
              </CardContent>
            </Card>

            <Card className="p-6">
              <CardContent className="p-0">
                <TrendingUp className="w-12 h-12 text-blue-600 mb-4" />
                <h3 className="text-lg font-semibold text-gray-900 mb-2">Proven Results</h3>
                <p className="text-gray-600">
                  Over 50,000 civic issues resolved with 95% citizen satisfaction rate across major Indian cities.
                </p>
              </CardContent>
            </Card>

            <Card className="p-6">
              <CardContent className="p-0">
                <Users className="w-12 h-12 text-orange-600 mb-4" />
                <h3 className="text-lg font-semibold text-gray-900 mb-2">Community Driven</h3>
                <p className="text-gray-600">
                  Built by citizens, for citizens. Transparent processes with real-time accountability and community
                  verification.
                </p>
              </CardContent>
            </Card>
          </div>
        </div>
      </section>

      {/* CTA Section */}
      <section className="py-20 px-4 sm:px-6 lg:px-8 bg-gradient-to-r from-orange-500 to-blue-600">
        <div className="max-w-4xl mx-auto text-center">
          <motion.div initial={{ opacity: 0, y: 20 }} animate={{ opacity: 1, y: 0 }} transition={{ duration: 0.8 }}>
            <h2 className="text-3xl md:text-4xl font-bold text-white mb-6">Ready to Transform Your Community?</h2>
            <p className="text-xl text-white/90 mb-8">
              Join thousands of citizens making a real difference in India's civic landscape.
            </p>

            <div className="flex flex-col sm:flex-row gap-4 justify-center">
              <Link href="/register">
                <Button size="lg" className="bg-white text-orange-600 hover:bg-gray-100 px-8 py-4 text-lg">
                  Start Reporting Today
                  <ArrowRight className="w-5 h-5 ml-2" />
                </Button>
              </Link>

              <Button
                size="lg"
                variant="outline"
                className="border-white text-white hover:bg-white/10 px-8 py-4 text-lg bg-transparent"
              >
                <Play className="w-5 h-5 mr-2" />
                Watch Demo
              </Button>
            </div>
          </motion.div>
        </div>
      </section>

      {/* Footer */}
      <footer className="bg-gray-900 text-white py-12 px-4 sm:px-6 lg:px-8">
        <div className="max-w-7xl mx-auto">
          <div className="grid grid-cols-1 md:grid-cols-4 gap-8">
            <div>
              <div className="flex items-center space-x-3 mb-4">
                <div className="w-8 h-8 bg-orange-500 rounded-lg flex items-center justify-center">
                  <Shield className="w-5 h-5 text-white" />
                </div>
                <span className="text-lg font-bold">Civic Reporter</span>
              </div>
              <p className="text-gray-400">
                Empowering citizens to build better communities through transparent governance.
              </p>
            </div>

            <div>
              <h3 className="font-semibold mb-4">Platform</h3>
              <ul className="space-y-2 text-gray-400">
                <li>
                  <Link href="/report" className="hover:text-white">
                    Report Issue
                  </Link>
                </li>
                <li>
                  <Link href="/track" className="hover:text-white">
                    Track Status
                  </Link>
                </li>
                <li>
                  <Link href="/score" className="hover:text-white">
                    Society Score
                  </Link>
                </li>
              </ul>
            </div>

            <div>
              <h3 className="font-semibold mb-4">Support</h3>
              <ul className="space-y-2 text-gray-400">
                <li>
                  <Link href="/help" className="hover:text-white">
                    Help Center
                  </Link>
                </li>
                <li>
                  <Link href="/contact" className="hover:text-white">
                    Contact Us
                  </Link>
                </li>
                <li>
                  <Link href="/privacy" className="hover:text-white">
                    Privacy Policy
                  </Link>
                </li>
              </ul>
            </div>

            <div>
              <h3 className="font-semibold mb-4">Government</h3>
              <ul className="space-y-2 text-gray-400">
                <li>
                  <Link href="/gov-dashboard" className="hover:text-white">
                    Admin Dashboard
                  </Link>
                </li>
                <li>
                  <Link href="/analytics" className="hover:text-white">
                    Analytics
                  </Link>
                </li>
                <li>
                  <Link href="/api" className="hover:text-white">
                    API Access
                  </Link>
                </li>
              </ul>
            </div>
          </div>

          <div className="border-t border-gray-800 mt-8 pt-8 text-center text-gray-400">
            <p>&copy; 2025 Civic Reporter. Government of India. All rights reserved.</p>
          </div>
        </div>
      </footer>
    </div>
  )
}
