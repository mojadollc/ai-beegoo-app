'use client'

import { useState } from 'react'
import { motion, AnimatePresence } from 'framer-motion'
import {
  Copy, Check, ChevronRight, ChevronLeft, Sparkles, RotateCcw,
  BookOpen, Lightbulb, PenLine, CheckCircle2, Lock, Menu, X,
} from 'lucide-react'
import { cn } from '@/lib/utils'
import type { MasterClassData } from '@/lib/masterclass-data'
import { MASTERCLASSES } from '@/lib/masterclass-data'

type Props = { classData: MasterClassData; classId: string }

type View = { kind: 'lesson'; index: number } | { kind: 'builder' }

const AI_TOOLS = [
  { name: 'ChatGPT', url: 'https://chat.openai.com' },
  { name: 'Claude', url: 'https://claude.ai' },
  { name: 'Gemini', url: 'https://gemini.google.com' },
]

export function MasterclassBuilder({ classData: cls, classId }: Props) {
  const [view, setView] = useState<View>({ kind: 'lesson', index: 0 })
  const [completedLessons, setCompletedLessons] = useState<Set<number>>(new Set())
  const [sidebarOpen, setSidebarOpen] = useState(false)

  // Prompt builder state
  const [builderStep, setBuilderStep] = useState(0)
  const [values, setValues] = useState<Record<string, string>>({})
  const [generated, setGenerated] = useState<string | null>(null)
  const [copied, setCopied] = useState(false)

  // Look up the prompt template function client-side by classId
  const promptTemplate = MASTERCLASSES.find((c) => c.id === classId)?.promptTemplate

  const totalLessons = cls.lessons.length
  const allLessonsComplete = completedLessons.size >= totalLessons

  function markComplete(index: number) {
    setCompletedLessons((prev) => new Set([...prev, index]))
  }

  function goToLesson(index: number) {
    setView({ kind: 'lesson', index })
    setSidebarOpen(false)
  }

  function goToBuilder() {
    setView({ kind: 'builder' })
    setSidebarOpen(false)
  }

  // Builder helpers
  const currentBuilderStep = cls.steps[builderStep]
  const totalBuilderSteps = cls.steps.length
  const isLastBuilderStep = builderStep === totalBuilderSteps - 1

  function setValue(key: string, value: string) {
    setValues((prev) => ({ ...prev, [key]: value }))
  }

  function canProceedBuilder() {
    return currentBuilderStep.fields.every((f) => (values[f.key] ?? '').trim().length > 0)
  }

  function handleBuilderNext() {
    if (isLastBuilderStep) {
      setGenerated(promptTemplate ? promptTemplate(values) : JSON.stringify(values, null, 2))
    } else {
      setBuilderStep((s) => s + 1)
    }
  }

  function handleReset() {
    setBuilderStep(0)
    setValues({})
    setGenerated(null)
    setCopied(false)
  }

  async function handleCopy() {
    if (!generated) return
    await navigator.clipboard.writeText(generated)
    setCopied(true)
    setTimeout(() => setCopied(false), 2500)
  }

  const currentLesson = view.kind === 'lesson' ? cls.lessons[view.index] : null

  return (
    <div className="flex min-h-[calc(100vh-4.5rem)]">
      {/* Sidebar overlay on mobile */}
      <AnimatePresence>
        {sidebarOpen && (
          <motion.div
            initial={{ opacity: 0 }} animate={{ opacity: 1 }} exit={{ opacity: 0 }}
            className="fixed inset-0 z-30 bg-ink/50 lg:hidden"
            onClick={() => setSidebarOpen(false)}
          />
        )}
      </AnimatePresence>

      {/* Sidebar */}
      <aside className={cn(
        'fixed top-[4.5rem] left-0 z-40 h-[calc(100vh-4.5rem)] w-72 bg-paper border-r border-ink/10 flex flex-col transition-transform duration-300 lg:static lg:translate-x-0 lg:z-auto',
        sidebarOpen ? 'translate-x-0' : '-translate-x-full',
      )}>
        <div className="p-4 border-b border-ink/10 flex items-center justify-between lg:hidden">
          <span className="text-sm font-semibold text-ink">Course Content</span>
          <button onClick={() => setSidebarOpen(false)} className="p-1 rounded-lg hover:bg-ink/5">
            <X className="size-4" />
          </button>
        </div>

        <div className="p-4 border-b border-ink/10">
          <p className="text-[0.65rem] font-bold uppercase tracking-widest text-primary mb-1">{cls.emoji} {cls.title}</p>
          <div className="flex items-center gap-2 mt-2">
            <div className="flex-1 h-1.5 rounded-full bg-ink/10 overflow-hidden">
              <div
                className="h-full bg-primary rounded-full transition-all duration-500"
                style={{ width: `${(completedLessons.size / totalLessons) * 100}%` }}
              />
            </div>
            <span className="text-xs text-muted-foreground shrink-0">{completedLessons.size}/{totalLessons}</span>
          </div>
        </div>

        <nav className="flex-1 overflow-y-auto p-3 space-y-1">
          <p className="px-2 py-1 text-[0.6rem] font-bold uppercase tracking-widest text-muted-foreground">Lessons</p>
          {cls.lessons.map((lesson, i) => {
            const isActive = view.kind === 'lesson' && view.index === i
            const isDone = completedLessons.has(i)
            return (
              <button
                key={lesson.lesson}
                onClick={() => goToLesson(i)}
                className={cn(
                  'w-full flex items-start gap-3 rounded-xl px-3 py-2.5 text-left transition-colors',
                  isActive ? 'bg-primary/10 text-primary' : 'hover:bg-ink/5 text-ink',
                )}
              >
                <div className={cn(
                  'mt-0.5 shrink-0 size-5 rounded-full flex items-center justify-center text-[0.6rem] font-bold border',
                  isDone ? 'bg-emerald-500 border-emerald-500 text-white' : isActive ? 'border-primary text-primary' : 'border-ink/20 text-muted-foreground',
                )}>
                  {isDone ? <Check className="size-3" /> : lesson.lesson}
                </div>
                <div className="min-w-0">
                  <p className="text-xs font-semibold leading-tight truncate">{lesson.title}</p>
                  <p className="text-[0.65rem] text-muted-foreground mt-0.5">{lesson.duration}</p>
                </div>
              </button>
            )
          })}

          <div className="pt-2">
            <p className="px-2 py-1 text-[0.6rem] font-bold uppercase tracking-widest text-muted-foreground">Capstone</p>
            <button
              onClick={allLessonsComplete ? goToBuilder : undefined}
              className={cn(
                'w-full flex items-start gap-3 rounded-xl px-3 py-2.5 text-left transition-colors',
                !allLessonsComplete && 'opacity-50 cursor-not-allowed',
                view.kind === 'builder' ? 'bg-primary/10 text-primary' : allLessonsComplete ? 'hover:bg-ink/5 text-ink' : 'text-muted-foreground',
              )}
            >
              <div className={cn(
                'mt-0.5 shrink-0 size-5 rounded-full flex items-center justify-center border',
                view.kind === 'builder' ? 'border-primary text-primary' : 'border-ink/20 text-muted-foreground',
              )}>
                {allLessonsComplete ? <Sparkles className="size-3" /> : <Lock className="size-3" />}
              </div>
              <div className="min-w-0">
                <p className="text-xs font-semibold leading-tight">Prompt Builder</p>
                <p className="text-[0.65rem] text-muted-foreground mt-0.5">
                  {allLessonsComplete ? 'Build your prompt' : 'Complete all lessons first'}
                </p>
              </div>
            </button>
          </div>
        </nav>
      </aside>

      {/* Main content */}
      <div className="flex-1 min-w-0">
        {/* Mobile top bar */}
        <div className="sticky top-[4.5rem] z-20 flex items-center gap-3 border-b border-ink/10 bg-paper/95 backdrop-blur px-4 py-3 lg:hidden">
          <button
            onClick={() => setSidebarOpen(true)}
            className="inline-flex items-center gap-2 rounded-lg border border-ink/15 px-3 py-1.5 text-xs font-semibold text-ink hover:bg-ink/5"
          >
            <Menu className="size-3.5" />
            Course Menu
          </button>
          <span className="text-xs text-muted-foreground truncate">
            {view.kind === 'lesson' ? cls.lessons[view.index].title : 'Prompt Builder'}
          </span>
        </div>

        <AnimatePresence mode="wait">
          {view.kind === 'lesson' && currentLesson && (
            <motion.div
              key={`lesson-${view.index}`}
              initial={{ opacity: 0, y: 16 }}
              animate={{ opacity: 1, y: 0 }}
              exit={{ opacity: 0, y: -8 }}
              transition={{ duration: 0.25 }}
              className="max-w-2xl mx-auto px-4 py-10 md:py-14"
            >
              {/* Lesson header */}
              <div className="mb-8">
                <div className="flex items-center gap-2 mb-3">
                  <span className="text-[0.65rem] font-bold uppercase tracking-widest text-primary">
                    Lesson {currentLesson.lesson} of {totalLessons}
                  </span>
                  <span className="text-muted-foreground">·</span>
                  <span className="text-[0.65rem] text-muted-foreground">{currentLesson.duration}</span>
                </div>
                <h1 className="font-serif text-[clamp(1.7rem,4vw,2.5rem)] leading-tight text-ink">
                  {currentLesson.title}
                </h1>
                <p className="mt-3 text-[1.0625rem] text-muted-foreground leading-relaxed">
                  {currentLesson.intro}
                </p>
              </div>

              {/* Concepts */}
              <div className="mb-8 space-y-4">
                <div className="flex items-center gap-2 mb-4">
                  <BookOpen className="size-4 text-primary" />
                  <h2 className="text-sm font-bold uppercase tracking-wider text-ink">Key Concepts</h2>
                </div>
                {currentLesson.concepts.map((concept, i) => (
                  <div key={i} className="rounded-2xl border border-ink/10 bg-secondary/30 p-5">
                    <h3 className="font-semibold text-ink mb-2">{concept.title}</h3>
                    <p className="text-sm text-muted-foreground leading-relaxed">{concept.body}</p>
                  </div>
                ))}
              </div>

              {/* Examples */}
              <div className="mb-8">
                <div className="flex items-center gap-2 mb-4">
                  <PenLine className="size-4 text-primary" />
                  <h2 className="text-sm font-bold uppercase tracking-wider text-ink">Real Examples</h2>
                </div>
                <div className="space-y-3">
                  {currentLesson.examples.map((ex, i) => (
                    <div key={i} className={cn(
                      'rounded-2xl p-4 border',
                      i === 0 ? 'border-red-200 bg-red-50/50' : 'border-emerald-200 bg-emerald-50/50',
                    )}>
                      <p className={cn(
                        'text-[0.65rem] font-bold uppercase tracking-wider mb-2',
                        i === 0 ? 'text-red-500' : 'text-emerald-600',
                      )}>
                        {ex.label}
                      </p>
                      <p className="text-sm text-ink leading-relaxed italic">{ex.content}</p>
                    </div>
                  ))}
                </div>
              </div>

              {/* Insight */}
              <div className="mb-8 rounded-2xl bg-primary/8 border border-primary/20 p-5">
                <div className="flex items-start gap-3">
                  <Lightbulb className="size-4 text-primary shrink-0 mt-0.5" />
                  <div>
                    <p className="text-xs font-bold uppercase tracking-wider text-primary mb-1">Key Insight</p>
                    <p className="text-sm text-ink leading-relaxed">{currentLesson.insight}</p>
                  </div>
                </div>
              </div>

              {/* Practice tip */}
              <div className="mb-10 rounded-2xl bg-secondary/60 border border-ink/10 p-5">
                <div className="flex items-start gap-3">
                  <CheckCircle2 className="size-4 text-emerald-500 shrink-0 mt-0.5" />
                  <div>
                    <p className="text-xs font-bold uppercase tracking-wider text-emerald-600 mb-1">Practice Exercise</p>
                    <p className="text-sm text-ink leading-relaxed">{currentLesson.practiceTip}</p>
                  </div>
                </div>
              </div>

              {/* Navigation */}
              <div className="flex items-center gap-3">
                {view.index > 0 && (
                  <button
                    onClick={() => goToLesson(view.index - 1)}
                    className="inline-flex items-center gap-2 rounded-full border border-ink/15 px-5 py-3 text-sm font-semibold text-ink hover:bg-ink/5 transition-colors"
                  >
                    <ChevronLeft className="size-4" />
                    Previous
                  </button>
                )}
                <button
                  onClick={() => {
                    markComplete(view.index)
                    if (view.index < totalLessons - 1) {
                      goToLesson(view.index + 1)
                    } else {
                      goToBuilder()
                    }
                  }}
                  className="flex-1 inline-flex items-center justify-center gap-2 rounded-full bg-primary px-6 py-3 text-sm font-semibold text-primary-foreground hover:bg-primary/90 transition-colors"
                >
                  {completedLessons.has(view.index) ? (
                    view.index < totalLessons - 1 ? (
                      <><ChevronRight className="size-4" />Next Lesson</>
                    ) : (
                      <><Sparkles className="size-4" />Go to Prompt Builder</>
                    )
                  ) : (
                    view.index < totalLessons - 1 ? (
                      <><CheckCircle2 className="size-4" />Mark Complete & Continue</>
                    ) : (
                      <><Sparkles className="size-4" />Complete & Build Prompt</>
                    )
                  )}
                </button>
              </div>
            </motion.div>
          )}

          {view.kind === 'builder' && (
            <motion.div
              key="builder"
              initial={{ opacity: 0, y: 16 }}
              animate={{ opacity: 1, y: 0 }}
              exit={{ opacity: 0, y: -8 }}
              transition={{ duration: 0.25 }}
              className="max-w-2xl mx-auto px-4 py-10 md:py-14"
            >
              <div className="mb-8">
                <p className="text-[0.65rem] font-bold uppercase tracking-widest text-primary mb-2">
                  {cls.emoji} Prompt Builder — Capstone
                </p>
                <h1 className="font-serif text-[clamp(1.7rem,4vw,2.5rem)] leading-tight text-ink">
                  {generated ? 'Your Prompt is Ready!' : `Step ${builderStep + 1}: ${currentBuilderStep.title}`}
                </h1>
                {!generated && (
                  <p className="mt-2 text-sm text-muted-foreground">
                    Fill in the details below — the AI will generate a detailed, ready-to-use prompt for you.
                  </p>
                )}
              </div>

              {/* Builder progress */}
              {!generated && (
                <div className="mb-8 flex gap-1.5">
                  {cls.steps.map((s, i) => (
                    <div key={s.step} className={cn(
                      'h-1.5 flex-1 rounded-full transition-colors duration-300',
                      i < builderStep ? 'bg-primary' : i === builderStep ? 'bg-primary/60' : 'bg-ink/10',
                    )} />
                  ))}
                </div>
              )}

              <AnimatePresence mode="wait">
                {!generated ? (
                  <motion.div
                    key={`bstep-${builderStep}`}
                    initial={{ opacity: 0, x: 20 }}
                    animate={{ opacity: 1, x: 0 }}
                    exit={{ opacity: 0, x: -20 }}
                    transition={{ duration: 0.2 }}
                  >
                    <div className="space-y-5">
                      {currentBuilderStep.fields.map((field) => (
                        <div key={field.key}>
                          <label className="block text-sm font-semibold text-ink mb-1.5">
                            {field.label} <span className="text-destructive">*</span>
                          </label>
                          {field.type === 'textarea' ? (
                            <textarea
                              value={values[field.key] ?? ''}
                              onChange={(e) => setValue(field.key, e.target.value)}
                              placeholder={field.placeholder}
                              rows={3}
                              className="w-full rounded-xl border border-ink/15 bg-secondary/40 px-4 py-3 text-sm text-ink placeholder:text-muted-foreground focus:outline-none focus:border-primary/50 focus:ring-2 focus:ring-primary/10 transition-colors resize-none"
                            />
                          ) : field.type === 'select' ? (
                            <select
                              value={values[field.key] ?? ''}
                              onChange={(e) => setValue(field.key, e.target.value)}
                              className="w-full rounded-xl border border-ink/15 bg-secondary/40 px-4 py-3 text-sm text-ink focus:outline-none focus:border-primary/50 focus:ring-2 focus:ring-primary/10 transition-colors"
                            >
                              <option value="">— Select one —</option>
                              {field.options?.map((opt) => (
                                <option key={opt} value={opt}>{opt}</option>
                              ))}
                            </select>
                          ) : (
                            <input
                              type="text"
                              value={values[field.key] ?? ''}
                              onChange={(e) => setValue(field.key, e.target.value)}
                              placeholder={field.placeholder}
                              className="w-full rounded-xl border border-ink/15 bg-secondary/40 px-4 py-3 text-sm text-ink placeholder:text-muted-foreground focus:outline-none focus:border-primary/50 focus:ring-2 focus:ring-primary/10 transition-colors"
                            />
                          )}
                          {field.hint && <p className="mt-1 text-xs text-muted-foreground">{field.hint}</p>}
                        </div>
                      ))}
                    </div>

                    <div className="mt-8 flex items-center gap-3">
                      {builderStep > 0 && (
                        <button
                          onClick={() => setBuilderStep((s) => s - 1)}
                          className="inline-flex items-center gap-2 rounded-full border border-ink/15 px-5 py-3 text-sm font-semibold text-ink hover:bg-ink/5 transition-colors"
                        >
                          <ChevronLeft className="size-4" />
                          Back
                        </button>
                      )}
                      <button
                        onClick={handleBuilderNext}
                        disabled={!canProceedBuilder()}
                        className="flex-1 inline-flex items-center justify-center gap-2 rounded-full bg-primary px-6 py-3 text-sm font-semibold text-primary-foreground hover:bg-primary/90 disabled:opacity-40 disabled:cursor-not-allowed transition-colors"
                      >
                        {isLastBuilderStep ? (
                          <><Sparkles className="size-4" />Generate My Prompt</>
                        ) : (
                          <>Next Step<ChevronRight className="size-4" /></>
                        )}
                      </button>
                    </div>
                  </motion.div>
                ) : (
                  <motion.div
                    key="result"
                    initial={{ opacity: 0, y: 16 }}
                    animate={{ opacity: 1, y: 0 }}
                    transition={{ duration: 0.3 }}
                  >
                    <div className="relative rounded-2xl border border-primary/20 bg-primary/5 p-5">
                      <pre className="whitespace-pre-wrap text-sm text-ink leading-relaxed font-sans pr-16">
                        {generated}
                      </pre>
                      <button
                        onClick={handleCopy}
                        className={cn(
                          'absolute right-3 top-3 inline-flex items-center gap-1.5 rounded-full px-3 py-1.5 text-xs font-semibold transition-all',
                          copied ? 'bg-emerald-500 text-white' : 'bg-paper border border-ink/15 text-ink hover:bg-ink/5',
                        )}
                      >
                        {copied ? <Check className="size-3.5" /> : <Copy className="size-3.5" />}
                        {copied ? 'Copied!' : 'Copy'}
                      </button>
                    </div>

                    <div className="mt-6">
                      <p className="text-xs font-semibold text-muted-foreground uppercase tracking-wider mb-3">
                        Paste into any AI tool:
                      </p>
                      <div className="flex flex-wrap gap-2">
                        {AI_TOOLS.map((tool) => (
                          <a
                            key={tool.name}
                            href={tool.url}
                            target="_blank"
                            rel="noopener noreferrer"
                            className="inline-flex items-center gap-1.5 rounded-full border border-ink/15 bg-paper px-4 py-2 text-sm font-medium text-ink hover:bg-ink/5 transition-colors"
                          >
                            {tool.name}
                            <ChevronRight className="size-3.5 text-muted-foreground" />
                          </a>
                        ))}
                      </div>
                    </div>

                    <div className="mt-6 flex gap-3">
                      <button
                        onClick={handleReset}
                        className="inline-flex items-center gap-2 rounded-full border border-ink/15 px-5 py-3 text-sm font-semibold text-ink hover:bg-ink/5 transition-colors"
                      >
                        <RotateCcw className="size-4" />
                        Build Another
                      </button>
                      <button
                        onClick={() => goToLesson(0)}
                        className="inline-flex items-center gap-2 rounded-full border border-ink/15 px-5 py-3 text-sm font-semibold text-ink hover:bg-ink/5 transition-colors"
                      >
                        <BookOpen className="size-4" />
                        Review Lessons
                      </button>
                    </div>

                    <div className="mt-6 rounded-xl bg-secondary/60 px-4 py-3 text-sm text-muted-foreground leading-relaxed">
                      💡 <strong className="text-ink">Pro tip:</strong> After pasting, tell the AI to refine it — try "make it longer", "add more examples", or "rewrite in a more casual tone".
                    </div>
                  </motion.div>
                )}
              </AnimatePresence>
            </motion.div>
          )}
        </AnimatePresence>
      </div>
    </div>
  )
}
