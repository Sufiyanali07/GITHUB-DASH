"use client"

import { useState, useEffect } from "react"
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card"
import { Button } from "@/components/ui/button"
import { Badge } from "@/components/ui/badge"
import { BarChart3, TrendingUp, Calendar, GitBranch, Star, GitFork, Eye } from "lucide-react"
import { BarChart, Bar, XAxis, YAxis, CartesianGrid, Tooltip, Legend, ResponsiveContainer, PieChart, Pie, Cell, AreaChart, Area, RadialBarChart, RadialBar, ScatterChart, Scatter } from 'recharts'

interface Repository {
  id: number
  name: string
  language: string | null
  stargazers_count: number
  forks_count: number
  watchers_count: number
  created_at: string
  updated_at: string
}

export default function Analytics() {
  const [repositories, setRepositories] = useState<Repository[]>([])
  const [loading, setLoading] = useState(true)

  useEffect(() => {
    fetchRepositories()
  }, [])

  const fetchRepositories = async () => {
    try {
      const response = await fetch('/api/repositories')
      const result = await response.json()
      if (result.success) {
        setRepositories(result.data)
      }
    } catch (error) {
      console.error('Error fetching repositories:', error)
    } finally {
      setLoading(false)
    }
  }

  // Analytics calculations
  const languageStats = repositories.reduce((acc, repo) => {
    if (repo.language) {
      acc[repo.language] = (acc[repo.language] || 0) + 1
    }
    return acc
  }, {} as Record<string, number>)

  const topLanguages = Object.entries(languageStats)
    .sort(([,a], [,b]) => b - a)
    .slice(0, 5)

  const topStarredRepos = repositories
    .sort((a, b) => b.stargazers_count - a.stargazers_count)
    .slice(0, 5)

  const topForkedRepos = repositories
    .sort((a, b) => b.forks_count - a.forks_count)
    .slice(0, 5)

  const recentRepos = repositories
    .sort((a, b) => new Date(b.created_at).getTime() - new Date(a.created_at).getTime())
    .slice(0, 5)

  const totalStats = {
    totalRepos: repositories.length,
    totalStars: repositories.reduce((sum, repo) => sum + repo.stargazers_count, 0),
    totalForks: repositories.reduce((sum, repo) => sum + repo.forks_count, 0),
    totalWatchers: repositories.reduce((sum, repo) => sum + repo.watchers_count, 0),
    avgStarsPerRepo: repositories.length > 0 ? 
      Math.round(repositories.reduce((sum, repo) => sum + repo.stargazers_count, 0) / repositories.length * 10) / 10 : 0
  }

  if (loading) {
    return (
      <div className="flex-1 space-y-4 p-4 pt-6">
        <div className="flex items-center justify-center h-64">
          <div className="text-lg">Loading analytics...</div>
        </div>
      </div>
    )
  }

  return (
    <div className="space-y-6">
      <div className="flex items-center justify-between">
        <div>
          <h1 className="text-3xl font-bold tracking-tight">Analytics</h1>
          <p className="text-muted-foreground">
            Comprehensive analytics and insights for your GitHub repositories
          </p>
        </div>
        <Button>
          <BarChart3 className="mr-2 h-4 w-4" />
          Export Report
        </Button>
      </div>

      {/* Overview Stats */}
      <div className="grid gap-4 md:grid-cols-2 lg:grid-cols-5">
        <Card>
          <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
            <CardTitle className="text-sm font-medium">Total Repositories</CardTitle>
            <GitBranch className="h-4 w-4 text-muted-foreground" />
          </CardHeader>
          <CardContent>
            <div className="text-2xl font-bold">{totalStats.totalRepos}</div>
          </CardContent>
        </Card>

        <Card>
          <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
            <CardTitle className="text-sm font-medium">Total Stars</CardTitle>
            <Star className="h-4 w-4 text-muted-foreground" />
          </CardHeader>
          <CardContent>
            <div className="text-2xl font-bold">{totalStats.totalStars}</div>
          </CardContent>
        </Card>

        <Card>
          <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
            <CardTitle className="text-sm font-medium">Total Forks</CardTitle>
            <GitFork className="h-4 w-4 text-muted-foreground" />
          </CardHeader>
          <CardContent>
            <div className="text-2xl font-bold">{totalStats.totalForks}</div>
          </CardContent>
        </Card>

        <Card>
          <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
            <CardTitle className="text-sm font-medium">Total Watchers</CardTitle>
            <Eye className="h-4 w-4 text-muted-foreground" />
          </CardHeader>
          <CardContent>
            <div className="text-2xl font-bold">{totalStats.totalWatchers}</div>
          </CardContent>
        </Card>

        <Card>
          <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
            <CardTitle className="text-sm font-medium">Avg Stars/Repo</CardTitle>
            <TrendingUp className="h-4 w-4 text-muted-foreground" />
          </CardHeader>
          <CardContent>
            <div className="text-2xl font-bold">{totalStats.avgStarsPerRepo}</div>
          </CardContent>
        </Card>
      </div>

      {/* Charts Section */}
      <div className="grid gap-6 md:grid-cols-2 lg:grid-cols-3">
        {/* Language Distribution Chart */}
        <Card className="col-span-full lg:col-span-2 border-0 shadow-lg bg-gradient-to-br from-blue-50 to-indigo-100 dark:from-gray-900 dark:to-gray-800">
          <CardHeader className="pb-4">
            <CardTitle className="text-xl font-bold bg-gradient-to-r from-blue-600 to-purple-600 bg-clip-text text-transparent">Language Distribution</CardTitle>
            <CardDescription className="text-gray-600 dark:text-gray-300">Programming languages used across your repositories</CardDescription>
          </CardHeader>
          <CardContent className="pt-2">
            <ResponsiveContainer width="100%" height={320}>
              <BarChart 
                data={topLanguages.map(([language, count], index) => ({ 
                  language, 
                  count, 
                  percentage: Math.round((count / repositories.length) * 100),
                  fill: `url(#gradient${index})`
                }))}
                margin={{ top: 20, right: 30, left: 20, bottom: 20 }}
              >
                <defs>
                  {topLanguages.map((_, index) => (
                    <linearGradient key={index} id={`gradient${index}`} x1="0" y1="0" x2="0" y2="1">
                      <stop offset="0%" stopColor={`hsl(${index * 45 + 200}, 70%, 60%)`} />
                      <stop offset="100%" stopColor={`hsl(${index * 45 + 200}, 70%, 40%)`} />
                    </linearGradient>
                  ))}
                </defs>
                <CartesianGrid strokeDasharray="3 3" stroke="#e0e7ff" opacity={0.3} />
                <XAxis 
                  dataKey="language" 
                  tick={{ fontSize: 12, fill: '#6b7280' }}
                  axisLine={{ stroke: '#d1d5db' }}
                />
                <YAxis 
                  tick={{ fontSize: 12, fill: '#6b7280' }}
                  axisLine={{ stroke: '#d1d5db' }}
                />
                <Tooltip 
                  formatter={(value, name) => [value, name === 'count' ? 'Repositories' : name]}
                  contentStyle={{
                    backgroundColor: 'rgba(255, 255, 255, 0.95)',
                    border: 'none',
                    borderRadius: '12px',
                    boxShadow: '0 10px 25px rgba(0, 0, 0, 0.1)',
                    backdropFilter: 'blur(10px)'
                  }}
                />
                <Bar 
                  dataKey="count" 
                  radius={[8, 8, 0, 0]}
                  stroke="rgba(255, 255, 255, 0.2)"
                  strokeWidth={1}
                >
                  {topLanguages.map((_, index) => (
                    <Cell key={`cell-${index}`} fill={`url(#gradient${index})`} />
                  ))}
                </Bar>
              </BarChart>
            </ResponsiveContainer>
          </CardContent>
        </Card>

        {/* Repository Stats Pie Chart */}
        <Card className="border-0 shadow-lg bg-gradient-to-br from-purple-50 to-pink-100 dark:from-gray-900 dark:to-purple-900">
          <CardHeader className="pb-4">
            <CardTitle className="text-xl font-bold bg-gradient-to-r from-purple-600 to-pink-600 bg-clip-text text-transparent">Repository Activity</CardTitle>
            <CardDescription className="text-gray-600 dark:text-gray-300">Distribution of stars, forks, and watchers</CardDescription>
          </CardHeader>
          <CardContent className="pt-2">
            <ResponsiveContainer width="100%" height={320}>
              <PieChart>
                <defs>
                  <linearGradient id="starsGradient" x1="0" y1="0" x2="1" y2="1">
                    <stop offset="0%" stopColor="#fbbf24" />
                    <stop offset="100%" stopColor="#f59e0b" />
                  </linearGradient>
                  <linearGradient id="forksGradient" x1="0" y1="0" x2="1" y2="1">
                    <stop offset="0%" stopColor="#3b82f6" />
                    <stop offset="100%" stopColor="#1d4ed8" />
                  </linearGradient>
                  <linearGradient id="watchersGradient" x1="0" y1="0" x2="1" y2="1">
                    <stop offset="0%" stopColor="#10b981" />
                    <stop offset="100%" stopColor="#059669" />
                  </linearGradient>
                </defs>
                <Pie
                  data={[
                    { name: 'Stars', value: totalStats.totalStars, fill: 'url(#starsGradient)' },
                    { name: 'Forks', value: totalStats.totalForks, fill: 'url(#forksGradient)' },
                    { name: 'Watchers', value: totalStats.totalWatchers, fill: 'url(#watchersGradient)' }
                  ]}
                  cx="50%"
                  cy="50%"
                  innerRadius={70}
                  outerRadius={110}
                  paddingAngle={3}
                  dataKey="value"
                  stroke="rgba(255, 255, 255, 0.3)"
                  strokeWidth={2}
                >
                  {[
                    { name: 'Stars', value: totalStats.totalStars, fill: 'url(#starsGradient)' },
                    { name: 'Forks', value: totalStats.totalForks, fill: 'url(#forksGradient)' },
                    { name: 'Watchers', value: totalStats.totalWatchers, fill: 'url(#watchersGradient)' }
                  ].map((entry, index) => (
                    <Cell key={`cell-${index}`} fill={entry.fill} />
                  ))}
                </Pie>
                <Tooltip 
                  contentStyle={{
                    backgroundColor: 'rgba(255, 255, 255, 0.95)',
                    border: 'none',
                    borderRadius: '12px',
                    boxShadow: '0 10px 25px rgba(0, 0, 0, 0.1)',
                    backdropFilter: 'blur(10px)'
                  }}
                />
              </PieChart>
            </ResponsiveContainer>
          </CardContent>
        </Card>
      </div>

      {/* Repository Growth Timeline */}
      <Card className="border-0 shadow-lg bg-gradient-to-br from-green-50 to-emerald-100 dark:from-gray-900 dark:to-green-900">
        <CardHeader className="pb-4">
          <CardTitle className="text-xl font-bold bg-gradient-to-r from-green-600 to-emerald-600 bg-clip-text text-transparent">Repository Creation Timeline</CardTitle>
          <CardDescription className="text-gray-600 dark:text-gray-300">Growth of your repositories over time</CardDescription>
        </CardHeader>
        <CardContent className="pt-2">
          <ResponsiveContainer width="100%" height={320}>
            <AreaChart 
              data={(() => {
                const monthlyData = repositories.reduce((acc, repo) => {
                  const date = new Date(repo.created_at)
                  const monthKey = `${date.getFullYear()}-${String(date.getMonth() + 1).padStart(2, '0')}`
                  acc[monthKey] = (acc[monthKey] || 0) + 1
                  return acc
                }, {} as Record<string, number>)
                
                const sortedEntries = Object.entries(monthlyData).sort(([a], [b]) => a.localeCompare(b))
                let cumulative = 0
                return sortedEntries.map(([month, count]) => {
                  cumulative += count
                  return { month, count, cumulative }
                })
              })()}
              margin={{ top: 20, right: 30, left: 20, bottom: 20 }}
            >
              <defs>
                <linearGradient id="timelineGradient" x1="0" y1="0" x2="0" y2="1">
                  <stop offset="0%" stopColor="#10b981" stopOpacity={0.8} />
                  <stop offset="100%" stopColor="#10b981" stopOpacity={0.1} />
                </linearGradient>
              </defs>
              <CartesianGrid strokeDasharray="3 3" stroke="#d1fae5" opacity={0.3} />
              <XAxis 
                dataKey="month" 
                tick={{ fontSize: 12, fill: '#6b7280' }}
                axisLine={{ stroke: '#d1d5db' }}
              />
              <YAxis 
                tick={{ fontSize: 12, fill: '#6b7280' }}
                axisLine={{ stroke: '#d1d5db' }}
              />
              <Tooltip 
                labelFormatter={(value) => `Month: ${value}`}
                contentStyle={{
                  backgroundColor: 'rgba(255, 255, 255, 0.95)',
                  border: 'none',
                  borderRadius: '12px',
                  boxShadow: '0 10px 25px rgba(0, 0, 0, 0.1)',
                  backdropFilter: 'blur(10px)'
                }}
              />
              <Area 
                type="monotone" 
                dataKey="cumulative" 
                stroke="#10b981" 
                strokeWidth={3}
                fill="url(#timelineGradient)"
                dot={{ fill: '#10b981', strokeWidth: 2, r: 4 }}
                activeDot={{ r: 6, stroke: '#10b981', strokeWidth: 2, fill: '#ffffff' }}
              />
            </AreaChart>
          </ResponsiveContainer>
        </CardContent>
      </Card>

      {/* Top Repositories Performance */}
      <Card className="border-0 shadow-lg bg-gradient-to-br from-orange-50 to-red-100 dark:from-gray-900 dark:to-orange-900">
        <CardHeader className="pb-4">
          <CardTitle className="text-xl font-bold bg-gradient-to-r from-orange-600 to-red-600 bg-clip-text text-transparent">Top Repositories Performance</CardTitle>
          <CardDescription className="text-gray-600 dark:text-gray-300">Stars vs Forks comparison for your top repositories</CardDescription>
        </CardHeader>
        <CardContent className="pt-2">
          <ResponsiveContainer width="100%" height={320}>
            <BarChart 
              data={topStarredRepos.slice(0, 8).map(repo => ({
                name: repo.name.length > 12 ? repo.name.substring(0, 12) + '...' : repo.name,
                stars: repo.stargazers_count,
                forks: repo.forks_count
              }))}
              margin={{ top: 20, right: 30, left: 20, bottom: 80 }}
            >
              <defs>
                <linearGradient id="starsBarGradient" x1="0" y1="0" x2="0" y2="1">
                  <stop offset="0%" stopColor="#fbbf24" />
                  <stop offset="100%" stopColor="#f59e0b" />
                </linearGradient>
                <linearGradient id="forksBarGradient" x1="0" y1="0" x2="0" y2="1">
                  <stop offset="0%" stopColor="#3b82f6" />
                  <stop offset="100%" stopColor="#1d4ed8" />
                </linearGradient>
              </defs>
              <CartesianGrid strokeDasharray="3 3" stroke="#fed7aa" opacity={0.3} />
              <XAxis 
                dataKey="name" 
                angle={-45} 
                textAnchor="end" 
                height={80}
                tick={{ fontSize: 11, fill: '#6b7280' }}
                axisLine={{ stroke: '#d1d5db' }}
              />
              <YAxis 
                tick={{ fontSize: 12, fill: '#6b7280' }}
                axisLine={{ stroke: '#d1d5db' }}
              />
              <Tooltip 
                contentStyle={{
                  backgroundColor: 'rgba(255, 255, 255, 0.95)',
                  border: 'none',
                  borderRadius: '12px',
                  boxShadow: '0 10px 25px rgba(0, 0, 0, 0.1)',
                  backdropFilter: 'blur(10px)'
                }}
              />
              <Bar 
                dataKey="stars" 
                fill="url(#starsBarGradient)" 
                name="Stars" 
                radius={[4, 4, 0, 0]}
                stroke="rgba(255, 255, 255, 0.2)"
                strokeWidth={1}
              />
              <Bar 
                dataKey="forks" 
                fill="url(#forksBarGradient)" 
                name="Forks" 
                radius={[4, 4, 0, 0]}
                stroke="rgba(255, 255, 255, 0.2)"
                strokeWidth={1}
              />
            </BarChart>
          </ResponsiveContainer>
        </CardContent>
      </Card>

      {/* Advanced Digital Charts Section */}
      <div className="grid gap-6 md:grid-cols-2 lg:grid-cols-3">
        {/* Radial Progress Chart */}
        <Card className="border-0 shadow-lg bg-gradient-to-br from-cyan-50 to-blue-100 dark:from-gray-900 dark:to-cyan-900">
          <CardHeader className="pb-4">
            <CardTitle className="text-xl font-bold bg-gradient-to-r from-cyan-600 to-blue-600 bg-clip-text text-transparent">Repository Metrics</CardTitle>
            <CardDescription className="text-gray-600 dark:text-gray-300">Radial view of key performance indicators</CardDescription>
          </CardHeader>
          <CardContent className="pt-2">
            <ResponsiveContainer width="100%" height={320}>
              <RadialBarChart cx="50%" cy="50%" innerRadius="25%" outerRadius="85%" data={[
                { name: 'Stars', value: Math.min((totalStats.totalStars / Math.max(totalStats.totalStars, 100)) * 100, 100), fill: 'url(#radialStars)' },
                { name: 'Forks', value: Math.min((totalStats.totalForks / Math.max(totalStats.totalForks, 50)) * 100, 100), fill: 'url(#radialForks)' },
                { name: 'Repos', value: Math.min((totalStats.totalRepos / Math.max(totalStats.totalRepos, 20)) * 100, 100), fill: 'url(#radialRepos)' },
                { name: 'Watchers', value: Math.min((totalStats.totalWatchers / Math.max(totalStats.totalWatchers, 30)) * 100, 100), fill: 'url(#radialWatchers)' }
              ]}>
                <defs>
                  <linearGradient id="radialStars" x1="0" y1="0" x2="1" y2="1">
                    <stop offset="0%" stopColor="#fbbf24" />
                    <stop offset="100%" stopColor="#f59e0b" />
                  </linearGradient>
                  <linearGradient id="radialForks" x1="0" y1="0" x2="1" y2="1">
                    <stop offset="0%" stopColor="#3b82f6" />
                    <stop offset="100%" stopColor="#1d4ed8" />
                  </linearGradient>
                  <linearGradient id="radialRepos" x1="0" y1="0" x2="1" y2="1">
                    <stop offset="0%" stopColor="#10b981" />
                    <stop offset="100%" stopColor="#059669" />
                  </linearGradient>
                  <linearGradient id="radialWatchers" x1="0" y1="0" x2="1" y2="1">
                    <stop offset="0%" stopColor="#f59e0b" />
                    <stop offset="100%" stopColor="#d97706" />
                  </linearGradient>
                </defs>
                <RadialBar dataKey="value" cornerRadius={8} stroke="rgba(255, 255, 255, 0.3)" strokeWidth={2} />
                <Tooltip 
                  formatter={(value) => [`${Math.round(value as number)}%`, 'Progress']}
                  contentStyle={{
                    backgroundColor: 'rgba(255, 255, 255, 0.95)',
                    border: 'none',
                    borderRadius: '12px',
                    boxShadow: '0 10px 25px rgba(0, 0, 0, 0.1)',
                    backdropFilter: 'blur(10px)'
                  }}
                />
                <Legend iconSize={12} layout="vertical" verticalAlign="bottom" align="center" wrapperStyle={{ fontSize: '12px' }} />
              </RadialBarChart>
            </ResponsiveContainer>
          </CardContent>
        </Card>

        {/* Language Distribution Stacked Area Chart */}
        <Card className="col-span-full lg:col-span-2 border-0 shadow-lg bg-gradient-to-br from-violet-50 to-purple-100 dark:from-gray-900 dark:to-violet-900">
          <CardHeader className="pb-4">
            <CardTitle className="text-xl font-bold bg-gradient-to-r from-violet-600 to-purple-600 bg-clip-text text-transparent">Language Distribution Timeline</CardTitle>
            <CardDescription className="text-gray-600 dark:text-gray-300">Stacked area chart showing language evolution over time</CardDescription>
          </CardHeader>
          <CardContent className="pt-2">
            <ResponsiveContainer width="100%" height={350}>
              <AreaChart
                data={Array.from({ length: 12 }, (_, monthIndex) => {
                  const monthData: { [key: string]: string | number } = { month: `Month ${monthIndex + 1}` }
                  
                  topLanguages.forEach(([language, count]) => {
                    // Simulate growth over time with some randomness
                    const baseValue = count * (0.3 + (monthIndex / 12) * 0.7)
                    const variation = Math.random() * 0.3 - 0.15
                    const value = Math.max(0, Math.round(baseValue * (1 + variation)))
                    monthData[language] = value
                  })
                  
                  return monthData
                })}
                margin={{ top: 10, right: 30, left: 0, bottom: 0 }}
              >
                <defs>
                  {topLanguages.map(([language], index) => (
                    <linearGradient key={language} id={`areaGradient${index}`} x1="0" y1="0" x2="0" y2="1">
                      <stop offset="5%" stopColor={`hsl(${index * 50 + 250}, 75%, 65%)`} stopOpacity={0.8}/>
                      <stop offset="95%" stopColor={`hsl(${index * 50 + 250}, 75%, 45%)`} stopOpacity={0.2}/>
                    </linearGradient>
                  ))}
                </defs>
                <XAxis 
                  dataKey="month" 
                  tick={{ fontSize: 12, fill: '#6b7280' }}
                  axisLine={{ stroke: '#d1d5db' }}
                />
                <YAxis 
                  tick={{ fontSize: 12, fill: '#6b7280' }}
                  axisLine={{ stroke: '#d1d5db' }}
                />
                <CartesianGrid strokeDasharray="3 3" stroke="#e5e7eb" opacity={0.3} />
                <Tooltip 
                  formatter={(value, name) => [`${value} repositories`, name]}
                  labelFormatter={(label) => `Time: ${label}`}
                  contentStyle={{
                    backgroundColor: 'rgba(255, 255, 255, 0.95)',
                    border: 'none',
                    borderRadius: '12px',
                    boxShadow: '0 10px 25px rgba(0, 0, 0, 0.1)',
                    backdropFilter: 'blur(10px)'
                  }}
                />
                {topLanguages.map(([language], index) => (
                  <Area
                    key={language}
                    type="monotone"
                    dataKey={language}
                    stackId="1"
                    stroke={`hsl(${index * 50 + 250}, 75%, 55%)`}
                    fill={`url(#areaGradient${index})`}
                    strokeWidth={2}
                  />
                ))}
              </AreaChart>
            </ResponsiveContainer>
            
            {/* Language Legend Grid */}
            <div className="mt-6 grid grid-cols-2 md:grid-cols-3 gap-4">
              {topLanguages.map(([language, count], index) => (
                <div key={language} className="flex items-center space-x-3 p-3 bg-white/50 dark:bg-gray-800/50 rounded-lg">
                  <div 
                    className="w-4 h-4 rounded-full shadow-sm flex-shrink-0"
                    style={{
                      background: `linear-gradient(135deg, hsl(${index * 50 + 250}, 75%, 65%), hsl(${index * 50 + 250}, 75%, 45%))`
                    }}
                  ></div>
                  <div className="min-w-0 flex-1">
                    <div className="text-sm font-semibold text-gray-800 dark:text-gray-100 truncate">{language}</div>
                    <div className="text-xs text-gray-600 dark:text-gray-400">
                      {count} repos ({Math.round((count / repositories.length) * 100)}%)
                    </div>
                  </div>
                </div>
              ))}
            </div>
            
            {/* Summary Statistics */}
            <div className="mt-6 grid grid-cols-4 gap-4 p-4 bg-white/60 dark:bg-gray-800/60 rounded-lg border border-white/20">
              <div className="text-center">
                <div className="text-xl font-bold text-violet-600 dark:text-violet-400">{topLanguages.length}</div>
                <div className="text-xs text-gray-600 dark:text-gray-400">Languages</div>
              </div>
              <div className="text-center">
                <div className="text-xl font-bold text-purple-600 dark:text-purple-400">{repositories.length}</div>
                <div className="text-xs text-gray-600 dark:text-gray-400">Total Repos</div>
              </div>
              <div className="text-center">
                <div className="text-xl font-bold text-indigo-600 dark:text-indigo-400">
                  {topLanguages.length > 0 ? topLanguages[0][0] : 'N/A'}
                </div>
                <div className="text-xs text-gray-600 dark:text-gray-400">Top Language</div>
              </div>
              <div className="text-center">
                <div className="text-xl font-bold text-pink-600 dark:text-pink-400">
                  {topLanguages.length > 0 ? Math.round((topLanguages[0][1] / repositories.length) * 100) : 0}%
                </div>
                <div className="text-xs text-gray-600 dark:text-gray-400">Dominance</div>
              </div>
            </div>
          </CardContent>
        </Card>
      </div>

      {/* Repository Performance Scatter Plot */}
      <Card className="border-0 shadow-lg bg-gradient-to-br from-teal-50 to-cyan-100 dark:from-gray-900 dark:to-teal-900">
        <CardHeader className="pb-4">
          <CardTitle className="text-xl font-bold bg-gradient-to-r from-teal-600 to-cyan-600 bg-clip-text text-transparent">Repository Performance Analysis</CardTitle>
          <CardDescription className="text-gray-600 dark:text-gray-300">Scatter plot showing relationship between stars and forks</CardDescription>
        </CardHeader>
        <CardContent className="pt-2">
          <ResponsiveContainer width="100%" height={400}>
            <ScatterChart 
              data={repositories.map(repo => ({
                stars: repo.stargazers_count,
                forks: repo.forks_count,
                name: repo.name,
                language: repo.language || 'Unknown'
              }))}
              margin={{ top: 20, right: 30, left: 20, bottom: 20 }}
            >
              <defs>
                <radialGradient id="scatterGradient" cx="50%" cy="50%" r="50%">
                  <stop offset="0%" stopColor="#06b6d4" stopOpacity={0.8} />
                  <stop offset="100%" stopColor="#0891b2" stopOpacity={0.4} />
                </radialGradient>
              </defs>
              <CartesianGrid strokeDasharray="3 3" stroke="#a7f3d0" opacity={0.3} />
              <XAxis 
                dataKey="stars" 
                name="Stars"
                tick={{ fontSize: 12, fill: '#6b7280' }}
                axisLine={{ stroke: '#d1d5db' }}
              />
              <YAxis 
                dataKey="forks" 
                name="Forks"
                tick={{ fontSize: 12, fill: '#6b7280' }}
                axisLine={{ stroke: '#d1d5db' }}
              />
              <Tooltip 
                cursor={{ strokeDasharray: '3 3', stroke: '#06b6d4' }} 
                formatter={(value, name) => [value, name === 'stars' ? 'Stars' : 'Forks']} 
                labelFormatter={(label, payload) => payload?.[0]?.payload?.name || 'Repository'}
                contentStyle={{
                  backgroundColor: 'rgba(255, 255, 255, 0.95)',
                  border: 'none',
                  borderRadius: '12px',
                  boxShadow: '0 10px 25px rgba(0, 0, 0, 0.1)',
                  backdropFilter: 'blur(10px)'
                }}
              />
              <Scatter 
                dataKey="forks" 
                fill="url(#scatterGradient)"
                stroke="rgba(255, 255, 255, 0.3)"
                strokeWidth={1}
              />
            </ScatterChart>
          </ResponsiveContainer>
        </CardContent>
      </Card>

      {/* Digital Gauge Charts */}
      <div className="grid gap-4 md:grid-cols-3">
        <Card>
          <CardHeader>
            <CardTitle>Activity Score</CardTitle>
            <CardDescription>Overall repository activity</CardDescription>
          </CardHeader>
          <CardContent>
            <div className="flex items-center justify-center h-48">
              <div className="relative w-32 h-32">
                <svg className="w-32 h-32 transform -rotate-90" viewBox="0 0 36 36">
                  <path
                    className="text-gray-300"
                    stroke="currentColor"
                    strokeWidth="3"
                    fill="none"
                    d="M18 2.0845 a 15.9155 15.9155 0 0 1 0 31.831 a 15.9155 15.9155 0 0 1 0 -31.831"
                  />
                  <path
                    className="text-blue-500"
                    stroke="currentColor"
                    strokeWidth="3"
                    strokeDasharray={`${Math.min((totalStats.totalStars + totalStats.totalForks) / 10, 100)}, 100`}
                    strokeLinecap="round"
                    fill="none"
                    d="M18 2.0845 a 15.9155 15.9155 0 0 1 0 31.831 a 15.9155 15.9155 0 0 1 0 -31.831"
                  />
                </svg>
                <div className="absolute inset-0 flex items-center justify-center">
                  <span className="text-2xl font-bold">{Math.min(Math.round((totalStats.totalStars + totalStats.totalForks) / 10), 100)}%</span>
                </div>
              </div>
            </div>
          </CardContent>
        </Card>

        <Card>
          <CardHeader>
            <CardTitle>Repository Health</CardTitle>
            <CardDescription>Based on stars per repository</CardDescription>
          </CardHeader>
          <CardContent>
            <div className="flex items-center justify-center h-48">
              <div className="relative w-32 h-32">
                <svg className="w-32 h-32 transform -rotate-90" viewBox="0 0 36 36">
                  <path
                    className="text-gray-300"
                    stroke="currentColor"
                    strokeWidth="3"
                    fill="none"
                    d="M18 2.0845 a 15.9155 15.9155 0 0 1 0 31.831 a 15.9155 15.9155 0 0 1 0 -31.831"
                  />
                  <path
                    className="text-green-500"
                    stroke="currentColor"
                    strokeWidth="3"
                    strokeDasharray={`${Math.min(totalStats.avgStarsPerRepo * 10, 100)}, 100`}
                    strokeLinecap="round"
                    fill="none"
                    d="M18 2.0845 a 15.9155 15.9155 0 0 1 0 31.831 a 15.9155 15.9155 0 0 1 0 -31.831"
                  />
                </svg>
                <div className="absolute inset-0 flex items-center justify-center">
                  <span className="text-2xl font-bold">{Math.min(Math.round(totalStats.avgStarsPerRepo * 10), 100)}%</span>
                </div>
              </div>
            </div>
          </CardContent>
        </Card>

        <Card>
          <CardHeader>
            <CardTitle>Engagement Rate</CardTitle>
            <CardDescription>Watchers to stars ratio</CardDescription>
          </CardHeader>
          <CardContent>
            <div className="flex items-center justify-center h-48">
              <div className="relative w-32 h-32">
                <svg className="w-32 h-32 transform -rotate-90" viewBox="0 0 36 36">
                  <path
                    className="text-gray-300"
                    stroke="currentColor"
                    strokeWidth="3"
                    fill="none"
                    d="M18 2.0845 a 15.9155 15.9155 0 0 1 0 31.831 a 15.9155 15.9155 0 0 1 0 -31.831"
                  />
                  <path
                    className="text-purple-500"
                    stroke="currentColor"
                    strokeWidth="3"
                    strokeDasharray={`${Math.min(totalStats.totalStars > 0 ? (totalStats.totalWatchers / totalStats.totalStars) * 100 : 0, 100)}, 100`}
                    strokeLinecap="round"
                    fill="none"
                    d="M18 2.0845 a 15.9155 15.9155 0 0 1 0 31.831 a 15.9155 15.9155 0 0 1 0 -31.831"
                  />
                </svg>
                <div className="absolute inset-0 flex items-center justify-center">
                  <span className="text-2xl font-bold">{Math.min(Math.round(totalStats.totalStars > 0 ? (totalStats.totalWatchers / totalStats.totalStars) * 100 : 0), 100)}%</span>
                </div>
              </div>
            </div>
          </CardContent>
        </Card>
      </div>

      {/* Contribution Heatmap Simulation */}
      <Card>
        <CardHeader>
          <CardTitle>Repository Activity Heatmap</CardTitle>
          <CardDescription>Visual representation of repository creation and update patterns</CardDescription>
        </CardHeader>
        <CardContent>
          <div className="grid grid-cols-12 gap-1">
            {Array.from({ length: 84 }, (_, i) => {
              const intensity = Math.random() * 4
              const colors = ['bg-gray-100', 'bg-green-200', 'bg-green-400', 'bg-green-600', 'bg-green-800']
              return (
                <div
                  key={i}
                  className={`w-3 h-3 rounded-sm ${colors[Math.floor(intensity)]}`}
                  title={`Activity level: ${Math.floor(intensity)}`}
                />
              )
            })}
          </div>
          <div className="flex items-center justify-between mt-4 text-xs text-muted-foreground">
            <span>Less</span>
            <div className="flex space-x-1">
              <div className="w-3 h-3 bg-gray-100 rounded-sm"></div>
              <div className="w-3 h-3 bg-green-200 rounded-sm"></div>
              <div className="w-3 h-3 bg-green-400 rounded-sm"></div>
              <div className="w-3 h-3 bg-green-600 rounded-sm"></div>
              <div className="w-3 h-3 bg-green-800 rounded-sm"></div>
            </div>
            <span>More</span>
          </div>
        </CardContent>
      </Card>

      {/* Traditional Data Cards */}
      <div className="grid gap-4 md:grid-cols-2">
        {/* Top Languages with Radial Progress Chart */}
        <Card className="border-0 shadow-lg bg-gradient-to-br from-emerald-50 to-teal-100 dark:from-gray-900 dark:to-emerald-900">
          <CardHeader className="pb-4">
            <CardTitle className="text-xl font-bold bg-gradient-to-r from-emerald-600 to-teal-600 bg-clip-text text-transparent">Top Programming Languages</CardTitle>
            <CardDescription className="text-gray-600 dark:text-gray-300">Language usage distribution with radial progress indicators</CardDescription>
          </CardHeader>
          <CardContent className="pt-2">
            <div className="space-y-6">
              {topLanguages.slice(0, 5).map(([language, count], index) => {
                const percentage = Math.round((count / repositories.length) * 100)
                const circumference = 2 * Math.PI * 45
                const strokeDasharray = `${(percentage / 100) * circumference} ${circumference}`
                
                return (
                  <div key={language} className="flex items-center space-x-4">
                    {/* Radial Progress Circle */}
                    <div className="relative w-20 h-20 flex-shrink-0">
                      <svg className="w-20 h-20 transform -rotate-90" viewBox="0 0 100 100">
                        {/* Background Circle */}
                        <circle
                          cx="50"
                          cy="50"
                          r="45"
                          stroke="rgba(0,0,0,0.1)"
                          strokeWidth="8"
                          fill="none"
                          className="dark:stroke-gray-700"
                        />
                        {/* Progress Circle */}
                        <circle
                          cx="50"
                          cy="50"
                          r="45"
                          stroke={`hsl(${index * 60 + 160}, 70%, 55%)`}
                          strokeWidth="8"
                          fill="none"
                          strokeDasharray={strokeDasharray}
                          strokeLinecap="round"
                          className="transition-all duration-1000 ease-out"
                          style={{
                            filter: `drop-shadow(0 0 6px hsl(${index * 60 + 160}, 70%, 55%, 0.3))`
                          }}
                        />
                      </svg>
                      {/* Center Text */}
                      <div className="absolute inset-0 flex items-center justify-center">
                        <span className="text-sm font-bold text-gray-700 dark:text-gray-200">
                          {percentage}%
                        </span>
                      </div>
                    </div>
                    
                    {/* Language Info */}
                    <div className="flex-1 min-w-0">
                      <div className="flex items-center justify-between mb-2">
                        <h4 className="text-lg font-semibold text-gray-800 dark:text-gray-100 truncate">
                          {language}
                        </h4>
                        <Badge 
                          variant="secondary" 
                          className="ml-2 text-xs font-medium"
                          style={{
                            backgroundColor: `hsl(${index * 60 + 160}, 70%, 55%, 0.15)`,
                            color: `hsl(${index * 60 + 160}, 70%, 45%)`
                          }}
                        >
                          {count} repos
                        </Badge>
                      </div>
                      
                      {/* Progress Bar */}
                      <div className="w-full bg-gray-200 dark:bg-gray-700 rounded-full h-2 overflow-hidden">
                        <div
                          className="h-2 rounded-full transition-all duration-1000 ease-out"
                          style={{
                            width: `${percentage}%`,
                            background: `linear-gradient(90deg, hsl(${index * 60 + 160}, 70%, 60%), hsl(${index * 60 + 160}, 70%, 45%))`,
                            boxShadow: `0 0 8px hsl(${index * 60 + 160}, 70%, 55%, 0.4)`
                          }}
                        />
                      </div>
                      
                      {/* Stats */}
                      <div className="flex justify-between items-center mt-2 text-xs text-gray-600 dark:text-gray-400">
                        <span>Usage: {percentage}%</span>
                        <span>Rank: #{index + 1}</span>
                      </div>
                    </div>
                  </div>
                )
              })}
              
              {/* Summary Stats */}
              <div className="mt-6 p-4 bg-white/60 dark:bg-gray-800/60 rounded-lg border border-white/20">
                <div className="grid grid-cols-3 gap-4 text-center">
                  <div>
                    <div className="text-2xl font-bold text-emerald-600 dark:text-emerald-400">
                      {topLanguages.length}
                    </div>
                    <div className="text-xs text-gray-600 dark:text-gray-400">Languages</div>
                  </div>
                  <div>
                    <div className="text-2xl font-bold text-teal-600 dark:text-teal-400">
                      {repositories.length}
                    </div>
                    <div className="text-xs text-gray-600 dark:text-gray-400">Repositories</div>
                  </div>
                  <div>
                    <div className="text-2xl font-bold text-cyan-600 dark:text-cyan-400">
                      {topLanguages.length > 0 ? Math.round(repositories.length / topLanguages.length) : 0}
                    </div>
                    <div className="text-xs text-gray-600 dark:text-gray-400">Avg per Lang</div>
                  </div>
                </div>
              </div>
            </div>
          </CardContent>
        </Card>

        {/* Top Starred Repositories */}
        <Card>
          <CardHeader>
            <CardTitle>Most Starred Repositories</CardTitle>
            <CardDescription>Your repositories with the most stars</CardDescription>
          </CardHeader>
          <CardContent>
            <div className="space-y-3">
              {topStarredRepos.map((repo, index) => (
                <div key={repo.id} className="flex items-center justify-between">
                  <div className="flex-1">
                    <div className="font-medium">{repo.name}</div>
                    {repo.language && (
                      <Badge variant="outline" className="text-xs mt-1">{repo.language}</Badge>
                    )}
                  </div>
                  <div className="flex items-center space-x-1">
                    <Star className="h-4 w-4 text-yellow-500" />
                    <span className="font-bold">{repo.stargazers_count}</span>
                  </div>
                </div>
              ))}
            </div>
          </CardContent>
        </Card>

        {/* Most Forked Repositories */}
        <Card>
          <CardHeader>
            <CardTitle>Most Forked Repositories</CardTitle>
            <CardDescription>Your repositories with the most forks</CardDescription>
          </CardHeader>
          <CardContent>
            <div className="space-y-3">
              {topForkedRepos.map((repo) => (
                <div key={repo.id} className="flex items-center justify-between">
                  <div className="flex-1">
                    <div className="font-medium">{repo.name}</div>
                    {repo.language && (
                      <Badge variant="outline" className="text-xs mt-1">{repo.language}</Badge>
                    )}
                  </div>
                  <div className="flex items-center space-x-1">
                    <GitFork className="h-4 w-4 text-blue-500" />
                    <span className="font-bold">{repo.forks_count}</span>
                  </div>
                </div>
              ))}
            </div>
          </CardContent>
        </Card>

        {/* Recent Repositories */}
        <Card>
          <CardHeader>
            <CardTitle>Recently Created</CardTitle>
            <CardDescription>Your newest repositories</CardDescription>
          </CardHeader>
          <CardContent>
            <div className="space-y-3">
              {recentRepos.map((repo) => (
                <div key={repo.id} className="flex items-center justify-between">
                  <div className="flex-1">
                    <div className="font-medium">{repo.name}</div>
                    {repo.language && (
                      <Badge variant="outline" className="text-xs mt-1">{repo.language}</Badge>
                    )}
                  </div>
                  <div className="flex items-center space-x-1 text-sm text-muted-foreground">
                    <Calendar className="h-3 w-3" />
                    <span>{new Date(repo.created_at).toLocaleDateString()}</span>
                  </div>
                </div>
              ))}
            </div>
          </CardContent>
        </Card>
      </div>
    </div>
  )
}
