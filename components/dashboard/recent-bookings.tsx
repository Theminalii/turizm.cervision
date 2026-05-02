'use client'

import Link from 'next/link'
import { ArrowRight, Plane, Hotel, Car, MapPin } from 'lucide-react'
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card'
import { Badge } from '@/components/ui/badge'
import { Button } from '@/components/ui/button'
import { Avatar, AvatarFallback } from '@/components/ui/avatar'
import { cn } from '@/lib/utils'

const defaultBookings: RecentBookingItem[] = []

const typeIcons = {
  flight: Plane,
  hotel: Hotel,
  transfer: Car,
  tour: MapPin,
}

const statusLabels: Record<string, string> = {
  confirmed: 'Təsdiqlənib',
  pending: 'Gözləyir',
  processing: 'İşlənir',
  cancelled: 'Ləğv edilib',
}

const statusStyles: Record<string, string> = {
  confirmed: 'bg-success/10 text-success border-success/20',
  pending: 'bg-warning/10 text-warning border-warning/20',
  processing: 'bg-primary/10 text-primary border-primary/20',
  cancelled: 'bg-destructive/10 text-destructive border-destructive/20',
}

type RecentBookingItem = {
  id: number
  booking_number: string
  customer: string
  type: 'flight' | 'hotel' | 'transfer' | 'tour'
  destination: string
  date: string
  amount: number
  status: 'confirmed' | 'pending' | 'processing' | 'cancelled'
}

export function RecentBookings({ bookings = defaultBookings }: { bookings?: RecentBookingItem[] }) {
  return (
    <Card>
      <CardHeader className="flex flex-row items-center justify-between">
        <div>
          <CardTitle>Son Rezervasiyalar</CardTitle>
          <CardDescription>Ən son yaradılan rezervasiya qeydləri</CardDescription>
        </div>
        <Button variant="ghost" size="sm" asChild>
          <Link href="/bookings">
            Hamısına bax
            <ArrowRight className="ml-2 size-4" />
          </Link>
        </Button>
      </CardHeader>
      <CardContent>
        <div className="space-y-4">
          {bookings.length === 0 && (
            <div className="rounded-lg border border-dashed p-6 text-sm text-muted-foreground">
              Hələ rezervasiya yoxdur
            </div>
          )}
          {bookings.map((booking) => {
            const TypeIcon = typeIcons[booking.type as keyof typeof typeIcons]
            return (
              <div
                key={booking.booking_number}
                className="flex items-center gap-4 rounded-lg border p-4 transition-colors hover:bg-muted/50"
              >
                <Avatar className="size-10 shrink-0">
                  <AvatarFallback className="bg-primary/10 text-primary text-sm">
                    {booking.customer.split(' ').map(n => n[0]).join('')}
                  </AvatarFallback>
                </Avatar>
                <div className="flex-1 min-w-0">
                  <div className="flex items-center gap-2">
                    <p className="font-medium truncate">{booking.customer}</p>
                    <Badge variant="outline" className="shrink-0">
                      {booking.booking_number}
                    </Badge>
                  </div>
                  <div className="flex items-center gap-2 text-sm text-muted-foreground">
                    <TypeIcon className="size-3.5" />
                    <span className="truncate">{booking.destination}</span>
                    <span>•</span>
                    <span className="shrink-0">{booking.date}</span>
                  </div>
                </div>
                <div className="text-right shrink-0">
                  <p className="font-semibold">{booking.amount.toLocaleString()} AZN</p>
                  <Badge
                    variant="outline"
                    className={cn('mt-1', statusStyles[booking.status])}
                  >
                    {statusLabels[booking.status]}
                  </Badge>
                </div>
              </div>
            )
          })}
        </div>
      </CardContent>
    </Card>
  )
}
