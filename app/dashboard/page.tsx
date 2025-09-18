import type { Metadata } from "next"
import DashboardClient from "./DashboardClient"

export const metadata: Metadata = {
  title: "Dashboard - Civic Reporter",
  description: "Your civic engagement dashboard - track reports, view society score, and manage your civic activities.",
}

export default function DashboardPage() {
  return <DashboardClient />
}
