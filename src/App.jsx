import { useState, useEffect, useRef } from "react";

const PURPLE = "#6C5CE7";
const GREEN = "#00B894";

const PARAMS = [
  { key: "workHours", label: "Work Hours", max: 12, unit: "h" },
  { key: "tasks", label: "Tasks", max: 20, unit: "" },
  { key: "revenue", label: "Revenue", max: 5000, unit: "$" },
  { key: "outreach", label: "Outreach", max: 30, unit: "" },
  { key: "learning", label: "Learning", max: 4, unit: "h" },
  { key: "focus", label: "Focus", max: 10, unit: "" },
  { key: "discipline", label: "Discipline", max: 10, unit: "" },
];

function generateDate(base, offset) {
  const d = new Date(base);
  d.setDate(d.getDate() + offset);
  return d;
}

const BASE_DATE = new Date("2025-02-17");
const DATES = Array.from({ length: 20 }, (_, i) => generateDate(BASE_DATE, i));

function formatDate(d) {
  return d.toLocaleDateString("en-GB", { day: "2-digit", month: "short" });
}
function formatDayShort(d) {
  return d.toLocaleDateString("en-GB", { weekday: "short" });
}

function seededRand(seed) {
  let s = seed;
  return () => {
    s = (s * 16807 + 0) % 2147483647;
    return (s - 1) / 2147483646;
  };
}

function generateMockData() {
  const data = {};
  DATES.forEach((date, di) => {
    const key = formatDate(date);
    const rA = seededRand(di * 1000 + 1);
    const rB = seededRand(di * 1000 + 2);
    data[key] = {};
    PARAMS.forEach((p) => {
      data[key][p.key] = {
        a: parseFloat((rA() * p.max).toFixed(1)),
        b: parseFloat((rB() * p.max).toFixed(1)),
      };
    });
  });
  return data;
}

const MOCK_DATA = generateMockData();

function getScore(values) {
  let total = 0;
  PARAMS.forEach((p) => {
    total += (values[p.key] / p.max) * 10;
  });
  return Math.round((total / PARAMS.length) * 10) / 10;
}

function getDayClass(score) {
  if (score >= 8.5) return { label: "Excellent", color: "#00B894", bg: "#E8F8F4" };
  if (score >= 7) return { label: "Well Worked", color: "#0984E3", bg: "#E8F4FD" };
  if (score >= 5) return { label: "Average", color: "#FDCB6E", bg: "#FEF9EC" };
  if (score >= 3) return { label: "Poor", color: "#E17055", bg: "#FEF0ED" };
  return { label: "Wasted", color: "#B2BEC3", bg: "#F1F2F3" };
}

function getDotStyle(val, max) {
  const ratio = val / max;
  if (ratio >= 0.7) return "full";
  if (ratio >= 0.4) return "mid";
  return "low";
}

function Dot({ color, fill, size = 13, onClick, tooltip }) {
  const [hov, setHov] = useState(false);
  const alpha = fill === "full" ? 1 : fill === "mid" ? 0.5 : 0.2;
  const borderColor = fill === "full" ? color : `${color}88`;
  return (
    <div style={{ position: "relative", display: "inline-flex", alignItems: "center" }}>
      <div
        onClick={onClick}
        onMouseEnter={() => setHov(true)}
        onMouseLeave={() => setHov(false)}
        title={tooltip}
        style={{
          width: size,
          height: size,
          borderRadius: "50%",
          backgroundColor: `${color}${Math.round(alpha * 255).toString(16).padStart(2, "0")}`,
          border: `2px solid ${borderColor}`,
          cursor: "pointer",
          transition: "transform 0.15s ease, box-shadow 0.15s ease",
          transform: hov ? "scale(1.35)" : "scale(1)",
          boxShadow: hov ? `0 0 0 3px ${color}22` : "none",
        }}
      />
      {hov && (
        <div style={{
          position: "absolute",
          bottom: "calc(100% + 6px)",
          left: "50%",
          transform: "translateX(-50%)",
          background: "#2D3436",
          color: "#fff",
          fontSize: 10,
          padding: "3px 8px",
          borderRadius: 6,
          whiteSpace: "nowrap",
          zIndex: 100,
          pointerEvents: "none",
          fontFamily: "'DM Mono', monospace",
        }}>
          {tooltip}
        </div>
      )}
    </div>
  );
}

function Modal({ param, person, value, onSave, onClose }) {
  const [val, setVal] = useState(String(value));
  const inputRef = useRef();
  useEffect(() => { inputRef.current?.focus(); }, []);
  const color = person === "a" ? PURPLE : GREEN;
  const name = person === "a" ? "Person A" : "Person B";
  return (
    <div
      onClick={onClose}
      style={{
        position: "fixed", inset: 0, zIndex: 999,
        background: "rgba(0,0,0,0.18)",
        display: "flex", alignItems: "center", justifyContent: "center",
      }}
    >
      <div
        onClick={e => e.stopPropagation()}
        style={{
          background: "#fff",
          borderRadius: 16,
          padding: "28px 32px",
          minWidth: 280,
          boxShadow: "0 20px 60px rgba(0,0,0,0.14)",
          animation: "modalIn 0.18s cubic-bezier(.34,1.56,.64,1)",
        }}
      >
        <div style={{ display: "flex", alignItems: "center", gap: 10, marginBottom: 18 }}>
          <div style={{ width: 12, height: 12, borderRadius: "50%", background: color }} />
          <div style={{ fontFamily: "'DM Sans', sans-serif", fontWeight: 700, fontSize: 15, color: "#2D3436" }}>
            {name} — {param.label}
          </div>
        </div>
        <div style={{ fontSize: 12, color: "#636E72", fontFamily: "'DM Mono', monospace", marginBottom: 10 }}>
          Max: {param.max}{param.unit}
        </div>
        <input
          ref={inputRef}
          type="number"
          min={0}
          max={param.max}
          step={param.unit === "$" ? 50 : param.unit === "h" ? 0.5 : 1}
          value={val}
          onChange={e => setVal(e.target.value)}
          onKeyDown={e => e.key === "Enter" && onSave(parseFloat(val) || 0)}
          style={{
            width: "100%",
            border: `2px solid ${color}44`,
            borderRadius: 10,
            padding: "10px 14px",
            fontSize: 22,
            fontFamily: "'DM Mono', monospace",
            fontWeight: 700,
            color: color,
            outline: "none",
            boxSizing: "border-box",
            transition: "border-color 0.15s",
          }}
        />
        <div style={{ display: "flex", gap: 10, marginTop: 18 }}>
          <button
            onClick={() => onSave(parseFloat(val) || 0)}
            style={{
              flex: 1,
              background: color,
              color: "#fff",
              border: "none",
              borderRadius: 10,
              padding: "10px 0",
              fontFamily: "'DM Sans', sans-serif",
              fontWeight: 700,
              fontSize: 14,
              cursor: "pointer",
              transition: "opacity 0.15s",
            }}
          >
            Save
          </button>
          <button
            onClick={onClose}
            style={{
              flex: 1,
              background: "#F8F9FA",
              color: "#636E72",
              border: "none",
              borderRadius: 10,
              padding: "10px 0",
              fontFamily: "'DM Sans', sans-serif",
              fontWeight: 600,
              fontSize: 14,
              cursor: "pointer",
            }}
          >
            Cancel
          </button>
        </div>
      </div>
    </div>
  );
}

function ProgressBar({ val, max, color }) {
  const pct = Math.min(100, (val / max) * 100);
  return (
    <div style={{ width: "100%", height: 3, background: "#F0F0F5", borderRadius: 3, overflow: "hidden", marginTop: 4 }}>
      <div style={{
        width: `${pct}%`,
        height: "100%",
        background: color,
        borderRadius: 3,
        transition: "width 0.5s cubic-bezier(.4,0,.2,1)",
      }} />
    </div>
  );
}

export default function Dashboard() {
  const [selectedDate, setSelectedDate] = useState(formatDate(DATES[0]));
  const [data, setData] = useState(MOCK_DATA);
  const [compareMode, setCompareMode] = useState(false);
  const [modal, setModal] = useState(null);
  const sidebarRef = useRef();

  const dayData = data[selectedDate];

  const valuesA = {};
  const valuesB = {};
  PARAMS.forEach(p => {
    valuesA[p.key] = dayData[p.key].a;
    valuesB[p.key] = dayData[p.key].b;
  });

  const scoreA = getScore(valuesA);
  const scoreB = getScore(valuesB);
  const classA = getDayClass(scoreA);
  const classB = getDayClass(scoreB);

  function handleSave(paramKey, person, newVal) {
    const param = PARAMS.find(p => p.key === paramKey);
    const clamped = Math.min(param.max, Math.max(0, newVal));
    setData(prev => ({
      ...prev,
      [selectedDate]: {
        ...prev[selectedDate],
        [paramKey]: {
          ...prev[selectedDate][paramKey],
          [person]: clamped,
        },
      },
    }));
    setModal(null);
  }

  return (
    <>
      <style>{`
        @import url('https://fonts.googleapis.com/css2?family=DM+Sans:wght@400;500;600;700&family=DM+Mono:wght@400;500;700&display=swap');
        * { box-sizing: border-box; margin: 0; padding: 0; }
        body { background: #F4F3FF; font-family: 'DM Sans', sans-serif; }
        @keyframes modalIn {
          from { opacity: 0; transform: scale(0.92) translateY(10px); }
          to { opacity: 1; transform: scale(1) translateY(0); }
        }
        @keyframes fadeIn {
          from { opacity: 0; transform: translateY(6px); }
          to { opacity: 1; transform: translateY(0); }
        }
        .sidebar-date:hover { background: #EDE9FF !important; }
        .grid-cell:hover { background: #FAFAFE !important; }
      `}</style>

      <div style={{ display: "flex", height: "100vh", overflow: "hidden", background: "#F4F3FF" }}>

        {/* SIDEBAR */}
        <div style={{
          width: 200,
          flexShrink: 0,
          background: "#F8F9FA",
          borderRight: "1px solid #EBEBF5",
          display: "flex",
          flexDirection: "column",
          overflow: "hidden",
        }}>
          <div style={{
            padding: "20px 16px 12px",
            borderBottom: "1px solid #EBEBF5",
          }}>
            <div style={{
              fontFamily: "'DM Mono', monospace",
              fontWeight: 700,
              fontSize: 11,
              color: "#6C5CE7",
              letterSpacing: "0.12em",
              textTransform: "uppercase",
            }}>Tracker</div>
            <div style={{ fontFamily: "'DM Sans', sans-serif", fontWeight: 700, fontSize: 17, color: "#2D3436", marginTop: 2 }}>
              Feb–Mar 2025
            </div>
          </div>
          <div ref={sidebarRef} style={{ flex: 1, overflowY: "auto", padding: "8px 8px" }}>
            {DATES.map((d, i) => {
              const k = formatDate(d);
              const isActive = k === selectedDate;
              return (
                <div
                  key={k}
                  className="sidebar-date"
                  onClick={() => setSelectedDate(k)}
                  style={{
                    padding: "9px 12px",
                    borderRadius: 10,
                    cursor: "pointer",
                    background: isActive ? "#EDE9FF" : "transparent",
                    marginBottom: 2,
                    display: "flex",
                    alignItems: "center",
                    gap: 10,
                    transition: "background 0.15s",
                    borderLeft: isActive ? `3px solid ${PURPLE}` : "3px solid transparent",
                  }}
                >
                  <div>
                    <div style={{
                      fontFamily: "'DM Sans', sans-serif",
                      fontWeight: isActive ? 700 : 500,
                      fontSize: 13,
                      color: isActive ? PURPLE : "#2D3436",
                    }}>{k}</div>
                    <div style={{
                      fontSize: 10,
                      fontFamily: "'DM Mono', monospace",
                      color: isActive ? "#A899F0" : "#B2BEC3",
                      marginTop: 1,
                    }}>{formatDayShort(d)}</div>
                  </div>
                  {isActive && (
                    <div style={{
                      marginLeft: "auto",
                      width: 6, height: 6,
                      borderRadius: "50%",
                      background: PURPLE,
                    }} />
                  )}
                </div>
              );
            })}
          </div>
        </div>

        {/* MAIN AREA */}
        <div style={{ flex: 1, display: "flex", flexDirection: "column", overflow: "hidden" }}>

          {/* TOP BAR */}
          <div style={{
            background: "#fff",
            borderBottom: "1px solid #EBEBF5",
            padding: "14px 28px",
            display: "flex",
            alignItems: "center",
            justifyContent: "space-between",
            boxShadow: "0 2px 8px rgba(108,92,231,0.06)",
            zIndex: 10,
            flexShrink: 0,
          }}>
            <div style={{ display: "flex", alignItems: "center", gap: 14 }}>
              <div style={{
                fontFamily: "'DM Mono', monospace",
                fontWeight: 700,
                fontSize: 18,
                color: "#2D3436",
                letterSpacing: "-0.02em",
              }}>{selectedDate}</div>
              <div style={{ display: "flex", gap: 8 }}>
                {[
                  { label: "A", score: scoreA, cls: classA, color: PURPLE },
                  { label: "B", score: scoreB, cls: classB, color: GREEN },
                ].map(({ label, score, cls, color }) => (
                  <div key={label} style={{
                    display: "flex", alignItems: "center", gap: 6,
                    background: cls.bg,
                    borderRadius: 20,
                    padding: "4px 12px 4px 8px",
                    border: `1.5px solid ${cls.color}33`,
                  }}>
                    <div style={{ width: 8, height: 8, borderRadius: "50%", background: color }} />
                    <span style={{ fontFamily: "'DM Mono', monospace", fontSize: 12, fontWeight: 700, color: color }}>{score}</span>
                    <span style={{
                      fontSize: 11, fontWeight: 600,
                      color: cls.color,
                      fontFamily: "'DM Sans', sans-serif",
                    }}>{cls.label}</span>
                  </div>
                ))}
              </div>
            </div>

            {/* COMPARE TOGGLE */}
            <div style={{ display: "flex", alignItems: "center", gap: 10 }}>
              <span style={{ fontFamily: "'DM Sans', sans-serif", fontSize: 13, color: "#636E72", fontWeight: 500 }}>
                Compare Mode
              </span>
              <div
                onClick={() => setCompareMode(v => !v)}
                style={{
                  width: 44, height: 24,
                  borderRadius: 12,
                  background: compareMode ? PURPLE : "#DFE6E9",
                  cursor: "pointer",
                  position: "relative",
                  transition: "background 0.2s",
                }}
              >
                <div style={{
                  position: "absolute",
                  top: 3, left: compareMode ? 23 : 3,
                  width: 18, height: 18,
                  borderRadius: "50%",
                  background: "#fff",
                  boxShadow: "0 1px 4px rgba(0,0,0,0.18)",
                  transition: "left 0.2s cubic-bezier(.4,0,.2,1)",
                }} />
              </div>
            </div>
          </div>

          {/* LEGEND */}
          <div style={{
            background: "#fff",
            padding: "10px 28px",
            borderBottom: "1px solid #EBEBF5",
            display: "flex",
            alignItems: "center",
            gap: 20,
            flexShrink: 0,
          }}>
            {[
              { color: PURPLE, name: "Person A" },
              { color: GREEN, name: "Person B" },
            ].map(({ color, name }) => (
              <div key={name} style={{ display: "flex", alignItems: "center", gap: 7 }}>
                <div style={{ width: 10, height: 10, borderRadius: "50%", background: color }} />
                <span style={{ fontFamily: "'DM Sans', sans-serif", fontSize: 12, color: "#636E72", fontWeight: 500 }}>{name}</span>
              </div>
            ))}
            <div style={{ marginLeft: "auto", display: "flex", gap: 16, alignItems: "center" }}>
              {[
                { label: "Excellent", color: "#00B894" },
                { label: "Well Worked", color: "#0984E3" },
                { label: "Average", color: "#FDCB6E" },
                { label: "Poor", color: "#E17055" },
                { label: "Wasted", color: "#B2BEC3" },
              ].map(b => (
                <div key={b.label} style={{
                  fontSize: 10,
                  fontFamily: "'DM Sans', sans-serif",
                  fontWeight: 600,
                  color: b.color,
                  background: `${b.color}18`,
                  borderRadius: 20,
                  padding: "3px 9px",
                  border: `1px solid ${b.color}40`,
                }}>
                  {b.label}
                </div>
              ))}
            </div>
          </div>

          {/* PARAM HEADERS */}
          <div style={{
            background: "#fff",
            padding: "0 28px",
            display: "flex",
            alignItems: "stretch",
            borderBottom: "1.5px solid #EBEBF5",
            boxShadow: "0 3px 10px rgba(108,92,231,0.06)",
            position: "sticky",
            top: 0,
            zIndex: 5,
            flexShrink: 0,
          }}>
            {PARAMS.map((p) => (
              <div key={p.key} style={{
                flex: 1,
                padding: "13px 10px 11px",
                borderRight: "1px solid #F0F0F8",
              }}>
                <div style={{
                  fontFamily: "'DM Sans', sans-serif",
                  fontWeight: 700,
                  fontSize: 12,
                  color: "#2D3436",
                  letterSpacing: "0.01em",
                }}>
                  {p.label}
                </div>
                <div style={{
                  fontFamily: "'DM Mono', monospace",
                  fontSize: 10,
                  color: "#B2BEC3",
                  marginTop: 2,
                }}>
                  max {p.max}{p.unit}
                </div>
              </div>
            ))}
          </div>

          {/* GRID */}
          <div style={{
            flex: 1,
            overflowY: "auto",
            padding: "20px 28px",
            display: "flex",
            flexDirection: "column",
            gap: 0,
          }}>
            <div style={{
              background: "#fff",
              borderRadius: 16,
              overflow: "hidden",
              boxShadow: "0 4px 24px rgba(108,92,231,0.08)",
              border: "1px solid #EBEBF5",
              animation: "fadeIn 0.25s ease",
            }}>
              {/* VALUES ROW - Person A */}
              {[
                { person: "a", color: PURPLE, label: "A" },
                { person: "b", color: GREEN, label: "B" },
              ].map(({ person, color, label }) => (
                <div key={person} style={{
                  display: "flex",
                  alignItems: "stretch",
                  borderBottom: "1px solid #F5F5FA",
                }}>
                  {/* Row label */}
                  <div style={{
                    width: 48,
                    display: "flex",
                    alignItems: "center",
                    justifyContent: "center",
                    background: `${color}0A`,
                    borderRight: "1px solid #F0F0F8",
                    flexShrink: 0,
                  }}>
                    <div style={{
                      width: 22, height: 22,
                      borderRadius: "50%",
                      background: color,
                      display: "flex",
                      alignItems: "center",
                      justifyContent: "center",
                      color: "#fff",
                      fontFamily: "'DM Mono', monospace",
                      fontWeight: 700,
                      fontSize: 11,
                    }}>{label}</div>
                  </div>
                  {PARAMS.map((p) => {
                    const val = dayData[p.key][person];
                    const fillType = getDotStyle(val, p.max);
                    const pct = Math.min(100, (val / p.max) * 100);
                    return (
                      <div
                        key={p.key}
                        className="grid-cell"
                        style={{
                          flex: 1,
                          padding: "16px 12px",
                          borderRight: "1px solid #F0F0F8",
                          cursor: "pointer",
                          transition: "background 0.12s",
                          minWidth: 0,
                        }}
                        onClick={() => setModal({ param: p, person, value: val })}
                      >
                        <div style={{ display: "flex", alignItems: "center", gap: 7, marginBottom: 6 }}>
                          <Dot
                            color={color}
                            fill={fillType}
                            onClick={() => setModal({ param: p, person, value: val })}
                            tooltip="Click to edit score"
                          />
                          <span style={{
                            fontFamily: "'DM Mono', monospace",
                            fontWeight: 700,
                            fontSize: 14,
                            color: fillType === "full" ? color : fillType === "mid" ? `${color}BB` : `${color}66`,
                          }}>
                            {p.unit === "$" ? `$${val}` : `${val}${p.unit}`}
                          </span>
                        </div>
                        <ProgressBar val={val} max={p.max} color={color} />
                        {compareMode && (() => {
                          const other = person === "a" ? dayData[p.key].b : dayData[p.key].a;
                          const diff = val - other;
                          const sign = diff >= 0 ? "+" : "";
                          const diffColor = diff >= 0 ? "#00B894" : "#E17055";
                          return (
                            <div style={{
                              fontFamily: "'DM Mono', monospace",
                              fontSize: 10,
                              color: diffColor,
                              marginTop: 5,
                              fontWeight: 600,
                            }}>
                              {sign}{diff > 0 ? `+${Math.round((diff / (other || 1)) * 100)}%` : `${Math.round((diff / (val || 1)) * 100)}%`}
                            </div>
                          );
                        })()}
                      </div>
                    );
                  })}
                </div>
              ))}

              {/* TOTAL ROW */}
              <div style={{
                display: "flex",
                alignItems: "stretch",
                background: "#FAFAFE",
                borderTop: "2px solid #EBEBF5",
              }}>
                <div style={{
                  width: 48,
                  display: "flex",
                  alignItems: "center",
                  justifyContent: "center",
                  borderRight: "1px solid #F0F0F8",
                  flexShrink: 0,
                }}>
                  <span style={{ fontFamily: "'DM Mono', monospace", fontSize: 9, color: "#B2BEC3", textTransform: "uppercase", letterSpacing: "0.1em" }}>%</span>
                </div>
                {PARAMS.map((p) => {
                  const va = dayData[p.key].a;
                  const vb = dayData[p.key].b;
                  const pctA = Math.round((va / p.max) * 100);
                  const pctB = Math.round((vb / p.max) * 100);
                  return (
                    <div key={p.key} style={{
                      flex: 1,
                      padding: "10px 12px",
                      borderRight: "1px solid #F0F0F8",
                    }}>
                      <div style={{ display: "flex", gap: 4, marginBottom: 4 }}>
                        <span style={{ fontFamily: "'DM Mono', monospace", fontSize: 10, color: PURPLE, fontWeight: 700 }}>{pctA}%</span>
                        <span style={{ fontSize: 10, color: "#DFE6E9" }}>/</span>
                        <span style={{ fontFamily: "'DM Mono', monospace", fontSize: 10, color: GREEN, fontWeight: 700 }}>{pctB}%</span>
                      </div>
                      {/* Stacked bar */}
                      <div style={{ display: "flex", height: 4, borderRadius: 3, overflow: "hidden", background: "#EEF0F8", gap: 1 }}>
                        <div style={{ width: `${pctA}%`, background: PURPLE, borderRadius: 2, transition: "width 0.4s" }} />
                        <div style={{ width: `${pctB}%`, background: GREEN, borderRadius: 2, transition: "width 0.4s" }} />
                      </div>
                    </div>
                  );
                })}
              </div>
            </div>

            {/* SCORE SUMMARY */}
            <div style={{
              display: "flex",
              gap: 16,
              marginTop: 20,
            }}>
              {[
                { label: "Person A", score: scoreA, cls: classA, color: PURPLE },
                { label: "Person B", score: scoreB, cls: classB, color: GREEN },
              ].map(({ label, score, cls, color }) => (
                <div key={label} style={{
                  flex: 1,
                  background: "#fff",
                  borderRadius: 14,
                  padding: "18px 22px",
                  boxShadow: "0 2px 14px rgba(108,92,231,0.07)",
                  border: `1.5px solid ${color}22`,
                  display: "flex",
                  alignItems: "center",
                  justifyContent: "space-between",
                }}>
                  <div>
                    <div style={{ display: "flex", alignItems: "center", gap: 8, marginBottom: 4 }}>
                      <div style={{ width: 10, height: 10, borderRadius: "50%", background: color }} />
                      <span style={{ fontFamily: "'DM Sans', sans-serif", fontWeight: 700, fontSize: 13, color: "#2D3436" }}>{label}</span>
                    </div>
                    <div style={{
                      fontFamily: "'DM Mono', monospace",
                      fontWeight: 700,
                      fontSize: 32,
                      color: color,
                      lineHeight: 1,
                    }}>{score}<span style={{ fontSize: 14, fontWeight: 400, color: "#B2BEC3" }}>/10</span></div>
                  </div>
                  <div style={{
                    background: cls.bg,
                    color: cls.color,
                    borderRadius: 20,
                    padding: "6px 16px",
                    fontFamily: "'DM Sans', sans-serif",
                    fontWeight: 700,
                    fontSize: 13,
                    border: `1.5px solid ${cls.color}40`,
                  }}>{cls.label}</div>
                </div>
              ))}

              {compareMode && (
                <div style={{
                  flex: 1,
                  background: "#fff",
                  borderRadius: 14,
                  padding: "18px 22px",
                  boxShadow: "0 2px 14px rgba(108,92,231,0.07)",
                  border: "1.5px solid #F0F0F8",
                  display: "flex",
                  alignItems: "center",
                  justifyContent: "space-between",
                }}>
                  <div>
                    <div style={{ fontFamily: "'DM Sans', sans-serif", fontWeight: 700, fontSize: 13, color: "#636E72", marginBottom: 4 }}>Difference</div>
                    <div style={{
                      fontFamily: "'DM Mono', monospace",
                      fontWeight: 700,
                      fontSize: 32,
                      color: scoreA >= scoreB ? PURPLE : GREEN,
                      lineHeight: 1,
                    }}>
                      {scoreA >= scoreB ? "A" : "B"} +{Math.abs(scoreA - scoreB).toFixed(1)}
                    </div>
                  </div>
                  <div style={{
                    fontFamily: "'DM Mono', monospace",
                    fontSize: 22,
                    fontWeight: 700,
                    color: "#DFE6E9",
                  }}>vs</div>
                </div>
              )}
            </div>
          </div>
        </div>
      </div>

      {/* MODAL */}
      {modal && (
        <Modal
          param={modal.param}
          person={modal.person}
          value={modal.value}
          onSave={(v) => handleSave(modal.param.key, modal.person, v)}
          onClose={() => setModal(null)}
        />
      )}
    </>
  );
}