"use client"

import EvobotsDashboard from "../evobots-dashboard"

export default function Page() {
  return (
    <main className="min-h-screen bg-gradient-to-br from-slate-50 to-slate-100 dark:from-slate-900 dark:to-slate-800">
      <div className="container mx-auto py-8">
        <EvobotsDashboard />
      </div>
    </main>
  )
}
