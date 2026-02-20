'use client'

import React, { useState, useEffect, useCallback } from 'react'
import { callAIAgent } from '@/lib/aiAgent'
import { Card, CardContent, CardHeader, CardTitle, CardDescription } from '@/components/ui/card'
import { Button } from '@/components/ui/button'
import { Input } from '@/components/ui/input'
import { Textarea } from '@/components/ui/textarea'
import { Badge } from '@/components/ui/badge'
import { Label } from '@/components/ui/label'
import { Separator } from '@/components/ui/separator'
import { Switch } from '@/components/ui/switch'
import { Checkbox } from '@/components/ui/checkbox'
import { ScrollArea } from '@/components/ui/scroll-area'
import { Skeleton } from '@/components/ui/skeleton'
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select'
import {
  FiHome,
  FiClock,
  FiSettings,
  FiZap,
  FiTrendingUp,
  FiHash,
  FiTarget,
  FiEdit3,
  FiCheck,
  FiAlertCircle,
  FiChevronRight,
  FiSend,
  FiRefreshCw,
  FiArrowLeft,
  FiActivity,
  FiX,
  FiSave,
  FiTrash2,
  FiLoader,
  FiBookOpen
} from 'react-icons/fi'
import { HiOutlineFire } from 'react-icons/hi'
import { RiSparklingLine } from 'react-icons/ri'

// ============================================================
// TypeScript Interfaces
// ============================================================

interface TrendSummary {
  insights: string
  hashtags: string[]
  platform_tips: string
}

interface Draft {
  viral_format: string
  hook_line: string
  body_copy: string
  cta: string
  engagement_notes: string
  variation_number: number
}

interface ContentPackage {
  trend_summary: TrendSummary
  drafts: Draft[]
}

interface SavedDraft {
  title: string
  notion_page_id: string
  content_type: string
  status: string
}

interface ContentHistoryItem {
  id: string
  topic: string
  niche: string
  formats: string[]
  platform: string
  date: string
  drafts: Draft[]
  trendSummary: TrendSummary
  notionSynced: boolean
}

interface ContentBrief {
  niche: string
  topic: string
  viral_formats: string[]
  brand_voice: string
  platform: string
}

interface AgentInfo {
  id: string
  name: string
  purpose: string
  type: string
}

// ============================================================
// Constants
// ============================================================

const CONTENT_MANAGER_ID = '6998aaab6efcafc478c4366d'
const NOTION_PUBLISHER_ID = '6998aabe367af243ce716245'

const AGENTS: AgentInfo[] = [
  { id: CONTENT_MANAGER_ID, name: 'Content Generation Manager', purpose: 'Orchestrates research and copywriting', type: 'Manager' },
  { id: NOTION_PUBLISHER_ID, name: 'Notion Publisher Agent', purpose: 'Saves drafts to Notion workspace', type: 'Independent' },
  { id: '6998aa997b29284c7156aee1', name: 'Trend Research Agent', purpose: 'Researches trending fitness topics', type: 'Sub-agent' },
  { id: '6998aa9911c834a827fbb555', name: 'Viral Copywriting Agent', purpose: 'Crafts viral social media copy', type: 'Sub-agent' },
]

const NICHES = ['Strength Training', 'Yoga', 'Weight Loss', 'General Fitness', 'HIIT', 'Bodybuilding', 'Running', 'Nutrition']
const VIRAL_FORMATS = ['Hook Storytelling', 'Myth-Busting', 'Listicle', 'Before/After', 'Relatable Struggles', 'Educational']
const PLATFORMS = ['Instagram', 'TikTok', 'Twitter', 'LinkedIn']

const FORMAT_COLORS: Record<string, string> = {
  'Hook Storytelling': 'bg-orange-100 text-orange-700 border-orange-200',
  'Myth-Busting': 'bg-red-100 text-red-700 border-red-200',
  'Listicle': 'bg-blue-100 text-blue-700 border-blue-200',
  'Before/After': 'bg-green-100 text-green-700 border-green-200',
  'Relatable Struggles': 'bg-purple-100 text-purple-700 border-purple-200',
  'Educational': 'bg-teal-100 text-teal-700 border-teal-200',
}

const SAMPLE_CONTENT: ContentPackage = {
  trend_summary: {
    insights: "Progressive overload myths are dominating fitness conversations this week. Content debunking common misconceptions is seeing 3x higher engagement rates, especially on Instagram Reels. The fitness community is hungry for science-backed information that challenges bro-science narratives.",
    hashtags: ['#FitnessMyths', '#ProgressiveOverload', '#GymTok', '#StrengthTraining', '#FitFacts', '#TrainSmart', '#MuscleBuilding', '#WorkoutTips'],
    platform_tips: "Use carousel posts for myth-busting content on Instagram -- they get 1.4x more reach than single images. Open with a bold, controversial hook. Keep text overlay minimal and use high contrast colors. Add a swipe CTA on the first slide."
  },
  drafts: [
    {
      viral_format: 'Myth-Busting',
      hook_line: 'You DON\'T need to add weight every single session to build muscle.',
      body_copy: 'Progressive overload isn\'t just about adding plates to the bar.\n\nHere are 5 ways to progressively overload WITHOUT touching the weight:\n\n1. Increase time under tension (slower reps)\n2. Add more sets\n3. Reduce rest periods\n4. Improve range of motion\n5. Better mind-muscle connection\n\nThe gym bros who told you to "just add 5 lbs every week" forgot to mention that linear progression has an expiration date.',
      cta: 'Save this for your next plateau. Tag someone who needs to hear this.',
      engagement_notes: 'Myth-busting posts with numbered lists perform exceptionally well. The controversial hook drives comments and shares.',
      variation_number: 1
    },
    {
      viral_format: 'Hook Storytelling',
      hook_line: 'I spent 2 years adding weight every session. Here\'s what happened to my joints.',
      body_copy: 'When I started lifting, everyone said the same thing:\n"Just add 5 lbs every week."\n\nSo I did. Religiously.\n\nMonth 1-6: Incredible gains\nMonth 7-12: Slower progress, minor aches\nMonth 13-18: Constant joint pain\nMonth 19-24: Forced to take 3 months off\n\nWhat nobody told me? Your muscles adapt faster than your tendons and ligaments.\n\nThe smartest lifters I know now focus on QUALITY overload:\n- Perfect form first\n- Volume manipulation\n- Strategic deloads\n\nDon\'t learn this the hard way like I did.',
      cta: 'Double tap if you\'ve learned this lesson. Share your experience below.',
      engagement_notes: 'Personal story format with timeline creates emotional connection. The vulnerability angle drives high engagement and saves.',
      variation_number: 2
    },
    {
      viral_format: 'Educational',
      hook_line: 'The science of progressive overload in 60 seconds',
      body_copy: 'Progressive overload = gradually increasing the demands on your muscles.\n\nBut most people only think of ONE type:\n\nMechanical Tension (adding weight)\n\nThere are actually 3 mechanisms of muscle growth:\n\n1. Mechanical Tension -- heaviest loads, compound movements\n2. Metabolic Stress -- pump training, higher reps, shorter rest\n3. Muscle Damage -- eccentric emphasis, new movements\n\nA complete program cycles through ALL three.\n\nThis is why periodization exists. This is why you don\'t just "add weight."',
      cta: 'Follow for more science-backed training tips. Save this for your next program design.',
      engagement_notes: 'Educational content with clear structure works great as a carousel. Number the slides for easy following.',
      variation_number: 3
    }
  ]
}

const SAMPLE_HISTORY: ContentHistoryItem[] = [
  {
    id: 'sample-1',
    topic: 'Progressive overload myths',
    niche: 'Strength Training',
    formats: ['Myth-Busting', 'Hook Storytelling', 'Educational'],
    platform: 'Instagram',
    date: '2025-01-15',
    drafts: SAMPLE_CONTENT.drafts,
    trendSummary: SAMPLE_CONTENT.trend_summary,
    notionSynced: true
  },
  {
    id: 'sample-2',
    topic: 'Morning yoga routine benefits',
    niche: 'Yoga',
    formats: ['Listicle', 'Before/After'],
    platform: 'TikTok',
    date: '2025-01-14',
    drafts: [],
    trendSummary: { insights: '', hashtags: [], platform_tips: '' },
    notionSynced: false
  }
]

// ============================================================
// Helper: Parse Agent Response
// ============================================================

function parseAgentResponse(result: any): any {
  try {
    const raw = result?.response?.result
    if (!raw) return null

    if (typeof raw === 'string') {
      try {
        return JSON.parse(raw)
      } catch {
        const jsonMatch = raw.match(/```(?:json)?\s*([\s\S]*?)```/)
        if (jsonMatch) {
          return JSON.parse(jsonMatch[1].trim())
        }
        return { text: raw }
      }
    }

    if (typeof raw === 'object') return raw

    return null
  } catch (e) {
    console.error('Failed to parse agent response:', e)
    return null
  }
}

// ============================================================
// Helper: Render Markdown
// ============================================================

function formatInline(text: string) {
  const parts = text.split(/\*\*(.*?)\*\*/g)
  if (parts.length === 1) return text
  return parts.map((part, i) =>
    i % 2 === 1 ? (
      <strong key={i} className="font-semibold">
        {part}
      </strong>
    ) : (
      part
    )
  )
}

function renderMarkdown(text: string) {
  if (!text) return null
  return (
    <div className="space-y-2">
      {text.split('\n').map((line, i) => {
        if (line.startsWith('### '))
          return <h4 key={i} className="font-semibold text-sm mt-3 mb-1">{line.slice(4)}</h4>
        if (line.startsWith('## '))
          return <h3 key={i} className="font-semibold text-base mt-3 mb-1">{line.slice(3)}</h3>
        if (line.startsWith('# '))
          return <h2 key={i} className="font-bold text-lg mt-4 mb-2">{line.slice(2)}</h2>
        if (line.startsWith('- ') || line.startsWith('* '))
          return <li key={i} className="ml-4 list-disc text-sm">{formatInline(line.slice(2))}</li>
        if (/^\d+\.\s/.test(line))
          return <li key={i} className="ml-4 list-decimal text-sm">{formatInline(line.replace(/^\d+\.\s/, ''))}</li>
        if (!line.trim()) return <div key={i} className="h-1" />
        return <p key={i} className="text-sm">{formatInline(line)}</p>
      })}
    </div>
  )
}

// ============================================================
// Helper: Generate ID
// ============================================================

function generateId(): string {
  return Date.now().toString(36) + Math.random().toString(36).slice(2, 9)
}

// ============================================================
// ErrorBoundary
// ============================================================

class PageErrorBoundary extends React.Component<
  { children: React.ReactNode },
  { hasError: boolean; error: string }
> {
  constructor(props: { children: React.ReactNode }) {
    super(props)
    this.state = { hasError: false, error: '' }
  }
  static getDerivedStateFromError(error: Error) {
    return { hasError: true, error: error.message }
  }
  render() {
    if (this.state.hasError) {
      return (
        <div className="min-h-screen flex items-center justify-center bg-background text-foreground">
          <div className="text-center p-8 max-w-md">
            <h2 className="text-xl font-semibold mb-2">Something went wrong</h2>
            <p className="text-muted-foreground mb-4 text-sm">{this.state.error}</p>
            <button
              onClick={() => this.setState({ hasError: false, error: '' })}
              className="px-4 py-2 bg-primary text-primary-foreground rounded-md text-sm"
            >
              Try again
            </button>
          </div>
        </div>
      )
    }
    return this.props.children
  }
}

// ============================================================
// Sub-Components
// ============================================================

function SidebarNav({
  currentScreen,
  onNavigate,
  activeAgentId,
}: {
  currentScreen: string
  onNavigate: (screen: string) => void
  activeAgentId: string | null
}) {
  const navItems = [
    { id: 'dashboard', label: 'Dashboard', icon: FiHome },
    { id: 'history', label: 'Content History', icon: FiClock },
    { id: 'settings', label: 'Settings', icon: FiSettings },
  ]

  return (
    <div className="w-64 min-h-screen border-r border-border bg-card/50 backdrop-blur-xl flex flex-col flex-shrink-0">
      <div className="p-6 border-b border-border">
        <div className="flex items-center gap-3">
          <div className="w-10 h-10 rounded-xl bg-gradient-to-br from-orange-400 to-red-500 flex items-center justify-center shadow-lg shadow-orange-500/20">
            <HiOutlineFire className="w-6 h-6 text-white" />
          </div>
          <div>
            <h1 className="font-semibold text-lg tracking-tight text-foreground">FitContent AI</h1>
            <p className="text-xs text-muted-foreground">Fitness content engine</p>
          </div>
        </div>
      </div>
      <nav className="flex-1 p-4 space-y-1">
        {navItems.map((item) => {
          const Icon = item.icon
          const isActive = currentScreen === item.id
          return (
            <button
              key={item.id}
              onClick={() => onNavigate(item.id)}
              className={`w-full flex items-center gap-3 px-4 py-3 rounded-xl text-sm font-medium transition-all duration-200 ${isActive ? 'bg-primary text-primary-foreground shadow-md shadow-primary/20' : 'text-muted-foreground hover:text-foreground hover:bg-secondary'}`}
            >
              <Icon className="w-4 h-4" />
              {item.label}
            </button>
          )
        })}
      </nav>
      <div className="p-4 border-t border-border">
        <p className="text-xs font-medium text-muted-foreground uppercase tracking-wider px-1 mb-2">AI Agents</p>
        {AGENTS.map((agent) => (
          <div
            key={agent.id}
            className={`flex items-center gap-2 px-2 py-1.5 rounded-lg text-xs transition-all duration-200 ${activeAgentId === agent.id ? 'bg-primary/10 text-primary' : 'text-muted-foreground'}`}
          >
            <div className={`w-1.5 h-1.5 rounded-full flex-shrink-0 ${activeAgentId === agent.id ? 'bg-primary animate-pulse' : 'bg-muted-foreground/40'}`} />
            <span className="truncate">{agent.name}</span>
          </div>
        ))}
      </div>
    </div>
  )
}

function FormatChip({
  label,
  selected,
  onClick,
}: {
  label: string
  selected: boolean
  onClick: () => void
}) {
  return (
    <button
      onClick={onClick}
      className={`px-3 py-1.5 rounded-lg text-sm font-medium transition-all duration-200 border ${selected ? 'bg-primary text-primary-foreground border-primary shadow-sm shadow-primary/20' : 'bg-secondary text-secondary-foreground border-border hover:border-primary/40'}`}
    >
      {label}
    </button>
  )
}

function PlatformChip({
  label,
  selected,
  onClick,
}: {
  label: string
  selected: boolean
  onClick: () => void
}) {
  return (
    <button
      onClick={onClick}
      className={`px-4 py-2 rounded-xl text-sm font-medium transition-all duration-200 border ${selected ? 'bg-primary text-primary-foreground border-primary shadow-sm shadow-primary/20' : 'bg-card text-muted-foreground border-border hover:border-primary/40 hover:text-foreground'}`}
    >
      {label}
    </button>
  )
}

function LoadingSkeletons({ phase }: { phase: string }) {
  return (
    <div className="space-y-6 p-6">
      <div className="flex items-center gap-3 mb-6">
        <FiLoader className="w-5 h-5 text-primary animate-spin" />
        <p className="text-sm font-medium text-foreground">{phase}</p>
      </div>
      <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
        {[1, 2, 3, 4].map((i) => (
          <Card key={i} className="border border-border/50">
            <CardContent className="p-5 space-y-3">
              <Skeleton className="h-5 w-24" />
              <Skeleton className="h-4 w-full" />
              <Skeleton className="h-20 w-full" />
              <Skeleton className="h-4 w-3/4" />
              <Skeleton className="h-4 w-1/2" />
            </CardContent>
          </Card>
        ))}
      </div>
    </div>
  )
}

function DraftCard({
  draft,
  index,
  selected,
  onToggle,
  editing,
  onStartEdit,
  onSaveEdit,
  editedDraft,
  onEditChange,
  notionSynced,
}: {
  draft: Draft
  index: number
  selected: boolean
  onToggle: () => void
  editing: boolean
  onStartEdit: () => void
  onSaveEdit: () => void
  editedDraft: Draft
  onEditChange: (field: keyof Draft, value: string) => void
  notionSynced: boolean
}) {
  const formatColor = FORMAT_COLORS[draft?.viral_format ?? ''] ?? 'bg-gray-100 text-gray-700 border-gray-200'

  return (
    <Card className="border border-border/60 bg-card/80 backdrop-blur-sm hover:shadow-lg transition-all duration-300">
      <CardContent className="p-5 space-y-4">
        <div className="flex items-start justify-between gap-3">
          <div className="flex items-center gap-2 flex-wrap">
            <Badge variant="outline" className={`${formatColor} border text-xs font-medium`}>
              {draft?.viral_format ?? 'Unknown'}
            </Badge>
            <Badge variant="outline" className="text-xs text-muted-foreground">
              v{draft?.variation_number ?? index + 1}
            </Badge>
            {notionSynced && (
              <Badge variant="outline" className="bg-green-50 text-green-600 border-green-200 text-xs">
                <FiCheck className="w-3 h-3 mr-1" /> Saved
              </Badge>
            )}
          </div>
          <div className="flex items-center gap-2">
            <button
              onClick={onStartEdit}
              className="p-1.5 rounded-lg text-muted-foreground hover:text-foreground hover:bg-secondary transition-colors"
              title={editing ? 'Cancel edit' : 'Edit draft'}
            >
              {editing ? <FiX className="w-4 h-4" /> : <FiEdit3 className="w-4 h-4" />}
            </button>
            <Checkbox checked={selected} onCheckedChange={onToggle} />
          </div>
        </div>

        {editing ? (
          <div className="space-y-3">
            <div>
              <Label className="text-xs text-muted-foreground mb-1 block">Hook Line</Label>
              <Input
                value={editedDraft?.hook_line ?? ''}
                onChange={(e) => onEditChange('hook_line', e.target.value)}
                className="text-sm"
              />
            </div>
            <div>
              <Label className="text-xs text-muted-foreground mb-1 block">Body Copy</Label>
              <Textarea
                value={editedDraft?.body_copy ?? ''}
                onChange={(e) => onEditChange('body_copy', e.target.value)}
                rows={6}
                className="text-sm"
              />
            </div>
            <div>
              <Label className="text-xs text-muted-foreground mb-1 block">Call to Action</Label>
              <Input
                value={editedDraft?.cta ?? ''}
                onChange={(e) => onEditChange('cta', e.target.value)}
                className="text-sm"
              />
            </div>
            <Button size="sm" onClick={onSaveEdit} className="w-full">
              <FiSave className="w-3.5 h-3.5 mr-1.5" /> Save Changes
            </Button>
          </div>
        ) : (
          <>
            <div className="bg-gradient-to-r from-primary/5 to-accent/5 border border-primary/10 rounded-xl p-3">
              <p className="text-xs text-muted-foreground mb-1 flex items-center gap-1">
                <FiZap className="w-3 h-3" /> Hook Line
              </p>
              <p className="font-semibold text-sm text-foreground leading-relaxed">
                {draft?.hook_line ?? 'No hook line'}
              </p>
            </div>

            <div className="text-sm text-foreground/90 leading-relaxed">
              {renderMarkdown(draft?.body_copy ?? '')}
            </div>

            <div className="bg-secondary/50 border border-border/50 rounded-xl p-3">
              <p className="text-xs text-muted-foreground mb-1 flex items-center gap-1">
                <FiTarget className="w-3 h-3" /> Call to Action
              </p>
              <p className="text-sm font-medium text-foreground">{draft?.cta ?? 'No CTA'}</p>
            </div>

            <div className="flex items-start gap-2 text-xs text-muted-foreground">
              <FiActivity className="w-3.5 h-3.5 mt-0.5 flex-shrink-0" />
              <p className="leading-relaxed">{draft?.engagement_notes ?? 'No engagement notes'}</p>
            </div>
          </>
        )}
      </CardContent>
    </Card>
  )
}

// ============================================================
// Main Page Component
// ============================================================

export default function Page() {
  // Navigation
  const [currentScreen, setCurrentScreen] = useState('dashboard')

  // Sample data toggle
  const [showSampleData, setShowSampleData] = useState(false)

  // Content brief form
  const [brief, setBrief] = useState<ContentBrief>({
    niche: '',
    topic: '',
    viral_formats: [],
    brand_voice: '',
    platform: '',
  })

  // Generation state
  const [generating, setGenerating] = useState(false)
  const [generationPhase, setGenerationPhase] = useState('')
  const [generationError, setGenerationError] = useState('')
  const [contentPackage, setContentPackage] = useState<ContentPackage | null>(null)
  const [activeAgentId, setActiveAgentId] = useState<string | null>(null)

  // Draft review state
  const [selectedDrafts, setSelectedDrafts] = useState<Set<number>>(new Set())
  const [editingDraft, setEditingDraft] = useState<number | null>(null)
  const [editedDrafts, setEditedDrafts] = useState<Draft[]>([])

  // Notion save state
  const [savingToNotion, setSavingToNotion] = useState(false)
  const [notionSuccess, setNotionSuccess] = useState('')
  const [notionError, setNotionError] = useState('')
  const [notionSynced, setNotionSynced] = useState(false)

  // Content history
  const [history, setHistory] = useState<ContentHistoryItem[]>([])

  // Settings
  const [settings, setSettings] = useState({
    defaultNiche: '',
    defaultBrandVoice: '',
    defaultPlatform: '',
  })
  const [settingsSaved, setSettingsSaved] = useState(false)

  // Current brief for review context
  const [currentBrief, setCurrentBrief] = useState<ContentBrief | null>(null)

  // ============================================================
  // Load from localStorage
  // ============================================================

  useEffect(() => {
    try {
      const savedHistory = localStorage.getItem('fitcontent_history')
      if (savedHistory) {
        const parsed = JSON.parse(savedHistory)
        if (Array.isArray(parsed)) {
          setHistory(parsed)
        }
      }
    } catch (e) {
      console.error('Failed to load history:', e)
    }

    try {
      const savedSettings = localStorage.getItem('fitcontent_settings')
      if (savedSettings) {
        const parsed = JSON.parse(savedSettings)
        if (parsed && typeof parsed === 'object') {
          setSettings(parsed)
          setBrief((prev) => ({
            ...prev,
            niche: parsed.defaultNiche || '',
            brand_voice: parsed.defaultBrandVoice || '',
            platform: parsed.defaultPlatform || '',
          }))
        }
      }
    } catch (e) {
      console.error('Failed to load settings:', e)
    }
  }, [])

  // Save history to localStorage
  const saveHistory = useCallback((items: ContentHistoryItem[]) => {
    setHistory(items)
    try {
      localStorage.setItem('fitcontent_history', JSON.stringify(items))
    } catch (e) {
      console.error('Failed to save history:', e)
    }
  }, [])

  // ============================================================
  // Generate Content
  // ============================================================

  const handleGenerate = async () => {
    if (!brief.topic.trim()) {
      setGenerationError('Please enter a topic or idea for your content.')
      return
    }
    if (!brief.niche) {
      setGenerationError('Please select a niche.')
      return
    }
    if (brief.viral_formats.length === 0) {
      setGenerationError('Please select at least one viral format.')
      return
    }
    if (!brief.platform) {
      setGenerationError('Please select a platform.')
      return
    }

    setGenerating(true)
    setGenerationError('')
    setGenerationPhase('Researching trends...')
    setActiveAgentId(CONTENT_MANAGER_ID)
    setContentPackage(null)
    setSelectedDrafts(new Set())
    setEditingDraft(null)
    setNotionSuccess('')
    setNotionError('')
    setNotionSynced(false)

    const phaseTimer1 = setTimeout(() => setGenerationPhase('Crafting viral copy...'), 30000)
    const phaseTimer2 = setTimeout(() => setGenerationPhase('Finalizing content package...'), 60000)

    try {
      const message = JSON.stringify({
        niche: brief.niche,
        topic: brief.topic,
        viral_formats: brief.viral_formats,
        brand_voice: brief.brand_voice || 'professional, engaging',
        platform: brief.platform,
      })

      const result = await callAIAgent(message, CONTENT_MANAGER_ID)

      clearTimeout(phaseTimer1)
      clearTimeout(phaseTimer2)

      if (result.success) {
        const parsed = parseAgentResponse(result)
        if (parsed) {
          const trendSummary: TrendSummary = {
            insights: parsed?.trend_summary?.insights ?? '',
            hashtags: Array.isArray(parsed?.trend_summary?.hashtags) ? parsed.trend_summary.hashtags : [],
            platform_tips: parsed?.trend_summary?.platform_tips ?? '',
          }
          const drafts: Draft[] = Array.isArray(parsed?.drafts) ? parsed.drafts : []

          const pkg: ContentPackage = { trend_summary: trendSummary, drafts }
          setContentPackage(pkg)
          setEditedDrafts([...drafts])
          setCurrentBrief({ ...brief })

          const newItem: ContentHistoryItem = {
            id: generateId(),
            topic: brief.topic,
            niche: brief.niche,
            formats: brief.viral_formats,
            platform: brief.platform,
            date: new Date().toISOString().split('T')[0],
            drafts,
            trendSummary,
            notionSynced: false,
          }
          saveHistory([newItem, ...history])

          setCurrentScreen('review')
        } else {
          setGenerationError('Unable to parse the generated content. Please try again.')
        }
      } else {
        setGenerationError(result?.error ?? 'Content generation failed. Please try again.')
      }
    } catch (e) {
      clearTimeout(phaseTimer1)
      clearTimeout(phaseTimer2)
      setGenerationError('An unexpected error occurred. Please try again.')
    } finally {
      setGenerating(false)
      setGenerationPhase('')
      setActiveAgentId(null)
    }
  }

  // ============================================================
  // Save to Notion
  // ============================================================

  const handleSaveToNotion = async () => {
    const drafts = Array.isArray(editedDrafts) ? editedDrafts : []
    const selected = drafts.filter((_, i) => selectedDrafts.has(i))

    if (selected.length === 0) {
      setNotionError('Please select at least one draft to save.')
      return
    }

    setSavingToNotion(true)
    setNotionError('')
    setNotionSuccess('')
    setActiveAgentId(NOTION_PUBLISHER_ID)

    try {
      const message = JSON.stringify({
        drafts: selected,
        platform: currentBrief?.platform ?? 'Instagram',
      })

      const result = await callAIAgent(message, NOTION_PUBLISHER_ID)

      if (result.success) {
        const parsed = parseAgentResponse(result)
        const msg = parsed?.message ?? 'Drafts saved to Notion successfully!'
        setNotionSuccess(msg)
        setNotionSynced(true)

        if (history.length > 0) {
          const updated = [...history]
          updated[0] = { ...updated[0], notionSynced: true }
          saveHistory(updated)
        }
      } else {
        setNotionError(result?.error ?? 'Failed to save to Notion. Please try again.')
      }
    } catch (e) {
      setNotionError('An unexpected error occurred while saving to Notion.')
    } finally {
      setSavingToNotion(false)
      setActiveAgentId(null)
    }
  }

  // ============================================================
  // Draft editing
  // ============================================================

  const toggleDraftSelection = (index: number) => {
    setSelectedDrafts((prev) => {
      const next = new Set(prev)
      if (next.has(index)) {
        next.delete(index)
      } else {
        next.add(index)
      }
      return next
    })
  }

  const handleEditChange = (index: number, field: keyof Draft, value: string) => {
    setEditedDrafts((prev) => {
      const next = [...prev]
      if (next[index]) {
        next[index] = { ...next[index], [field]: value }
      }
      return next
    })
  }

  // ============================================================
  // Format toggles
  // ============================================================

  const toggleFormat = (format: string) => {
    setBrief((prev) => ({
      ...prev,
      viral_formats: prev.viral_formats.includes(format)
        ? prev.viral_formats.filter((f) => f !== format)
        : [...prev.viral_formats, format],
    }))
  }

  // ============================================================
  // Settings
  // ============================================================

  const handleSaveSettings = () => {
    try {
      localStorage.setItem('fitcontent_settings', JSON.stringify(settings))
      setSettingsSaved(true)
      setTimeout(() => setSettingsSaved(false), 3000)
    } catch (e) {
      console.error('Failed to save settings:', e)
    }
  }

  // ============================================================
  // View history item
  // ============================================================

  const viewHistoryItem = (item: ContentHistoryItem) => {
    const pkg: ContentPackage = {
      trend_summary: item.trendSummary ?? { insights: '', hashtags: [], platform_tips: '' },
      drafts: Array.isArray(item.drafts) ? item.drafts : [],
    }
    setContentPackage(pkg)
    setEditedDrafts(Array.isArray(item.drafts) ? [...item.drafts] : [])
    setSelectedDrafts(new Set())
    setEditingDraft(null)
    setNotionSynced(item.notionSynced)
    setNotionSuccess('')
    setNotionError('')
    setCurrentBrief({
      niche: item.niche,
      topic: item.topic,
      viral_formats: Array.isArray(item.formats) ? item.formats : [],
      brand_voice: '',
      platform: item.platform,
    })
    setCurrentScreen('review')
  }

  // ============================================================
  // Display data
  // ============================================================

  const displayHistory = showSampleData && history.length === 0 ? SAMPLE_HISTORY : history
  const displayContent = showSampleData && !contentPackage ? SAMPLE_CONTENT : contentPackage
  const activeDrafts = currentScreen === 'review' && displayContent ? (Array.isArray(displayContent?.drafts) ? displayContent.drafts : []) : []

  // ============================================================
  // Render
  // ============================================================

  return (
    <PageErrorBoundary>
      <div className="min-h-screen bg-background text-foreground font-sans" style={{ letterSpacing: '-0.01em', lineHeight: '1.55' }}>
        <div className="flex min-h-screen">
          {/* Sidebar */}
          <SidebarNav currentScreen={currentScreen} onNavigate={setCurrentScreen} activeAgentId={activeAgentId} />

          {/* Main Content */}
          <div className="flex-1 min-h-screen overflow-hidden">
            {/* Top Bar */}
            <div className="border-b border-border bg-card/30 backdrop-blur-xl px-8 py-4 flex items-center justify-between">
              <div>
                <h2 className="text-lg font-semibold text-foreground tracking-tight">
                  {currentScreen === 'dashboard' && 'Dashboard'}
                  {currentScreen === 'review' && 'Content Review'}
                  {currentScreen === 'history' && 'Content History'}
                  {currentScreen === 'settings' && 'Settings'}
                </h2>
                <p className="text-xs text-muted-foreground mt-0.5">
                  {currentScreen === 'dashboard' && 'Create content briefs and generate viral fitness posts'}
                  {currentScreen === 'review' && 'Review, edit, and approve your generated drafts'}
                  {currentScreen === 'history' && 'Browse your past content generations'}
                  {currentScreen === 'settings' && 'Configure your default preferences'}
                </p>
              </div>
              <div className="flex items-center gap-3">
                <Label htmlFor="sample-toggle" className="text-xs text-muted-foreground cursor-pointer">Sample Data</Label>
                <Switch
                  id="sample-toggle"
                  checked={showSampleData}
                  onCheckedChange={setShowSampleData}
                />
              </div>
            </div>

            <ScrollArea className="h-[calc(100vh-73px)]">
              <div className="p-8">
                {/* ============================================================ */}
                {/* DASHBOARD SCREEN */}
                {/* ============================================================ */}
                {currentScreen === 'dashboard' && (
                  <div className="max-w-4xl mx-auto space-y-8">
                    {/* Content Brief Form */}
                    <Card className="border border-border/60 bg-card/80 backdrop-blur-sm shadow-sm">
                      <CardHeader className="pb-4">
                        <div className="flex items-center gap-3">
                          <div className="w-8 h-8 rounded-lg bg-gradient-to-br from-orange-400 to-red-500 flex items-center justify-center">
                            <RiSparklingLine className="w-4 h-4 text-white" />
                          </div>
                          <div>
                            <CardTitle className="text-base">Content Brief</CardTitle>
                            <CardDescription className="text-xs">Define your content goals and generate viral fitness posts</CardDescription>
                          </div>
                        </div>
                      </CardHeader>
                      <CardContent className="space-y-6">
                        {/* Niche */}
                        <div className="space-y-2">
                          <Label className="text-sm font-medium">Niche</Label>
                          <Select value={brief.niche} onValueChange={(val) => setBrief((prev) => ({ ...prev, niche: val }))}>
                            <SelectTrigger className="bg-background">
                              <SelectValue placeholder="Select your fitness niche" />
                            </SelectTrigger>
                            <SelectContent>
                              {NICHES.map((n) => (
                                <SelectItem key={n} value={n}>{n}</SelectItem>
                              ))}
                            </SelectContent>
                          </Select>
                        </div>

                        {/* Topic */}
                        <div className="space-y-2">
                          <Label className="text-sm font-medium">Topic / Idea</Label>
                          <Input
                            placeholder="e.g., Why progressive overload is overrated"
                            value={brief.topic}
                            onChange={(e) => setBrief((prev) => ({ ...prev, topic: e.target.value }))}
                            className="bg-background"
                          />
                        </div>

                        {/* Viral Formats */}
                        <div className="space-y-2">
                          <Label className="text-sm font-medium">Viral Formats</Label>
                          <p className="text-xs text-muted-foreground">Select one or more content formats</p>
                          <div className="flex flex-wrap gap-2">
                            {VIRAL_FORMATS.map((format) => (
                              <FormatChip
                                key={format}
                                label={format}
                                selected={brief.viral_formats.includes(format)}
                                onClick={() => toggleFormat(format)}
                              />
                            ))}
                          </div>
                        </div>

                        {/* Brand Voice */}
                        <div className="space-y-2">
                          <Label className="text-sm font-medium">Brand Voice <span className="text-muted-foreground font-normal">(optional)</span></Label>
                          <Textarea
                            placeholder="e.g., Casual, motivational, with humor"
                            value={brief.brand_voice}
                            onChange={(e) => setBrief((prev) => ({ ...prev, brand_voice: e.target.value }))}
                            rows={2}
                            className="bg-background"
                          />
                        </div>

                        {/* Platform */}
                        <div className="space-y-2">
                          <Label className="text-sm font-medium">Platform</Label>
                          <div className="flex flex-wrap gap-2">
                            {PLATFORMS.map((p) => (
                              <PlatformChip
                                key={p}
                                label={p}
                                selected={brief.platform === p}
                                onClick={() => setBrief((prev) => ({ ...prev, platform: p }))}
                              />
                            ))}
                          </div>
                        </div>

                        {/* Error */}
                        {generationError && (
                          <div className="flex items-start gap-3 p-4 rounded-xl bg-destructive/10 border border-destructive/20">
                            <FiAlertCircle className="w-4 h-4 text-destructive mt-0.5 flex-shrink-0" />
                            <div className="flex-1">
                              <p className="text-sm text-destructive font-medium">{generationError}</p>
                              <Button
                                size="sm"
                                variant="outline"
                                className="mt-2 text-xs"
                                onClick={() => setGenerationError('')}
                              >
                                Dismiss
                              </Button>
                            </div>
                          </div>
                        )}

                        {/* Generate Button */}
                        <Button
                          onClick={handleGenerate}
                          disabled={generating}
                          className="w-full h-12 text-sm font-semibold shadow-lg shadow-primary/20"
                        >
                          {generating ? (
                            <>
                              <FiLoader className="w-4 h-4 mr-2 animate-spin" />
                              {generationPhase || 'Generating...'}
                            </>
                          ) : (
                            <>
                              <FiZap className="w-4 h-4 mr-2" />
                              Generate Content
                            </>
                          )}
                        </Button>
                      </CardContent>
                    </Card>

                    {/* Loading Skeletons */}
                    {generating && <LoadingSkeletons phase={generationPhase} />}

                    {/* Content History Table */}
                    <Card className="border border-border/60 bg-card/80 backdrop-blur-sm shadow-sm">
                      <CardHeader className="pb-3">
                        <div className="flex items-center gap-3">
                          <div className="w-8 h-8 rounded-lg bg-secondary flex items-center justify-center">
                            <FiClock className="w-4 h-4 text-foreground" />
                          </div>
                          <div>
                            <CardTitle className="text-base">Recent Generations</CardTitle>
                            <CardDescription className="text-xs">Click a row to review past content</CardDescription>
                          </div>
                        </div>
                      </CardHeader>
                      <CardContent>
                        {displayHistory.length === 0 ? (
                          <div className="text-center py-12">
                            <div className="w-16 h-16 mx-auto rounded-2xl bg-gradient-to-br from-orange-100 to-red-100 flex items-center justify-center mb-4">
                              <FiBookOpen className="w-7 h-7 text-primary" />
                            </div>
                            <h3 className="font-semibold text-foreground mb-1">No content generated yet</h3>
                            <p className="text-sm text-muted-foreground max-w-sm mx-auto">
                              Fill out the content brief above to create your first viral fitness post. Try topics like "5 myths about HIIT" or "Why rest days matter more than you think."
                            </p>
                          </div>
                        ) : (
                          <div className="space-y-2">
                            {displayHistory.map((item) => (
                              <button
                                key={item.id}
                                onClick={() => viewHistoryItem(item)}
                                className="w-full flex items-center gap-4 p-4 rounded-xl border border-border/50 hover:bg-secondary/50 hover:border-primary/20 transition-all duration-200 text-left"
                              >
                                <div className="flex-1 min-w-0">
                                  <p className="font-medium text-sm text-foreground truncate">{item.topic}</p>
                                  <div className="flex items-center gap-2 mt-1.5 flex-wrap">
                                    <Badge variant="outline" className="text-xs">{item.niche}</Badge>
                                    <Badge variant="outline" className="text-xs">{item.platform}</Badge>
                                    {Array.isArray(item.formats) && item.formats.slice(0, 2).map((f) => (
                                      <Badge key={f} variant="outline" className={`text-xs ${FORMAT_COLORS[f] ?? ''}`}>{f}</Badge>
                                    ))}
                                    {Array.isArray(item.formats) && item.formats.length > 2 && (
                                      <span className="text-xs text-muted-foreground">+{item.formats.length - 2}</span>
                                    )}
                                  </div>
                                </div>
                                <div className="flex items-center gap-3 flex-shrink-0">
                                  <span className="text-xs text-muted-foreground">{item.date}</span>
                                  <Badge variant="outline" className={`text-xs ${item.notionSynced ? 'bg-green-50 text-green-600 border-green-200' : 'bg-muted text-muted-foreground'}`}>
                                    {item.notionSynced ? 'Synced' : 'Not Saved'}
                                  </Badge>
                                  <FiChevronRight className="w-4 h-4 text-muted-foreground" />
                                </div>
                              </button>
                            ))}
                          </div>
                        )}
                      </CardContent>
                    </Card>

                    {/* Agent Info */}
                    <Card className="border border-border/60 bg-card/50 backdrop-blur-sm">
                      <CardContent className="p-5">
                        <div className="flex items-center gap-2 mb-3">
                          <FiActivity className="w-4 h-4 text-muted-foreground" />
                          <p className="text-xs font-medium text-muted-foreground uppercase tracking-wider">Powered by AI Agents</p>
                        </div>
                        <div className="grid grid-cols-2 md:grid-cols-4 gap-3">
                          {AGENTS.map((agent) => (
                            <div key={agent.id} className="flex items-start gap-2 p-2.5 rounded-lg bg-secondary/30">
                              <div className={`w-1.5 h-1.5 rounded-full mt-1.5 flex-shrink-0 ${activeAgentId === agent.id ? 'bg-primary animate-pulse' : 'bg-muted-foreground/30'}`} />
                              <div>
                                <p className="text-xs font-medium text-foreground leading-tight">{agent.name}</p>
                                <p className="text-xs text-muted-foreground mt-0.5">{agent.type}</p>
                              </div>
                            </div>
                          ))}
                        </div>
                      </CardContent>
                    </Card>
                  </div>
                )}

                {/* ============================================================ */}
                {/* CONTENT REVIEW SCREEN */}
                {/* ============================================================ */}
                {currentScreen === 'review' && (
                  <div>
                    {!displayContent ? (
                      <div className="text-center py-16">
                        <div className="w-16 h-16 mx-auto rounded-2xl bg-gradient-to-br from-orange-100 to-red-100 flex items-center justify-center mb-4">
                          <FiEdit3 className="w-7 h-7 text-primary" />
                        </div>
                        <h3 className="font-semibold text-foreground mb-1">No content to review</h3>
                        <p className="text-sm text-muted-foreground mb-4">
                          Generate content from the dashboard first, or enable sample data to preview.
                        </p>
                        <Button variant="outline" onClick={() => setCurrentScreen('dashboard')}>
                          <FiArrowLeft className="w-4 h-4 mr-2" /> Go to Dashboard
                        </Button>
                      </div>
                    ) : (
                      <div className="flex gap-6">
                        {/* Left Panel - Trend Insights */}
                        <div className="w-80 flex-shrink-0 space-y-4">
                          <Button
                            variant="ghost"
                            size="sm"
                            onClick={() => setCurrentScreen('dashboard')}
                            className="text-muted-foreground hover:text-foreground mb-2"
                          >
                            <FiArrowLeft className="w-3.5 h-3.5 mr-1.5" /> Back to Dashboard
                          </Button>

                          <Card className="border border-border/60 bg-card/80 backdrop-blur-sm sticky top-4">
                            <CardHeader className="pb-3">
                              <div className="flex items-center gap-2">
                                <FiTrendingUp className="w-4 h-4 text-primary" />
                                <CardTitle className="text-sm">Trend Insights</CardTitle>
                              </div>
                            </CardHeader>
                            <CardContent className="space-y-4">
                              {/* Insights */}
                              <div>
                                <p className="text-xs font-medium text-muted-foreground mb-1.5 uppercase tracking-wider">Analysis</p>
                                <div className="text-sm text-foreground/90 leading-relaxed">
                                  {renderMarkdown(displayContent?.trend_summary?.insights ?? 'No trend insights available.')}
                                </div>
                              </div>

                              <Separator />

                              {/* Hashtags */}
                              <div>
                                <p className="text-xs font-medium text-muted-foreground mb-2 uppercase tracking-wider flex items-center gap-1">
                                  <FiHash className="w-3 h-3" /> Hashtags
                                </p>
                                <div className="flex flex-wrap gap-1.5">
                                  {Array.isArray(displayContent?.trend_summary?.hashtags) && displayContent.trend_summary.hashtags.length > 0 ? (
                                    displayContent.trend_summary.hashtags.map((tag, i) => (
                                      <Badge key={i} variant="outline" className="text-xs bg-primary/5 text-primary border-primary/20">
                                        {tag}
                                      </Badge>
                                    ))
                                  ) : (
                                    <p className="text-xs text-muted-foreground">No hashtags available</p>
                                  )}
                                </div>
                              </div>

                              <Separator />

                              {/* Platform Tips */}
                              <div>
                                <p className="text-xs font-medium text-muted-foreground mb-1.5 uppercase tracking-wider flex items-center gap-1">
                                  <FiTarget className="w-3 h-3" /> Platform Tips
                                </p>
                                <div className="text-sm text-foreground/90 leading-relaxed">
                                  {renderMarkdown(displayContent?.trend_summary?.platform_tips ?? 'No platform tips available.')}
                                </div>
                              </div>

                              {/* Brief Context */}
                              {currentBrief && (
                                <>
                                  <Separator />
                                  <div>
                                    <p className="text-xs font-medium text-muted-foreground mb-2 uppercase tracking-wider">Brief</p>
                                    <div className="space-y-1.5 text-xs">
                                      <div className="flex items-center gap-2">
                                        <span className="text-muted-foreground">Niche:</span>
                                        <Badge variant="outline" className="text-xs">{currentBrief.niche}</Badge>
                                      </div>
                                      <div className="flex items-center gap-2">
                                        <span className="text-muted-foreground">Platform:</span>
                                        <Badge variant="outline" className="text-xs">{currentBrief.platform}</Badge>
                                      </div>
                                      <p className="text-muted-foreground">Topic: <span className="text-foreground">{currentBrief.topic}</span></p>
                                    </div>
                                  </div>
                                </>
                              )}
                            </CardContent>
                          </Card>
                        </div>

                        {/* Right Main Area - Draft Cards */}
                        <div className="flex-1 space-y-4 min-w-0">
                          {/* Action Bar */}
                          <div className="flex items-center justify-between flex-wrap gap-3">
                            <div className="flex items-center gap-2">
                              <h3 className="text-sm font-semibold text-foreground">Generated Drafts</h3>
                              <Badge variant="outline" className="text-xs">
                                {activeDrafts.length} draft{activeDrafts.length !== 1 ? 's' : ''}
                              </Badge>
                              {selectedDrafts.size > 0 && (
                                <Badge className="text-xs bg-primary text-primary-foreground">
                                  {selectedDrafts.size} selected
                                </Badge>
                              )}
                            </div>
                            <div className="flex items-center gap-2">
                              <Button
                                variant="outline"
                                size="sm"
                                onClick={() => {
                                  setBrief(currentBrief ?? { niche: '', topic: '', viral_formats: [], brand_voice: '', platform: '' })
                                  setCurrentScreen('dashboard')
                                }}
                              >
                                <FiRefreshCw className="w-3.5 h-3.5 mr-1.5" /> Regenerate
                              </Button>
                              <Button
                                size="sm"
                                disabled={selectedDrafts.size === 0 || savingToNotion}
                                onClick={handleSaveToNotion}
                                className="shadow-sm shadow-primary/20"
                              >
                                {savingToNotion ? (
                                  <>
                                    <FiLoader className="w-3.5 h-3.5 mr-1.5 animate-spin" /> Saving...
                                  </>
                                ) : (
                                  <>
                                    <FiSend className="w-3.5 h-3.5 mr-1.5" /> Save to Notion
                                  </>
                                )}
                              </Button>
                            </div>
                          </div>

                          {/* Notion Feedback */}
                          {notionSuccess && (
                            <div className="flex items-start gap-3 p-4 rounded-xl bg-green-50 border border-green-200">
                              <FiCheck className="w-4 h-4 text-green-600 mt-0.5 flex-shrink-0" />
                              <p className="text-sm text-green-700">{notionSuccess}</p>
                            </div>
                          )}
                          {notionError && (
                            <div className="flex items-start gap-3 p-4 rounded-xl bg-destructive/10 border border-destructive/20">
                              <FiAlertCircle className="w-4 h-4 text-destructive mt-0.5 flex-shrink-0" />
                              <div>
                                <p className="text-sm text-destructive">{notionError}</p>
                                <Button size="sm" variant="outline" className="mt-2 text-xs" onClick={handleSaveToNotion}>
                                  <FiRefreshCw className="w-3 h-3 mr-1" /> Retry
                                </Button>
                              </div>
                            </div>
                          )}

                          {/* Select All */}
                          {activeDrafts.length > 0 && (
                            <div className="flex items-center gap-2 px-1">
                              <Checkbox
                                checked={selectedDrafts.size === activeDrafts.length && activeDrafts.length > 0}
                                onCheckedChange={(checked) => {
                                  if (checked) {
                                    setSelectedDrafts(new Set(activeDrafts.map((_, i) => i)))
                                  } else {
                                    setSelectedDrafts(new Set())
                                  }
                                }}
                              />
                              <span className="text-xs text-muted-foreground">Select all drafts</span>
                            </div>
                          )}

                          {/* Draft Cards Grid */}
                          <div className="grid grid-cols-1 xl:grid-cols-2 gap-4">
                            {activeDrafts.length > 0 ? (
                              activeDrafts.map((draft, i) => (
                                <DraftCard
                                  key={i}
                                  draft={editedDrafts[i] ?? draft}
                                  index={i}
                                  selected={selectedDrafts.has(i)}
                                  onToggle={() => toggleDraftSelection(i)}
                                  editing={editingDraft === i}
                                  onStartEdit={() => {
                                    if (editingDraft === i) {
                                      setEditingDraft(null)
                                    } else {
                                      setEditingDraft(i)
                                      if (!editedDrafts[i]) {
                                        setEditedDrafts((prev) => {
                                          const next = [...prev]
                                          next[i] = { ...draft }
                                          return next
                                        })
                                      }
                                    }
                                  }}
                                  onSaveEdit={() => setEditingDraft(null)}
                                  editedDraft={editedDrafts[i] ?? draft}
                                  onEditChange={(field, value) => handleEditChange(i, field, value)}
                                  notionSynced={notionSynced}
                                />
                              ))
                            ) : (
                              <div className="col-span-2 text-center py-12">
                                <p className="text-sm text-muted-foreground">No drafts available in this content package.</p>
                              </div>
                            )}
                          </div>
                        </div>
                      </div>
                    )}
                  </div>
                )}

                {/* ============================================================ */}
                {/* CONTENT HISTORY SCREEN */}
                {/* ============================================================ */}
                {currentScreen === 'history' && (
                  <div className="max-w-4xl mx-auto space-y-6">
                    <Card className="border border-border/60 bg-card/80 backdrop-blur-sm shadow-sm">
                      <CardHeader className="pb-3">
                        <div className="flex items-center justify-between">
                          <div className="flex items-center gap-3">
                            <div className="w-8 h-8 rounded-lg bg-secondary flex items-center justify-center">
                              <FiClock className="w-4 h-4 text-foreground" />
                            </div>
                            <div>
                              <CardTitle className="text-base">All Content History</CardTitle>
                              <CardDescription className="text-xs">
                                {displayHistory.length} generation{displayHistory.length !== 1 ? 's' : ''} total
                              </CardDescription>
                            </div>
                          </div>
                          {history.length > 0 && (
                            <Button
                              variant="outline"
                              size="sm"
                              onClick={() => {
                                if (window.confirm('Clear all content history? This cannot be undone.')) {
                                  saveHistory([])
                                }
                              }}
                              className="text-xs text-destructive hover:text-destructive"
                            >
                              <FiTrash2 className="w-3.5 h-3.5 mr-1" /> Clear History
                            </Button>
                          )}
                        </div>
                      </CardHeader>
                      <CardContent>
                        {displayHistory.length === 0 ? (
                          <div className="text-center py-12">
                            <div className="w-16 h-16 mx-auto rounded-2xl bg-gradient-to-br from-orange-100 to-red-100 flex items-center justify-center mb-4">
                              <FiBookOpen className="w-7 h-7 text-primary" />
                            </div>
                            <h3 className="font-semibold text-foreground mb-1">No history yet</h3>
                            <p className="text-sm text-muted-foreground max-w-sm mx-auto mb-4">
                              Your generated content packages will appear here. Head to the dashboard to create your first one.
                            </p>
                            <Button onClick={() => setCurrentScreen('dashboard')}>
                              <FiZap className="w-4 h-4 mr-2" /> Create Content
                            </Button>
                          </div>
                        ) : (
                          <div className="space-y-2">
                            {displayHistory.map((item) => (
                              <button
                                key={item.id}
                                onClick={() => viewHistoryItem(item)}
                                className="w-full flex items-center gap-4 p-4 rounded-xl border border-border/50 hover:bg-secondary/50 hover:border-primary/20 transition-all duration-200 text-left"
                              >
                                <div className="w-10 h-10 rounded-xl bg-gradient-to-br from-orange-100 to-red-100 flex items-center justify-center flex-shrink-0">
                                  <FiEdit3 className="w-4 h-4 text-primary" />
                                </div>
                                <div className="flex-1 min-w-0">
                                  <p className="font-medium text-sm text-foreground truncate">{item.topic}</p>
                                  <div className="flex items-center gap-2 mt-1.5 flex-wrap">
                                    <Badge variant="outline" className="text-xs">{item.niche}</Badge>
                                    <Badge variant="outline" className="text-xs">{item.platform}</Badge>
                                    {Array.isArray(item.formats) && item.formats.map((f) => (
                                      <Badge key={f} variant="outline" className={`text-xs ${FORMAT_COLORS[f] ?? ''}`}>{f}</Badge>
                                    ))}
                                  </div>
                                </div>
                                <div className="flex items-center gap-3 flex-shrink-0">
                                  <div className="text-right">
                                    <p className="text-xs text-muted-foreground">{item.date}</p>
                                    <p className="text-xs text-muted-foreground mt-0.5">
                                      {Array.isArray(item.drafts) ? item.drafts.length : 0} draft{Array.isArray(item.drafts) && item.drafts.length !== 1 ? 's' : ''}
                                    </p>
                                  </div>
                                  <Badge variant="outline" className={`text-xs ${item.notionSynced ? 'bg-green-50 text-green-600 border-green-200' : 'bg-muted text-muted-foreground'}`}>
                                    {item.notionSynced ? 'Synced' : 'Not Saved'}
                                  </Badge>
                                  <FiChevronRight className="w-4 h-4 text-muted-foreground" />
                                </div>
                              </button>
                            ))}
                          </div>
                        )}
                      </CardContent>
                    </Card>
                  </div>
                )}

                {/* ============================================================ */}
                {/* SETTINGS SCREEN */}
                {/* ============================================================ */}
                {currentScreen === 'settings' && (
                  <div className="max-w-2xl mx-auto space-y-6">
                    <Card className="border border-border/60 bg-card/80 backdrop-blur-sm shadow-sm">
                      <CardHeader className="pb-4">
                        <div className="flex items-center gap-3">
                          <div className="w-8 h-8 rounded-lg bg-secondary flex items-center justify-center">
                            <FiSettings className="w-4 h-4 text-foreground" />
                          </div>
                          <div>
                            <CardTitle className="text-base">Default Settings</CardTitle>
                            <CardDescription className="text-xs">Configure default values for your content briefs</CardDescription>
                          </div>
                        </div>
                      </CardHeader>
                      <CardContent className="space-y-6">
                        {/* Default Niche */}
                        <div className="space-y-2">
                          <Label className="text-sm font-medium">Default Niche</Label>
                          <Select
                            value={settings.defaultNiche}
                            onValueChange={(val) => setSettings((prev) => ({ ...prev, defaultNiche: val }))}
                          >
                            <SelectTrigger className="bg-background">
                              <SelectValue placeholder="Select default niche" />
                            </SelectTrigger>
                            <SelectContent>
                              {NICHES.map((n) => (
                                <SelectItem key={n} value={n}>{n}</SelectItem>
                              ))}
                            </SelectContent>
                          </Select>
                        </div>

                        {/* Default Brand Voice */}
                        <div className="space-y-2">
                          <Label className="text-sm font-medium">Default Brand Voice</Label>
                          <Textarea
                            placeholder="e.g., Professional, motivational, science-backed"
                            value={settings.defaultBrandVoice}
                            onChange={(e) => setSettings((prev) => ({ ...prev, defaultBrandVoice: e.target.value }))}
                            rows={3}
                            className="bg-background"
                          />
                        </div>

                        {/* Default Platform */}
                        <div className="space-y-2">
                          <Label className="text-sm font-medium">Default Platform</Label>
                          <div className="flex flex-wrap gap-2">
                            {PLATFORMS.map((p) => (
                              <PlatformChip
                                key={p}
                                label={p}
                                selected={settings.defaultPlatform === p}
                                onClick={() => setSettings((prev) => ({ ...prev, defaultPlatform: p }))}
                              />
                            ))}
                          </div>
                        </div>

                        {/* Save Settings Feedback */}
                        {settingsSaved && (
                          <div className="flex items-center gap-2 p-3 rounded-xl bg-green-50 border border-green-200">
                            <FiCheck className="w-4 h-4 text-green-600" />
                            <p className="text-sm text-green-700">Settings saved successfully!</p>
                          </div>
                        )}

                        <Button onClick={handleSaveSettings} className="w-full">
                          <FiSave className="w-4 h-4 mr-2" /> Save Settings
                        </Button>
                      </CardContent>
                    </Card>

                    {/* Agent Info */}
                    <Card className="border border-border/60 bg-card/50 backdrop-blur-sm">
                      <CardHeader className="pb-3">
                        <CardTitle className="text-sm text-muted-foreground">About FitContent AI</CardTitle>
                      </CardHeader>
                      <CardContent>
                        <p className="text-sm text-muted-foreground leading-relaxed mb-4">
                          FitContent AI uses a team of specialized AI agents to research trending fitness topics,
                          craft viral social media copy, and save approved content to your Notion workspace.
                        </p>
                        <div className="space-y-3">
                          {AGENTS.map((agent) => (
                            <div key={agent.id} className="flex items-start gap-3 p-3 rounded-lg bg-secondary/30 border border-border/30">
                              <div className="w-1.5 h-1.5 rounded-full mt-2 flex-shrink-0 bg-primary/60" />
                              <div>
                                <p className="text-sm font-medium text-foreground">{agent.name}</p>
                                <p className="text-xs text-muted-foreground mt-0.5">{agent.purpose}</p>
                                <Badge variant="outline" className="text-xs mt-1">{agent.type}</Badge>
                              </div>
                            </div>
                          ))}
                        </div>
                      </CardContent>
                    </Card>
                  </div>
                )}
              </div>
            </ScrollArea>
          </div>
        </div>
      </div>
    </PageErrorBoundary>
  )
}
