"use client"

import type React from "react"

import { useState, useRef, useEffect } from "react"
import { motion } from "framer-motion"
import { Button } from "@/components/ui/button"
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card"
import { Input } from "@/components/ui/input"
import { Label } from "@/components/ui/label"
import { Textarea } from "@/components/ui/textarea"
import { Alert, AlertDescription } from "@/components/ui/alert"
import { Badge } from "@/components/ui/badge"
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select"
import { Camera, Upload, MapPin, Mic, Video, CheckCircle, AlertCircle, Loader2, X, Square, Volume2 } from "lucide-react"
import Link from "next/link"
import { useRouter } from "next/navigation"
import { ProtectedRoute } from "@/components/ProtectedRoute"
import { reportService } from "@/lib/reports"
import { locationService, VIJAYAWADA_AREAS } from "@/lib/location"

const ISSUE_CATEGORIES = [
  "Road & Infrastructure",
  "Water Supply",
  "Electricity",
  "Waste Management",
  "Traffic & Transportation",
  "Public Safety",
  "Healthcare",
  "Education",
  "Environment",
  "Government Services",
  "Other",
]

function ReportPageContent() {
  const router = useRouter()
  const [currentStep, setCurrentStep] = useState(1)
  const [isLoading, setIsLoading] = useState(false)
  const [error, setError] = useState("")
  const [isRecording, setIsRecording] = useState(false)
  const [recordingType, setRecordingType] = useState<"video" | "audio" | null>(null)
  const [recordingTime, setRecordingTime] = useState(0)
  const [locationLoading, setLocationLoading] = useState(false)
  const [locationAccuracy, setLocationAccuracy] = useState<number | null>(null)

  const mediaRecorderRef = useRef<MediaRecorder | null>(null)
  const streamRef = useRef<MediaStream | null>(null)
  const recordingTimerRef = useRef<NodeJS.Timeout | null>(null)
  const videoRef = useRef<HTMLVideoElement>(null)

  const [formData, setFormData] = useState({
    media: [] as File[],
    mediaType: null as "image" | "video" | "audio" | null,
    mediaPreviews: [] as string[],
    description: "",
    category: "",
    location: "",
    coordinates: null as { lat: number; lng: number } | null,
    manualLocation: false,
  })

  useEffect(() => {
    return () => {
      if (streamRef.current) {
        streamRef.current.getTracks().forEach((track) => track.stop())
      }
      if (recordingTimerRef.current) {
        clearInterval(recordingTimerRef.current)
      }
      formData.mediaPreviews.forEach((preview) => {
        if (preview) URL.revokeObjectURL(preview)
      })
    }
  }, [])

  const handleInputChange = (field: string, value: any) => {
    setFormData((prev) => ({ ...prev, [field]: value }))
    if (error) setError("")
  }

  const getCurrentLocation = async () => {
    setLocationLoading(true)
    setError("")

    try {
      const locationData = await locationService.getCurrentLocation()

      if (locationData) {
        setLocationAccuracy(locationData.accuracy)
        handleInputChange("coordinates", {
          lat: locationData.latitude,
          lng: locationData.longitude,
        })
        handleInputChange("location", locationData.address)
        handleInputChange("manualLocation", false)
      } else {
        throw new Error("Location unavailable")
      }
    } catch (err: any) {
      console.error("Location error:", err)
      setError("Unable to get location. Please enter manually.")
      handleInputChange("manualLocation", true)
    } finally {
      setLocationLoading(false)
    }
  }

  const handleFileUpload = (e: React.ChangeEvent<HTMLInputElement>) => {
    const files = Array.from(e.target.files || [])
    if (files.length === 0) return

    // Validate files
    const validFiles: File[] = []
    const validPreviews: string[] = []

    for (const file of files) {
      if (file.size > 50 * 1024 * 1024) {
        setError(`File ${file.name} is too large. Maximum size is 50MB.`)
        continue
      }

      const validTypes = [
        "image/jpeg",
        "image/jpg",
        "image/png",
        "image/webp",
        "video/mp4",
        "video/webm",
        "video/quicktime",
        "video/x-matroska",
        "audio/webm",
        "audio/mp3",
        "audio/wav",
        "audio/ogg",
      ]

      if (!validTypes.includes(file.type)) {
        setError(`File ${file.name} has unsupported format.`)
        continue
      }

      validFiles.push(file)
      validPreviews.push(URL.createObjectURL(file))
    }

    if (validFiles.length > 0) {
      // Clean up previous media
      formData.mediaPreviews.forEach((preview) => {
        if (preview) URL.revokeObjectURL(preview)
      })

      const mediaType = validFiles[0].type.startsWith("image/")
        ? "image"
        : validFiles[0].type.startsWith("video/")
          ? "video"
          : "audio"

      handleInputChange("media", validFiles)
      handleInputChange("mediaType", mediaType)
      handleInputChange("mediaPreviews", validPreviews)
    }
  }

  const startCameraCapture = async () => {
    try {
      const stream = await navigator.mediaDevices.getUserMedia({
        video: { facingMode: "environment" },
      })

      if (videoRef.current) {
        videoRef.current.srcObject = stream
        streamRef.current = stream
      }
    } catch (err) {
      setError("Camera access denied or unavailable")
    }
  }

  const capturePhoto = () => {
    if (!videoRef.current || !streamRef.current) return

    const canvas = document.createElement("canvas")
    const video = videoRef.current

    canvas.width = video.videoWidth
    canvas.height = video.videoHeight

    const ctx = canvas.getContext("2d")
    if (ctx) {
      ctx.drawImage(video, 0, 0)

      canvas.toBlob(
        (blob) => {
          if (blob) {
            const file = new File([blob], `photo-${Date.now()}.jpg`, { type: "image/jpeg" })
            const preview = URL.createObjectURL(file)

            handleInputChange("media", [file])
            handleInputChange("mediaType", "image")
            handleInputChange("mediaPreviews", [preview])

            // Stop camera
            streamRef.current?.getTracks().forEach((track) => track.stop())
            streamRef.current = null
          }
        },
        "image/jpeg",
        0.85,
      )
    }
  }

  const startRecording = async (type: "video" | "audio") => {
    try {
      const constraints = type === "video" ? { video: true, audio: true } : { audio: true }

      const stream = await navigator.mediaDevices.getUserMedia(constraints)
      streamRef.current = stream

      if (type === "video" && videoRef.current) {
        videoRef.current.srcObject = stream
      }

      const mediaRecorder = new MediaRecorder(stream)
      mediaRecorderRef.current = mediaRecorder

      const chunks: BlobPart[] = []

      mediaRecorder.ondataavailable = (e) => {
        if (e.data.size > 0) {
          chunks.push(e.data)
        }
      }

      mediaRecorder.onstop = () => {
        const blob = new Blob(chunks, {
          type: type === "video" ? "video/webm" : "audio/webm",
        })
        const file = new File([blob], `${type}-${Date.now()}.webm`, {
          type: type === "video" ? "video/webm" : "audio/webm",
        })
        const preview = URL.createObjectURL(file)

        handleInputChange("media", [file])
        handleInputChange("mediaType", type)
        handleInputChange("mediaPreviews", [preview])

        // Cleanup
        stream.getTracks().forEach((track) => track.stop())
        streamRef.current = null
        setIsRecording(false)
        setRecordingType(null)
        setRecordingTime(0)

        if (recordingTimerRef.current) {
          clearInterval(recordingTimerRef.current)
        }
      }

      mediaRecorder.start(1000)
      setIsRecording(true)
      setRecordingType(type)
      setRecordingTime(0)

      // Start timer
      recordingTimerRef.current = setInterval(() => {
        setRecordingTime((prev) => {
          const newTime = prev + 1
          const maxTime = type === "video" ? 30 : 60

          if (newTime >= maxTime) {
            stopRecording()
          }

          return newTime
        })
      }, 1000)
    } catch (err) {
      setError(`${type === "video" ? "Camera" : "Microphone"} access denied or unavailable`)
    }
  }

  const stopRecording = () => {
    if (mediaRecorderRef.current && isRecording) {
      mediaRecorderRef.current.stop()
    }
  }

  const removeMedia = () => {
    formData.mediaPreviews.forEach((preview) => {
      if (preview) URL.revokeObjectURL(preview)
    })

    handleInputChange("media", [])
    handleInputChange("mediaType", null)
    handleInputChange("mediaPreviews", [])

    // Stop any ongoing recording
    if (isRecording) {
      stopRecording()
    }

    // Stop camera stream
    if (streamRef.current) {
      streamRef.current.getTracks().forEach((track) => track.stop())
      streamRef.current = null
    }
  }

  const handleSubmit = async () => {
    setIsLoading(true)
    setError("")

    try {
      // Validate required fields
      if (formData.media.length === 0) {
        setError("Please upload media evidence")
        return
      }

      if (!formData.description.trim() || formData.description.length < 10) {
        setError("Please provide a detailed description (minimum 10 characters)")
        return
      }

      if (!formData.category) {
        setError("Please select an issue category")
        return
      }

      if (!formData.location.trim()) {
        setError("Please provide location information")
        return
      }

      // Prepare submission data
      const submissionData = {
        description: formData.description,
        media: formData.media,
        location: {
          latitude: formData.coordinates?.lat || 0,
          longitude: formData.coordinates?.lng || 0,
          address: formData.location,
          accuracy: locationAccuracy || 100,
        },
      }

      // Submit report using real API
      const result = await reportService.submitReport(submissionData)

      if (result.success && result.reportId) {
        // Redirect to status page with real report ID
        router.push(`/status/${result.reportId}`)
      } else {
        setError(result.message || "Failed to submit report. Please try again.")
      }
    } catch (err) {
      setError("Failed to submit report. Please try again.")
    } finally {
      setIsLoading(false)
    }
  }

  const formatTime = (seconds: number) => {
    const mins = Math.floor(seconds / 60)
    const secs = seconds % 60
    return `${mins}:${secs.toString().padStart(2, "0")}`
  }

  const getAccuracyStatus = () => {
    if (!locationAccuracy) return null

    if (locationAccuracy <= 20) return { text: "Excellent", color: "text-green-600" }
    if (locationAccuracy <= 50) return { text: "Good", color: "text-blue-600" }
    if (locationAccuracy <= 100) return { text: "Fair", color: "text-yellow-600" }
    return { text: "Poor", color: "text-red-600" }
  }

  return (
    <div className="min-h-screen bg-gradient-to-br from-orange-50 via-white to-blue-50 py-8 px-4 sm:px-6 lg:px-8">
      <div className="max-w-2xl mx-auto">
        {/* Header */}
        <div className="text-center mb-8">
          <Link href="/dashboard" className="inline-flex items-center text-gray-600 hover:text-gray-900 mb-6">
            ← Back to Dashboard
          </Link>

          <h1 className="text-3xl font-bold text-gray-900 mb-2">Report Civic Issue</h1>
          <p className="text-gray-600">Help improve your community by reporting issues</p>

          {/* Progress Indicator */}
          <div className="flex justify-center mt-6">
            <div className="flex items-center space-x-4">
              <div
                className={`w-8 h-8 rounded-full flex items-center justify-center text-sm font-medium ${
                  currentStep >= 1 ? "bg-orange-500 text-white" : "bg-gray-200 text-gray-500"
                }`}
              >
                1
              </div>
              <div className={`w-16 h-1 ${currentStep >= 2 ? "bg-orange-500" : "bg-gray-200"}`} />
              <div
                className={`w-8 h-8 rounded-full flex items-center justify-center text-sm font-medium ${
                  currentStep >= 2 ? "bg-orange-500 text-white" : "bg-gray-200 text-gray-500"
                }`}
              >
                2
              </div>
              <div className={`w-16 h-1 ${currentStep >= 3 ? "bg-orange-500" : "bg-gray-200"}`} />
              <div
                className={`w-8 h-8 rounded-full flex items-center justify-center text-sm font-medium ${
                  currentStep >= 3 ? "bg-orange-500 text-white" : "bg-gray-200 text-gray-500"
                }`}
              >
                3
              </div>
            </div>
          </div>
        </div>

        {error && (
          <Alert className="border-red-200 bg-red-50 mb-6">
            <AlertCircle className="w-4 h-4 text-red-600" />
            <AlertDescription className="text-red-700">{error}</AlertDescription>
          </Alert>
        )}

        {/* Step 1: Media Upload */}
        {currentStep === 1 && (
          <motion.div initial={{ opacity: 0, y: 20 }} animate={{ opacity: 1, y: 0 }} transition={{ duration: 0.5 }}>
            <Card className="border-orange-200">
              <CardHeader>
                <CardTitle className="flex items-center">
                  <Camera className="w-5 h-5 mr-2 text-orange-500" />
                  Upload Evidence
                </CardTitle>
                <CardDescription>Take photos, record videos, or upload existing media as evidence</CardDescription>
              </CardHeader>

              <CardContent>
                {formData.media.length === 0 ? (
                  <div className="space-y-4">
                    {/* Camera/Recording Interface */}
                    {streamRef.current && (
                      <div className="relative">
                        <video ref={videoRef} autoPlay muted className="w-full rounded-lg bg-black" />

                        {isRecording && (
                          <div className="absolute top-4 left-4 bg-red-500 text-white px-3 py-1 rounded-full text-sm font-medium">
                            ● REC {formatTime(recordingTime)}
                          </div>
                        )}

                        <div className="absolute bottom-4 left-1/2 transform -translate-x-1/2 flex space-x-4">
                          {recordingType === "video" ? (
                            <Button
                              onClick={stopRecording}
                              className="bg-red-500 hover:bg-red-600 text-white rounded-full w-12 h-12"
                            >
                              <Square className="w-6 h-6" />
                            </Button>
                          ) : (
                            <Button
                              onClick={capturePhoto}
                              className="bg-white hover:bg-gray-100 text-gray-900 rounded-full w-12 h-12"
                            >
                              <Camera className="w-6 h-6" />
                            </Button>
                          )}
                        </div>
                      </div>
                    )}

                    {/* Media Options Grid */}
                    <div className="grid grid-cols-2 md:grid-cols-4 gap-4">
                      <Button
                        variant="outline"
                        className="h-24 flex-col space-y-2 border-2 border-dashed hover:border-orange-300 hover:bg-orange-50 bg-transparent"
                        onClick={startCameraCapture}
                      >
                        <Camera className="w-8 h-8 text-orange-500" />
                        <span className="text-sm">Camera</span>
                      </Button>

                      <Button
                        variant="outline"
                        className="h-24 flex-col space-y-2 border-2 border-dashed hover:border-blue-300 hover:bg-blue-50 bg-transparent"
                        onClick={() => document.getElementById("file-upload")?.click()}
                      >
                        <Upload className="w-8 h-8 text-blue-500" />
                        <span className="text-sm">Gallery</span>
                      </Button>

                      <Button
                        variant="outline"
                        className="h-24 flex-col space-y-2 border-2 border-dashed hover:border-green-300 hover:bg-green-50 bg-transparent"
                        onClick={() => startRecording("video")}
                        disabled={isRecording}
                      >
                        <Video className="w-8 h-8 text-green-500" />
                        <span className="text-sm">Video</span>
                      </Button>

                      <Button
                        variant="outline"
                        className="h-24 flex-col space-y-2 border-2 border-dashed hover:border-purple-300 hover:bg-purple-50 bg-transparent"
                        onClick={() => startRecording("audio")}
                        disabled={isRecording}
                      >
                        <Mic className="w-8 h-8 text-purple-500" />
                        <span className="text-sm">Audio</span>
                      </Button>
                    </div>

                    {/* Audio Recording Interface */}
                    {isRecording && recordingType === "audio" && (
                      <Card className="bg-purple-50 border-purple-200">
                        <CardContent className="p-4">
                          <div className="flex items-center justify-between">
                            <div className="flex items-center space-x-3">
                              <div className="w-3 h-3 bg-red-500 rounded-full animate-pulse" />
                              <span className="font-medium">Recording Audio</span>
                              <span className="text-sm text-gray-600">{formatTime(recordingTime)} / 1:00</span>
                            </div>
                            <Button
                              onClick={stopRecording}
                              size="sm"
                              className="bg-red-500 hover:bg-red-600 text-white"
                            >
                              <Square className="w-4 h-4 mr-1" />
                              Stop
                            </Button>
                          </div>
                        </CardContent>
                      </Card>
                    )}

                    <input
                      id="file-upload"
                      type="file"
                      accept="image/*,video/*,audio/*"
                      multiple
                      onChange={handleFileUpload}
                      className="hidden"
                    />
                  </div>
                ) : (
                  /* Media Preview */
                  <div className="space-y-4">
                    <div className="grid gap-4">
                      {formData.media.map((file, index) => (
                        <div key={index} className="relative">
                          {formData.mediaType === "image" && (
                            <img
                              src={formData.mediaPreviews[index] || "/placeholder.svg"}
                              alt={`Evidence ${index + 1}`}
                              className="w-full rounded-lg max-h-96 object-cover"
                            />
                          )}

                          {formData.mediaType === "video" && (
                            <video
                              src={formData.mediaPreviews[index]}
                              controls
                              className="w-full rounded-lg max-h-96"
                            />
                          )}

                          {formData.mediaType === "audio" && (
                            <div className="bg-gray-100 rounded-lg p-8 text-center">
                              <Volume2 className="w-12 h-12 text-gray-400 mx-auto mb-4" />
                              <audio src={formData.mediaPreviews[index]} controls className="w-full" />
                            </div>
                          )}

                          <Button
                            onClick={removeMedia}
                            size="sm"
                            variant="destructive"
                            className="absolute top-2 right-2"
                          >
                            <X className="w-4 h-4" />
                          </Button>
                        </div>
                      ))}
                    </div>

                    <div className="bg-green-50 border border-green-200 rounded-lg p-4">
                      <div className="flex items-center space-x-2">
                        <CheckCircle className="w-5 h-5 text-green-600" />
                        <span className="font-medium text-green-800">Media uploaded successfully</span>
                      </div>
                      <p className="text-sm text-green-700 mt-1">
                        {formData.media.length} file(s) uploaded (
                        {(formData.media.reduce((total, file) => total + file.size, 0) / 1024 / 1024).toFixed(2)} MB
                        total)
                      </p>
                    </div>

                    <Button
                      onClick={() => setCurrentStep(2)}
                      className="w-full bg-orange-500 hover:bg-orange-600 text-white"
                    >
                      Continue to Description
                    </Button>
                  </div>
                )}
              </CardContent>
            </Card>
          </motion.div>
        )}

        {/* Step 2: Description & Category */}
        {currentStep === 2 && (
          <motion.div initial={{ opacity: 0, y: 20 }} animate={{ opacity: 1, y: 0 }} transition={{ duration: 0.5 }}>
            <Card className="border-blue-200">
              <CardHeader>
                <CardTitle className="flex items-center">
                  <AlertCircle className="w-5 h-5 mr-2 text-blue-500" />
                  Issue Details
                </CardTitle>
                <CardDescription>Describe the issue and select the appropriate category</CardDescription>
              </CardHeader>

              <CardContent className="space-y-6">
                <div>
                  <Label htmlFor="description" className="text-gray-700 font-medium">
                    Issue Description *
                  </Label>
                  <Textarea
                    id="description"
                    placeholder="Describe the civic issue in detail. Include what you observed, when it occurred, and how it affects the community..."
                    value={formData.description}
                    onChange={(e) => handleInputChange("description", e.target.value)}
                    className="mt-2 min-h-32 border-gray-300 focus:border-blue-500 focus:ring-blue-500"
                    maxLength={500}
                  />
                  <div className="flex justify-between text-sm text-gray-500 mt-1">
                    <span>Minimum 10 characters required</span>
                    <span>{formData.description.length}/500</span>
                  </div>
                </div>

                <div>
                  <Label htmlFor="category" className="text-gray-700 font-medium">
                    Issue Category *
                  </Label>
                  <Select value={formData.category} onValueChange={(value) => handleInputChange("category", value)}>
                    <SelectTrigger className="mt-2 border-gray-300 focus:border-blue-500">
                      <SelectValue placeholder="Select the type of issue" />
                    </SelectTrigger>
                    <SelectContent>
                      {ISSUE_CATEGORIES.map((category) => (
                        <SelectItem key={category} value={category}>
                          {category}
                        </SelectItem>
                      ))}
                    </SelectContent>
                  </Select>
                </div>

                <div className="flex space-x-3">
                  <Button onClick={() => setCurrentStep(1)} variant="outline" className="flex-1">
                    Back
                  </Button>
                  <Button
                    onClick={() => setCurrentStep(3)}
                    className="flex-1 bg-blue-500 hover:bg-blue-600 text-white"
                    disabled={!formData.description.trim() || formData.description.length < 10 || !formData.category}
                  >
                    Continue to Location
                  </Button>
                </div>
              </CardContent>
            </Card>
          </motion.div>
        )}

        {/* Step 3: Location */}
        {currentStep === 3 && (
          <motion.div initial={{ opacity: 0, y: 20 }} animate={{ opacity: 1, y: 0 }} transition={{ duration: 0.5 }}>
            <Card className="border-green-200">
              <CardHeader>
                <CardTitle className="flex items-center">
                  <MapPin className="w-5 h-5 mr-2 text-green-500" />
                  Location Information
                </CardTitle>
                <CardDescription>Provide the exact location where the issue was observed</CardDescription>
              </CardHeader>

              <CardContent className="space-y-6">
                {!formData.coordinates && !formData.manualLocation ? (
                  <div className="text-center space-y-4">
                    <Button
                      onClick={getCurrentLocation}
                      disabled={locationLoading}
                      className="bg-green-500 hover:bg-green-600 text-white"
                    >
                      {locationLoading ? (
                        <>
                          <Loader2 className="w-4 h-4 mr-2 animate-spin" />
                          Getting Location...
                        </>
                      ) : (
                        <>
                          <MapPin className="w-4 h-4 mr-2" />
                          Use My Current Location
                        </>
                      )}
                    </Button>

                    <div className="relative">
                      <div className="absolute inset-0 flex items-center">
                        <div className="w-full border-t border-gray-300" />
                      </div>
                      <div className="relative flex justify-center text-sm">
                        <span className="px-2 bg-white text-gray-500">Or</span>
                      </div>
                    </div>

                    <Button onClick={() => handleInputChange("manualLocation", true)} variant="outline">
                      Enter Location Manually
                    </Button>
                  </div>
                ) : (
                  <div className="space-y-4">
                    <div>
                      <Label htmlFor="location" className="text-gray-700 font-medium">
                        Location *
                      </Label>
                      {formData.manualLocation ? (
                        <div className="mt-2">
                          <Select
                            value={formData.location}
                            onValueChange={(value) => handleInputChange("location", value)}
                          >
                            <SelectTrigger className="border-gray-300 focus:border-green-500">
                              <SelectValue placeholder="Select area in Vijayawada" />
                            </SelectTrigger>
                            <SelectContent className="max-h-60">
                              {VIJAYAWADA_AREAS.map((area) => (
                                <SelectItem key={area} value={`${area}, Vijayawada, Andhra Pradesh`}>
                                  {area}
                                </SelectItem>
                              ))}
                            </SelectContent>
                          </Select>
                          <p className="text-xs text-gray-500 mt-1">Select the nearest area to your issue location</p>
                        </div>
                      ) : (
                        <div className="mt-2">
                          <Input
                            id="location"
                            value={formData.location}
                            readOnly
                            className="bg-gray-50 border-gray-300"
                          />
                          {locationAccuracy && (
                            <div className="flex items-center justify-between mt-2">
                              <p className="text-xs text-gray-500">GPS Accuracy: ±{Math.round(locationAccuracy)}m</p>
                              {(() => {
                                const status = getAccuracyStatus()
                                return (
                                  status && (
                                    <Badge className={`text-xs ${status.color} bg-transparent border-current`}>
                                      {status.text}
                                    </Badge>
                                  )
                                )
                              })()}
                            </div>
                          )}
                        </div>
                      )}
                    </div>

                    {formData.coordinates && (
                      <div className="bg-green-50 border border-green-200 rounded-lg p-4">
                        <div className="flex items-center space-x-2">
                          <CheckCircle className="w-5 h-5 text-green-600" />
                          <span className="font-medium text-green-800">Location captured</span>
                        </div>
                        <p className="text-sm text-green-700 mt-1">
                          Coordinates: {formData.coordinates.lat.toFixed(6)}, {formData.coordinates.lng.toFixed(6)}
                        </p>
                      </div>
                    )}

                    <div className="flex space-x-3">
                      <Button onClick={() => setCurrentStep(2)} variant="outline" className="flex-1">
                        Back
                      </Button>
                      <Button
                        onClick={handleSubmit}
                        disabled={!formData.location.trim() || isLoading}
                        className="flex-1 bg-green-500 hover:bg-green-600 text-white"
                      >
                        {isLoading ? (
                          <>
                            <Loader2 className="w-4 h-4 mr-2 animate-spin" />
                            Submitting Report...
                          </>
                        ) : (
                          "Submit Report"
                        )}
                      </Button>
                    </div>
                  </div>
                )}
              </CardContent>
            </Card>
          </motion.div>
        )}
      </div>
    </div>
  )
}

export default function ReportPage() {
  return (
    <ProtectedRoute>
      <ReportPageContent />
    </ProtectedRoute>
  )
}
