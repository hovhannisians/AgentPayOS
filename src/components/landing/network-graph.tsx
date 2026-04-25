"use client"

import { useEffect, useState } from "react"

type Node = {
  id: string
  x: number
  y: number
  label: string
  kind: "agent" | "service" | "wallet"
}

type Edge = {
  from: string
  to: string
  delay: number
}

const nodes: Node[] = [
  { id: "a1", x: 80, y: 110, label: "agent_01", kind: "agent" },
  { id: "a2", x: 90, y: 280, label: "agent_02", kind: "agent" },
  { id: "a3", x: 520, y: 90, label: "agent_03", kind: "agent" },
  { id: "a4", x: 540, y: 300, label: "agent_04", kind: "agent" },
  { id: "s1", x: 300, y: 60, label: "search.api", kind: "service" },
  { id: "s2", x: 300, y: 340, label: "infer.api", kind: "service" },
  { id: "h", x: 305, y: 200, label: "lnd.hub", kind: "wallet" },
]

const edges: Edge[] = [
  { from: "a1", to: "h", delay: 0 },
  { from: "a2", to: "h", delay: 0.6 },
  { from: "a3", to: "h", delay: 1.2 },
  { from: "a4", to: "h", delay: 1.8 },
  { from: "h", to: "s1", delay: 0.3 },
  { from: "h", to: "s2", delay: 0.9 },
  { from: "a1", to: "s1", delay: 1.5 },
  { from: "a4", to: "s2", delay: 2.1 },
]

function nodeById(id: string) {
  return nodes.find((n) => n.id === id)!
}

export function NetworkGraph() {
  const [tick, setTick] = useState(0)

  useEffect(() => {
    const i = setInterval(() => setTick((t) => t + 1), 2400)
    return () => clearInterval(i)
  }, [])

  return (
    <div className="relative w-full h-full">
      <svg
        viewBox="0 0 600 400"
        className="w-full h-full"
        preserveAspectRatio="xMidYMid meet"
        aria-hidden="true"
      >
        <defs>
          <radialGradient id="hub-glow" cx="50%" cy="50%" r="50%">
            <stop offset="0%" stopColor="#f7931a" stopOpacity="0.5" />
            <stop offset="60%" stopColor="#f7931a" stopOpacity="0.05" />
            <stop offset="100%" stopColor="#f7931a" stopOpacity="0" />
          </radialGradient>
          <linearGradient id="edge-grad" x1="0%" y1="0%" x2="100%" y2="0%">
            <stop offset="0%" stopColor="#f7931a" stopOpacity="0" />
            <stop offset="50%" stopColor="#f7931a" stopOpacity="0.9" />
            <stop offset="100%" stopColor="#f7931a" stopOpacity="0" />
          </linearGradient>
          <filter id="soft-glow" x="-50%" y="-50%" width="200%" height="200%">
            <feGaussianBlur stdDeviation="2" result="blur" />
            <feMerge>
              <feMergeNode in="blur" />
              <feMergeNode in="SourceGraphic" />
            </feMerge>
          </filter>
        </defs>

        {/* Hub aura */}
        <circle cx="305" cy="200" r="140" fill="url(#hub-glow)" />

        {/* Edges (static base) */}
        {edges.map((e, i) => {
          const a = nodeById(e.from)
          const b = nodeById(e.to)
          return (
            <line
              key={`base-${i}`}
              x1={a.x}
              y1={a.y}
              x2={b.x}
              y2={b.y}
              stroke="#1f1f1f"
              strokeWidth={1}
            />
          )
        })}

        {/* Edges (animated dash flow) */}
        {edges.map((e, i) => {
          const a = nodeById(e.from)
          const b = nodeById(e.to)
          return (
            <line
              key={`flow-${i}`}
              x1={a.x}
              y1={a.y}
              x2={b.x}
              y2={b.y}
              stroke="#f7931a"
              strokeOpacity={0.55}
              strokeWidth={1}
              strokeDasharray="4 8"
              className="dash-flow"
              style={{ animationDelay: `${-e.delay * 2}s` }}
            />
          )
        })}

        {/* Packet pulses */}
        {edges.map((e, i) => {
          const a = nodeById(e.from)
          const b = nodeById(e.to)
          const key = `${tick}-${i}`
          return (
            <circle
              key={key}
              r={3}
              fill="#ffb547"
              filter="url(#soft-glow)"
              style={{
                offsetPath: `path('M ${a.x} ${a.y} L ${b.x} ${b.y}')`,
                offsetDistance: "0%",
                animation: `packet-travel 2.4s linear ${e.delay}s infinite`,
              } as React.CSSProperties}
            />
          )
        })}

        {/* Nodes */}
        {nodes.map((n) => {
          const isHub = n.kind === "wallet"
          const isService = n.kind === "service"
          const r = isHub ? 14 : 7
          return (
            <g key={n.id}>
              {isHub && (
                <circle
                  cx={n.x}
                  cy={n.y}
                  r={r + 6}
                  fill="none"
                  stroke="#f7931a"
                  strokeOpacity={0.4}
                  className="ping-soft"
                  style={{ transformOrigin: `${n.x}px ${n.y}px` }}
                />
              )}
              <circle
                cx={n.x}
                cy={n.y}
                r={r}
                fill={isHub ? "#f7931a" : "#0a0a0a"}
                stroke={isHub ? "#ffb547" : isService ? "#f5f5f5" : "#888"}
                strokeWidth={isHub ? 0 : 1.2}
              />
              {isHub && (
                <text
                  x={n.x}
                  y={n.y + 4}
                  textAnchor="middle"
                  fontSize="11"
                  fontWeight="700"
                  fill="#0a0a0a"
                  fontFamily="var(--font-geist-mono)"
                >
                  ⚡
                </text>
              )}
              {!isHub && (
                <circle
                  cx={n.x}
                  cy={n.y}
                  r={2.5}
                  fill={isService ? "#f5f5f5" : "#f7931a"}
                  className="pulse-dot"
                />
              )}

              {/* Label */}
              <g transform={`translate(${n.x + (isHub ? 22 : 12)}, ${n.y - 4})`}>
                <rect
                  x={0}
                  y={-9}
                  width={n.label.length * 6.4 + 14}
                  height={16}
                  fill="#0a0a0a"
                  stroke="#1f1f1f"
                />
                <text
                  x={7}
                  y={2}
                  fontSize="9"
                  fill="#888"
                  fontFamily="var(--font-geist-mono)"
                  letterSpacing="0.05em"
                >
                  {n.label}
                </text>
              </g>
            </g>
          )
        })}
      </svg>

      {/* Corner markers */}
      <Corner className="top-0 left-0" />
      <Corner className="top-0 right-0 rotate-90" />
      <Corner className="bottom-0 right-0 rotate-180" />
      <Corner className="bottom-0 left-0 -rotate-90" />
    </div>
  )
}

function Corner({ className = "" }: { className?: string }) {
  return (
    <div
      className={`absolute w-3 h-3 ${className}`}
      aria-hidden="true"
      style={{
        borderTop: "1px solid var(--lightning)",
        borderLeft: "1px solid var(--lightning)",
      }}
    />
  )
}
