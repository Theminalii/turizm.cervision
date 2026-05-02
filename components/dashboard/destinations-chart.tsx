'use client'

import { Bar, BarChart, ResponsiveContainer, XAxis, YAxis, Tooltip, Cell } from 'recharts'
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card'

const defaultData: Array<{ destination: string; bookings: number; revenue: number }> = []

const colors = [
  'oklch(0.55 0.15 240)',
  'oklch(0.6 0.18 145)',
  'oklch(0.65 0.12 200)',
  'oklch(0.75 0.15 75)',
  'oklch(0.6 0.15 320)',
  'oklch(0.5 0.15 280)',
]

export function DestinationsChart({
  data = defaultData,
}: {
  data?: Array<{ destination: string; bookings: number; revenue: number }>
}) {
  return (
    <Card>
      <CardHeader>
        <CardTitle>Top Destinasiyalar</CardTitle>
        <CardDescription>Ən çox rezervasiya edilən ölkələr</CardDescription>
      </CardHeader>
      <CardContent>
        <div className="h-80">
          {data.length === 0 && (
            <div className="flex h-full items-center justify-center rounded-lg border border-dashed text-sm text-muted-foreground">
              Hələ destinasiya datası yoxdur
            </div>
          )}
          {data.length > 0 && (
          <ResponsiveContainer width="100%" height="100%">
            <BarChart data={data} layout="vertical" margin={{ top: 0, right: 10, left: 0, bottom: 0 }}>
              <XAxis type="number" hide />
              <YAxis
                type="category"
                dataKey="destination"
                tickLine={false}
                axisLine={false}
                width={70}
                className="text-xs fill-muted-foreground"
              />
              <Tooltip
                content={({ active, payload }) => {
                  if (active && payload && payload.length) {
                    const item = payload[0].payload
                    return (
                      <div className="rounded-lg border bg-card p-3 shadow-lg">
                        <p className="font-medium">{item.destination}</p>
                        <p className="text-sm text-muted-foreground">
                          Rezervasiya: <span className="font-medium text-foreground">{item.bookings}</span>
                        </p>
                        <p className="text-sm text-muted-foreground">
                          Gəlir: <span className="font-medium text-foreground">{item.revenue.toLocaleString()} AZN</span>
                        </p>
                      </div>
                    )
                  }
                  return null
                }}
              />
              <Bar dataKey="bookings" radius={[0, 4, 4, 0]}>
                {data.map((_, index) => (
                  <Cell key={`cell-${index}`} fill={colors[index % colors.length]} />
                ))}
              </Bar>
            </BarChart>
          </ResponsiveContainer>
          )}
        </div>
      </CardContent>
    </Card>
  )
}
