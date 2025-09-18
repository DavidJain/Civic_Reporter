"use client"

import { useState, useEffect } from "react"
import { motion } from "framer-motion"
import { Button } from "@/components/ui/button"
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card"
import { Badge } from "@/components/ui/badge"
import { Progress } from "@/components/ui/progress"
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs"
import { Trophy, Star, TrendingUp, Award, Target, Users, ArrowLeft, Medal, Crown, Zap, CheckCircle } from "lucide-react"
import Link from "next/link"
import { useAuth } from "@/lib/auth"

// Mock user score data
const mockUserScore = {
  totalScore: 1247,
  level: "Gold Citizen",
  levelProgress: 75,
  nextLevel: "Platinum Citizen",
  nextLevelThreshold: 1500,
  rank: 23,
  totalUsers: 15420,
  badges: [
    { name: "First Reporter", icon: "🎯", earned: true, description: "Submitted your first report" },
    { name: "Problem Solver", icon: "🔧", earned: true, description: "5 reports resolved" },
    { name: "Community Hero", icon: "🦸", earned: true, description: "10 reports submitted" },
    { name: "Civic Champion", icon: "🏆", earned: false, description: "25 reports resolved" },
    { name: "City Guardian", icon: "🛡️", earned: false, description: "50 reports submitted" },
    { name: "Change Maker", icon: "⚡", earned: false, description: "100 reports resolved" },
  ],
  recentActivities: [
    { action: "Report Resolved", points: 50, date: "2025-01-18", description: "Street light repair completed" },
    { action: "Report Submitted", points: 25, date: "2025-01-15", description: "Pothole reported on MG Road" },
    { action: "Community Vote", points: 10, date: "2025-01-12", description: "Voted on community priority" },
    { action: "Report Verified", points: 15, date: "2025-01-10", description: "Photo verification approved" },
  ],
  monthlyStats: {
    reportsSubmitted: 8,
    reportsResolved: 5,
    communityVotes: 12,
    pointsEarned: 245,
  },
}

// Mock leaderboard data
const mockLeaderboard = [
  { rank: 1, name: "Rajesh Kumar", score: 2847, level: "Diamond Citizen", city: "Mumbai" },
  { rank: 2, name: "Priya Sharma", score: 2634, level: "Diamond Citizen", city: "Delhi" },
  { rank: 3, name: "Amit Patel", score: 2456, level: "Platinum Citizen", city: "Bangalore" },
  { rank: 4, name: "Sneha Gupta", score: 2234, level: "Platinum Citizen", city: "Chennai" },
  { rank: 5, name: "Vikram Singh", score: 2156, level: "Platinum Citizen", city: "Pune" },
  { rank: 23, name: "You", score: 1247, level: "Gold Citizen", city: "Gurgaon", isCurrentUser: true },
]

const getLevelColor = (level: string) => {
  switch (level.toLowerCase()) {
    case "diamond citizen":
      return "bg-blue-100 text-blue-800"
    case "platinum citizen":
      return "bg-purple-100 text-purple-800"
    case "gold citizen":
      return "bg-yellow-100 text-yellow-800"
    case "silver citizen":
      return "bg-gray-100 text-gray-800"
    default:
      return "bg-green-100 text-green-800"
  }
}

const getRankIcon = (rank: number) => {
  switch (rank) {
    case 1:
      return <Crown className="w-5 h-5 text-yellow-500" />
    case 2:
      return <Medal className="w-5 h-5 text-gray-400" />
    case 3:
      return <Award className="w-5 h-5 text-orange-500" />
    default:
      return <span className="text-sm font-bold">#{rank}</span>
  }
}

export default function ScorePage() {
  const { user } = useAuth()
  const [animatedScore, setAnimatedScore] = useState(0)

  useEffect(() => {
    // Animate score counter
    const timer = setTimeout(() => {
      const increment = mockUserScore.totalScore / 50
      const interval = setInterval(() => {
        setAnimatedScore((prev) => {
          const next = prev + increment
          if (next >= mockUserScore.totalScore) {
            clearInterval(interval)
            return mockUserScore.totalScore
          }
          return next
        })
      }, 20)
    }, 500)

    return () => clearTimeout(timer)
  }, [])

  return (
    <div className="min-h-screen bg-gradient-to-br from-yellow-50 via-white to-blue-50">
      {/* Header */}
      <div className="bg-white/80 backdrop-blur-md border-b border-yellow-100">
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
                <h1 className="text-2xl font-bold text-gray-900">Society Score</h1>
                <p className="text-gray-600">Your civic engagement impact and achievements</p>
              </div>
            </div>
          </div>
        </div>
      </div>

      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8">
        {/* Score Overview */}
        <div className="grid grid-cols-1 lg:grid-cols-3 gap-8 mb-8">
          {/* Main Score Card */}
          <motion.div
            initial={{ opacity: 0, scale: 0.9 }}
            animate={{ opacity: 1, scale: 1 }}
            transition={{ duration: 0.6 }}
            className="lg:col-span-2"
          >
            <Card className="bg-gradient-to-br from-yellow-400 to-orange-500 text-white">
              <CardContent className="p-8">
                <div className="flex items-center justify-between mb-6">
                  <div>
                    <h2 className="text-3xl font-bold mb-2">Society Score</h2>
                    <Badge className="bg-white/20 text-white hover:bg-white/30">{mockUserScore.level}</Badge>
                  </div>
                  <Trophy className="w-16 h-16 text-white/80" />
                </div>
                <div className="text-6xl font-bold mb-4">{Math.floor(animatedScore).toLocaleString()}</div>
                <div className="space-y-3">
                  <div className="flex justify-between text-sm">
                    <span>Progress to {mockUserScore.nextLevel}</span>
                    <span>{mockUserScore.levelProgress}%</span>
                  </div>
                  <Progress value={mockUserScore.levelProgress} className="h-3 bg-white/20" />
                  <p className="text-sm text-white/80">
                    {mockUserScore.nextLevelThreshold - mockUserScore.totalScore} points to next level
                  </p>
                </div>
              </CardContent>
            </Card>
          </motion.div>

          {/* Rank Card */}
          <motion.div
            initial={{ opacity: 0, x: 20 }}
            animate={{ opacity: 1, x: 0 }}
            transition={{ duration: 0.6, delay: 0.2 }}
          >
            <Card>
              <CardHeader className="text-center">
                <CardTitle className="flex items-center justify-center">
                  <TrendingUp className="w-5 h-5 mr-2 text-blue-600" />
                  Your Rank
                </CardTitle>
              </CardHeader>
              <CardContent className="text-center">
                <div className="text-4xl font-bold text-blue-600 mb-2">#{mockUserScore.rank}</div>
                <p className="text-gray-600 mb-4">out of {mockUserScore.totalUsers.toLocaleString()} citizens</p>
                <div className="text-sm text-gray-500">
                  <p>Top {Math.round((mockUserScore.rank / mockUserScore.totalUsers) * 100)}% of all users</p>
                </div>
              </CardContent>
            </Card>
          </motion.div>
        </div>

        {/* Tabs Section */}
        <Tabs defaultValue="badges" className="space-y-6">
          <TabsList className="grid w-full grid-cols-4">
            <TabsTrigger value="badges">Badges</TabsTrigger>
            <TabsTrigger value="activity">Activity</TabsTrigger>
            <TabsTrigger value="stats">Statistics</TabsTrigger>
            <TabsTrigger value="leaderboard">Leaderboard</TabsTrigger>
          </TabsList>

          {/* Badges Tab */}
          <TabsContent value="badges">
            <Card>
              <CardHeader>
                <CardTitle className="flex items-center">
                  <Award className="w-5 h-5 mr-2" />
                  Achievement Badges
                </CardTitle>
              </CardHeader>
              <CardContent>
                <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
                  {mockUserScore.badges.map((badge, index) => (
                    <motion.div
                      key={badge.name}
                      initial={{ opacity: 0, y: 20 }}
                      animate={{ opacity: 1, y: 0 }}
                      transition={{ duration: 0.5, delay: index * 0.1 }}
                    >
                      <Card
                        className={`${badge.earned ? "border-green-200 bg-green-50" : "border-gray-200 bg-gray-50"}`}
                      >
                        <CardContent className="p-4 text-center">
                          <div className={`text-4xl mb-2 ${badge.earned ? "" : "grayscale opacity-50"}`}>
                            {badge.icon}
                          </div>
                          <h3 className={`font-semibold mb-1 ${badge.earned ? "text-gray-900" : "text-gray-500"}`}>
                            {badge.name}
                          </h3>
                          <p className={`text-sm ${badge.earned ? "text-gray-600" : "text-gray-400"}`}>
                            {badge.description}
                          </p>
                          {badge.earned && (
                            <Badge className="mt-2 bg-green-100 text-green-800">
                              <CheckCircle className="w-3 h-3 mr-1" />
                              Earned
                            </Badge>
                          )}
                        </CardContent>
                      </Card>
                    </motion.div>
                  ))}
                </div>
              </CardContent>
            </Card>
          </TabsContent>

          {/* Activity Tab */}
          <TabsContent value="activity">
            <Card>
              <CardHeader>
                <CardTitle className="flex items-center">
                  <Zap className="w-5 h-5 mr-2" />
                  Recent Activity
                </CardTitle>
              </CardHeader>
              <CardContent>
                <div className="space-y-4">
                  {mockUserScore.recentActivities.map((activity, index) => (
                    <motion.div
                      key={index}
                      initial={{ opacity: 0, x: -20 }}
                      animate={{ opacity: 1, x: 0 }}
                      transition={{ duration: 0.5, delay: index * 0.1 }}
                      className="flex items-center justify-between p-4 border rounded-lg"
                    >
                      <div className="flex items-center space-x-4">
                        <div className="w-10 h-10 bg-blue-100 rounded-full flex items-center justify-center">
                          <Star className="w-5 h-5 text-blue-600" />
                        </div>
                        <div>
                          <h4 className="font-medium">{activity.action}</h4>
                          <p className="text-sm text-gray-600">{activity.description}</p>
                          <p className="text-xs text-gray-500">{activity.date}</p>
                        </div>
                      </div>
                      <Badge className="bg-green-100 text-green-800">+{activity.points} pts</Badge>
                    </motion.div>
                  ))}
                </div>
              </CardContent>
            </Card>
          </TabsContent>

          {/* Statistics Tab */}
          <TabsContent value="stats">
            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6">
              <Card>
                <CardContent className="p-6 text-center">
                  <Target className="w-8 h-8 text-blue-600 mx-auto mb-2" />
                  <div className="text-2xl font-bold text-gray-900 mb-1">
                    {mockUserScore.monthlyStats.reportsSubmitted}
                  </div>
                  <p className="text-gray-600">Reports Submitted</p>
                  <p className="text-xs text-gray-500 mt-1">This month</p>
                </CardContent>
              </Card>
              <Card>
                <CardContent className="p-6 text-center">
                  <CheckCircle className="w-8 h-8 text-green-600 mx-auto mb-2" />
                  <div className="text-2xl font-bold text-gray-900 mb-1">
                    {mockUserScore.monthlyStats.reportsResolved}
                  </div>
                  <p className="text-gray-600">Reports Resolved</p>
                  <p className="text-xs text-gray-500 mt-1">This month</p>
                </CardContent>
              </Card>
              <Card>
                <CardContent className="p-6 text-center">
                  <Users className="w-8 h-8 text-purple-600 mx-auto mb-2" />
                  <div className="text-2xl font-bold text-gray-900 mb-1">
                    {mockUserScore.monthlyStats.communityVotes}
                  </div>
                  <p className="text-gray-600">Community Votes</p>
                  <p className="text-xs text-gray-500 mt-1">This month</p>
                </CardContent>
              </Card>
              <Card>
                <CardContent className="p-6 text-center">
                  <Star className="w-8 h-8 text-yellow-600 mx-auto mb-2" />
                  <div className="text-2xl font-bold text-gray-900 mb-1">{mockUserScore.monthlyStats.pointsEarned}</div>
                  <p className="text-gray-600">Points Earned</p>
                  <p className="text-xs text-gray-500 mt-1">This month</p>
                </CardContent>
              </Card>
            </div>
          </TabsContent>

          {/* Leaderboard Tab */}
          <TabsContent value="leaderboard">
            <Card>
              <CardHeader>
                <CardTitle className="flex items-center">
                  <Trophy className="w-5 h-5 mr-2" />
                  Top Citizens Leaderboard
                </CardTitle>
              </CardHeader>
              <CardContent>
                <div className="space-y-3">
                  {mockLeaderboard.map((user, index) => (
                    <motion.div
                      key={user.rank}
                      initial={{ opacity: 0, y: 20 }}
                      animate={{ opacity: 1, y: 0 }}
                      transition={{ duration: 0.5, delay: index * 0.1 }}
                      className={`flex items-center justify-between p-4 rounded-lg border ${
                        user.isCurrentUser ? "bg-yellow-50 border-yellow-200" : "bg-white"
                      }`}
                    >
                      <div className="flex items-center space-x-4">
                        <div className="w-10 h-10 flex items-center justify-center">{getRankIcon(user.rank)}</div>
                        <div>
                          <h4 className={`font-medium ${user.isCurrentUser ? "text-yellow-800" : "text-gray-900"}`}>
                            {user.name}
                          </h4>
                          <p className="text-sm text-gray-600">{user.city}</p>
                        </div>
                      </div>
                      <div className="text-right">
                        <div className="font-bold text-lg">{user.score.toLocaleString()}</div>
                        <Badge className={getLevelColor(user.level)}>{user.level}</Badge>
                      </div>
                    </motion.div>
                  ))}
                </div>
              </CardContent>
            </Card>
          </TabsContent>
        </Tabs>
      </div>
    </div>
  )
}
