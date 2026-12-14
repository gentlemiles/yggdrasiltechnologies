import { cn } from "@/lib/cn";

export type Hero3DVariant = "monolith" | "datacenter";

interface Hero3DFallbackProps {
  variant?: Hero3DVariant;
  statusLabel?: string;
  className?: string;
}

/**
 * Crisp high-contrast static SVG fallback rendered during Suspense hydration,
 * under `prefers-reduced-motion`, or on devices with constrained WebGL contexts.
 */
export function Hero3DFallback({
  variant = "monolith",
  statusLabel = "STATIC VECTOR MODE",
  className,
}: Hero3DFallbackProps) {
  return (
    <div
      className={cn(
        "relative flex h-full w-full items-center justify-center overflow-hidden rounded-xl border border-hairline bg-canvas bg-circuit-grid",
        className
      )}
    >
      {variant === "monolith" ? (
        <svg
          aria-hidden="true"
          viewBox="0 0 420 340"
          fill="none"
          xmlns="http://www.w3.org/2000/svg"
          className="h-full w-full max-w-[420px] p-6"
        >
          {/* Outer telemetry ring */}
          <circle
            cx="210"
            cy="170"
            r="128"
            stroke="#27272A"
            strokeWidth="1"
            strokeDasharray="6 6"
          />
          <circle cx="210" cy="170" r="96" stroke="#FACC15" strokeOpacity="0.28" strokeWidth="1" />

          {/* Central Obsidian Isometric Monolith */}
          <polygon
            points="210,74 282,116 210,158 138,116"
            fill="#1F1F24"
            stroke="#FACC15"
            strokeOpacity="0.7"
            strokeWidth="1.25"
          />
          <polygon
            points="138,116 210,158 210,248 138,206"
            fill="#111113"
            stroke="#3F3F46"
            strokeWidth="1.25"
          />
          <polygon
            points="282,116 210,158 210,248 282,206"
            fill="#161619"
            stroke="#27272A"
            strokeWidth="1.25"
          />

          {/* Floating Electric Yellow Accent Cube */}
          <polygon
            points="318,74 344,89 318,104 292,89"
            fill="#FFD60A"
            stroke="#09090B"
            strokeWidth="1"
          />
          <polygon
            points="292,89 318,104 318,134 292,119"
            fill="#EAB308"
            stroke="#09090B"
            strokeWidth="1"
          />
          <polygon
            points="344,89 318,104 318,134 344,119"
            fill="#CA8A04"
            stroke="#09090B"
            strokeWidth="1"
          />

          {/* Floating Matte Obsidian Satellite Cubes */}
          <polygon
            points="102,212 126,226 102,240 78,226"
            fill="#27272A"
            stroke="#FACC15"
            strokeOpacity="0.45"
            strokeWidth="1"
          />
          <polygon
            points="78,226 102,240 102,266 78,252"
            fill="#111113"
            stroke="#3F3F46"
            strokeWidth="1"
          />
          <polygon
            points="126,226 102,240 102,266 126,252"
            fill="#18181B"
            stroke="#27272A"
            strokeWidth="1"
          />

          {/* PCB Connector Lines */}
          <path
            d="M210 248V292H312M138 162H68V118"
            stroke="#FACC15"
            strokeOpacity="0.4"
            strokeWidth="1.25"
          />
          <circle cx="312" cy="292" r="3.5" fill="#FACC15" />
          <circle cx="68" cy="118" r="3.5" fill="#FACC15" />
        </svg>
      ) : (
        <svg
          aria-hidden="true"
          viewBox="0 0 460 320"
          fill="none"
          xmlns="http://www.w3.org/2000/svg"
          className="h-full w-full max-w-[460px] p-6"
        >
          {/* Modular Server Racks */}
          {[70, 185, 300].map((x, idx) => (
            <g key={x}>
              <rect
                x={x}
                y="56"
                width="90"
                height="182"
                rx="8"
                fill="#111113"
                stroke={idx === 1 ? "#FACC15" : "#3F3F46"}
                strokeWidth="1.25"
              />
              {[76, 104, 132, 160, 188, 212].map((y) => (
                <g key={y}>
                  <rect
                    x={x + 12}
                    y={y}
                    width="66"
                    height="14"
                    rx="3"
                    fill="#161619"
                    stroke="#27272A"
                    strokeWidth="1"
                  />
                  <circle
                    cx={x + 68}
                    cy={y + 7}
                    r="2.5"
                    fill={idx === 1 || y === 76 ? "#FACC15" : "#22C55E"}
                  />
                </g>
              ))}
            </g>
          ))}
          {/* Circuit Root Fiber Interconnect Bus */}
          <path
            d="M115 238V276H345V238M230 238V294"
            stroke="#FACC15"
            strokeOpacity="0.65"
            strokeWidth="1.5"
          />
          <circle cx="115" cy="276" r="4" fill="#FACC15" />
          <circle cx="230" cy="276" r="5" fill="#FFD60A" />
          <circle cx="345" cy="276" r="4" fill="#FACC15" />
        </svg>
      )}

      <span className="pointer-events-none absolute bottom-3 left-3 rounded-md border border-hairline bg-canvas/85 px-2.5 py-1 font-mono text-[10px] tracking-[0.14em] text-ink-muted uppercase">
        {statusLabel}
      </span>
    </div>
  );
}
