import { useState, useEffect, useCallback } from "react";
import {
  Activity, Bell, BarChart3, Zap, Check, ArrowUpRight,
  Clock, Shield, AlertTriangle, Radio, ChevronRight,
} from "lucide-react";
import { Squircle } from "@squircle-js/react";
import {
  getActiveJourney, getJourneyHealth, getActiveId,
  setActiveId, resetJourney, subscribe, LIFECYCLE_STATES,
} from "./journey/JourneyStore.js";
import { deriveBehaviourInsights } from "./journey/BehaviourAnalytics.js";
import { buildIntervention } from "./journey/InterventionEngine.js";
import { assistLabel } from "./journey/AssistRules.js";
import { SCENARIO_LIST } from "./journey/JourneyScenarios.js";

/* ── Helpers ── */
function timeSince(ts) {
  if (!ts) return "—";
  const s = Math.floor((Date.now() - ts) / 1000);
  if (s < 60) return `${s}s ago`;
  if (s < 3600) return `${Math.floor(s / 60)}m ago`;
  return `${Math.floor(s / 3600)}h ago`;
}
function fmtTime(ts) {
  if (!ts) return "—";
  return new Date(ts).toLocaleTimeString("en-US", { hour: "2-digit", minute: "2-digit", second: "2-digit", hour12: true });
}

const CH_COLOR = {
  website:  "bg-sky-100 text-sky-700",
  whatsapp: "bg-emerald-100 text-emerald-700",
  gmail:    "bg-red-100 text-red-700",
  sms:      "bg-violet-100 text-violet-700",
};
const CH_DOT = {
  website: "bg-sky-500", whatsapp: "bg-emerald-500", gmail: "bg-red-500", sms: "bg-violet-500",
};
const DECISION_PILL = {
  Assist:   "bg-amber-100 text-amber-800",
  Suppress: "bg-emerald-100 text-emerald-800",
  Wait:     "bg-blue-100 text-blue-800",
  None:     "bg-gray-100 text-gray-500",
};
const ASSIST_PILL = {
  educate:  "bg-orange-100 text-orange-800",
  guide:    "bg-indigo-100 text-indigo-800",
  escalate: "bg-red-100 text-red-800",
  wait:     "bg-gray-100 text-gray-500",
};
const SIG_PILL = {
  Low:    "bg-emerald-50 text-emerald-700",
  Medium: "bg-amber-50 text-amber-700",
  High:   "bg-red-50 text-red-700",
  Active: "bg-emerald-50 text-emerald-700",
  ShortPause: "bg-amber-50 text-amber-700",
  DeliberatePause: "bg-red-50 text-red-700",
};
const HEALTH_PILL = {
  "Healthy":  "bg-emerald-50 text-emerald-700",
  "Moderate": "bg-amber-50 text-amber-700",
  "At Risk":  "bg-red-50 text-red-700",
};
const HIGH_SIGNAL = new Set([
  "Channel Switch","Resumed","Step Completed","Document Uploaded",
  "Upload Failed","EMI Edit","KYC Retry","Repayment Revisit",
  "Validation Failed","Application Submitted",
]);
const EV_ICON = {
  "Channel Switch":"⇄","Resumed":"▶","Step Completed":"✓",
  "Document Uploaded":"📎","Upload Failed":"✗","EMI Edit":"✏",
  "KYC Retry":"↺","Repayment Revisit":"👁","Validation Failed":"⚠",
  "Application Submitted":"🎉","Consent Toggled":"☑",
};

/* ── Sidebar ── */
function Sidebar({ activePersonaId }) {
  const nav = [
    [Activity,    "Journey Feed",   true],
    [BarChart3,   "Signals",        false],
    [Bell,        "Interventions",  false],
    [Shield,      "Health",         false],
  ];
  return (
    <Squircle cornerRadius={20} cornerSmoothing={1} asChild>
      <aside className="w-full lg:w-[180px] flex-shrink-0 bg-white p-3 lg:p-4 flex flex-row lg:flex-col gap-2 lg:gap-6 overflow-x-auto lg:overflow-visible">
        <div className="flex items-center gap-2 px-2 py-1 flex-shrink-0">
          <Zap size={16} className="text-indigo-600" />
          <span className="hidden sm:inline font-bold text-sm text-gray-900 tracking-wide">VYNQE</span>
        </div>
        <div className="flex-shrink-0 lg:flex-shrink lg:w-full">
          <div className="hidden lg:block text-[10px] font-semibold text-gray-400 uppercase tracking-widest px-2 mb-2">Mission Control</div>
          <nav className="flex flex-row lg:flex-col gap-1">
            {nav.map(([Icon, label, active]) => (
              <Squircle key={label} cornerRadius={12} cornerSmoothing={1} asChild>
                <button className={`flex items-center gap-2.5 px-2.5 lg:px-3 py-2 text-sm font-medium border-none cursor-pointer text-left transition-colors whitespace-nowrap ${active ? "bg-gray-900 text-white" : "bg-transparent text-gray-500 hover:bg-gray-50"}`}>
                  <Icon size={16} />
                  <span className="hidden lg:inline">{label}</span>
                </button>
              </Squircle>
            ))}
          </nav>
        </div>
        {/* Persona switcher in sidebar */}
        <div className="flex-shrink-0 lg:flex-shrink lg:w-full">
          <div className="hidden lg:block text-[10px] font-semibold text-gray-400 uppercase tracking-widest px-2 mb-2">Personas</div>
          <div className="flex flex-row lg:flex-col gap-1">
            {SCENARIO_LIST.map(s => {
              const isActive = s.id === activePersonaId;
              return (
                <Squircle key={s.id} cornerRadius={12} cornerSmoothing={1} asChild>
                  <button
                    onClick={() => { resetJourney(s.id); setActiveId(s.id); }}
                    className={`flex items-center gap-2 px-2.5 lg:px-3 py-2 text-xs font-medium border-none cursor-pointer text-left transition-colors whitespace-nowrap ${isActive ? "bg-indigo-600 text-white" : "bg-transparent text-gray-500 hover:bg-gray-50"}`}
                  >
                    <span className={`w-1.5 h-1.5 rounded-full flex-shrink-0 ${isActive ? "bg-white" : "bg-gray-300"}`} />
                    <span className="hidden lg:inline truncate">{s.label}</span>
                  </button>
                </Squircle>
              );
            })}
          </div>
        </div>
      </aside>
    </Squircle>
  );
}

/* ── Stat Card (same pattern as old Dashboard) ── */
function StatCard({ label, sub, value, bg, icon: Icon }) {
  return (
    <Squircle cornerRadius={20} cornerSmoothing={1} asChild className="flex-1 min-w-[130px]">
      <div className={`border border-white p-4 flex flex-col justify-between min-h-[100px] ${bg}`}>
        <div>
          <h4 className="text-sm font-bold text-gray-900 m-0">{label}</h4>
          <p className="text-[11px] text-gray-500 mt-0.5 mb-0">{sub}</p>
        </div>
        <div className="flex items-center justify-between mt-3">
          <span className="text-2xl font-bold text-gray-900">{value}</span>
          <Squircle cornerRadius={999} cornerSmoothing={1} asChild>
            <div className="w-8 h-8 bg-gray-900 text-white flex items-center justify-center flex-shrink-0">
              {Icon ? <Icon size={13} /> : <ArrowUpRight size={14} />}
            </div>
          </Squircle>
        </div>
      </div>
    </Squircle>
  );
}

/* ── Pill badge ── */
function Pill({ label, cls }) {
  return (
    <span className={`inline-flex items-center text-[10px] font-700 font-bold px-2.5 py-0.5 rounded-full whitespace-nowrap ${cls || "bg-gray-100 text-gray-600"}`}>
      {label}
    </span>
  );
}

/* ── Journey Identity + Health ── */
function IdentitySection({ journey, health }) {
  const ch = journey?.lastChannel;
  const continuityScore = journey ? Math.min(100, Math.round(
    (journey.progress > 0 ? 30 : 0) +
    (journey.visitedChannels.length > 1 ? 40 : journey.visitedChannels.length === 1 ? 20 : 0) +
    (journey.timeline.length > 5 ? 30 : journey.timeline.length > 0 ? 15 : 0)
  )) : 0;

  return (
    <div className="flex flex-col sm:flex-row gap-4 mt-4">
      {/* Journey ID card */}
      <Squircle cornerRadius={20} cornerSmoothing={1} asChild className="flex-1 min-w-[180px]">
        <div className="bg-gray-900 p-4 flex flex-col justify-between min-h-[100px]">
          <div>
            <p className="text-[10px] font-semibold text-white/50 uppercase tracking-widest m-0">Journey ID</p>
            <h4 className="text-base font-bold text-white m-0 mt-1 font-mono tracking-wider">
              {journey?.journeyId || "—"}
            </h4>
            <p className="text-[11px] text-white/60 mt-1 m-0">{journey?.product || "—"}</p>
          </div>
          <div className="flex items-center gap-2 mt-3">
            {ch && <Pill label={ch} cls={`${CH_COLOR[ch] || "bg-gray-700 text-white"}`} />}
            <span className="text-[10px] text-white/40">{timeSince(journey?.lastSeenAt)}</span>
          </div>
        </div>
      </Squircle>

      {/* Stat cards */}
      <StatCard label="Journey Progress" sub="Application completion" value={`${journey?.progress || 0}%`} bg="bg-blue-50" />
      <StatCard label="Continuity Score" sub="Multi-channel signal" value={`${continuityScore}%`} bg="bg-orange-50" icon={Radio} />
      <StatCard label="Events Captured" sub="Trackflow interactions" value={journey?.timeline?.length || 0} bg="bg-violet-50" icon={Activity} />
    </div>
  );
}

/* ── Health + Lifecycle strip ── */
function HealthStrip({ journey, health }) {
  const current = journey?.lifecycleState || "Exploring";

  return (
    <div className="flex flex-col sm:flex-row gap-4 mt-4">
      {/* Health pills */}
      <Squircle cornerRadius={20} cornerSmoothing={1} asChild className="flex-1">
        <div className="bg-white p-4">
          <h3 className="text-sm font-bold text-gray-900 m-0 mb-3">Journey Health</h3>
          <div className="flex flex-wrap gap-2">
            {health ? Object.entries(health).map(([key, val]) => (
              <div key={key} className="flex flex-col items-start gap-1">
                <span className="text-[9px] font-semibold text-gray-400 uppercase tracking-wider">{key}</span>
                <Pill label={val} cls={HEALTH_PILL[val]} />
              </div>
            )) : <span className="text-xs text-gray-400">Interact to generate health signals</span>}
          </div>
        </div>
      </Squircle>

      {/* Lifecycle timeline */}
      <Squircle cornerRadius={20} cornerSmoothing={1} asChild className="flex-1">
        <div className="bg-white p-4">
          <h3 className="text-sm font-bold text-gray-900 m-0 mb-3">Lifecycle State</h3>
          <div className="flex items-center gap-0 overflow-x-auto">
            {LIFECYCLE_STATES.map((state, i) => {
              const isActive = state === current;
              const idx = LIFECYCLE_STATES.indexOf(current);
              const isPast = i < idx;
              return (
                <div key={state} className="flex items-center flex-1 min-w-0">
                  <div className="flex flex-col items-center flex-1">
                    <div className={`w-6 h-6 rounded-full flex items-center justify-center text-[10px] font-bold flex-shrink-0 transition-all ${isActive ? "bg-gray-900 text-white ring-2 ring-indigo-300 ring-offset-1" : isPast ? "bg-indigo-100 text-indigo-700" : "bg-gray-100 text-gray-300"}`}>
                      {isPast ? "✓" : i + 1}
                    </div>
                    <span className={`text-[8px] font-semibold mt-1 text-center leading-tight max-w-[48px] ${isActive ? "text-gray-900" : isPast ? "text-gray-600" : "text-gray-300"}`}>
                      {state}
                    </span>
                  </div>
                  {i < LIFECYCLE_STATES.length - 1 && (
                    <div className={`h-[2px] w-3 flex-shrink-0 mb-4 ${isPast || isActive ? "bg-indigo-400" : "bg-gray-200"}`} />
                  )}
                </div>
              );
            })}
          </div>
        </div>
      </Squircle>
    </div>
  );
}

/* ── Trackflow Feed + Model-1 (main content row) ── */
function MainContent({ journey }) {
  const timeline = journey?.timeline || [];
  const recent = [...timeline].reverse().slice(0, 14);
  const assist = journey?.activeAssist;
  const decision = assist?.decision || "None";

  return (
    <div className="flex flex-col lg:flex-row gap-4 mt-4 flex-1">
      {/* Trackflow feed */}
      <Squircle cornerRadius={20} cornerSmoothing={1} asChild className="flex-1">
        <div className="bg-white p-4 sm:p-5">
          <div className="flex items-center justify-between mb-3">
            <div>
              <h3 className="text-sm font-bold text-gray-900 m-0">Live Trackflow</h3>
              <p className="text-[11px] text-gray-400 mt-0.5 mb-0">Real-time interaction stream</p>
            </div>
            <Squircle cornerRadius={999} cornerSmoothing={1} asChild>
              <span className="text-[10px] font-semibold bg-gray-100 text-gray-500 px-3 py-1.5">
                {timeline.length} events
              </span>
            </Squircle>
          </div>
          {recent.length === 0 ? (
            <div className="text-xs text-gray-300 text-center py-8">Waiting for interaction…</div>
          ) : (
            <div className="flex flex-col gap-1 max-h-[260px] overflow-y-auto scrollbar-none">
              {recent.map((e, i) => {
                const hi = HIGH_SIGNAL.has(e.type);
                const chCls = CH_COLOR[e.channel] || "bg-gray-100 text-gray-500";
                return (
                  <div key={i} className={`flex items-start gap-2.5 px-2.5 py-2 rounded-lg ${hi ? "bg-gray-50 border-l-2 border-indigo-500" : ""}`}>
                    <span className="text-[13px] flex-shrink-0 mt-0.5 text-gray-400">{EV_ICON[e.type] || "·"}</span>
                    <div className="flex-1 min-w-0">
                      <div className={`text-[11px] truncate ${hi ? "font-semibold text-gray-900" : "text-gray-500"}`}>{e.label}</div>
                      <div className="flex items-center gap-2 mt-0.5">
                        {e.channel && <span className={`text-[9px] font-bold px-1.5 py-0.5 rounded-full ${chCls}`}>{e.channel}</span>}
                        <span className="text-[9px] text-gray-300">{fmtTime(e.timestamp)}</span>
                      </div>
                    </div>
                  </div>
                );
              })}
            </div>
          )}
        </div>
      </Squircle>

      {/* Model-1 panel */}
      <Squircle cornerRadius={20} cornerSmoothing={1} asChild className="w-full lg:w-[280px] flex-shrink-0">
        <div className="bg-white p-4 sm:p-5 relative">
          <h3 className="text-sm font-bold text-gray-900 m-0 mb-3">Model-1</h3>

          {/* Decision + type */}
          <div className="flex flex-wrap gap-2 mb-3">
            <Pill label={decision} cls={DECISION_PILL[decision]} />
            {assist?.type && <Pill label={assistLabel(assist.type)} cls={ASSIST_PILL[assist.type] || "bg-gray-100 text-gray-500"} />}
          </div>

          {/* Interpretation */}
          <p className={`text-[11px] leading-relaxed mb-3 ${assist?.interpretation ? "text-gray-700" : "text-gray-400 italic"}`}>
            {assist?.interpretation || "Interact with the borrower journey to generate signals."}
          </p>

          {/* Observed list */}
          {assist?.observed?.length > 0 && (
            <div>
              <p className="text-[9px] font-semibold text-gray-400 uppercase tracking-widest mb-2">Observed</p>
              <div className="flex flex-col gap-1.5">
                {assist.observed.map((obs, i) => (
                  <div key={i} className="flex items-start gap-1.5 text-[11px] text-gray-600">
                    <ChevronRight size={11} className="text-indigo-400 mt-0.5 flex-shrink-0" />
                    {obs}
                  </div>
                ))}
              </div>
            </div>
          )}

          {/* Channels visited */}
          <div className="mt-3 pt-3 border-t border-gray-100">
            <p className="text-[9px] font-semibold text-gray-400 uppercase tracking-widest mb-2">Channels</p>
            <div className="flex flex-wrap gap-1.5">
              {(journey?.visitedChannels || []).length === 0
                ? <span className="text-[10px] text-gray-300">None yet</span>
                : (journey?.visitedChannels || []).map((ch, i) => (
                    <span key={i} className={`text-[9px] font-bold px-2 py-0.5 rounded-full ${CH_COLOR[ch] || "bg-gray-100 text-gray-500"}`}>{ch}</span>
                  ))}
            </div>
          </div>
        </div>
      </Squircle>
    </div>
  );
}

/* ── Behaviour Signals + Intervention ── */
function AssistanceSection({ journey, onTriggerAssist, interventionStatus }) {
  const insights = journey ? deriveBehaviourInsights(journey) : null;
  const intervention = journey ? buildIntervention(journey) : null;
  const sent = interventionStatus === "sent";

  const signals = insights ? [
    { label: "Affordability", level: insights.affordabilitySensitivity.level, basis: insights.affordabilitySensitivity.basis },
    { label: "Verification",  level: insights.verificationFriction.level,     basis: insights.verificationFriction.basis },
    { label: "Continuation",  level: insights.continuationIntent.level,       basis: insights.continuationIntent.basis },
    { label: "Pause",         level: insights.pauseBehaviour.type,            basis: insights.pauseBehaviour.basis },
  ] : [];

  return (
    <div className="flex flex-col lg:flex-row gap-4 mt-4">
      {/* Behaviour signals */}
      <Squircle cornerRadius={20} cornerSmoothing={1} asChild className="flex-1">
        <div className="bg-white p-4 sm:p-5">
          <h3 className="text-sm font-bold text-gray-900 m-0 mb-3">Behaviour Signals</h3>
          <div className="grid grid-cols-2 gap-3">
            {signals.map(({ label, level, basis }) => (
              <div key={label} className="bg-gray-50 border border-gray-100 rounded-xl p-3">
                <p className="text-[9px] font-semibold text-gray-400 uppercase tracking-wider m-0 mb-1.5">{label}</p>
                <Pill label={level || "—"} cls={SIG_PILL[level] || "bg-gray-100 text-gray-500"} />
                <p className="text-[10px] text-gray-500 mt-2 m-0 leading-snug">{basis}</p>
              </div>
            ))}
          </div>
        </div>
      </Squircle>

      {/* Intervention card — same style as old promo banner + performance card */}
      <Squircle cornerRadius={20} cornerSmoothing={1} asChild className="w-full lg:w-[300px] flex-shrink-0">
        <div className="relative bg-gradient-to-br from-indigo-950 via-indigo-800 to-violet-700 p-4 sm:p-5 flex flex-col justify-between min-h-[180px]">
          <div>
            <Squircle cornerRadius={999} cornerSmoothing={1} asChild>
              <span className="inline-flex items-center gap-1 text-[10px] font-semibold bg-white/10 text-white/80 px-2.5 py-1 w-fit mb-3">
                <span className={`w-1.5 h-1.5 rounded-full ${intervention ? "bg-amber-400" : "bg-emerald-400"}`} />
                {intervention ? "Intervention Ready" : "No Action Needed"}
              </span>
            </Squircle>

            {intervention ? (
              <>
                <p className="text-[10px] font-semibold text-white/60 uppercase tracking-wider m-0 mb-1">{intervention.label} · {intervention.channel}</p>
                <p className="text-[12px] text-white/90 leading-relaxed m-0 mb-2">"{intervention.message}"</p>
                <p className="text-[10px] text-white/50 m-0">{intervention.confidence}% confidence</p>
              </>
            ) : (
              <p className="text-[12px] text-white/70 leading-relaxed m-0">
                Journey is progressing normally — no friction detected that warrants intervention.
              </p>
            )}
          </div>

          <Squircle cornerRadius={12} cornerSmoothing={1} asChild>
            <button
              onClick={onTriggerAssist}
              disabled={sent || !intervention}
              className={`w-full flex items-center justify-center gap-2 text-xs font-bold py-2.5 mt-3 border-none cursor-pointer transition-all ${
                sent ? "bg-emerald-500/30 text-emerald-300 cursor-default"
                : !intervention ? "bg-white/10 text-white/40 cursor-default"
                : "bg-white text-indigo-900 hover:bg-white/90 cursor-pointer"
              }`}
            >
              {sent ? <><Check size={13} /> Sent to WhatsApp</> : !intervention ? "No Intervention Warranted" : <><Zap size={13} /> Send Intervention → WhatsApp</>}
            </button>
          </Squircle>
        </div>
      </Squircle>
    </div>
  );
}

/* ── Root Export ── */
export default function MissionControl({ interventionStatus, onTriggerAssist }) {
  const [journey, setJourney] = useState(() => getActiveJourney());
  const [activePersonaId, setActivePersonaId] = useState(() => getActiveId());
  const health = journey ? getJourneyHealth(journey.journeyId) : null;

  const refresh = useCallback(() => {
    setJourney(getActiveJourney());
    setActivePersonaId(getActiveId());
  }, []);

  useEffect(() => {
    const unsub = subscribe(refresh);
    return unsub;
  }, [refresh]);

  return (
    <div className="w-full lg:flex-none lg:w-3/4 flex flex-col lg:flex-row gap-4 min-w-0 lg:h-full overflow-y-auto p-3 sm:p-4 lg:p-6 box-border">
      <Sidebar activePersonaId={activePersonaId} />

      <div className="flex-1 flex flex-col min-w-0">
        {/* Header */}
        <div className="mb-1">
          <h1 className="text-xl sm:text-2xl font-bold text-gray-900 m-0">Mission Control</h1>
          <p className="text-sm text-gray-400 mt-1 mb-0">
            Decision continuity · real-time journey interpretation · adaptive assistance
          </p>
        </div>

        <IdentitySection journey={journey} health={health} />
        <HealthStrip journey={journey} health={health} />
        <MainContent journey={journey} />
        <AssistanceSection
          journey={journey}
          onTriggerAssist={onTriggerAssist}
          interventionStatus={interventionStatus}
        />
      </div>
    </div>
  );
}