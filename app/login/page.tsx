"use client"

import type React from "react"

import { useState } from "react"
import { motion } from "framer-motion"
import { Button } from "@/components/ui/button"
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card"
import { Input } from "@/components/ui/input"
import { Label } from "@/components/ui/label"
import { Alert, AlertDescription } from "@/components/ui/alert"
import { Badge } from "@/components/ui/badge"
import { Shield, ArrowLeft, CheckCircle, AlertCircle, Smartphone } from "lucide-react"
import Link from "next/link"
import { useRouter, useSearchParams } from "next/navigation"
import { useAuth } from "@/lib/auth"

const LOGIN_STEPS = {
  IDENTIFIER: "identifier",
  OTP: "otp",
  SUCCESS: "success",
}

export default function LoginPage() {
  const router = useRouter()
  const searchParams = useSearchParams()
  const redirectTo = searchParams.get("redirect") || "/dashboard"

  const { login, verifyOTP } = useAuth()

  const [currentStep, setCurrentStep] = useState(LOGIN_STEPS.IDENTIFIER)
  const [isLoading, setIsLoading] = useState(false)
  const [error, setError] = useState("")
  const [identifier, setIdentifier] = useState("")
  const [otp, setOtp] = useState("")
  const [otpSent, setOtpSent] = useState(false)

  const handleSendOTP = async (e: React.FormEvent) => {
    e.preventDefault()
    setIsLoading(true)
    setError("")

    if (!identifier.trim()) {
      setError("Please enter your Aadhaar number, mobile, or email")
      setIsLoading(false)
      return
    }

    try {
      const result = await login(identifier)
      if (result.success) {
        setOtpSent(true)
        setCurrentStep(LOGIN_STEPS.OTP)
      } else {
        setError(result.message || "Failed to send OTP. Please try again.")
      }
    } catch (err) {
      setError("Network error. Please check your connection and try again.")
    } finally {
      setIsLoading(false)
    }
  }

  const handleVerifyOTP = async (e: React.FormEvent) => {
    e.preventDefault()
    setIsLoading(true)
    setError("")

    if (!otp.trim() || otp.length !== 6) {
      setError("Please enter a valid 6-digit OTP")
      setIsLoading(false)
      return
    }

    try {
      const result = await verifyOTP(identifier, otp)
      if (result.success) {
        setCurrentStep(LOGIN_STEPS.SUCCESS)
        setTimeout(() => {
          router.push(redirectTo)
        }, 1500)
      } else {
        setError(result.message || "Invalid OTP. Please try again.")
      }
    } catch (err) {
      setError("Verification failed. Please try again.")
    } finally {
      setIsLoading(false)
    }
  }

  const renderStepContent = () => {
    switch (currentStep) {
      case LOGIN_STEPS.IDENTIFIER:
        return (
          <form onSubmit={handleSendOTP} className="space-y-6">
            <div className="text-center">
              <Smartphone className="w-12 h-12 text-orange-500 mx-auto mb-4" />
              <h3 className="text-lg font-semibold text-gray-900">Enter Your Details</h3>
              <p className="text-sm text-gray-600">We'll send you an OTP for verification</p>
            </div>

            <div className="space-y-2">
              <Label htmlFor="identifier" className="text-gray-700 font-medium">
                Aadhaar Number / Mobile / Email
              </Label>
              <Input
                id="identifier"
                type="text"
                placeholder="Enter your registered details"
                value={identifier}
                onChange={(e) => setIdentifier(e.target.value)}
                className="border-gray-300 focus:border-orange-500 focus:ring-orange-500"
                required
              />
              <p className="text-xs text-gray-500">Use the same details you registered with</p>
            </div>

            <Button
              type="submit"
              className="w-full bg-orange-500 hover:bg-orange-600 text-white py-3"
              disabled={isLoading}
            >
              {isLoading ? (
                <div className="flex items-center">
                  <div className="w-4 h-4 border-2 border-white border-t-transparent rounded-full animate-spin mr-2"></div>
                  Sending OTP...
                </div>
              ) : (
                "Send OTP"
              )}
            </Button>
          </form>
        )

      case LOGIN_STEPS.OTP:
        return (
          <form onSubmit={handleVerifyOTP} className="space-y-6">
            <div className="text-center">
              <CheckCircle className="w-12 h-12 text-green-500 mx-auto mb-4" />
              <h3 className="text-lg font-semibold text-gray-900">Enter OTP</h3>
              <p className="text-sm text-gray-600">We've sent a 6-digit code to your registered mobile number</p>
            </div>

            <div className="space-y-2">
              <Label htmlFor="otp" className="text-gray-700 font-medium">
                6-Digit OTP
              </Label>
              <Input
                id="otp"
                type="text"
                placeholder="Enter OTP"
                value={otp}
                onChange={(e) => setOtp(e.target.value.replace(/\D/g, "").slice(0, 6))}
                className="border-gray-300 focus:border-orange-500 focus:ring-orange-500 text-center text-2xl tracking-widest"
                maxLength={6}
                required
              />
              <p className="text-xs text-gray-500">OTP expires in 5 minutes</p>
            </div>

            <div className="flex space-x-3">
              <Button
                type="button"
                variant="outline"
                onClick={() => setCurrentStep(LOGIN_STEPS.IDENTIFIER)}
                className="flex-1"
              >
                Back
              </Button>
              <Button
                type="submit"
                className="flex-1 bg-orange-500 hover:bg-orange-600 text-white"
                disabled={isLoading}
              >
                {isLoading ? (
                  <div className="flex items-center">
                    <div className="w-4 h-4 border-2 border-white border-t-transparent rounded-full animate-spin mr-2"></div>
                    Verifying...
                  </div>
                ) : (
                  "Verify OTP"
                )}
              </Button>
            </div>

            <div className="text-center">
              <button
                type="button"
                onClick={handleSendOTP}
                className="text-sm text-orange-600 hover:text-orange-700"
                disabled={isLoading}
              >
                Didn't receive OTP? Resend
              </button>
            </div>
          </form>
        )

      case LOGIN_STEPS.SUCCESS:
        return (
          <div className="text-center space-y-6">
            <div className="w-20 h-20 bg-green-100 rounded-full flex items-center justify-center mx-auto">
              <CheckCircle className="w-12 h-12 text-green-600" />
            </div>
            <div>
              <h3 className="text-2xl font-bold text-gray-900 mb-2">Login Successful!</h3>
              <p className="text-gray-600">Redirecting to your dashboard...</p>
            </div>
            <div className="w-8 h-8 border-4 border-green-200 border-t-green-500 rounded-full animate-spin mx-auto"></div>
          </div>
        )

      default:
        return null
    }
  }

  return (
    <div className="min-h-screen bg-gradient-to-br from-orange-50 via-white to-blue-50 flex items-center justify-center p-4">
      <div className="w-full max-w-md">
        {/* Header */}
        <div className="text-center mb-8">
          <Link href="/" className="inline-flex items-center text-gray-600 hover:text-gray-900 mb-6">
            <ArrowLeft className="w-4 h-4 mr-2" />
            Back to Home
          </Link>

          <div className="flex items-center justify-center space-x-3 mb-4">
            <div className="w-12 h-12 bg-gradient-to-br from-orange-500 to-orange-600 rounded-lg flex items-center justify-center">
              <Shield className="w-7 h-7 text-white" />
            </div>
            <div className="text-left">
              <h1 className="text-2xl font-bold text-gray-900">Civic Reporter</h1>
              <p className="text-sm text-orange-600">Government of India</p>
            </div>
          </div>

          <Badge className="bg-green-100 text-green-800 hover:bg-green-200">🔒 Secure OTP Login</Badge>
        </div>

        {/* Login Form */}
        <motion.div
          key={currentStep}
          initial={{ opacity: 0, x: 20 }}
          animate={{ opacity: 1, x: 0 }}
          transition={{ duration: 0.4 }}
        >
          <Card className="border-orange-200 shadow-lg">
            <CardHeader className="text-center">
              <CardTitle className="text-2xl text-gray-900">Welcome Back</CardTitle>
              <CardDescription>Sign in to your Civic Reporter account</CardDescription>
            </CardHeader>

            <CardContent>
              {error && (
                <Alert className="border-red-200 bg-red-50 mb-6">
                  <AlertCircle className="w-4 h-4 text-red-600" />
                  <AlertDescription className="text-red-700">{error}</AlertDescription>
                </Alert>
              )}

              {renderStepContent()}
            </CardContent>
          </Card>
        </motion.div>

        {/* Register Link */}
        {currentStep === LOGIN_STEPS.IDENTIFIER && (
          <div className="mt-6 text-center">
            <p className="text-sm text-gray-600">
              Don't have an account?{" "}
              <Link href="/register" className="text-orange-600 hover:text-orange-700 font-medium">
                Register here
              </Link>
            </p>
          </div>
        )}

        {/* Security Notice */}
        <motion.div
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          transition={{ duration: 0.8, delay: 0.3 }}
          className="mt-6"
        >
          <Card className="bg-blue-50 border-blue-200">
            <CardContent className="p-4">
              <div className="flex items-start space-x-3">
                <CheckCircle className="w-5 h-5 text-blue-600 mt-0.5" />
                <div>
                  <h3 className="text-sm font-medium text-blue-900">Secure Login</h3>
                  <p className="text-xs text-blue-700 mt-1">
                    Your data is protected with government-grade encryption and security protocols.
                  </p>
                </div>
              </div>
            </CardContent>
          </Card>
        </motion.div>
      </div>
    </div>
  )
}
