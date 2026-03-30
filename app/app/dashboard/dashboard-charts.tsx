'use client'

import * as React from 'react'
import { Bar, BarChart, CartesianGrid, XAxis, YAxis } from 'recharts'

import type {
  DashboardClicksByDayItem,
  DashboardTopLinkItem,
} from '@/lib/dashboard-metrics'
import {
  ChartContainer,
  ChartTooltip,
  ChartTooltipContent,
  type ChartConfig,
} from '@/components/ui/chart'

function formatDayLabel(isoDay: string): string {
  const [y, m, d] = isoDay.split('-').map((p) => Number(p))
  if (!y || !m || !d) return isoDay
  return new Intl.DateTimeFormat('pt-BR', {
    day: '2-digit',
    month: '2-digit',
  }).format(new Date(Date.UTC(y, m - 1, d)))
}

export function DashboardCharts(props: {
  clicksByDay: DashboardClicksByDayItem[]
  topLinks30d: DashboardTopLinkItem[]
}) {
  const clicksSeries = React.useMemo(
    () =>
      props.clicksByDay.map((row) => ({
        day: formatDayLabel(row.day),
        clicks: row.clicks,
      })),
    [props.clicksByDay],
  )

  const topLinksSeries = React.useMemo(
    () =>
      props.topLinks30d.map((row) => ({
        label: row.shortCode,
        clicks: row.clicks,
        originalUrl: row.originalUrl,
      })),
    [props.topLinks30d],
  )

  const clicksConfig = {
    clicks: {
      label: 'Cliques',
      color: 'var(--chart-1)',
    },
  } satisfies ChartConfig

  const topLinksConfig = {
    clicks: {
      label: 'Cliques (30 dias)',
      color: 'var(--chart-2)',
    },
  } satisfies ChartConfig

  return (
    <div className="grid gap-4 md:grid-cols-2">
      <div className="w-full">
        <ChartContainer
          className="h-64 w-full"
          config={clicksConfig}
          aria-label="Cliques por dia"
        >
          <BarChart data={clicksSeries} margin={{ left: 12, right: 12 }}>
            <CartesianGrid vertical={false} />
            <XAxis
              dataKey="day"
              tickLine={false}
              axisLine={false}
              tickMargin={8}
            />
            <ChartTooltip
              cursor={false}
              content={<ChartTooltipContent indicator="dot" />}
            />
            <Bar dataKey="clicks" fill="var(--color-clicks)" radius={4} />
          </BarChart>
        </ChartContainer>
      </div>

      <div className="w-full">
        <ChartContainer
          className="h-64 w-full"
          config={topLinksConfig}
          aria-label="Top links por cliques"
        >
          <BarChart
            data={topLinksSeries}
            layout="vertical"
            margin={{ left: 4, right: 12 }}
          >
            <CartesianGrid horizontal={false} />
            <YAxis
              type="category"
              dataKey="label"
              tickLine={false}
              axisLine={false}
              width={64}
            />
            <XAxis type="number" hide />
            <ChartTooltip
              cursor={false}
              content={
                <ChartTooltipContent
                  indicator="dot"
                  labelFormatter={(value, payload) => {
                    const first = payload?.[0]?.payload as
                      | { originalUrl?: string }
                      | undefined
                    return first?.originalUrl ?? String(value ?? '')
                  }}
                />
              }
            />
            <Bar dataKey="clicks" fill="var(--color-clicks)" radius={4} />
          </BarChart>
        </ChartContainer>
      </div>
    </div>
  )
}
