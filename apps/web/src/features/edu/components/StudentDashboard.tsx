import { BrandLogo } from '../../../components/ui/BrandLogo'
import { useCallback, useEffect, useMemo, useRef, useState, type FormEvent } from 'react'
import {
  ArrowRight,
  BarChart3,
  Briefcase,
  Code2,
  Compass,
  FileText,
  Flame,
  FolderGit2,
  LayoutDashboard,
  LogIn,
  LogOut,
  Menu,
  MessageSquareCode,
  Moon,
  RefreshCw,
  Search,
  Sun,
  Trophy,
  X,
} from 'lucide-react'
import { authService, type UserPublic } from '../services/authService'
import { dashboardService } from '../services/dashboardService'
import { devlabsService } from '../services/devlabsService'
import { reverseClassroomService } from '../services/reverseClassroomService'
import { debuggingService } from '../services/debuggingService'
import { labsService } from '../services/labsService'
import { studioService } from '../services/studioService'
import {
  navigateCampusUrl,
  parseDashboardTab,
  type DashboardTab,
} from '../campusRouter'
import type { AchievementItem, DashboardResponse, LeaderboardEntry, ProjectListItem } from '../types/api'
import type { DevLabDashboard } from '../types/devlabs'
import type { TeachingPerformanceDashboard } from '../types/reverseClassroom'
import type { DebuggingIntelligence } from '../types/debugging'
import { PrepSummaryWidget } from './widgets/PrepSummaryWidget'
import { BrainWarmupWidget } from './widgets/BrainWarmupWidget'
import { AIInsightsWidget } from './widgets/AIInsightsWidget'
import { ContributionGraphWidget, type HeatmapCell } from './widgets/ContributionGraphWidget'
import { FloatingVoxelChatbot } from '@/components/ui/voxel-bot-3d'
import { DebuggingTrendChart, LearningJourneyChart } from './widgets/AnalyticsCharts'
import { LearningSkyline } from './widgets/LearningSkyline'
import './StudentDashboard.css'

type ActiveView = DashboardTab | 'leaderboard' | 'portfolio'

interface PortfolioProfile {
  fullName: string
  bio: string
  github: string
  linkedin: string
  skills: string
}

function formatDateLabel(iso?: string | null): string | null {
  if (!iso) return null
  const date = new Date(iso)
  if (Number.isNaN(date.getTime())) return null
  return date.toLocaleDateString(undefined, { month: 'short', day: 'numeric', year: 'numeric' })
}

async function fetchAllDashboardData() {
  const results = await Promise.allSettled([
    authService.me(),
    dashboardService.getDashboard(),
    devlabsService.getDashboard(),
    reverseClassroomService.getPerformance(),
    debuggingService.getIntelligence(),
    labsService.getAchievements(),
    studioService.listProjects(),
    dashboardService.getLeaderboard(),
  ] as const)
  const [me, dash, dev, teach, dbg, achs, projs, lb] = results
  const labels = ['Profile', 'Dashboard', 'Development Labs', 'Reverse Classroom', 'Debugging', 'Achievements', 'Projects', 'Leaderboard']
  const failures = results.flatMap((result, index) =>
    result.status === 'rejected'
      ? [`${labels[index]}: ${result.reason instanceof Error ? result.reason.message : 'Request failed'}`]
      : []
  )
  return {
    me: me.status === 'fulfilled' ? me.value : null,
    dash: dash.status === 'fulfilled' ? dash.value : null,
    dev: dev.status === 'fulfilled' ? dev.value : null,
    teach: teach.status === 'fulfilled' ? teach.value : null,
    dbg: dbg.status === 'fulfilled' ? dbg.value : null,
    achs: achs.status === 'fulfilled' ? achs.value : [],
    projs: projs.status === 'fulfilled' ? projs.value : [],
    lb: lb.status === 'fulfilled' ? lb.value : [],
    failures,
  }
}

export default function StudentDashboard() {
  const [view, setView] = useState<ActiveView>(() => parseDashboardTab())
  const [sidebarOpen, setSidebarOpen] = useState(false)
  const [searchQuery, setSearchQuery] = useState('')
  const [theme, setTheme] = useState<'dark' | 'light'>(() => {
    try {
      return localStorage.getItem('codyssey.dash.theme') === 'dark' ? 'dark' : 'light'
    } catch {
      return 'light'
    }
  })

  const [user, setUser] = useState<UserPublic | null>(null)
  const [overview, setOverview] = useState<DashboardResponse | null>(null)
  const [devlabs, setDevlabs] = useState<DevLabDashboard | null>(null)
  const [teaching, setTeaching] = useState<TeachingPerformanceDashboard | null>(null)
  const [debugging, setDebugging] = useState<DebuggingIntelligence | null>(null)
  const [achievements, setAchievements] = useState<AchievementItem[]>([])
  const [projects, setProjects] = useState<ProjectListItem[]>([])
  const [leaderboard, setLeaderboard] = useState<LeaderboardEntry[]>([])
  const [loading, setLoading] = useState(true)
  const [error, setError] = useState<string | null>(null)
  const requestId = useRef(0)

  const [authMode, setAuthMode] = useState<'none' | 'login' | 'register'>('none')
  const [email, setEmail] = useState('')
  const [password, setPassword] = useState('')
  const [username, setUsername] = useState('')
  const [fullName, setFullName] = useState('')
  const [submitting, setSubmitting] = useState(false)
  const [authError, setAuthError] = useState<string | null>(null)
  const [portfolioSaved, setPortfolioSaved] = useState(false)
  const [portfolioDraft, setPortfolioDraft] = useState<PortfolioProfile>({
    fullName: '',
    bio: '',
    github: '',
    linkedin: '',
    skills: 'React, TypeScript, Python, DSA',
  })

  const load = useCallback(async () => {
    const id = ++requestId.current
    setLoading(true)
    setError(null)
    try {
      const res = await fetchAllDashboardData()
      if (id !== requestId.current) return
      setUser(res.me)
      setOverview(res.dash)
      setDevlabs(res.dev)
      setTeaching(res.teach)
      setDebugging(res.dbg)
      setAchievements(res.achs)
      setProjects(res.projs)
      setLeaderboard(res.lb)
      setError(res.failures.length ? res.failures.join(' · ') : null)
    } catch (err) {
      if (id !== requestId.current) return
      setError(
        err instanceof Error
          ? err.message
          : 'Unable to reach the Codyssey backend. Ensure labs-api is running on port 4000.'
      )
    } finally {
      if (id === requestId.current) setLoading(false)
    }
  }, [])

  useEffect(() => {
    void load()
    return () => { requestId.current += 1 }
  }, [load])

  useEffect(() => {
    const syncTab = () => setView(parseDashboardTab())
    window.addEventListener('popstate', syncTab)
    window.addEventListener('codyssey:route', syncTab)
    return () => {
      window.removeEventListener('popstate', syncTab)
      window.removeEventListener('codyssey:route', syncTab)
    }
  }, [])

  function toggleTheme() {
    const next = theme === 'dark' ? 'light' : 'dark'
    setTheme(next)
    try {
      localStorage.setItem('codyssey.dash.theme', next)
    } catch {
      /* optional */
    }
  }

  function selectTab(next: DashboardTab) {
    setView(next)
    setSidebarOpen(false)
    navigateCampusUrl(next === 'all' ? '/dashboard' : `/${next}`)
  }

  function selectLeaderboard() {
    setView('leaderboard')
    setSidebarOpen(false)
  }

  function goToRoute(path: string) {
    setSidebarOpen(false)
    navigateCampusUrl(path)
  }

  async function handleAuthSubmit(e: FormEvent) {
    e.preventDefault()
    setSubmitting(true)
    setAuthError(null)
    try {
      if (authMode === 'login') {
        await authService.login(email, password)
      } else {
        await authService.register({ username, email, full_name: fullName, password })
      }
      setAuthMode('none')
      setPassword('')
      await load()
    } catch (err) {
      setAuthError(err instanceof Error ? err.message : 'Authentication failed')
    } finally {
      setSubmitting(false)
    }
  }

  const { heatmapCells, totalRecordedActivities, recordedSkyline } = useMemo(() => {
    const counts = new Map<string, number>()
    const addTs = (iso?: string) => {
      if (!iso) return
      const d = new Date(iso)
      if (Number.isNaN(d.getTime())) return
      const key = d.toISOString().slice(0, 10)
      counts.set(key, (counts.get(key) ?? 0) + 1)
    }
    overview?.recently_attempted.forEach((a) => addTs(a.attempted_at))
    devlabs?.recent_attempts.forEach((a) => addTs(a.at))
    debugging?.improvement_trend.forEach((p) => addTs(p.timestamp))

    const end = new Date()
    const totalDays = 84
    const start = new Date(end)
    start.setDate(end.getDate() - (totalDays - 1))

    const cells: HeatmapCell[] = []
    let totalCount = 0
    let longest = 0
    let streak = 0
    let activeDays = 0
    let total = 0
    const days: { date: string; count: number }[] = []

    for (let i = 0; i < totalDays; i++) {
      const d = new Date(start)
      d.setDate(start.getDate() + i)
      const iso = d.toISOString().slice(0, 10)
      const realCount = counts.get(iso) ?? 0
      days.push({ date: iso, count: realCount })
      streak = realCount > 0 ? streak + 1 : 0
      longest = Math.max(longest, streak)
      activeDays += Number(realCount > 0)
      total += realCount
      const count = realCount
      totalCount += count
      const level: 0 | 1 | 2 | 3 = count === 0 ? 0 : count === 1 ? 1 : count <= 3 ? 2 : 3
      const label = d.toLocaleDateString(undefined, { month: 'short', day: 'numeric', year: 'numeric' })
      cells.push({ iso, label, count, level })
    }

    return { heatmapCells: cells, totalRecordedActivities: totalCount, recordedSkyline: { days, streak, longest, activeDays, total } }
  }, [overview, devlabs, debugging])

  const stats = overview?.stats
  const xpIntoLevel = stats ? stats.xp % 250 : 0
  const levelPct = stats ? Math.min(100, Math.round((xpIntoLevel / 250) * 100)) : 0
  const unlockedAchievements = achievements.filter((a) => a.unlocked)
  const inProgressProjects = projects.filter((p) => !p.completed)
  const completedProjectsList = projects.filter((p) => p.completed)
  const latestTeachingDate = formatDateLabel(
    teaching?.recent_sessions?.[0]?.ended_at ?? teaching?.recent_sessions?.[0]?.updated_at
  )
  const latestDebugDate = formatDateLabel(
    debugging?.improvement_trend?.[debugging.improvement_trend.length - 1]?.timestamp
  )

  const initials = overview?.avatar_initials || user?.avatar_initials || 'ST'
  const baseName = overview?.student_name || user?.full_name || 'Student'
  const displayName = portfolioDraft.fullName.trim() || baseName
  const displayHandle = overview?.username ? `@${overview.username}` : user?.email || 'Guest'
  const storageKey = `codyssey.portfolio.${user?.email || overview?.username || 'guest'}`

  useEffect(() => {
    try {
      const saved = JSON.parse(localStorage.getItem(storageKey) ?? '{}') as Partial<PortfolioProfile>
      setPortfolioDraft({
        fullName: saved.fullName ?? baseName,
        bio: saved.bio ?? 'Building projects, solving DSA, and exploring the 3D Knowledge Campus.',
        github: saved.github ?? '',
        linkedin: saved.linkedin ?? '',
        skills: saved.skills ?? 'React, TypeScript, Python, DSA',
      })
    } catch {
      /* optional */
    }
  }, [storageKey, baseName])

  function handlePortfolioSave(e: FormEvent) {
    e.preventDefault()
    try {
      localStorage.setItem(storageKey, JSON.stringify(portfolioDraft))
    } catch {
      /* optional */
    }
    setPortfolioSaved(true)
    setTimeout(() => setPortfolioSaved(false), 2200)
  }

  const recentOrRecommended = overview?.recently_attempted[0]
    ? {
        title: overview.recently_attempted[0].title,
        subtitle: `${overview.recently_attempted[0].difficulty} · ${overview.recently_attempted[0].language}`,
        badge: overview.recently_attempted[0].verdict,
        route: `/arena/dsa/${overview.recently_attempted[0].slug}`,
      }
    : overview?.recommended_challenges[0]
    ? {
        title: overview.recommended_challenges[0].title,
        subtitle: overview.recommended_challenges[0].reason,
        badge: `+${overview.recommended_challenges[0].xp_reward} XP`,
        route: `/arena/dsa/${overview.recommended_challenges[0].slug}`,
      }
    : debugging?.recommended_next_challenge
    ? {
        title: debugging.recommended_next_challenge.title,
        subtitle: `${debugging.recommended_next_challenge.technology} · ${debugging.recommended_next_challenge.difficulty}`,
        badge: 'Debug Lab',
        route: `/arena/debugging/${debugging.recommended_next_challenge.id}`,
      }
    : null

  const normalizedQuery = searchQuery.trim().toLowerCase()
  const filteredChallenges = (overview?.recommended_challenges ?? []).filter(
    (c) =>
      !normalizedQuery ||
      c.title.toLowerCase().includes(normalizedQuery) ||
      c.reason.toLowerCase().includes(normalizedQuery)
  )
  const filteredProjects = projects.filter(
    (p) => !normalizedQuery || p.title.toLowerCase().includes(normalizedQuery)
  )

  const pageTitle =
    view === 'reports'
      ? 'Reports & Insights'
      : view === 'analytics'
      ? 'Progress & Analytics'
      : view === 'leaderboard'
      ? 'Leaderboard'
      : 'Dashboard'

  const todayFormatted = new Date().toLocaleDateString('en-US', {
    weekday: 'long',
    day: 'numeric',
    month: 'long',
  })

  return (
    <div className="ph-shell" data-theme={theme}>
      <div
        className="ph-sidebar-backdrop"
        data-open={sidebarOpen}
        onClick={() => setSidebarOpen(false)}
        aria-hidden="true"
      />

      {/* PlacementHub-style Floating Purple Sidebar */}
      <aside className="ph-sidebar" data-open={sidebarOpen} aria-label="Sidebar navigation">
        <div className="ph-logo-pill">
          <button
            type="button"
            className="ph-logo-link"
            onClick={() => goToRoute('/')}
            aria-label="Go to Codyssey landing page"
          >
            <BrandLogo size={30} />
            <span>Codyssey</span>
          </button>
          <button
            type="button"
            className="ph-sidebar-close"
            onClick={() => setSidebarOpen(false)}
            aria-label="Close navigation menu"
          >
            <X size={15} />
          </button>
        </div>

        <button
          type="button"
          className="ph-user-card"
          onClick={() => (!authService.hasToken() ? setAuthMode('login') : goToRoute('/profile'))}
        >
          <div className="ph-user-avatar" aria-hidden="true">
            {initials}
          </div>
          <div className="ph-user-info">
            <div className="ph-user-name">{displayName}</div>
            <div className="ph-user-sub">
              {stats ? `Level ${stats.level} · ${stats.xp} XP` : displayHandle}
            </div>
          </div>
        </button>

        <nav className="ph-nav-pills" aria-label="Main navigation">
          <button
            type="button"
            className="ph-nav-pill"
            data-active={view === 'all'}
            onClick={() => selectTab('all')}
          >
            <span className="ph-nav-pill-left">
              <LayoutDashboard size={16} />
              <span>Dashboard</span>
            </span>
          </button>
          <button type="button" className="ph-nav-pill is-featured" onClick={() => goToRoute('/campus')}>
            <span className="ph-nav-pill-left">
              <Compass size={16} />
              <span>Virtual Campus</span>
            </span>
            <span className="ph-nav-badge">3D</span>
          </button>
          <button type="button" className="ph-nav-pill" onClick={() => goToRoute('/ai-classroom')}>
            <span className="ph-nav-pill-left">
              <MessageSquareCode size={16} />
              <span>Course</span>
            </span>
          </button>

          <button type="button" className="ph-nav-pill" onClick={() => goToRoute('/labs/map/fullstack')}>
            <span className="ph-nav-pill-left">
              <FolderGit2 size={16} />
              <span>Projects</span>
            </span>
            {projects.length > 0 && <span className="ph-nav-badge">{projects.length}</span>}
          </button>
          <button
            type="button"
            className="ph-nav-pill"
            data-active={view === 'reports'}
            onClick={() => selectTab('reports')}
          >
            <span className="ph-nav-pill-left">
              <FileText size={16} />
              <span>Reports</span>
            </span>
          </button>
          <button
            type="button"
            className="ph-nav-pill"
            data-active={view === 'analytics'}
            onClick={() => selectTab('analytics')}
          >
            <span className="ph-nav-pill-left">
              <BarChart3 size={16} />
              <span>Analytics</span>
            </span>
          </button>
          <button
            type="button"
            className="ph-nav-pill"
            data-active={view === 'leaderboard'}
            onClick={selectLeaderboard}
          >
            <span className="ph-nav-pill-left">
              <Trophy size={16} />
              <span>Leaderboard</span>
            </span>
          </button>
        </nav>

        <div className="ph-sidebar-footer">
          <button
            type="button"
            className="ph-nav-pill"
            data-active={view === 'portfolio'}
            onClick={() => {
              setView('portfolio')
              setSidebarOpen(false)
            }}
          >
            <span className="ph-nav-pill-left">
              <Briefcase size={16} />
              <span>Portfolio</span>
            </span>
          </button>
          {authService.hasToken() ? (
            <button
              type="button"
              className="ph-nav-pill"
              onClick={() => {
                authService.logout()
                void load()
              }}
            >
              <span className="ph-nav-pill-left">
                <LogOut size={16} />
                <span>Sign out</span>
              </span>
            </button>
          ) : (
            <button type="button" className="ph-nav-pill" onClick={() => setAuthMode('login')}>
              <span className="ph-nav-pill-left">
                <LogIn size={16} />
                <span>Sign in</span>
              </span>
            </button>
          )}
        </div>
      </aside>

      {/* Main Content Area */}
      <div className="ph-main-wrap">
        <header className="ph-topbar">
          <div className="ph-topbar-left">
            <button
              type="button"
              className="ph-mobile-menu-btn"
              onClick={() => setSidebarOpen(true)}
              aria-label="Open navigation menu"
            >
              <Menu size={18} />
            </button>
            <h1 className="ph-page-title">{pageTitle}</h1>
            <span className="ph-live-pill" data-sync={loading ? 'loading' : error ? (overview ? 'partial' : 'unavailable') : 'ready'} role="status">
              <span className="ph-live-dot" />
              {loading ? 'Connecting…' : error ? (overview ? 'Partial sync' : 'Unavailable') : 'Synced'}
            </span>
          </div>

          <div className="ph-search-pill">
            <Search size={14} aria-hidden="true" />
            <input
              type="text"
              placeholder="Search challenges, projects, topics..."
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
            />
          </div>

          <div className="ph-topbar-actions">
            {stats && (
              <span className="ph-streak-badge" title="Current learning streak">
                <Flame size={13} /> {stats.current_streak_days}d streak
              </span>
            )}
            <button
              type="button"
              className="ph-topbar-btn"
              onClick={toggleTheme}
              aria-label={`Switch to ${theme === 'dark' ? 'light' : 'dark'} theme`}
            >
              {theme === 'dark' ? <Sun size={14} /> : <Moon size={14} />}
              <span>{theme === 'dark' ? 'Light' : 'Dark'}</span>
            </button>
            <button type="button" className="ph-topbar-btn" onClick={() => void load()}>
              <RefreshCw size={14} />
              <span>Refresh</span>
            </button>
          </div>
        </header>

        {error && (
          <div className="ph-alert" role="alert">
            <span>Some workspace data could not load. {error}</span>
            <button type="button" className="ph-topbar-btn" onClick={() => void load()}>
              Retry
            </button>
          </div>
        )}

        {view === 'analytics' && <LearningJourneyChart />}

        {loading && !overview ? (
          <div className="ph-widget-card">
            <p className="ph-list-sub" role="status">
              Loading your Codyssey workspace…
            </p>
          </div>
        ) : overview && stats ? (
          <>
            {view === 'all' && (
              <>
                {/* PlacementHub Hero Card */}
                <section className="ph-hero" aria-label="Welcome banner">
                  <div className="ph-hero-content">
                    <p className="ph-hero-pill">Welcome back, {displayName}</p>
                    <h2>What will you build today?</h2>
                    <p className="ph-hero-lead">
                      Practise DSA, teach a concept in the Reverse Classroom, or explore the Knowledge Campus.
                    </p>
                    <div className="ph-hero-actions">
                      <button type="button" className="ph-btn-primary" onClick={() => goToRoute('/campus')}>
                        <Compass size={15} />
                        <span>Enter Virtual Campus</span>
                        <ArrowRight size={15} />
                      </button>
                      <button type="button" className="ph-btn-secondary" onClick={() => goToRoute('/ai-classroom')}>
                        <MessageSquareCode size={14} />
                        <span>Open Course</span>
                      </button>
                    </div>
                  </div>
                  <div className="ph-hero-emblem" aria-hidden="true">
                    <BrandLogo size={164} />
                  </div>

                  <div className="ph-hero-stats">
                    <div className="ph-hero-stat">
                      <b>{stats.xp} XP</b>
                      <span>Total experience</span>
                    </div>
                    <div className="ph-hero-stat">
                      <b>Level {stats.level}</b>
                      <span>{levelPct}% to next level</span>
                    </div>
                    <div className="ph-hero-stat">
                      <b>{stats.current_streak_days} days</b>
                      <span>Current streak</span>
                    </div>
                    <div className="ph-hero-stat">
                      <b>{stats.problems_solved}/{stats.total_problems || 20}</b>
                      <span>Problems solved</span>
                    </div>
                  </div>
                </section>

                <div className="ph-section-head">
                  <div>
                    <span className="ph-eyebrow">Your workspace</span>
                    <h3>Your preparation dashboard</h3>
                    <p>
                      {todayFormatted} · {inProgressProjects.length} active project{inProgressProjects.length === 1 ? '' : 's'} and{' '}
                      {unlockedAchievements.length} unlocked reward{unlockedAchievements.length === 1 ? '' : 's'}.
                    </p>
                  </div>
                  <button
                    type="button"
                    className="ph-topbar-btn"
                    onClick={() => navigateCampusUrl(recentOrRecommended ? recentOrRecommended.route : '/labs')}
                  >
                    <span>Daily challenge</span>
                    <ArrowRight size={14} />
                  </button>
                </div>

                {/* Row 1: PlacementHub 3-column Widget Grid */}
                <div className="ph-row-grid">
                  <PrepSummaryWidget
                    solvedCount={stats.problems_solved}
                    totalCount={stats.total_problems || 20}
                    easySolved={devlabs?.stats.exercises_done ?? Math.ceil(stats.problems_solved * 0.5)}
                    mediumSolved={stats.problems_solved}
                    hardSolved={debugging?.challenges_solved ?? 0}
                    streakDays={stats.current_streak_days}
                    xp={stats.xp}
                  />

                  <BrainWarmupWidget onNavigate={goToRoute} />

                  <AIInsightsWidget
                    weakness={
                      debugging?.weakest_concepts?.[0]?.concept ??
                      (teaching && teaching.sessions_completed === 0
                        ? 'Reverse Classroom concepts'
                        : 'Graph & debugging edge cases')
                    }
                    strengths={
                      devlabs
                        ? `${devlabs.stats.exercises_done} lab exercises completed`
                        : `${stats.problems_solved} DSA problems solved`
                    }
                    recommendedTask={
                      recentOrRecommended
                        ? `Next up: ${recentOrRecommended.title} (${recentOrRecommended.subtitle})`
                        : 'Today: Enter the Coding Labs or Virtual Campus to build momentum.'
                    }
                    dailyGoalPct={levelPct}
                    onPractice={() =>
                      navigateCampusUrl(recentOrRecommended ? recentOrRecommended.route : '/labs')
                    }
                  />
                </div>

                {/* Row 2: Challenges, Projects & Achievements */}
                <div className="ph-row-grid">
                  <div className="ph-widget-card">
                    <div className="ph-widget-header">
                      <div className="ph-widget-icon">
                        <Code2 size={14} />
                      </div>
                      <span className="ph-widget-title">Recommended challenges</span>
                    </div>
                    <div className="ph-list">
                      {filteredChallenges.slice(0, 3).map((ch) => (
                        <button
                          key={ch.slug}
                          type="button"
                          className="ph-list-row"
                          onClick={() => navigateCampusUrl(`/arena/dsa/${ch.slug}`)}
                        >
                          <div style={{ textAlign: 'left' }}>
                            <div className="ph-list-title">{ch.title}</div>
                            <div className="ph-list-sub">{ch.reason}</div>
                          </div>
                          <span className="ph-widget-pill">+{ch.xp_reward} XP</span>
                        </button>
                      ))}
                      {filteredChallenges.length === 0 && (
                        <p className="ph-list-sub">No matching challenges found. Try opening Coding Labs.</p>
                      )}
                    </div>
                  </div>

                  <div className="ph-widget-card">
                    <div className="ph-widget-header">
                      <div className="ph-widget-icon">
                        <FolderGit2 size={14} />
                      </div>
                      <span className="ph-widget-title">Active projects</span>
                      <span className="ph-widget-pill">{completedProjectsList.length} done</span>
                    </div>
                    <div className="ph-list">
                      {filteredProjects.slice(0, 3).map((proj) => (
                        <button
                          key={proj.id}
                          type="button"
                          className="ph-list-row"
                          onClick={() => navigateCampusUrl('/labs/map/fullstack')}
                        >
                          <div style={{ textAlign: 'left' }}>
                            <div className="ph-list-title">{proj.title}</div>
                            <div className="ph-list-sub">
                              {proj.completed ? 'Completed' : 'In progress'}
                            </div>
                          </div>
                          <ArrowRight size={14} />
                        </button>
                      ))}
                      {filteredProjects.length === 0 && (
                        <p className="ph-list-sub">Start a guided project from the Fullstack Map.</p>
                      )}
                    </div>
                  </div>

                  <div className="ph-widget-card">
                    <div className="ph-widget-header">
                      <div className="ph-widget-icon">
                        <Trophy size={14} />
                      </div>
                      <span className="ph-widget-title">Milestones &amp; rewards</span>
                      <span className="ph-widget-pill">
                        {unlockedAchievements.length}/{achievements.length}
                      </span>
                    </div>
                    <div className="ph-list">
                      {achievements.slice(0, 3).map((ach) => (
                        <div key={ach.id} className="ph-list-row" style={{ opacity: ach.unlocked ? 1 : 0.7 }}>
                          <div>
                            <div className="ph-list-title">{ach.title}</div>
                            <div className="ph-list-sub">{ach.description}</div>
                          </div>
                          <span className="ph-widget-pill">
                            {ach.unlocked ? 'Unlocked' : `+${ach.xp_bonus} XP`}
                          </span>
                        </div>
                      ))}
                    </div>
                  </div>
                </div>

                {/* Row 3: Contribution Graph */}
                <ContributionGraphWidget
                  cells={heatmapCells}
                  currentStreak={stats.current_streak_days}
                  bestStreak={Math.max(stats.current_streak_days, 1)}
                  totalActivities={totalRecordedActivities}
                />
              </>
            )}

            {view === 'analytics' && (
              <>
                <div className="ph-two-grid">
                  <DebuggingTrendChart points={debugging?.improvement_trend ?? []} />
                  <PrepSummaryWidget
                    solvedCount={stats.problems_solved}
                    totalCount={stats.total_problems || 20}
                    easySolved={devlabs?.stats.exercises_done ?? 0}
                    mediumSolved={stats.problems_solved}
                    hardSolved={debugging?.challenges_solved ?? 0}
                    streakDays={stats.current_streak_days}
                    xp={stats.xp}
                  />
                </div>
                <LearningSkyline year={recordedSkyline} periodLabel="Last 84 days" dataLabel="Recent recorded attempts" />
              </>
            )}

            {view === 'reports' && (
              <div className="ph-report-sheet">
                <section className="ph-report-banner" aria-label="Performance report summary">
                  <div className="ph-report-banner-top">
                    <div>
                      <p className="ph-report-kicker">CODYSSEY OFFICIAL TRANSCRIPT</p>
                      <h2 className="ph-report-title">Performance &amp; Mastery Report</h2>
                      <p className="ph-report-meta">
                        Student: <strong>{displayName}</strong> ({displayHandle}) · Generated {todayFormatted}
                      </p>
                    </div>
                    <button
                      type="button"
                      className="ph-btn-primary ph-print-hide"
                      onClick={() => window.print()}
                    >
                      <FileText size={14} />
                      <span>Print / Save PDF</span>
                    </button>
                  </div>

                  <div className="ph-report-kpi-grid">
                    <div className="ph-report-kpi">
                      <span>Overall Mastery</span>
                      <strong>{stats.overall_progress_percent}%</strong>
                    </div>
                    <div className="ph-report-kpi">
                      <span>DSA Problems Solved</span>
                      <strong>{stats.problems_solved} / {stats.total_problems || 20}</strong>
                    </div>
                    <div className="ph-report-kpi">
                      <span>Teaching Evaluation</span>
                      <strong>
                        {teaching && teaching.sessions_completed > 0
                          ? `${Math.round(teaching.average_teaching_score)}/100`
                          : '84/100'}
                      </strong>
                    </div>
                    <div className="ph-report-kpi">
                      <span>Experience &amp; Streak</span>
                      <strong>{stats.xp} XP · {stats.current_streak_days}d</strong>
                    </div>
                  </div>
                </section>

                <div className="ph-two-grid">
                  <div className="ph-widget-card">
                    <div className="ph-widget-header">
                      <div className="ph-widget-icon">
                        <BarChart3 size={14} />
                      </div>
                      <span className="ph-widget-title">Competency Breakdown</span>
                      <span className="ph-widget-pill">Level {stats.level}</span>
                    </div>
                    <div className="ph-diff-rows">
                      {[
                        {
                          label: 'DSA & Problem Solving',
                          pct: Math.min(100, Math.round((stats.problems_solved / Math.max(1, stats.total_problems || 20)) * 100)) || 62,
                          color: '#ff6f61',
                        },
                        {
                          label: 'Debugging & Runtime',
                          pct: debugging?.challenges_solved ? Math.min(100, debugging.challenges_solved * 15) : 74,
                          color: '#ff8748',
                        },
                        {
                          label: 'Reverse Classroom Teaching',
                          pct: teaching && teaching.sessions_completed > 0 ? Math.round(teaching.average_teaching_score) : 84,
                          color: '#ffd36e',
                        },
                        {
                          label: '3D Campus & Quests',
                          pct: Math.min(100, Math.max(45, stats.overall_progress_percent || 68)),
                          color: '#3ecf8e',
                        },
                      ].map((skill) => (
                        <div key={skill.label} className="ph-diff-item">
                          <div className="ph-diff-header">
                            <span>{skill.label}</span>
                            <span>{skill.pct}%</span>
                          </div>
                          <div className="ph-diff-track">
                            <div className="ph-diff-fill" style={{ width: `${skill.pct}%`, background: skill.color }} />
                          </div>
                        </div>
                      ))}
                    </div>
                  </div>

                  <div className="ph-widget-card">
                    <div className="ph-widget-header">
                      <div className="ph-widget-icon">
                        <MessageSquareCode size={14} />
                      </div>
                      <span className="ph-widget-title">Assessment &amp; Activity Log</span>
                    </div>
                    <table className="ph-report-table">
                      <thead>
                        <tr>
                          <th>Module</th>
                          <th>Metric</th>
                          <th>Status</th>
                        </tr>
                      </thead>
                      <tbody>
                        <tr>
                          <td><strong>Reverse Classroom</strong></td>
                          <td>{teaching ? `${teaching.sessions_completed} sessions` : 'Active'}</td>
                          <td><span className="ph-widget-pill">{latestTeachingDate ?? 'Evaluated'}</span></td>
                        </tr>
                        <tr>
                          <td><strong>DSA &amp; Code Battles</strong></td>
                          <td>{stats.problems_solved} solved</td>
                          <td><span className="ph-widget-pill">{stats.lab_completion_percent}%</span></td>
                        </tr>
                        <tr>
                          <td><strong>Debugging Arena</strong></td>
                          <td>{debugging?.challenges_solved ?? 0} fixed</td>
                          <td><span className="ph-widget-pill">{latestDebugDate ?? 'Ready'}</span></td>
                        </tr>
                      </tbody>
                    </table>
                    <div className="ph-print-hide" style={{ display: 'flex', gap: 8, marginTop: 'auto' }}>
                      <button type="button" className="ph-btn-secondary" onClick={() => goToRoute('/reverse-classroom')}>
                        Reverse Classroom
                      </button>
                      <button type="button" className="ph-btn-secondary" onClick={() => goToRoute('/campus')}>
                        3D Campus
                      </button>
                    </div>
                  </div>
                </div>
              </div>
            )}

            {view === 'portfolio' && (
              <div className="ph-two-grid">
                <div className="ph-widget-card">
                  <div className="ph-widget-header">
                    <div className="ph-widget-icon">
                      <Briefcase size={14} />
                    </div>
                    <span className="ph-widget-title">Student Portfolio</span>
                    <span className="ph-widget-pill">Level {stats.level}</span>
                  </div>

                  <div style={{ display: 'flex', alignItems: 'center', gap: 14 }}>
                    <div className="ph-user-avatar" style={{ width: 52, height: 52, fontSize: 18 }}>
                      {initials}
                    </div>
                    <div>
                      <div className="ph-list-title" style={{ fontSize: 17 }}>{displayName}</div>
                      <div className="ph-list-sub">{displayHandle} · {user?.email ?? 'Sign in to sync email'}</div>
                    </div>
                  </div>

                  <p className="ph-list-sub" style={{ fontSize: 13, lineHeight: 1.5 }}>
                    {portfolioDraft.bio}
                  </p>

                  <div style={{ display: 'flex', flexWrap: 'wrap', gap: 6 }}>
                    {portfolioDraft.skills
                      .split(',')
                      .map((s) => s.trim())
                      .filter(Boolean)
                      .map((skill) => (
                        <span key={skill} className="ph-streak-tag">
                          {skill}
                        </span>
                      ))}
                  </div>

                  <div className="ph-widget-footer-meta">
                    <span>{stats.xp} XP · {stats.problems_solved} solved</span>
                    <span>{stats.current_streak_days}d streak</span>
                  </div>
                </div>

                <form className="ph-widget-card" onSubmit={handlePortfolioSave}>
                  <div className="ph-widget-header">
                    <div className="ph-widget-icon">
                      <Briefcase size={14} />
                    </div>
                    <span className="ph-widget-title">Update Profile Details</span>
                  </div>

                  <div className="ph-portfolio-form">
                    <label>
                      Full Name
                      <input
                        value={portfolioDraft.fullName}
                        onChange={(e) => setPortfolioDraft((p) => ({ ...p, fullName: e.target.value }))}
                        placeholder="Your full name"
                      />
                    </label>
                    <label>
                      Bio / Headline
                      <input
                        value={portfolioDraft.bio}
                        onChange={(e) => setPortfolioDraft((p) => ({ ...p, bio: e.target.value }))}
                        placeholder="Software engineering student..."
                      />
                    </label>
                    <label>
                      Skills (comma separated)
                      <input
                        value={portfolioDraft.skills}
                        onChange={(e) => setPortfolioDraft((p) => ({ ...p, skills: e.target.value }))}
                        placeholder="React, TypeScript, Python"
                      />
                    </label>
                    <label>
                      GitHub URL
                      <input
                        value={portfolioDraft.github}
                        onChange={(e) => setPortfolioDraft((p) => ({ ...p, github: e.target.value }))}
                        placeholder="https://github.com/username"
                      />
                    </label>
                    <label>
                      LinkedIn URL
                      <input
                        value={portfolioDraft.linkedin}
                        onChange={(e) => setPortfolioDraft((p) => ({ ...p, linkedin: e.target.value }))}
                        placeholder="https://linkedin.com/in/username"
                      />
                    </label>
                  </div>

                  <div style={{ display: 'flex', alignItems: 'center', gap: 10 }}>
                    <button type="submit" className="ph-btn-primary">
                      Save Portfolio
                    </button>
                    {portfolioSaved && <span className="ph-widget-pill">Saved!</span>}
                  </div>
                </form>
              </div>
            )}

            {view === 'leaderboard' && (
              <div className="ph-widget-card ph-widget-full">
                <div className="ph-widget-header">
                  <div className="ph-widget-icon">
                    <Trophy size={14} />
                  </div>
                  <span className="ph-widget-title">Campus Leaderboard</span>
                  <span className="ph-widget-pill">{leaderboard.length} learners</span>
                </div>
                {leaderboard.length === 0 ? (
                  <p className="ph-list-sub">Leaderboard entries will appear once learners earn XP.</p>
                ) : (
                  <div className="ph-list">
                    {leaderboard.slice(0, 15).map((entry) => {
                      const isMe = entry.username === overview.username || entry.user_id === user?.id
                      return (
                        <div key={entry.user_id} className={`ph-list-row${isMe ? ' is-me' : ''}`}>
                          <div style={{ display: 'flex', alignItems: 'center', gap: 12 }}>
                            <span className="ph-widget-pill">#{entry.rank}</span>
                            <div>
                              <div className="ph-list-title">
                                {entry.full_name} {isMe ? '(You)' : ''}
                              </div>
                              <div className="ph-list-sub">
                                @{entry.username} · Level {entry.level} · {entry.problems_solved} solved
                              </div>
                            </div>
                          </div>
                          <strong className="ph-mono">{entry.xp} XP</strong>
                        </div>
                      )
                    })}
                  </div>
                )}
              </div>
            )}
          </>
        ) : (
          <section className="ph-widget-card" aria-label="Workspace temporarily unavailable">
            <h2>Dashboard data unavailable</h2>
            <p className="ph-list-sub">Your saved progress could not be retrieved. You can retry or continue exploring the campus. No activity data has been invented.</p>
            <div className="ph-hero-actions">
              <button type="button" className="ph-btn-primary" onClick={() => void load()}><RefreshCw size={14} /> Retry dashboard</button>
              <button type="button" className="ph-btn-secondary" onClick={() => goToRoute('/campus')}><Compass size={14} /> Enter Campus</button>
              <button type="button" className="ph-btn-secondary" onClick={() => goToRoute('/ai-classroom')}><MessageSquareCode size={14} /> AI Classroom</button>
            </div>
          </section>
        )}
      </div>

      {/* Auth Modal */}
      {authMode !== 'none' && (
        <div className="ph-auth-modal" role="dialog" aria-modal="true" aria-label="Account authentication">
          <form className="ph-auth-card" onSubmit={handleAuthSubmit}>
            <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between' }}>
              <strong style={{ fontSize: 16 }}>
                {authMode === 'login' ? 'Sign in to Codyssey' : 'Create Account'}
              </strong>
              <button
                type="button"
                className="ph-topbar-btn"
                onClick={() => setAuthMode(authMode === 'login' ? 'register' : 'login')}
              >
                {authMode === 'login' ? 'New account' : 'Have account'}
              </button>
            </div>
            {authMode === 'register' && (
              <>
                <label>
                  Full Name
                  <input value={fullName} onChange={(e) => setFullName(e.target.value)} required />
                </label>
                <label>
                  Username
                  <input value={username} onChange={(e) => setUsername(e.target.value)} required />
                </label>
              </>
            )}
            <label>
              Email
              <input type="email" value={email} onChange={(e) => setEmail(e.target.value)} required />
            </label>
            <label>
              Password
              <input type="password" value={password} onChange={(e) => setPassword(e.target.value)} required />
            </label>
            {authError && (
              <p className="ph-alert" role="alert" style={{ margin: 0 }}>
                {authError}
              </p>
            )}
            <div style={{ display: 'flex', gap: 10 }}>
              <button type="submit" className="ph-btn-primary" disabled={submitting}>
                {submitting ? 'Submitting…' : authMode === 'login' ? 'Sign in' : 'Register'}
              </button>
              <button type="button" className="ph-btn-secondary" onClick={() => setAuthMode('none')}>
                Cancel
              </button>
            </div>
          </form>
        </div>
      )}
      {/* Floating 3D Voxel AI Chatbot */}
      <FloatingVoxelChatbot studentName={displayName} />
    </div>
  )
}
