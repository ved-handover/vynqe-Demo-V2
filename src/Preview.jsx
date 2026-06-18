import { useState } from "react";
import {
  Search, Bell, Settings, LayoutDashboard, BarChart3, FileText,
  FolderKanban, FileBox, Clock, Activity, ArrowUpRight, Maximize2, Zap, Check
} from "lucide-react";
import { Squircle } from "@squircle-js/react";
import LoanWeb from "./mobile/HomeScreen";
import { getActiveJourney } from "./journey/JourneyStore.js";
import { buildIntervention } from "./journey/InterventionEngine.js";
import MissionControl from "./MissionControl.jsx";

/* ── Sidebar ── */
function Sidebar() {
  const mainNav = [
    [LayoutDashboard, "Dashboard", true],
    [BarChart3, "Insights", false],
    [FileText, "Reports", false],
    [FolderKanban, "Project", false],
    [FileBox, "Document", false],
    [Settings, "Setting", false],
  ];
  const toolsNav = [
    [Clock, "Time Tracker"],
    [Activity, "Analysis"],
  ];

  return (
    <Squircle
      cornerRadius={20}
      cornerSmoothing={1}
      asChild
    >
      <aside className="w-full lg:w-[200px] flex-shrink-0 bg-white p-3 lg:p-4 flex flex-row lg:flex-col gap-2 lg:gap-6 overflow-x-auto lg:overflow-visible">
        <div className="flex items-center gap-2 px-2 py-1 flex-shrink-0">
         
          <span className="hidden sm:inline font-bold text-sm text-gray-900 tracking-wide">VYNQE</span>
        </div>

        <div className="flex-shrink-0 lg:flex-shrink lg:w-full">
          <div className="hidden lg:block text-[10px] font-semibold text-gray-400 uppercase tracking-widest px-2 mb-2">Main</div>
          <nav className="flex flex-row lg:flex-col gap-1">
            {mainNav.map(([Icon, label, active]) => (
              <Squircle key={label} cornerRadius={12} cornerSmoothing={1} asChild>
                <button
                  className={`flex items-center gap-2.5 px-2.5 lg:px-3 py-2 text-sm font-medium border-none cursor-pointer text-left transition-colors whitespace-nowrap ${
                    active ? "bg-gray-900 text-white" : "bg-transparent text-gray-500 hover:bg-gray-50"
                  }`}
                >
                  <Icon size={16} />
                  <span className="hidden lg:inline">{label}</span>
                </button>
              </Squircle>
            ))}
          </nav>
        </div>

        <div className="flex-shrink-0 lg:flex-shrink lg:w-full">
          <div className="hidden lg:block text-[10px] font-semibold text-gray-400 uppercase tracking-widest px-2 mb-2">Tools</div>
          <nav className="flex flex-row lg:flex-col gap-1">
            {toolsNav.map(([Icon, label]) => (
              <Squircle key={label} cornerRadius={12} cornerSmoothing={1} asChild>
                <button className="flex items-center gap-2.5 px-2.5 lg:px-3 py-2 text-sm font-medium border-none cursor-pointer text-left bg-transparent text-gray-500 hover:bg-gray-50 transition-colors whitespace-nowrap">
                  <Icon size={16} />
                  <span className="hidden lg:inline">{label}</span>
                </button>
              </Squircle>
            ))}
          </nav>
        </div>
      </aside>
    </Squircle>
  );
}

/* ── Topbar ── */
function Topbar() {
  return (
    <div className="flex items-center gap-2 sm:gap-3 mb-4 sm:mb-5">
      <Squircle cornerRadius={12} cornerSmoothing={1} asChild className="flex-1">
        <div className="flex items-center gap-2 bg-white px-3 sm:px-4 py-2.5 text-sm text-gray-400 min-w-0">
          <Search size={15} className="flex-shrink-0" />
          <span className="flex-1 truncate">Search or type a command</span>
          <kbd className="hidden sm:inline-block text-[10px] font-semibold bg-gray-100 text-gray-400 px-1.5 py-0.5 rounded">⌘ F</kbd>
        </div>
      </Squircle>
      <Squircle cornerRadius={12} cornerSmoothing={1} asChild>
        <button className="bg-white p-2.5 text-gray-400 border-none cursor-pointer flex flex-shrink-0">
          <Bell size={16} />
        </button>
      </Squircle>
      <div className="w-9 h-9 rounded-full bg-gradient-to-br from-orange-300 to-pink-400 flex-shrink-0" />
    </div>
  );
}

/* ── Stat Card ── */
function StatCard({ label, sub, value, bg }) {
  return (
    <Squircle cornerRadius={20} cornerSmoothing={1} asChild className="flex-1 min-w-[140px]">
      <div className={`border border-white p-4 flex flex-col justify-between min-h-[110px] ${bg}`}>
        <div>
          <h4 className="text-sm font-bold text-gray-900 m-0">{label}</h4>
          <p className="text-[11px] text-gray-500 mt-0.5 mb-0">{sub}</p>
        </div>
        <div className="flex items-center justify-between mt-3">
          <span className="text-2xl font-bold text-gray-900">{value}</span>
          <Squircle cornerRadius={999} cornerSmoothing={1} asChild>
            <button className="w-8 h-8 bg-gray-900 text-white flex items-center justify-center border-none cursor-pointer flex-shrink-0">
              <ArrowUpRight size={14} />
            </button>
          </Squircle>
        </div>
      </div>
    </Squircle>
  );
}

/* ── Hours Card ── */
function HoursCard({ value, label, sub, dark }) {
  return (
    <Squircle cornerRadius={999} cornerSmoothing={1} asChild className="flex-1 sm:flex-none">
      <div className={`px-5 py-3 flex items-center justify-between ${dark ? "bg-gray-900 text-white" : "bg-white text-gray-900"}`}>
        <div className="flex items-center gap-2.5">
          <div className={`w-7 h-7 rounded-full flex items-center justify-center flex-shrink-0 ${dark ? "bg-white/15" : "bg-gray-100"}`}>
            <Clock size={13} />
          </div>
          <div>
            <div className="text-sm font-bold leading-none whitespace-nowrap">{value}</div>
            <div className={`text-[10px] mt-0.5 whitespace-nowrap ${dark ? "text-white/50" : "text-gray-400"}`}>{sub}</div>
          </div>
        </div>
        <span className={`text-[11px] font-medium ml-3 whitespace-nowrap ${dark ? "text-white/60" : "text-gray-400"}`}>{label}</span>
      </div>
    </Squircle>
  );
}

/* ── Productivity Trends ── */
function ProductivityTrends() {
  const days = [
    ["Sun", 30, "bg-indigo-100"],
    ["Mon", 45, "bg-indigo-100"],
    ["Tue", 35, "bg-indigo-100"],
    ["Wed", 100, "bg-indigo-600"],
    ["Thu", 65, "bg-indigo-100 border-2 border-dashed border-indigo-300"],
    ["Fri", 75, "bg-indigo-300"],
    ["Sat", 20, "bg-indigo-100"],
  ];

  return (
    <Squircle cornerRadius={20} cornerSmoothing={1} asChild className="flex-1">
      <div className="bg-white p-4 sm:p-5">
        <div className="flex items-center justify-between mb-4 gap-2">
          <div>
            <h3 className="text-sm font-bold text-gray-900 m-0">Productivity Trends</h3>
            <p className="text-[11px] text-gray-400 mt-0.5 mb-0">Daily Focus hours</p>
          </div>
          <Squircle cornerRadius={999} cornerSmoothing={1} asChild>
            <button className="flex items-center gap-1 text-xs font-medium text-gray-500 bg-gray-50 px-3 py-1.5 border-none cursor-pointer flex-shrink-0">
              Week <span className="text-gray-400">⌄</span>
            </button>
          </Squircle>
        </div>

        <div className="flex flex-col sm:flex-row items-stretch sm:items-end gap-4">
          <div className="flex-shrink-0 flex sm:flex-col items-center sm:items-start justify-between sm:justify-start gap-2 sm:gap-0">
            <div>
              <div className="text-2xl font-bold text-gray-900">14 h</div>
              <div className="text-[11px] text-gray-400 sm:mb-2">logged this week</div>
            </div>
            <Squircle cornerRadius={999} cornerSmoothing={1} asChild>
              <span className="inline-block text-[10px] font-semibold text-emerald-600 bg-emerald-50 px-2 py-1 whitespace-nowrap">+15% vs last week</span>
            </Squircle>
          </div>

          <div className="flex-1 flex items-end justify-between gap-1.5 sm:gap-2.5 h-28 sm:h-32 pl-0 sm:pl-2">
            {days.map(([day, h, cls]) => (
              <div key={day} className="flex flex-col items-center gap-2 flex-1 relative">
                {day === "Mon" && (
                  <Squircle cornerRadius={999} cornerSmoothing={1} asChild>
                    <span className="absolute -top-7 text-[10px] font-semibold bg-gray-900 text-white px-2 py-0.5 whitespace-nowrap">
                      4 hours
                    </span>
                  </Squircle>
                )}
                <div className={`w-full rounded-full ${cls}`} style={{ height: `${h}%` }} />
                <span className="text-[10px] text-gray-400">{day}</span>
              </div>
            ))}
          </div>
        </div>
      </div>
    </Squircle>
  );
}

/* ── Performance Table ── */
function PerformanceAnalytics({ interventionStatus, onTriggerAssist }) {
  const rows = [
    ["Chat Analysis", "12 Dec, 2025", "97%", "1.8m", "Success", "text-emerald-600"],
    ["Fraud Detection", "13 Dec, 2025", "86%", "1.2 m", "Warning", "text-amber-500"],
    ["Data Processing", "14 Dec, 2025", "74%", "2.8s", "Failed", "text-red-500"],
  ];
  const sent = interventionStatus === "sent";
  const none = interventionStatus === "none";
  return (
    <Squircle cornerRadius={20} cornerSmoothing={1} asChild>
      <div className="bg-white p-4 sm:p-5">
        <div className="flex items-center justify-between mb-4 gap-2">
          <h3 className="text-sm font-bold text-gray-900 m-0">Performance Analytics</h3>
          <Squircle cornerRadius={999} cornerSmoothing={1} asChild>
            <button
              onClick={onTriggerAssist}
              disabled={sent}
              className={`flex items-center gap-1.5 text-xs font-semibold px-3 py-1.5 border-none cursor-pointer flex-shrink-0 transition-colors ${
                sent
                  ? "bg-emerald-50 text-emerald-600 cursor-default"
                  : none
                    ? "bg-gray-100 text-gray-500 hover:bg-gray-200"
                    : "bg-indigo-600 text-white hover:bg-indigo-700"
              }`}
            >
              {sent ? <Check size={13} /> : <Zap size={13} />}
              {sent ? "Intervention Sent" : none ? "No Intervention Warranted" : "Trigger Assist Engine"}
            </button>
          </Squircle>
        </div>
        <div className="grid grid-cols-3 sm:grid-cols-5 items-center text-[11px] font-semibold text-gray-400 pb-2 border-b border-gray-100">
          <span>AI Task</span>
          <span className="hidden sm:block">Date</span>
          <span>Accuracy</span>
          <span className="hidden sm:block">Duration</span>
          <span>Status</span>
        </div>
        {rows.map(([task, date, acc, dur, status, color]) => (
          <div key={task} className="grid grid-cols-3 sm:grid-cols-5 items-center text-xs text-gray-700 py-3 border-b border-gray-50 last:border-none">
            <span className="font-medium text-gray-900 truncate pr-2">{task}</span>
            <span className="hidden sm:block">{date}</span>
            <span>{acc}</span>
            <span className="hidden sm:block">{dur}</span>
            <span className={`flex items-center gap-1 font-medium ${color}`}>
              <span className="w-1.5 h-1.5 rounded-full bg-current flex-shrink-0" />{status}
            </span>
          </div>
        ))}
      </div>
    </Squircle>
  );
}

/* ── AI Insights ── */
function AIInsights() {
  const items = [
    [Activity, "bg-indigo-100 text-indigo-600", "User Behavior Trends", "Increased user engagement observed consistently during identified peak activity hours."],
    [Bell, "bg-orange-100 text-orange-600", "Risk & Anomaly Alerts", "AI detects unusual behavior patterns and alerts teams for immediate review."],
    [BarChart3, "bg-emerald-100 text-emerald-600", "Growth Suggestions", "AI recommends actionable improvements to increase user engagement, retention, and overall growth."],
  ];
  return (
    <Squircle cornerRadius={20} cornerSmoothing={1} asChild className="w-full lg:w-[300px] flex-shrink-0">
      <div className="bg-white p-4 sm:p-5 relative">
        <h3 className="text-sm font-bold text-gray-900 m-0 mb-4">AI Insights</h3>
        <div>
          {items.map(([Icon, color, title, desc]) => (
            <div key={title} className="mb-5 last:mb-0 pr-10">
              <div className="flex items-center gap-2 mb-1.5">
                <div className={`w-7 h-7 rounded-full flex items-center justify-center flex-shrink-0 ${color}`}>
                  <Icon size={13} />
                </div>
                <span className="font-semibold text-[13px] text-gray-900">{title}</span>
              </div>
              <p className="text-[11px] text-gray-500 leading-relaxed mt-0 mb-1.5">{desc}</p>
              <a href="#" className="text-[11px] font-semibold text-indigo-600 no-underline">View Details</a>
            </div>
          ))}
        </div>
        <Squircle cornerRadius={999} cornerSmoothing={1} asChild>
          <button className="absolute bottom-4 right-4 w-9 h-9 bg-gray-50 flex items-center justify-center text-gray-400 border-none cursor-pointer">
            <Maximize2 size={14} />
          </button>
        </Squircle>
      </div>
    </Squircle>
  );
}

/* ── Promo Banner ── */
function PromoBanner() {
  return (
    <Squircle cornerRadius={20} cornerSmoothing={1} asChild className="flex-1">
      <div className="relative bg-gradient-to-br from-indigo-950 via-indigo-800 to-violet-700 p-4 sm:p-5 flex flex-col justify-between min-h-[110px]">
        <Squircle cornerRadius={999} cornerSmoothing={1} asChild>
          <span className="inline-flex items-center gap-1 text-[10px] font-semibold bg-white/10 text-white/80 px-2.5 py-1 w-fit">
            <span className="w-1.5 h-1.5 rounded-full bg-emerald-400" /> PRO
          </span>
        </Squircle>
        <div className="flex items-center justify-between mt-3 gap-3">
          <h4 className="text-white font-bold text-base leading-snug max-w-[200px] m-0">Switch to AI Insights Professional today!</h4>
          <Squircle cornerRadius={999} cornerSmoothing={1} asChild>
            <button className="w-9 h-9 bg-white/15 text-white flex items-center justify-center flex-shrink-0 border-none cursor-pointer">
              <ArrowUpRight size={16} />
            </button>
          </Squircle>
        </div>
      </div>
    </Squircle>
  );
}

/* ── Dashboard (right side) ── */

function Dashboard({ interventionStatus, onTriggerAssist }) {

  const decisionContinuityData = [
    { period: "Week 1", continuityCoverage: 41 },
    { period: "Week 2", continuityCoverage: 52 },
    { period: "Week 3", continuityCoverage: 61 },
    { period: "Week 4", continuityCoverage: 73 },
    { period: "Week 5", continuityCoverage: 84 },
    { period: "Week 6", continuityCoverage: 92 },
  ];

  return (
    <div className="w-full lg:flex-none lg:w-3/4 flex flex-col lg:flex-row gap-4 min-w-0 lg:h-full overflow-y-auto p-3 sm:p-4 lg:p-6 box-border">
      <Sidebar />

      <div className="flex-1 flex flex-col min-w-0">
        <Topbar />

        <div className="mb-2">
          <h1 className="text-xl sm:text-2xl font-bold text-gray-900 m-0">
            Hello Moni
          </h1>

          <p className="text-sm text-gray-400 mt-1 mb-0">
            Monitor decision continuity, review readiness and organisational alignment.
          </p>
        </div>

        {/* Top Metrics */}
        <div className="flex flex-col lg:flex-row gap-4 mt-4">
          <div className="flex flex-col sm:flex-row gap-4 flex-1">

            <StatCard
              label="Decisions Captured"
              sub="Recorded this period"
              value="12,480"
              bg="bg-blue-50"
            />

            <StatCard
              label="Active Decision Streams"
              sub="Currently under review"
              value="1,376"
              bg="bg-orange-50"
            />

            <StatCard
              label="Review Readiness"
              sub="Decision records complete"
              value="96.7%"
              bg="bg-green-50"
            />

          </div>

          <div className="flex flex-col sm:flex-row lg:flex-col gap-3 w-full lg:w-[260px] flex-shrink-0">

            <HoursCard
              value="89%"
              label="Continuity "
              sub=" Tracked decisions"
              dark
            />

            <HoursCard
              value="27"
              label="Review Queue"
              sub="Awaiting review"
            />

          </div>
        </div>

        {/* Main Content */}
        <div className="flex flex-col lg:flex-row gap-4 mt-4 flex-1">

          <div className="flex-1 flex flex-col gap-4 min-w-0">

            <ProductivityTrends
              title="Decision Continuity Trend"
              subtitle="Continuity Coverage Across Active Decision Streams"
              currentValue="92%"
              growth="+18%"
              data={decisionContinuityData}
            />

            <PerformanceAnalytics
              interventionStatus={interventionStatus}
              onTriggerAssist={onTriggerAssist}
            />

          </div>

          <div className="flex flex-col gap-4">

            <AIInsights />

            <PromoBanner />

          </div>

        </div>
      </div>
    </div>
  );
}

/* ── ROOT ── */
export default function Preview() {
  const [intervention, setIntervention] = useState(null);     // real Intervention object or null
  const [interventionStatus, setInterventionStatus] = useState("idle"); // idle | sent | none

  const triggerAssist = () => {
    const journey = getActiveJourney();
    const result = buildIntervention(journey);
    if (!result) {
      setInterventionStatus("none");
      setIntervention(null);
      return;
    }
    setIntervention(result);
    setInterventionStatus("sent");
  };

  return (
    <div className="min-h-screen w-full bg-gradient-to-br from-blue-50 via-violet-50 to-indigo-100 flex flex-col lg:flex-row items-stretch lg:h-screen lg:overflow-hidden">
      <div className="w-full lg:flex-none lg:w-1/4 h-[640px] sm:h-[760px] lg:h-full overflow-y-auto bg-gradient-to-br from-blue-50 via-violet-50 to-indigo-100">
        <LoanWeb injectMessage={intervention?.message || null} />
      </div>
      <div className="w-full lg:flex-none lg:w-3/4 lg:h-full overflow-y-auto">
        <MissionControl interventionStatus={interventionStatus} onTriggerAssist={triggerAssist} />
      </div>
    </div>
  );
}