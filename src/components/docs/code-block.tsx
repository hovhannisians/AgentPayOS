"use client"

import { useState, type ReactNode } from "react"

type Lang = "ts" | "tsx" | "js" | "bash" | "json" | "http" | "text"

export function CodeBlock({
  code,
  language = "ts",
  filename,
  showLineNumbers = false,
}: {
  code: string
  language?: Lang
  filename?: string
  showLineNumbers?: boolean
}) {
  const [copied, setCopied] = useState(false)

  const onCopy = async () => {
    try {
      await navigator.clipboard.writeText(code)
      setCopied(true)
      setTimeout(() => setCopied(false), 1400)
    } catch {}
  }

  const lines = code.split("\n")

  return (
    <div className="not-prose group relative my-6 border border-border bg-card text-[12.5px] leading-[1.65]">
      {/* corner brackets */}
      <span className="pointer-events-none absolute -top-px -left-px w-2 h-2 border-l border-t border-lightning" />
      <span className="pointer-events-none absolute -top-px -right-px w-2 h-2 border-r border-t border-lightning" />
      <span className="pointer-events-none absolute -bottom-px -left-px w-2 h-2 border-l border-b border-lightning" />
      <span className="pointer-events-none absolute -bottom-px -right-px w-2 h-2 border-r border-b border-lightning" />

      <div className="flex items-center justify-between border-b border-border pl-3 pr-2 h-9 text-[10px] tracking-widest uppercase">
        <div className="flex items-center gap-2 text-muted-foreground truncate">
          <span className="text-lightning">●</span>
          {filename ? (
            <span className="text-foreground/80">{filename}</span>
          ) : (
            <span>{language}</span>
          )}
          {filename && <span className="text-border">·</span>}
          {filename && <span>{language}</span>}
        </div>
        <button
          type="button"
          onClick={onCopy}
          className="inline-flex items-center gap-1.5 px-2 h-6 border border-border hover:border-lightning text-muted-foreground hover:text-foreground transition-colors"
        >
          {copied ? (
            <>
              <span className="text-lightning">✓</span>
              <span>copied</span>
            </>
          ) : (
            <>
              <CopyIcon className="w-3 h-3" />
              <span>copy</span>
            </>
          )}
        </button>
      </div>

      <div className="overflow-x-auto">
        <pre className="py-3 font-mono">
          <code className="block">
            {lines.map((line, i) => (
              <div key={i} className="flex items-start min-w-max px-3">
                {showLineNumbers && (
                  <span className="select-none w-8 pr-3 text-right text-border tabular-nums shrink-0">
                    {i + 1}
                  </span>
                )}
                <span className="whitespace-pre">{tokenize(line, language)}</span>
              </div>
            ))}
          </code>
        </pre>
      </div>
    </div>
  )
}

/* -------- Light token coloring (no dependency) -------- */

const KEYWORDS_TS = [
  "import","from","export","default","const","let","var","return","if","else",
  "function","async","await","new","class","extends","interface","type","enum",
  "for","while","do","switch","case","break","continue","throw","try","catch",
  "finally","this","super","static","public","private","protected","readonly",
  "implements","of","in","as","void","null","true","false","undefined",
]
const KEYWORDS_BASH = ["pnpm","npm","npx","yarn","bun","cd","ls","mkdir","echo","curl","cat","export","sudo","rm","mv","cp","node","git","agentpay"]

function tokenize(line: string, lang: Lang): ReactNode {
  if (line.length === 0) return <span>{" "}</span>

  // Whole-line comments
  if (lang === "bash") {
    if (line.trim().startsWith("#")) return <span className="text-muted-foreground italic">{line}</span>
    return colorBash(line)
  }

  if (lang === "http") return colorHttp(line)
  if (lang === "json") return colorJson(line)
  if (lang === "text") return <span className="text-foreground/90">{line}</span>

  // ts/tsx/js
  if (line.trim().startsWith("//")) return <span className="text-muted-foreground italic">{line}</span>
  return colorTs(line)
}

function colorTs(line: string): ReactNode {
  // Tokenize via regex with capture groups
  const out: ReactNode[] = []
  // strings, comments tail, numbers, keywords, identifiers, punct
  const regex = /("(?:\\.|[^"\\])*"|'(?:\\.|[^'\\])*'|`(?:\\.|[^`\\])*`)|(\/\/.*$)|(\b\d+(?:\.\d+)?\b)|(\b[A-Za-z_$][\w$]*\b)|([{}()\[\];,:.<>=+\-*/!?&|]+)|(\s+)/g
  let m: RegExpExecArray | null
  let last = 0
  while ((m = regex.exec(line))) {
    if (m.index > last) out.push(line.slice(last, m.index))
    if (m[1]) out.push(<span key={out.length} className="text-amber-300/90">{m[1]}</span>)
    else if (m[2]) out.push(<span key={out.length} className="text-muted-foreground italic">{m[2]}</span>)
    else if (m[3]) out.push(<span key={out.length} className="text-amber-300/90">{m[3]}</span>)
    else if (m[4]) {
      const w = m[4]
      if (KEYWORDS_TS.includes(w)) out.push(<span key={out.length} className="text-lightning">{w}</span>)
      else if (/^[A-Z]/.test(w)) out.push(<span key={out.length} className="text-foreground">{w}</span>)
      else out.push(<span key={out.length} className="text-foreground/85">{w}</span>)
    } else if (m[5]) {
      out.push(<span key={out.length} className="text-muted-foreground">{m[5]}</span>)
    } else if (m[6]) {
      out.push(m[6])
    }
    last = m.index + m[0].length
  }
  if (last < line.length) out.push(line.slice(last))
  return <>{out}</>
}

function colorBash(line: string): ReactNode {
  const out: ReactNode[] = []
  // prompt
  let rest = line
  if (/^\s*\$\s/.test(rest)) {
    const idx = rest.indexOf("$")
    out.push(rest.slice(0, idx))
    out.push(<span key="p" className="text-lightning">$</span>)
    rest = rest.slice(idx + 1)
  }
  const tokens = rest.split(/(\s+)/)
  tokens.forEach((t, i) => {
    if (/^\s+$/.test(t)) return out.push(t)
    if (KEYWORDS_BASH.includes(t)) return out.push(<span key={`k${i}`} className="text-lightning">{t}</span>)
    if (t.startsWith("--") || t.startsWith("-")) return out.push(<span key={`f${i}`} className="text-amber-300/90">{t}</span>)
    if (/^["'].*["']$/.test(t)) return out.push(<span key={`s${i}`} className="text-amber-300/90">{t}</span>)
    out.push(<span key={`x${i}`} className="text-foreground/85">{t}</span>)
  })
  return <>{out}</>
}

function colorJson(line: string): ReactNode {
  const out: ReactNode[] = []
  const regex = /("(?:\\.|[^"\\])*")(\s*:)?|\b(true|false|null)\b|\b(\d+(?:\.\d+)?)\b|([{}\[\],])/g
  let m: RegExpExecArray | null
  let last = 0
  while ((m = regex.exec(line))) {
    if (m.index > last) out.push(line.slice(last, m.index))
    if (m[1]) {
      if (m[2]) {
        out.push(<span key={out.length} className="text-foreground">{m[1]}</span>)
        out.push(<span key={out.length + 1} className="text-muted-foreground">{m[2]}</span>)
      } else {
        out.push(<span key={out.length} className="text-amber-300/90">{m[1]}</span>)
      }
    } else if (m[3]) out.push(<span key={out.length} className="text-lightning">{m[3]}</span>)
    else if (m[4]) out.push(<span key={out.length} className="text-amber-300/90">{m[4]}</span>)
    else if (m[5]) out.push(<span key={out.length} className="text-muted-foreground">{m[5]}</span>)
    last = m.index + m[0].length
  }
  if (last < line.length) out.push(line.slice(last))
  return <>{out}</>
}

function colorHttp(line: string): ReactNode {
  const methodMatch = /^(GET|POST|PUT|DELETE|PATCH|HEAD)\s/.exec(line)
  if (methodMatch) {
    return (
      <>
        <span className="text-lightning">{methodMatch[1]}</span>
        <span className="text-foreground/85">{line.slice(methodMatch[1].length)}</span>
      </>
    )
  }
  const headerMatch = /^([A-Za-z-]+):\s*(.*)$/.exec(line)
  if (headerMatch) {
    return (
      <>
        <span className="text-amber-300/90">{headerMatch[1]}</span>
        <span className="text-muted-foreground">: </span>
        <span className="text-foreground/85">{headerMatch[2]}</span>
      </>
    )
  }
  return <span className="text-foreground/85">{line}</span>
}

function CopyIcon({ className }: { className?: string }) {
  return (
    <svg className={className} viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.5">
      <rect x="9" y="9" width="11" height="11" />
      <path d="M5 15V5a1 1 0 0 1 1-1h10" />
    </svg>
  )
}
