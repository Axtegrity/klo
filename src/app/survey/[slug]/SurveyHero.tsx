// Edge-to-edge hero for the "State of AI in the Black Church" survey intro.
// Drawn entirely in SVG (no raster image), so it fills any width without stretching.
// The art is decorative (aria-hidden); the headline and copy are real HTML.

const NODES: [number, number][] = [
  [1180, 40], [1290, 90], [1400, 30], [1500, 80], [1570, 20],
  [1230, 170], [1350, 150], [1460, 190], [1550, 150], [1300, 250],
  [1420, 270], [1520, 260],
];
const EDGES: [number, number][] = [
  [0, 1], [1, 2], [2, 3], [3, 4], [1, 5], [1, 6], [2, 6], [3, 7], [3, 8],
  [4, 8], [5, 6], [6, 7], [7, 8], [5, 9], [6, 9], [6, 10], [7, 10], [7, 11],
  [8, 11], [9, 10], [10, 11],
];

// Small deterministic generator so server and client render the same crowd.
function rng(seed: number) {
  let s = seed;
  return () => {
    s = (s * 1664525 + 1013904223) % 4294967296;
    return s / 4294967296;
  };
}

type Person = { x: number; y: number; r: number; hair: number; fill: string };

function buildCrowd(): Person[] {
  const rand = rng(7);
  const people: Person[] = [];
  const rows = [
    { y: 548, r: 17, step: 46, fill: "#183A7A" },
    { y: 580, r: 23, step: 62, fill: "#0F2656" },
    { y: 622, r: 31, step: 88, fill: "#081634" },
    { y: 676, r: 44, step: 150, fill: "#03060E" },
  ];
  rows.forEach((row, ri) => {
    for (let x = -20 + rand() * row.step * 0.5; x < 1640; x += row.step * (0.85 + rand() * 0.3)) {
      people.push({
        x,
        y: row.y + (rand() - 0.5) * 8,
        r: row.r * (0.9 + rand() * 0.22),
        hair: Math.floor(rand() * 4),
        fill: row.fill,
      });
    }
    void ri;
  });
  return people;
}

const CROWD = buildCrowd();

function PersonShape({ p }: { p: Person }) {
  const { x, y, r, hair, fill } = p;
  const shoulder = r * 2.6;
  return (
    <g fill={fill}>
      <path
        d={`M ${x - shoulder} ${y + r * 4} C ${x - shoulder} ${y + r * 1.6}, ${x - r * 1.3} ${y + r * 1.1}, ${x - r * 0.45} ${y + r * 0.95} L ${x + r * 0.45} ${y + r * 0.95} C ${x + r * 1.3} ${y + r * 1.1}, ${x + shoulder} ${y + r * 1.6}, ${x + shoulder} ${y + r * 4} Z`}
      />
      <ellipse cx={x} cy={y} rx={r * 0.82} ry={r} />
      {hair === 0 && (
        // natural, rounded hair
        <>
          <circle cx={x} cy={y - r * 0.55} r={r * 1.02} />
          <circle cx={x - r * 0.75} cy={y - r * 0.2} r={r * 0.5} />
          <circle cx={x + r * 0.75} cy={y - r * 0.2} r={r * 0.5} />
        </>
      )}
      {hair === 1 && (
        // twist-out / curls
        <>
          <circle cx={x - r * 0.55} cy={y - r * 0.85} r={r * 0.55} />
          <circle cx={x + r * 0.55} cy={y - r * 0.85} r={r * 0.55} />
          <circle cx={x} cy={y - r * 1.15} r={r * 0.6} />
          <circle cx={x - r * 0.9} cy={y - r * 0.3} r={r * 0.4} />
          <circle cx={x + r * 0.9} cy={y - r * 0.3} r={r * 0.4} />
        </>
      )}
      {hair === 2 && (
        // low cut
        <ellipse cx={x} cy={y - r * 0.15} rx={r * 0.9} ry={r * 1.05} />
      )}
      {hair === 3 && (
        // top bun / updo
        <>
          <circle cx={x} cy={y - r * 1.25} r={r * 0.5} />
          <ellipse cx={x} cy={y - r * 0.3} rx={r * 0.92} ry={r * 1.05} />
        </>
      )}
    </g>
  );
}

function Scene() {
  return (
    <g>
      {/* soft haze behind the church */}
      <ellipse cx="1330" cy="380" rx="520" ry="260" fill="url(#hz-haze)" />

      {/* low side wing */}
      <polygon points="830,440 1010,350 1010,610 830,610" fill="#0F2352" />
      <polygon points="830,440 1010,350 1010,368 830,458" fill="#2A4C9E" />
      {[862, 912].map((x) => (
        <rect key={x} x={x} y="500" width="16" height="44" rx="8" fill="url(#hz-glass)" opacity="0.5" />
      ))}

      {/* main facade */}
      <polygon points="1010,610 1010,300 1190,180 1190,610" fill="#102552" />
      <polygon points="1190,610 1190,180 1600,120 1600,610" fill="#1A3470" />
      <polygon points="1190,180 1600,120 1600,170 1190,235" fill="#0A1633" />
      <polygon points="1010,300 1190,180 1190,235 1010,350" fill="#223F85" opacity="0.7" />
      {/* rim light on the gable edge */}
      <line x1="1010" y1="300" x2="1190" y2="180" stroke="#5FA8FF" strokeOpacity="0.45" strokeWidth="2" />

      {/* cross */}
      <g className="hz-cross">
        <circle cx="1378" cy="270" r="140" fill="url(#hz-crossglow)" />
        <rect x="1370" y="205" width="16" height="130" rx="2" fill="#FFF1C2" />
        <rect x="1335" y="240" width="86" height="16" rx="2" fill="#FFF1C2" />
      </g>

      {/* tall stained-glass windows */}
      {[1250, 1440].map((x) => (
        <g key={x}>
          <rect x={x - 6} y="334" width="132" height="272" fill="#0A1633" />
          <rect x={x} y="340" width="120" height="260" fill="url(#hz-glass)" />
          <rect x={x} y="340" width="120" height="260" fill="url(#hz-glassglow)" />
          {[40, 80].map((dx) => (
            <line key={dx} x1={x + dx} y1="340" x2={x + dx} y2="600" stroke="#0A1633" strokeWidth="3" />
          ))}
          {[400, 460, 520].map((y) => (
            <line key={y} x1={x} y1={y} x2={x + 120} y2={y} stroke="#0A1633" strokeWidth="3" />
          ))}
          {/* a few coloured panes */}
          <rect x={x + 42} y="402" width="36" height="56" fill="#5B8CFF" opacity="0.55" />
          <rect x={x + 3} y="462" width="35" height="56" fill="#FFB347" opacity="0.5" />
          <rect x={x + 82} y="522" width="35" height="76" fill="#5B8CFF" opacity="0.4" />
        </g>
      ))}
      {/* entrance glow */}
      <rect x="1196" y="560" width="46" height="50" fill="#FFC970" opacity="0.5" />

      {/* ground glow */}
      <ellipse cx="1330" cy="620" rx="520" ry="46" fill="url(#hz-ground)" />

      {/* congregation */}
      {CROWD.map((p, i) => (
        <PersonShape key={i} p={p} />
      ))}
    </g>
  );
}

function Network({ className }: { className?: string }) {
  return (
    <g className={className}>
      {EDGES.map(([a, b], i) => (
        <line
          key={i}
          x1={NODES[a][0]} y1={NODES[a][1]} x2={NODES[b][0]} y2={NODES[b][1]}
          stroke="#68E9FA" strokeOpacity="0.45" strokeWidth="1.4"
        />
      ))}
      {NODES.map(([x, y], i) => (
        <g key={i} className="hz-node" style={{ animationDelay: `${(i % 5) * 0.7}s` }}>
          <circle cx={x} cy={y} r="9" fill="#22D3EE" opacity="0.18" />
          <circle cx={x} cy={y} r="3.6" fill="#BDF6FF" />
        </g>
      ))}
    </g>
  );
}

function Waves() {
  const wave = (amp: number, y: number, phase: number) => {
    let d = `M -20 ${y}`;
    for (let x = 0; x <= 1640; x += 40) {
      d += ` L ${x} ${y + Math.sin(x / 150 + phase) * amp}`;
    }
    return d;
  };
  return (
    <g fill="none" strokeLinecap="round">
      <path d={wave(26, 640, 0)} stroke="#22D3EE" strokeOpacity="0.35" strokeWidth="2" filter="url(#hz-soft)" />
      <path d={wave(26, 640, 0)} stroke="#68E9FA" strokeOpacity="1" strokeWidth="3" strokeDasharray="0.1 7" />
      <path d={wave(34, 668, 1.2)} stroke="#68E9FA" strokeOpacity="0.95" strokeWidth="3" strokeDasharray="0.1 9" />
      <path d={wave(20, 612, 2.4)} stroke="#22D3EE" strokeOpacity="0.8" strokeWidth="2.4" strokeDasharray="0.1 6" />
    </g>
  );
}

function Defs() {
  return (
    <defs>
      <linearGradient id="hz-sky" x1="0" y1="0" x2="0" y2="1">
        <stop offset="0" stopColor="#0B1B3F" />
        <stop offset="0.55" stopColor="#0B1730" />
        <stop offset="1" stopColor="#0D1117" />
      </linearGradient>
      <radialGradient id="hz-haze">
        <stop offset="0" stopColor="#2F63D9" stopOpacity="0.45" />
        <stop offset="1" stopColor="#2F63D9" stopOpacity="0" />
      </radialGradient>
      <radialGradient id="hz-crossglow">
        <stop offset="0" stopColor="#FFE9A8" stopOpacity="0.75" />
        <stop offset="1" stopColor="#FFE9A8" stopOpacity="0" />
      </radialGradient>
      <linearGradient id="hz-glass" x1="0" y1="0" x2="0" y2="1">
        <stop offset="0" stopColor="#FFD27A" />
        <stop offset="1" stopColor="#E8892B" />
      </linearGradient>
      <radialGradient id="hz-glassglow" cx="0.5" cy="0.7" r="0.7">
        <stop offset="0" stopColor="#FFF3C4" stopOpacity="0.6" />
        <stop offset="1" stopColor="#FFF3C4" stopOpacity="0" />
      </radialGradient>
      <radialGradient id="hz-ground">
        <stop offset="0" stopColor="#FFC970" stopOpacity="0.35" />
        <stop offset="1" stopColor="#FFC970" stopOpacity="0" />
      </radialGradient>
      <linearGradient id="hz-fade" x1="0" y1="0" x2="0" y2="1">
        <stop offset="0" stopColor="#0D1117" stopOpacity="0" />
        <stop offset="1" stopColor="#0D1117" stopOpacity="1" />
      </linearGradient>
      <linearGradient id="hz-scrim" x1="0" y1="0" x2="1" y2="0">
        <stop offset="0" stopColor="#0B1B3F" stopOpacity="0.92" />
        <stop offset="0.45" stopColor="#0B1B3F" stopOpacity="0.7" />
        <stop offset="0.8" stopColor="#0B1B3F" stopOpacity="0" />
      </linearGradient>
      <filter id="hz-soft" x="-5%" y="-50%" width="110%" height="200%">
        <feGaussianBlur stdDeviation="4" />
      </filter>
    </defs>
  );
}

const CSS = `
@keyframes hz-pulse { 0%,100% { opacity: .55 } 50% { opacity: 1 } }
@keyframes hz-glow { 0%,100% { opacity: .8 } 50% { opacity: 1 } }
.hz-node { animation: hz-pulse 4.5s ease-in-out infinite; }
.hz-cross { animation: hz-glow 6s ease-in-out infinite; }
@media (prefers-reduced-motion: reduce) {
  .hz-node, .hz-cross { animation: none; }
}
`;

export default function SurveyHero({
  title,
  subtitle,
  tagline,
}: {
  title: string;
  subtitle?: string | null;
  tagline: string;
}) {
  // Accent "AI" and "Black Church" in cyan for this survey's title.
  const parts = title.split(/(\bAI\b|Black Church)/);
  return (
    <section className="relative w-full overflow-hidden bg-[#0D1117] text-left">
      <style>{CSS}</style>

      {/* Shared gradients/filters (kept out of display:none so both scenes can use them) */}
      <svg aria-hidden="true" focusable="false" width="0" height="0" className="absolute">
        <Defs />
      </svg>

      {/* Wide scene (tablet and up) */}
      <svg
        aria-hidden="true"
        focusable="false"
        viewBox="0 0 1600 700"
        preserveAspectRatio="xMaxYMid slice"
        className="absolute inset-0 h-full w-full hidden md:block"
      >
        <rect width="1600" height="700" fill="url(#hz-sky)" />
        <Network />
        <Scene />
        <Waves />
        <rect width="1600" height="700" fill="url(#hz-scrim)" />
        <rect y="590" width="1600" height="110" fill="url(#hz-fade)" />
      </svg>

      {/* Tall scene (phones): same art, framed on the church and crowd */}
      <svg
        aria-hidden="true"
        focusable="false"
        viewBox="0 0 900 1460"
        preserveAspectRatio="xMaxYMax slice"
        className="absolute inset-0 h-full w-full md:hidden"
      >
        <rect width="900" height="1460" fill="url(#hz-sky)" />
        <g transform="translate(-720 620)">
          <Network className="opacity-60" />
          <Scene />
          <Waves />
        </g>
        <rect y="1280" width="900" height="180" fill="url(#hz-fade)" />
      </svg>

      <div className="relative mx-auto flex min-h-[800px] max-w-6xl flex-col px-6 pb-28 pt-28 md:min-h-[620px] md:px-10 md:pt-36 md:pb-32 lg:min-h-[640px]">
        <div className="max-w-[34rem]">
          <h1 className="font-display text-[clamp(2.25rem,6vw,4.25rem)] font-bold leading-[1.05] text-white [text-shadow:0_2px_24px_rgba(5,10,25,0.8)]">
            {parts.map((t, i) =>
              i % 2 === 1 ? (
                <span key={i} className="text-[#68E9FA]">{t}</span>
              ) : (
                <span key={i}>{t}</span>
              )
            )}
          </h1>
          <div className="mt-5 h-[3px] w-24 rounded bg-[#22D3EE]" />
          <p className="mt-6 text-lg leading-relaxed text-white/90 [text-shadow:0_1px_14px_rgba(5,10,25,0.9)] md:text-xl">
            {tagline}
          </p>
          {subtitle && (
            <p className="mt-3 text-base leading-relaxed text-[#BCD3E8] [text-shadow:0_1px_12px_rgba(5,10,25,0.9)]">
              {subtitle}
            </p>
          )}
        </div>
      </div>
    </section>
  );
}
