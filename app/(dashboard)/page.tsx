'use client'

import { useEffect, useState } from 'react'
import { CalendarCheck, Users, Wallet, TrendingUp } from 'lucide-react'
import { KPICard } from '@/components/dashboard/kpi-card'
import { SalesChart } from '@/components/dashboard/sales-chart'
import { DestinationsChart } from '@/components/dashboard/destinations-chart'
import { RecentBookings } from '@/components/dashboard/recent-bookings'
import { NotificationsPanel } from '@/components/dashboard/notifications-panel'

type DashboardData = {
  summary: {
    monthlySales: { value: number; change: number; label: string }
    activeBookings: { value: number; change: number; label: string }
    newCustomers: { value: number; change: number; label: string }
    averageCheck: { value: number; change: number; label: string }
  }
  salesTrend: Array<{ month: string; sales: number; bookings: number }>
  salesTrendYear: number
  topDestinations: Array<{ destination: string; bookings: number; revenue: number }>
  recentBookings: Array<{
    id: number
    booking_number: string
    customer: string
    type: 'flight' | 'hotel' | 'transfer' | 'tour'
    destination: string
    date: string
    amount: number
    status: 'confirmed' | 'pending' | 'processing' | 'cancelled'
  }>
  notifications: Array<{
    id: number
    type: 'success' | 'warning' | 'info' | 'pending' | 'error'
    title: string
    description: string
    time: string
  }>
}

export default function DashboardPage() {
  const [dashboardData, setDashboardData] = useState<DashboardData>({
    summary: {
      monthlySales: { value: 0, change: 0, label: 'keçən aydan' },
      activeBookings: { value: 0, change: 0, label: 'keçən aydan' },
      newCustomers: { value: 0, change: 0, label: 'keçən aydan' },
      averageCheck: { value: 0, change: 0, label: 'keçən aydan' },
    },
    salesTrend: [],
    salesTrendYear: new Date().getFullYear(),
    topDestinations: [],
    recentBookings: [],
    notifications: [],
  })

  useEffect(() => {
    const loadDashboard = async () => {
      try {
        const response = await fetch('/api/page-data/dashboard', {
          headers: { Accept: 'application/json' },
          cache: 'no-store',
        })

        if (!response.ok) return
        const data = await response.json()
        setDashboardData(data)
      } catch (error) {
        console.error('Dashboard data yüklənmədi:', error)
      }
    }

    loadDashboard()
  }, [])

  const summary = dashboardData.summary

  return (
    <div className="p-6 space-y-6">
      <div>
        <h1 className="text-2xl font-bold tracking-tight">Əsas Panel</h1>
        <p className="text-muted-foreground">
          Xoş gəldiniz! Bugünkü biznes göstəricilərinə baxın.
        </p>
      </div>

      <div className="grid gap-4 md:grid-cols-2 lg:grid-cols-4">
        <KPICard
          title="Bu Aykı Satışlar"
          value={`${summary.monthlySales.value.toLocaleString()} AZN`}
          change={{ value: summary.monthlySales.change, label: summary.monthlySales.label }}
          icon={Wallet}
          variant="primary"
        />
        <KPICard
          title="Aktiv Rezervasiyalar"
          value={`${summary.activeBookings.value}`}
          change={{ value: summary.activeBookings.change, label: summary.activeBookings.label }}
          icon={CalendarCheck}
          variant="success"
        />
        <KPICard
          title="Yeni Müştərilər"
          value={`${summary.newCustomers.value}`}
          change={{ value: summary.newCustomers.change, label: summary.newCustomers.label }}
          icon={Users}
          variant="warning"
        />
        <KPICard
          title="Orta Çek"
          value={`${summary.averageCheck.value.toLocaleString()} AZN`}
          change={{ value: summary.averageCheck.change, label: summary.averageCheck.label }}
          icon={TrendingUp}
          variant="default"
        />
      </div>

      <div className="grid gap-6 lg:grid-cols-2">
        <SalesChart data={dashboardData.salesTrend} year={dashboardData.salesTrendYear} />
        <DestinationsChart data={dashboardData.topDestinations} />
      </div>

      <div className="grid gap-6 lg:grid-cols-3">
        <div className="lg:col-span-2">
          <RecentBookings bookings={dashboardData.recentBookings} />
        </div>
        <NotificationsPanel notifications={dashboardData.notifications} />
      </div>
    </div>
  )
}
