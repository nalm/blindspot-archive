"use client";

import { FocusProfile } from "@/types/archive";

interface BalanceRadarSvgProps {
  primary: FocusProfile;
  primaryLabel: string;
  compare?: FocusProfile;
  compareLabel?: string;
  size?: number;
  isGeneralTopic?: boolean;
}

export default function BalanceRadarSvg({
  primary,
  primaryLabel,
  compare,
  compareLabel,
  size = 270,
  isGeneralTopic = false,
}: BalanceRadarSvgProps) {
  const cx = 185;
  const cy = 142;
  const maxR = 80;

  const toPoint = (angleDeg: number, value: number) => {
    const rad = (angleDeg * Math.PI) / 180;
    const r = (Math.max(6, Math.min(100, value)) / 100) * maxR;
    return {
      x: cx + r * Math.cos(rad),
      y: cy + r * Math.sin(rad),
    };
  };

  const makePolygon = (profile: FocusProfile) => {
    const pts = [
      toPoint(-90, profile.p1Impeachment),
      toPoint(0, profile.p2Control),
      toPoint(90, profile.p1Independence),
      toPoint(180, profile.p2Deliberation),
    ];
    return pts.map((p) => `${p.x.toFixed(1)},${p.y.toFixed(1)}`).join(" ");
  };

  const ringLevels = [33, 66, 100];

  const topAxisLabel = isGeneralTopic
    ? "헌법·법률 · 책임"
    : "헌법 제65조 · 책임";
  const bottomAxisLabel = isGeneralTopic
    ? "헌법·법률 · 권리·독립"
    : "헌법 제103조 · 독립";

  const axes = [
    { name: topAxisLabel, val: primary.p1Impeachment },
    { name: "민주 통제·신뢰", val: primary.p2Control },
    { name: bottomAxisLabel, val: primary.p1Independence },
    { name: "숙의·절제", val: primary.p2Deliberation },
  ];
  const blindAxes = axes.filter((a) => a.val <= 25);

  return (
    <div className="flex flex-col items-center">
      <svg
        viewBox="0 0 370 284"
        style={{ width: "100%", maxWidth: `${size + 95}px`, height: "auto" }}
        role="img"
        aria-label="헌법과 법률 · 민주주의 가치 4축 사각지대 컴퍼스"
      >
        <defs>
          <pattern
            id="blindspotHatch"
            width="6"
            height="6"
            patternTransform="rotate(45 0 0)"
            patternUnits="userSpaceOnUse"
          >
            <line
              x1="0"
              y1="0"
              x2="0"
              y2="6"
              stroke="#d9b2a5"
              strokeWidth="1.4"
            />
          </pattern>
        </defs>

        {/* Full constitutional space (hatched = blindspot shadow) */}
        <polygon
          points={makePolygon({
            p1Impeachment: 100,
            p2Control: 100,
            p1Independence: 100,
            p2Deliberation: 100,
          })}
          fill="url(#blindspotHatch)"
          fillOpacity="0.52"
          stroke="#d5cdbc"
          strokeWidth="1"
        />

        {/* Grid rings */}
        {ringLevels.map((lvl) => (
          <polygon
            key={lvl}
            points={makePolygon({
              p1Impeachment: lvl,
              p2Control: lvl,
              p1Independence: lvl,
              p2Deliberation: lvl,
            })}
            fill="none"
            stroke="#cfc7b6"
            strokeWidth={lvl === 100 ? "1.3" : "0.8"}
            strokeDasharray={lvl === 66 ? "3 2" : undefined}
          />
        ))}

        {/* Crosshair axes */}
        <line
          x1={cx}
          y1={cy - maxR}
          x2={cx}
          y2={cy + maxR}
          stroke="#b8b0a0"
          strokeWidth="1"
        />
        <line
          x1={cx - maxR}
          y1={cy}
          x2={cx + maxR}
          y2={cy}
          stroke="#b8b0a0"
          strokeWidth="1"
        />

        {/* Optional Counter Overlay Polygon */}
        {compare && (
          <polygon
            points={makePolygon(compare)}
            fill="#264b3c"
            fillOpacity="0.18"
            stroke="#264b3c"
            strokeWidth="2.4"
            strokeDasharray="4 3"
          />
        )}

        {/* Primary Document Polygon */}
        <polygon
          points={makePolygon(primary)}
          fill="#243b53"
          fillOpacity="0.34"
          stroke="#1a1917"
          strokeWidth="2.5"
        />

        {/* Vertex Indicators */}
        {[
          { deg: -90, v: primary.p1Impeachment },
          { deg: 0, v: primary.p2Control },
          { deg: 90, v: primary.p1Independence },
          { deg: 180, v: primary.p2Deliberation },
        ].map((pt, i) => {
          const p = toPoint(pt.deg, pt.v);
          const isLow = pt.v <= 25;
          return (
            <circle
              key={i}
              cx={p.x}
              cy={p.y}
              r={isLow ? 5.5 : 4}
              fill={isLow ? "#b54a30" : "#1a1917"}
              stroke="#fdfbf7"
              strokeWidth="1.8"
            />
          );
        })}

        {/* Larger, Crisp Axis Labels (13px bold) */}
        <text
          x={cx}
          y={cy - maxR - 16}
          textAnchor="middle"
          fontSize="13"
          fontWeight="700"
          fill="#243b53"
        >
          {topAxisLabel}
        </text>

        <text
          x={cx}
          y={cy + maxR + 24}
          textAnchor="middle"
          fontSize="13"
          fontWeight="700"
          fill="#8a5a14"
        >
          {bottomAxisLabel}
        </text>

        <text
          x={cx + maxR + 12}
          y={cy + 5}
          textAnchor="start"
          fontSize="13"
          fontWeight="700"
          fill="#264b3c"
        >
          민주 통제
        </text>

        <text
          x={cx - maxR - 12}
          y={cy + 5}
          textAnchor="end"
          fontSize="13"
          fontWeight="700"
          fill="#4c3d5c"
        >
          숙의 · 절제
        </text>
      </svg>

      {/* Legible Legend */}
      <div className="mt-1 flex flex-wrap items-center justify-center gap-3 text-xs font-medium text-[#4a453c] sm:text-sm">
        <span className="inline-flex items-center gap-1.5">
          <span className="inline-block h-3 w-3 border border-[#1a1917] bg-[#243b53]/40" />
          {primaryLabel}
        </span>
        {compare && compareLabel && (
          <span className="inline-flex items-center gap-1.5">
            <span className="inline-block h-3 w-3 border border-dashed border-[#264b3c] bg-[#264b3c]/20" />
            {compareLabel}
          </span>
        )}
        <span className="inline-flex items-center gap-1.5 text-[#9b3d26]">
          <span className="inline-block h-3 w-3 rounded-full bg-[#b54a30]" />
          비워둔 축
        </span>
      </div>

      {blindAxes.length > 0 && (
        <div className="mt-2.5 w-full rounded-sm bg-[#fbf0ec] px-3.5 py-2 text-center text-xs font-semibold text-[#8d311b] sm:text-sm">
          빈 축: {blindAxes.map((a) => a.name).join(" · ")}
        </div>
      )}
    </div>
  );
}
