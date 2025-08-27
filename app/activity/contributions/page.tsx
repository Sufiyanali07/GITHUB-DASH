"use client"

import { useState, useEffect } from "react"
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card"
import { Button } from "@/components/ui/button"
import { Badge } from "@/components/ui/badge"
import { GitCommit, Calendar, TrendingUp, RefreshCw, BarChart3 } from "lucide-react"
import { XAxis, YAxis, CartesianGrid, Tooltip, ResponsiveContainer, LineChart, Line } from "recharts"

interface ContributionData {
  date: string
  count: number
  level: number
}

export default function Contributions() {
  const [contributions, setContributions] = useState<ContributionData[]>([])
  const [loading, setLoading] = useState(true)

  useEffect(() => {
    generateMockContributions()
  }, [])

  const generateMockContributions = () => {
    const data: ContributionData[] = []
    const today = new Date()
    
    // Generate last 365 days of contribution data
    for (let i = 364; i >= 0; i--) {
      const date = new Date(today)
      date.setDate(date.getDate() - i)
      
      const count = Math.floor(Math.random() * 10)
      const level = count === 0 ? 0 : count <= 2 ? 1 : count <= 4 ? 2 : count <= 6 ? 3 : 4
      
      data.push({
        date: date.toISOString().split('T')[0],
        count,
        level
      })
    }
    
    setContributions(data)
    setLoading(false)
  }

  const totalContributions = contributions.reduce((sum, day) => sum + day.count, 0)
  const currentStreak = calculateCurrentStreak()
  const longestStreak = calculateLongestStreak()
  
  function calculateCurrentStreak(): number {
    let streak = 0
    for (let i = contributions.length - 1; i >= 0; i--) {
      if (contributions[i].count > 0) {
        streak++
      } else {
        break
      }
    }
    return streak
  }

  function calculateLongestStreak(): number {
    let maxStreak = 0
    let currentStreak = 0
    
    contributions.forEach(day => {
      if (day.count > 0) {
        currentStreak++
        maxStreak = Math.max(maxStreak, currentStreak)
      } else {
        currentStreak = 0
      }
    })
    
    return maxStreak
  }

  const monthlyData = contributions.reduce((acc, day) => {
    const month = day.date.substring(0, 7) // YYYY-MM
    if (!acc[month]) {
      acc[month] = 0
    }
    acc[month] += day.count
    return acc
  }, {} as Record<string, number>)

  const chartData = Object.entries(monthlyData)
    .slice(-12)
    .map(([month, count]) => ({
      month: new Date(month + '-01').toLocaleDateString('en-US', { month: 'short' }),
      contributions: count
    }))

  const getContributionColor = (level: number) => {
    const colors = ['#ebedf0', '#9be9a8', '#40c463', '#30a14e', '#216e39']
    return colors[level] || colors[0]
  }

  if (loading) {
    return (
      <div className="flex-1 space-y-4 p-4 pt-6">
        <div className="flex items-center justify-center h-64">
          <div className="text-lg">Loading contributions...</div>
        </div>
      </div>
    )
  }

  return (
    <div className="flex-1 space-y-4 p-4 pt-6">
      <div className="flex items-center justify-between space-y-2">
        <h2 className="text-3xl font-bold tracking-tight">Contributions</h2>
        <div className="flex items-center space-x-2">
          <Button onClick={generateMockContributions}>
            <RefreshCw className="mr-2 h-4 w-4" />
            Refresh
          </Button>
        </div>
      </div>

      {/* Stats Cards */}
      <div className="grid gap-4 md:grid-cols-4">
        <Card>
          <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
            <CardTitle className="text-sm font-medium">Total Contributions</CardTitle>
            <GitCommit className="h-4 w-4 text-muted-foreground" />
          </CardHeader>
          <CardContent>
            <div className="text-2xl font-bold">{totalContributions}</div>
            <p className="text-xs text-muted-foreground">This year</p>
          </CardContent>
        </Card>

        <Card>
          <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
            <CardTitle className="text-sm font-medium">Current Streak</CardTitle>
            <TrendingUp className="h-4 w-4 text-muted-foreground" />
          </CardHeader>
          <CardContent>
            <div className="text-2xl font-bold">{currentStreak}</div>
            <p className="text-xs text-muted-foreground">Days</p>
          </CardContent>
        </Card>

        <Card>
          <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
            <CardTitle className="text-sm font-medium">Longest Streak</CardTitle>
            <Calendar className="h-4 w-4 text-muted-foreground" />
          </CardHeader>
          <CardContent>
            <div className="text-2xl font-bold">{longestStreak}</div>
            <p className="text-xs text-muted-foreground">Days</p>
          </CardContent>
        </Card>

        <Card>
          <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
            <CardTitle className="text-sm font-medium">Average/Day</CardTitle>
            <BarChart3 className="h-4 w-4 text-muted-foreground" />
          </CardHeader>
          <CardContent>
            <div className="text-2xl font-bold">{(totalContributions / 365).toFixed(1)}</div>
            <p className="text-xs text-muted-foreground">Contributions</p>
          </CardContent>
        </Card>
      </div>

      {/* Contribution Graph */}
      <Card>
        <CardHeader>
          <CardTitle>Contribution Activity</CardTitle>
          <CardDescription>Your GitHub contribution activity over the past year</CardDescription>
        </CardHeader>
        <CardContent>
          <div className="space-y-4">
            {/* Contribution Grid */}
            <div className="overflow-x-auto">
              <div className="grid grid-cols-53 gap-1 min-w-[800px]">
                {contributions.map((day, index) => (
                  <div
                    key={index}
                    className="w-3 h-3 rounded-sm"
                    style={{ backgroundColor: getContributionColor(day.level) }}
                    title={`${day.count} contributions on ${day.date}`}
                  />
                ))}
              </div>
            </div>
            
            {/* Legend */}
            <div className="flex items-center justify-between text-sm text-muted-foreground">
              <span>Less</span>
              <div className="flex items-center space-x-1">
                {[0, 1, 2, 3, 4].map(level => (
                  <div
                    key={level}
                    className="w-3 h-3 rounded-sm"
                    style={{ backgroundColor: getContributionColor(level) }}
                  />
                ))}
              </div>
              <span>More</span>
            </div>
          </div>
        </CardContent>
      </Card>

      {/* Monthly Chart */}
      <Card>
        <CardHeader>
          <CardTitle>Monthly Contributions</CardTitle>
          <CardDescription>Contribution trends over the last 12 months</CardDescription>
        </CardHeader>
        <CardContent>
          <ResponsiveContainer width="100%" height={300}>
            <LineChart data={chartData}>
              <CartesianGrid strokeDasharray="3 3" />
              <XAxis dataKey="month" />
              <YAxis />
              <Tooltip />
              <Line 
                type="monotone" 
                dataKey="contributions" 
                stroke="#8884d8" 
                strokeWidth={2}
                dot={{ fill: '#8884d8' }}
              />
            </LineChart>
          </ResponsiveContainer>
        </CardContent>
      </Card>

      {/* Contribution Insights */}
      <div className="grid gap-4 md:grid-cols-2">
        <Card>
          <CardHeader>
            <CardTitle>Best Days</CardTitle>
            <CardDescription>Days with the most contributions</CardDescription>
          </CardHeader>
          <CardContent>
            <div className="space-y-2">
              {contributions
                .sort((a, b) => b.count - a.count)
                .slice(0, 5)
                .map((day, index) => (
                  <div key={index} className="flex items-center justify-between">
                    <span className="text-sm">{new Date(day.date).toLocaleDateString()}</span>
                    <Badge variant="secondary">{day.count} contributions</Badge>
                  </div>
                ))}
            </div>
          </CardContent>
        </Card>

        <Card>
          <CardHeader>
            <CardTitle>Activity Summary</CardTitle>
            <CardDescription>Your contribution patterns</CardDescription>
          </CardHeader>
          <CardContent>
            <div className="space-y-3">
              <div className="flex items-center justify-between">
                <span className="text-sm">Active Days</span>
                <Badge variant="outline">
                  {contributions.filter(day => day.count > 0).length} days
                </Badge>
              </div>
              <div className="flex items-center justify-between">
                <span className="text-sm">Rest Days</span>
                <Badge variant="outline">
                  {contributions.filter(day => day.count === 0).length} days
                </Badge>
              </div>
              <div className="flex items-center justify-between">
                <span className="text-sm">Most Productive</span>
                <Badge variant="default">
                  {chartData.reduce((max, month) => 
                    month.contributions > max.contributions ? month : max
                  ).month}
                </Badge>
              </div>
            </div>
          </CardContent>
        </Card>
      </div>
    </div>
  )
}
