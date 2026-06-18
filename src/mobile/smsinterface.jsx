import { useState } from "react";
import { addEvent, updateJourney, getActiveId, EVENT_TYPES } from "../journey/JourneyStore.js";
import {
  ArrowLeft,
  ChevronRight,
  Search,
  SquarePen,
  Mic,
  Building2,
  User,
  ArrowRight
} from "lucide-react";

const THREADS = [
  {
    id: "nimfnd",
    unread: true,
    kind: "biz",
    init: "🏢",
    sender: "NIMFND-S",
    badge: "Transaction",
    preview: "SIP txn under folio XXXXXXXX6077 has been processed. Click https://gi...",
    time: "12:40 PM"
  },
  {
    id: "p70650",
    unread: false,
    kind: "person",
    sender: "+91 70650 39090",
    preview: "Bajaj finserv SIM verification- c5afc02274668cf19f6372a343a8de...",
    time: "Monday"
  },
  {
    id: "p77188",
    unread: false,
    kind: "person",
    sender: "+91 77188 21474",
    preview: "YONO2REG 2671610f2be114e9e8df07bfb5c325...",
    time: "Monday"
  },
  {
    id: "resume",
    unread: true,
    kind: "contact",
    init: "S",
    color: "#5b5d70",
    sender: "SwiftLoan",
    preview: "You started your ₹3L Personal Loan Application around 2 hours ago via WhatsApp...",
    time: "Saturday",
    resume: true
  },
  {
    id: "candomama",
    unread: true,
    kind: "contact",
    init: "C",
    color: "#5b5d70",
    sender: "Candomama",
    preview: "Dear Customer, +919372529220 is now available to take calls.",
    time: "10/06/26"
  },
  {
    id: "poorvi",
    unread: true,
    kind: "contact",
    init: "P",
    color: "#5b5d70",
    sender: "Poorvi (Chakuli)",
    preview: "Dear Customer, You have a missed call from +918879154461 The last misse...",
    time: "10/06/26"
  },
  {
    id: "p77382",
    unread: false,
    kind: "person",
    sender: "+91 77382 99899",
    preview: "Hi",
    time: "09/06/26"
  },
  {
    id: "sbiupi",
    unread: false,
    kind: "person",
    sender: "SBIUPI",
    preview: "",
    time: "05/06/26"
  }
];

function ThreadDetail({ thread, onBack, onResumeJourney }) {
  return (
    <div
      className="absolute inset-0 bg-[#121212] scrollbar-none z-20 flex flex-col overflow-y-auto"
      style={{
        animation: "slideIn 0.22s cubic-bezier(0.2,0,0,1) both",
        padding: "60px 12px",
      }}
    >
      <style>{`
        @keyframes slideIn {
          from { transform: translateX(100%); }
          to { transform: translateX(0); }
        }
      `}</style>

      {/* iOS Style Top Bar */}
      <div className="sticky top-0 z-30 bg-[#121212]/95 backdrop-blur-md">
        <div className="grid grid-cols-[40px_1fr_40px] items-center px-1 py-2">
          <button
            type="button"
            onClick={onBack}
            className="relative z-10 w-10 h-10 rounded-full flex items-center justify-center text-[#0A84FF] active:bg-[#1c1c1e] cursor-pointer"
          >
            <ArrowLeft size={20} />
          </button>
          <div className="flex flex-col items-center pointer-events-none">
            <div
              className="w-10 h-10 rounded-full flex items-center justify-center text-[15px] font-semibold shrink-0 mb-1"
              style={{ backgroundColor: thread.color || "#5b5d70", color: "#fff" }}
            >
              {thread.init || <User size={18} />}
            </div>
            <span className="text-[12px] text-[#e8eaed] font-medium">{thread.sender}</span>
          </div>
          <div />
        </div>
      </div>

      {/* Message Body */}
      <div className="px-3 pt-6 pb-10 flex-1 flex flex-col">
        <div className="flex justify-center mb-4">
          <span className="text-[11px] text-[#8e8e93]">{thread.time}</span>
        </div>

        {thread.resume ? (
          <div className="space-y-4 max-w-[85%]">
            <div className="bg-[#26252a] rounded-[18px] rounded-bl-[4px] px-3.5 py-2.5">
              <p className="text-[15px] leading-[1.4] text-[#e8eaed]">
                You started your{" "}
                <span className="text-white font-medium">₹3L Personal Loan Application</span>{" "}
                around <span className="text-white font-medium">2 hours ago</span> via WhatsApp
                and were close to completing it.
              </p>
            </div>
            <div className="bg-[#26252a] rounded-[18px] rounded-bl-[4px] px-3.5 py-2.5">
              <p className="text-[15px] leading-[1.4] text-[#e8eaed]">
                Your progress has been safely saved. Continue exactly where you left off.
              </p>
            </div>

            {/* CTA */}
            <button
              className="
                w-full
                mt-2
                h-12
                rounded-full
                bg-[#0A84FF]
                text-white
                text-[15px]
                font-medium
                flex
                items-center
                justify-center
                gap-2
                active:scale-[0.98]
                transition-all
              "
              onClick={() => {
                const jid = getActiveId();
                if (jid) {
                  addEvent(jid, { type: EVENT_TYPES.CHANNEL_SWITCH, channel: "sms", label: "Opened resume SMS" });
                  addEvent(jid, { type: EVENT_TYPES.RESUMED, channel: "sms", label: "Journey resumed via SMS" });
                  updateJourney(jid, { lastChannel: "sms" });
                }
                onResumeJourney?.();
              }}
            >
              <span>Continue Application</span>
              <ArrowRight size={16} />
            </button>
          </div>
        ) : (
          <div className="max-w-[85%]">
            <div className="bg-[#26252a] rounded-[18px] rounded-bl-[4px] px-3.5 py-2.5">
              <p className="text-[15px] leading-[1.4] text-[#e8eaed]">
                {thread.preview || thread.sender}
              </p>
            </div>
          </div>
        )}
      </div>
    </div>
  );
}

export default function SmsInterface({ onBack, onResumeJourney }) {
  const [open, setOpen] = useState(null);

  return (
    <div
      className="w-full h-full flex flex-col bg-[#121212] relative overflow-hidden max-w-full"
      style={{
        padding: "60px 12px",
        fontFamily: "-apple-system, BlinkMacSystemFont, 'Segoe UI', Roboto, Helvetica, Arial, sans-serif",
      }}
    >
      {/* Top Bar: Edit / Title / Filter */}
      <div className="px-1 pb-1">
        <div className="flex items-center justify-between mb-1">
          <button className="h-8 px-3.5 rounded-full bg-[#1c1c1e] text-white text-[14px] font-medium active:opacity-60">
            Edit
          </button>

          <button className="relative w-10 h-10 rounded-full bg-[#1c1c1e] flex items-center justify-center active:opacity-60">
            <svg width="18" height="18" viewBox="0 0 24 24" fill="none">
              <path d="M3 6h18M6 12h12M9 18h6" stroke="#e8eaed" strokeWidth="2" strokeLinecap="round" />
            </svg>
            <span className="absolute -top-1 -right-1 bg-[#0A84FF] text-white text-[11px] font-semibold rounded-full w-5 h-5 flex items-center justify-center">
              37
            </span>
          </button>
        </div>

        <h1 className="text-[24px] font-bold text-white leading-tight mt-1">Messages</h1>
        <p className="text-[13px] text-[#8e8e93] mt-0.5 mb-2">Syncing with iCloud Paused</p>
      </div>

      {/* Thread List */}
      <div className="flex-1 overflow-y-auto bg-[#121212] scrollbar-none w-full pb-12">
        {THREADS.map(thread => (
          <div
            key={thread.id}
            onClick={() => setOpen(thread)}
            className="flex items-start gap-3 py-3 px-1 border-b border-[#1c1c1e] cursor-pointer relative w-full"
          >
            {/* Unread Dot */}

            {/* Avatar */}
            {thread.kind === "biz" ? (
              <div className="w-12 h-12 rounded-full bg-[#3a3a4a] flex items-center justify-center shrink-0">
                <Building2 size={20} className="text-[#b8baf0]" />
              </div>
            ) : thread.kind === "contact" ? (
              <div
                className="w-12 h-12 rounded-full flex items-center justify-center text-[18px] font-semibold shrink-0"
                style={{ backgroundColor: thread.color, color: "#fff" }}
              >
                {thread.init}
              </div>
            ) : (
              <div className="w-12 h-12 rounded-full bg-[#3a3a3c] flex items-center justify-center shrink-0">
                <User size={22} className="text-[#8e8e93]" fill="#8e8e93" />
              </div>
            )}

            {/* Content */}
            <div className="flex-1 min-w-0 pt-0.5">
              <div className="flex justify-between items-center gap-2 mb-0.5">
                <span className={`text-[16px] truncate ${thread.unread ? "font-bold text-white" : "font-medium text-[#c4c7c5]"}`}>
                  {thread.sender}
                </span>
                <div className="flex items-center gap-1 shrink-0">
                 
                  <span className="text-[14px] text-[#8e8e93] whitespace-nowrap">
                    {thread.time}
                  </span>
                  <ChevronRight size={16} className="text-[#5a5a5e]" />
                </div>
              </div>
              {thread.preview && (
                <div className={`text-[14px] leading-snug line-clamp-2 ${thread.unread ? "text-[#c4c7c5]" : "text-[#8e8e93]"}`}>
                  {thread.preview}
                </div>
              )}
            </div>
          </div>
        ))}
      </div>

      {/* Bottom Search Bar */}
      <div className="absolute bottom-0 left-0 right-0 h-[72px] bg-[#121212]/95 backdrop-blur-md border-t border-[#1c1c1e] flex items-center gap-2 px-3 z-10">
        <div className="flex-1 h-10 rounded-full bg-[#1c1c1e] flex items-center px-3.5 gap-2">
          <Search size={16} className="text-[#8e8e93]" />
          <span className="text-[15px] text-[#8e8e93]">Search</span>
          <Mic size={16} className="text-[#8e8e93] ml-auto" />
        </div>
        <button className="w-10 h-10 rounded-full bg-[#0A84FF] flex items-center justify-center shrink-0 active:opacity-70">
          <SquarePen size={18} className="text-white" />
        </button>
      </div>

      {/* Detail view overlay layer */}
      {open && <ThreadDetail thread={open} onBack={() => setOpen(null)} onResumeJourney={onResumeJourney} />}
    </div>
  );
}