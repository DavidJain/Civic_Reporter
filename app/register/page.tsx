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
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select"
import {
  Shield,
  Eye,
  EyeOff,
  Camera,
  Upload,
  ArrowLeft,
  CheckCircle,
  AlertCircle,
  User,
  CreditCard,
} from "lucide-react"
import Link from "next/link"
import { useRouter } from "next/navigation"
import { useAuth } from "@/lib/auth"

const REGISTRATION_STEPS = {
  ID_VERIFICATION: "id_verification",
  PERSONAL_INFO: "personal_info",
  VERIFICATION: "verification",
  COMPLETE: "complete",
}

export default function RegisterPage() {
  const router = useRouter()
  const { register } = useAuth()

  const [currentStep, setCurrentStep] = useState(REGISTRATION_STEPS.ID_VERIFICATION)
  const [isLoading, setIsLoading] = useState(false)
  const [error, setError] = useState("")
  const [showPassword, setShowPassword] = useState(false)
  const [formData, setFormData] = useState({
    idType: "",
    idNumber: "",
    fullName: "",
    mobile: "",
    email: "",
    password: "",
    confirmPassword: "",
    photo: null as File | null,
    agreeTerms: false,
  })

  const handleInputChange = (field: string, value: string | boolean | File | null) => {
    setFormData((prev) => ({ ...prev, [field]: value }))
    if (error) setError("")
  }

  const handleNextStep = async () => {
    setIsLoading(true)
    setError("")

    try {
      switch (currentStep) {
        case REGISTRATION_STEPS.ID_VERIFICATION:
          if (!formData.idType || !formData.idNumber) {
            setError("Please select ID type and enter ID number")
            return
          }
          // Validate Aadhaar format if selected
          if (formData.idType === "aadhaar" && !/^\d{12}$/.test(formData.idNumber)) {
            setError("Please enter a valid 12-digit Aadhaar number")
            return
          }
          setCurrentStep(REGISTRATION_STEPS.PERSONAL_INFO)
          break

        case REGISTRATION_STEPS.PERSONAL_INFO:
          if (!formData.fullName || !formData.mobile || !formData.email || !formData.password) {
            setError("Please fill in all required fields")
            return
          }
          if (!/^[6-9]\d{9}$/.test(formData.mobile)) {
            setError("Please enter a valid 10-digit mobile number")
            return
          }
          if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(formData.email)) {
            setError("Please enter a valid email address")
            return
          }
          if (formData.password.length < 8) {
            setError("Password must be at least 8 characters long")
            return
          }
          if (formData.password !== formData.confirmPassword) {
            setError("Passwords do not match")
            return
          }
          setCurrentStep(REGISTRATION_STEPS.VERIFICATION)
          break

        case REGISTRATION_STEPS.VERIFICATION:
          if (!formData.photo || !formData.agreeTerms) {
            setError("Please upload your photo and agree to terms")
            return
          }

          const result = await register({
            idType: formData.idType,
            idNumber: formData.idNumber,
            fullName: formData.fullName,
            mobile: formData.mobile,
            email: formData.email,
            password: formData.password,
            photo: formData.photo,
          })

          if (result.success) {
            setCurrentStep(REGISTRATION_STEPS.COMPLETE)
          } else {
            setError(result.message || "Registration failed. Please try again.")
            return
          }
          break

        case REGISTRATION_STEPS.COMPLETE:
          router.push("/dashboard")
          break
      }
    } catch (err) {
      setError("Registration failed. Please try again.")
    } finally {
      setIsLoading(false)
    }
  }

  const handlePhotoUpload = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0]
    if (file) {
      if (file.size > 5 * 1024 * 1024) {
        setError("Photo size must be less than 5MB")
        return
      }
      if (!file.type.startsWith("image/")) {
        setError("Please upload a valid image file")
        return
      }
      handleInputChange("photo", file)
    }
  }

  const renderStepContent = () => {
    switch (currentStep) {
      case REGISTRATION_STEPS.ID_VERIFICATION:
        return (
          <div className="space-y-6">
            <div className="text-center">
              <CreditCard className="w-12 h-12 text-orange-500 mx-auto mb-4" />
              <h3 className="text-lg font-semibold text-gray-900">Government ID Verification</h3>
              <p className="text-sm text-gray-600">We need to verify your identity for security</p>
            </div>

            <div className="space-y-4">
              <div>
                <Label htmlFor="idType" className="text-gray-700 font-medium">
                  Select ID Type *
                </Label>
                <Select value={formData.idType} onValueChange={(value) => handleInputChange("idType", value)}>
                  <SelectTrigger className="border-gray-300 focus:border-orange-500">
                    <SelectValue placeholder="Choose your ID type" />
                  </SelectTrigger>
                  <SelectContent>
                    <SelectItem value="aadhaar">Aadhaar Card</SelectItem>
                    <SelectItem value="voter">Voter ID</SelectItem>
                    <SelectItem value="driving">Driving License</SelectItem>
                    <SelectItem value="passport">Passport</SelectItem>
                  </SelectContent>
                </Select>
              </div>

              <div>
                <Label htmlFor="idNumber" className="text-gray-700 font-medium">
                  ID Number *
                </Label>
                <Input
                  id="idNumber"
                  type="text"
                  placeholder={formData.idType === "aadhaar" ? "Enter 12-digit Aadhaar number" : "Enter your ID number"}
                  value={formData.idNumber}
                  onChange={(e) => handleInputChange("idNumber", e.target.value)}
                  className="border-gray-300 focus:border-orange-500 focus:ring-orange-500"
                />
                <p className="text-xs text-gray-500 mt-1">This will be verified with government databases</p>
              </div>
            </div>
          </div>
        )

      case REGISTRATION_STEPS.PERSONAL_INFO:
        return (
          <div className="space-y-6">
            <div className="text-center">
              <User className="w-12 h-12 text-blue-500 mx-auto mb-4" />
              <h3 className="text-lg font-semibold text-gray-900">Personal Information</h3>
              <p className="text-sm text-gray-600">Complete your profile details</p>
            </div>

            <div className="space-y-4">
              <div>
                <Label htmlFor="fullName" className="text-gray-700 font-medium">
                  Full Name *
                </Label>
                <Input
                  id="fullName"
                  type="text"
                  placeholder="Enter your full name as per ID"
                  value={formData.fullName}
                  onChange={(e) => handleInputChange("fullName", e.target.value)}
                  className="border-gray-300 focus:border-orange-500 focus:ring-orange-500"
                />
              </div>

              <div>
                <Label htmlFor="mobile" className="text-gray-700 font-medium">
                  Mobile Number *
                </Label>
                <div className="flex">
                  <span className="inline-flex items-center px-3 rounded-l-md border border-r-0 border-gray-300 bg-gray-50 text-gray-500 text-sm">
                    +91
                  </span>
                  <Input
                    id="mobile"
                    type="tel"
                    placeholder="Enter 10-digit mobile number"
                    value={formData.mobile}
                    onChange={(e) => handleInputChange("mobile", e.target.value.replace(/\D/g, "").slice(0, 10))}
                    className="rounded-l-none border-gray-300 focus:border-orange-500 focus:ring-orange-500"
                  />
                </div>
                <p className="text-xs text-gray-500 mt-1">OTP will be sent to this number for verification</p>
              </div>

              <div>
                <Label htmlFor="email" className="text-gray-700 font-medium">
                  Email Address *
                </Label>
                <Input
                  id="email"
                  type="email"
                  placeholder="Enter your email address"
                  value={formData.email}
                  onChange={(e) => handleInputChange("email", e.target.value)}
                  className="border-gray-300 focus:border-orange-500 focus:ring-orange-500"
                />
              </div>

              <div>
                <Label htmlFor="password" className="text-gray-700 font-medium">
                  Password *
                </Label>
                <div className="relative">
                  <Input
                    id="password"
                    type={showPassword ? "text" : "password"}
                    placeholder="Create a strong password (min 8 characters)"
                    value={formData.password}
                    onChange={(e) => handleInputChange("password", e.target.value)}
                    className="border-gray-300 focus:border-orange-500 focus:ring-orange-500 pr-10"
                  />
                  <button
                    type="button"
                    onClick={() => setShowPassword(!showPassword)}
                    className="absolute right-3 top-1/2 transform -translate-y-1/2 text-gray-400 hover:text-gray-600"
                  >
                    {showPassword ? <EyeOff className="w-4 h-4" /> : <Eye className="w-4 h-4" />}
                  </button>
                </div>
              </div>

              <div>
                <Label htmlFor="confirmPassword" className="text-gray-700 font-medium">
                  Confirm Password *
                </Label>
                <Input
                  id="confirmPassword"
                  type="password"
                  placeholder="Confirm your password"
                  value={formData.confirmPassword}
                  onChange={(e) => handleInputChange("confirmPassword", e.target.value)}
                  className="border-gray-300 focus:border-orange-500 focus:ring-orange-500"
                />
              </div>
            </div>
          </div>
        )

      case REGISTRATION_STEPS.VERIFICATION:
        return (
          <div className="space-y-6">
            <div className="text-center">
              <Camera className="w-12 h-12 text-green-500 mx-auto mb-4" />
              <h3 className="text-lg font-semibold text-gray-900">Photo Verification</h3>
              <p className="text-sm text-gray-600">Upload a clear photo for identity verification</p>
            </div>

            <div className="space-y-4">
              <div>
                <Label className="text-gray-700 font-medium">Profile Photo *</Label>
                <div className="mt-2">
                  {formData.photo ? (
                    <div className="flex items-center space-x-4">
                      <img
                        src={URL.createObjectURL(formData.photo) || "/placeholder.svg"}
                        alt="Profile preview"
                        className="w-20 h-20 rounded-full object-cover border-2 border-gray-300"
                      />
                      <div>
                        <p className="text-sm text-gray-900">{formData.photo.name}</p>
                        <p className="text-xs text-gray-500">{(formData.photo.size / 1024 / 1024).toFixed(2)} MB</p>
                        <Button
                          type="button"
                          variant="outline"
                          size="sm"
                          onClick={() => handleInputChange("photo", null)}
                          className="mt-2"
                        >
                          Remove
                        </Button>
                      </div>
                    </div>
                  ) : (
                    <div className="border-2 border-dashed border-gray-300 rounded-lg p-6 text-center">
                      <Upload className="w-8 h-8 text-gray-400 mx-auto mb-2" />
                      <p className="text-sm text-gray-600 mb-2">Upload your photo</p>
                      <input
                        type="file"
                        accept="image/*"
                        onChange={handlePhotoUpload}
                        className="hidden"
                        id="photo-upload"
                      />
                      <Button
                        type="button"
                        variant="outline"
                        onClick={() => document.getElementById("photo-upload")?.click()}
                      >
                        Choose File
                      </Button>
                      <p className="text-xs text-gray-500 mt-2">JPG, PNG or WebP. Max 5MB.</p>
                    </div>
                  )}
                </div>
              </div>

              <div className="bg-yellow-50 border border-yellow-200 rounded-lg p-4">
                <div className="flex items-start space-x-3">
                  <AlertCircle className="w-5 h-5 text-yellow-600 mt-0.5" />
                  <div>
                    <h4 className="text-sm font-medium text-yellow-800">Photo Guidelines</h4>
                    <ul className="text-xs text-yellow-700 mt-1 space-y-1">
                      <li>• Clear, recent photo of your face</li>
                      <li>• Good lighting, no shadows</li>
                      <li>• Look directly at camera</li>
                      <li>• No sunglasses or hat</li>
                    </ul>
                  </div>
                </div>
              </div>

              <div className="flex items-start space-x-3">
                <input
                  type="checkbox"
                  id="agreeTerms"
                  checked={formData.agreeTerms}
                  onChange={(e) => handleInputChange("agreeTerms", e.target.checked)}
                  className="mt-1 rounded border-gray-300 text-orange-600 focus:ring-orange-500"
                />
                <label htmlFor="agreeTerms" className="text-sm text-gray-700">
                  I agree to the{" "}
                  <Link href="/terms" className="text-orange-600 hover:text-orange-700">
                    Terms of Service
                  </Link>{" "}
                  and{" "}
                  <Link href="/privacy" className="text-orange-600 hover:text-orange-700">
                    Privacy Policy
                  </Link>
                  . I understand that my data will be used for civic reporting and may be shared with relevant
                  government authorities.
                </label>
              </div>
            </div>
          </div>
        )

      case REGISTRATION_STEPS.COMPLETE:
        return (
          <div className="text-center space-y-6">
            <div className="w-20 h-20 bg-green-100 rounded-full flex items-center justify-center mx-auto">
              <CheckCircle className="w-12 h-12 text-green-600" />
            </div>
            <div>
              <h3 className="text-2xl font-bold text-gray-900 mb-2">Registration Complete!</h3>
              <p className="text-gray-600">Welcome to Civic Reporter. Your account has been created successfully.</p>
            </div>
            <div className="bg-blue-50 border border-blue-200 rounded-lg p-4">
              <h4 className="font-medium text-blue-900 mb-2">What's Next?</h4>
              <ul className="text-sm text-blue-700 space-y-1">
                <li>• Start reporting civic issues in your area</li>
                <li>• Build your Society Score through positive engagement</li>
                <li>• Track your reports and see real-time updates</li>
                <li>• Connect with your local government officials</li>
              </ul>
            </div>
          </div>
        )

      default:
        return null
    }
  }

  const getStepProgress = () => {
    const steps = Object.values(REGISTRATION_STEPS)
    const currentIndex = steps.indexOf(currentStep)
    return ((currentIndex + 1) / steps.length) * 100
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

          <Badge className="bg-green-100 text-green-800 hover:bg-green-200">🔒 Secure Registration</Badge>
        </div>

        {/* Progress Bar */}
        <div className="mb-6">
          <div className="flex justify-between text-xs text-gray-500 mb-2">
            <span>
              Step {Object.values(REGISTRATION_STEPS).indexOf(currentStep) + 1} of{" "}
              {Object.values(REGISTRATION_STEPS).length}
            </span>
            <span>{Math.round(getStepProgress())}% Complete</span>
          </div>
          <div className="w-full bg-gray-200 rounded-full h-2">
            <div
              className="bg-gradient-to-r from-orange-500 to-blue-500 h-2 rounded-full transition-all duration-500"
              style={{ width: `${getStepProgress()}%` }}
            />
          </div>
        </div>

        {/* Registration Form */}
        <motion.div
          key={currentStep}
          initial={{ opacity: 0, x: 20 }}
          animate={{ opacity: 1, x: 0 }}
          transition={{ duration: 0.4 }}
        >
          <Card className="border-orange-200 shadow-lg">
            <CardHeader className="text-center">
              <CardTitle className="text-2xl text-gray-900">Create Account</CardTitle>
              <CardDescription>Join thousands of citizens making a difference</CardDescription>
            </CardHeader>

            <CardContent>
              {error && (
                <Alert className="border-red-200 bg-red-50 mb-6">
                  <AlertCircle className="w-4 h-4 text-red-600" />
                  <AlertDescription className="text-red-700">{error}</AlertDescription>
                </Alert>
              )}

              {renderStepContent()}

              <div className="mt-6 flex space-x-3">
                {currentStep !== REGISTRATION_STEPS.ID_VERIFICATION && currentStep !== REGISTRATION_STEPS.COMPLETE && (
                  <Button
                    type="button"
                    variant="outline"
                    onClick={() => {
                      const steps = Object.values(REGISTRATION_STEPS)
                      const currentIndex = steps.indexOf(currentStep)
                      if (currentIndex > 0) {
                        setCurrentStep(steps[currentIndex - 1])
                      }
                    }}
                    className="flex-1"
                  >
                    Back
                  </Button>
                )}

                <Button
                  onClick={handleNextStep}
                  className="flex-1 bg-orange-500 hover:bg-orange-600 text-white"
                  disabled={isLoading}
                >
                  {isLoading ? (
                    <div className="flex items-center">
                      <div className="w-4 h-4 border-2 border-white border-t-transparent rounded-full animate-spin mr-2"></div>
                      Processing...
                    </div>
                  ) : currentStep === REGISTRATION_STEPS.COMPLETE ? (
                    "Go to Dashboard"
                  ) : (
                    "Continue"
                  )}
                </Button>
              </div>
            </CardContent>
          </Card>
        </motion.div>

        {/* Login Link */}
        {currentStep === REGISTRATION_STEPS.ID_VERIFICATION && (
          <div className="mt-6 text-center">
            <p className="text-sm text-gray-600">
              Already have an account?{" "}
              <Link href="/login" className="text-orange-600 hover:text-orange-700 font-medium">
                Sign in here
              </Link>
            </p>
          </div>
        )}
      </div>
    </div>
  )
}
