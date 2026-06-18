import { useState } from "react";
import { addEvent, updateJourney, getActiveId, EVENT_TYPES } from "../journey/JourneyStore.js";
import { 
  ArrowLeft, 
  Menu, 
  PenTool, 
  Inbox, 
  Tag, 
  Info, 
  CheckCircle2, 
  PlayCircle, 
  Circle,
  ArrowRight,
  Star,
  Mail,
  Video,
  Truck
} from "lucide-react";

const EMAILS = [
  { 
    id: "resume", 
    unread: true, 
    color: "#EA4335", 
    init: "S", 
    sender: "SwiftLoan", 
    subject: "Your Application is Waiting — Resume Now", 
    preview: "You were so close! Pick up right where you left off.", 
    time: "2h ago", 
    resume: true 
  },
  { 
    id: "approved", 
    unread: false, 
    color: "#34A853", 
    init: "S", 
    sender: "SwiftLoan", 
    subject: "Congratulations! Loan Approved", 
    preview: "Your ₹3L Personal Loan has been approved. Funds will be disbursed within 24 hours.", 
    time: "Yesterday" 
  },
  { 
    id: "gyms", 
    unread: true, 
    color: "#5f6368", 
    init: "N", 
    sender: "no_reply", 
    subject: "You've just unlocked 200+ gyms...", 
    preview: "You've just unlocked 200+ gyms wit...", 
    time: "9 Jun" 
  },
  { 
    id: "upwork", 
    unread: true, 
    color: "#2d2d2d", 
    init: "U", 
    sender: "Upwork Notification", 
    subject: "An unknown device or browser h...", 
    preview: "Reset your password if this was not...", 
    time: "9 Jun" 
  },

  { 
    id: "wellfound", 
    unread: false, 
    color: "#ffffff", 
    init: "W", 
    textColor: "#000000",
    sender: "Wellfound", 
    subject: "Application to Deepvue.ai succe...", 
    preview: "Your application has been submitted...", 
    time: "9 Jun" 
  },
  { 
    id: "codingninjas", 
    unread: false, 
    color: "#f59e0b", 
    init: "C", 
    sender: "Coding Ninjas Job Bootcamp", 
    subject: "Update: Confirm your application...", 
    preview: "click here to know more...", 
    time: "9 Jun" 
  },
  { 
    id: "aadhaar_auth", 
    unread: false, 
    color: "#ef4444", 
    init: "A", 
    sender: "aadhaar", 
    subject: "Aadhaar XXXX XXXX 4031: Authentication", 
    preview: "Aadhaar Authentication Successful...", 
    time: "9 Jun" 
  },
  { 
    id: "applied", 
    unread: false, 
    color: "#FBBC05", 
    init: "S", 
    sender: "SwiftLoan", 
    subject: "Application Submitted Successfully", 
    preview: "Thank you! We've received your application. Our team will review it shortly.", 
    time: "2 days ago" 
  }
];

const STEPS = ["Eligibility", "Personal", "PAN", "Employment", "Income", "Review"];
const DONE_IDX = 2;

function EmailDetail({ email, onBack, onResumeJourney }) {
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

      {/* Gmail Style Top Bar */}
      <div className="sticky top-0 z-20 bg-[#121212]/95 backdrop-blur-md">
        <div className="flex items-center px-3 py-2">
          <button
            onClick={onBack}
            className="w-10 h-10 rounded-full flex items-center justify-center text-[#e8eaed] active:bg-[#2d2d2d]"
          >
            <ArrowLeft size={20} />
          </button>
        </div>
      </div>

      {/* Subject */}
      <div className="px-6 pt-2 pb-5">
        <h1 className="text-[24px] font-normal text-white leading-tight">
          {email.subject}
        </h1>
      </div>

      {/* Sender Info */}
      <div className="px-6 pb-5">
        <div className="flex items-start gap-3">
          <div
            className="w-10 h-10 rounded-full flex items-center justify-center text-[15px] font-semibold shrink-0"
            style={{
              backgroundColor: email.color,
              color: email.textColor || "#fff",
            }}
          >
            {email.init}
          </div>

          <div className="flex-1 min-w-0">
            <div className="flex justify-between items-start gap-2">
              <div>
                <div className="text-[14px] font-medium text-white truncate">
                  {email.sender}
                </div>

                <div className="text-[12px] text-[#9aa0a6] mt-0.5">
                  to me
                </div>
              </div>

              <div className="text-[11px] text-[#9aa0a6] whitespace-nowrap">
                {email.time}
              </div>
            </div>
          </div>
        </div>
      </div>

      {/* Email Body */}
      <div className="px-6 pb-10 flex-1">
        {email.resume ? (
          <div className="space-y-5">
            <p className="text-[14px] leading-[1.75] text-[#e8eaed]">
              You started your{" "}
              <strong className="text-white">
                ₹3L Personal Loan Application
              </strong>{" "}
              around <strong className="text-white">2 hours ago</strong> via
              WhatsApp and were close to completing it.
              <br />
              <br />
              Your progress has been safely saved and you can continue exactly
              where you left off.
            </p>

            {/* Progress Card */}
         

            {/* CTA */}
            <button
              className="
                w-full
                mt-4
                h-12
                rounded-full
                bg-[#8ab4f8]
             text-white
                text-[14px]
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
                  addEvent(jid, { type: EVENT_TYPES.CHANNEL_SWITCH, channel: "gmail", label: "Opened resume email" });
                  addEvent(jid, { type: EVENT_TYPES.RESUMED, channel: "gmail", label: "Journey resumed via Gmail" });
                  updateJourney(jid, { lastChannel: "gmail" });
                }
                onResumeJourney?.();
              }}
            >
              <span>Continue Application</span>
              <ArrowRight size={16} />
            </button>
          </div>
        ) : (
          <div className="space-y-4">
            <p className="text-[14px] leading-[1.75] text-[#e8eaed]">
              {email.preview || email.subject}
            </p>
          </div>
        )}
      </div>
    </div>
  );
}

export default function GmailInterface({ onBack, onResumeJourney }) {
  const [open, setOpen] = useState(null);
  const [activeTab, setActiveTab] = useState("primary");
  const [bottomNav, setBottomNav] = useState("mail");

  return (
    <div 
      className="w-full h-full  flex flex-col bg-[#121212] relative overflow-hidden max-w-full px-12" 
      style={{ 
     padding: "60px 12px",
        fontFamily: "-apple-system, BlinkMacSystemFont, 'Segoe UI', Roboto, Helvetica, Arial, sans-serif", 
      
      }}
    >
    

      {/* Primary/Promotions/Updates Filter Sub-Tabs */}
    

      {/* Main Mail List Workspace */}
<div className="flex-1 overflow-y-auto bg-[#121212] scrollbar-none w-full  py-2 pb-12">        {EMAILS.map(email => (
          <div 
            key={email.id} 
            onClick={() => setOpen(email)}
            className="flex items-start   gap-2 py-4 border-b border-[#111111] cursor-pointer relative w-full"
          >
           
            
            {/* Monogram Badge */}
            <div 
              className="w-10 h-10 rounded-full flex items-center justify-center text-[14px] font-bold shrink-0"
              style={{ backgroundColor: email.color, color: email.textColor || "#fff" }}
            >
              {email.init}
            </div>

            {/* Typography Content Columns */}
            <div className="flex-1 min-w-0 ">
              <div className="flex justify-between items-baseline mb-[1px]">
                <span className={`text-[13px] truncate ${email.unread ? "font-bold text-white" : "font-medium text-[#c4c7c5]"}`}>
                  {email.sender}
                </span>
                <span className="text-[10.5px] text-[#9aa0a6] whitespace-nowrap pl-2">
                  {email.time}
                </span>
              </div>
              <div className={`text-[12.5px] truncate mb-[2px] ${email.unread ? "font-semibold text-white" : "text-[#e8eaed]"}`}>
                {email.subject}
              </div>
              {email.preview && (
                <div className="text-[12px] text-[#9aa0a6] truncate">
                  {email.preview}
                </div>
              )}

              {/* Delivery Parcel Action Chips */}
              {email.chips && (
                <div className="flex gap-1.5 mt-2 flex-wrap">
                  <div className="h-6 px-2.5 rounded-full bg-[#303134] text-[11px] font-medium text-white flex items-center border border-[#444]">
                    {email.chips[0]}
                  </div>
                  <div className="h-6 px-2.5 rounded-full bg-[#303134] text-[11px] font-medium text-white flex items-center border border-[#444]">
                    <Truck size={11} className="mr-1 text-[#9aa0a6]" />
                    {email.chips[1]}
                  </div>
                </div>
              )}
            </div>

            <Star size={15} className="text-[#5f6368] ml-2 mt-0.5 shrink-0" />
          </div>
        ))}

        {/* Dynamic Nested Social Segment Section */}
     
        {/* Magicbricks Row under Social Pipeline */}
        <div 
          onClick={() => setOpen({ id: "magicbricks", sender: "Magicbricks", subject: "Commercial Office Spaces request...", preview: "Check out new spaces in your selected region.", color: "#93c5fd", init: "M", time: "9 Jun" })}
          className="flex items-start gap-3 px-4 py-3 border-b border-[#111111] hover:bg-[#111] cursor-pointer w-full"
        >
          <div className="w-10 h-10 rounded-full bg-[#93c5fd] text-black font-bold flex items-center justify-center shrink-0 text-[14px]">
            M
          </div>
          <div className="flex-1 min-w-0">
            <div className="flex justify-between items-baseline mb-[1px]">
              <span className="text-[13px] font-medium text-[#c4c7c5] truncate">Magicbricks</span>
              <span className="text-[10.5px] text-[#9aa0a6] whitespace-nowrap pl-2">9 Jun</span>
            </div>
            <div className="text-[12.5px] text-[#e8eaed] truncate">
              Commercial Office Spaces request...
            </div>
          </div>
          <Star size={15} className="text-[#5f6368] ml-2 mt-0.5 shrink-0" />
        </div>
      </div>

      {/* Floating Action Button (Compose FAB) — Repositioned inside shell safe-zone */}
      <div 
        className="absolute bottom-24 right-4 h-10 w-24 px-4 rounded-xl bg-[#303134] hover:bg-[#3c3d40] text-white flex items-center justify-center gap-2 shadow-xl border border-[#444] cursor-pointer active:scale-95 transition-transform z-10"
      >
        <span className="text-[12.5px] font-semibold tracking-wide">Compose</span>
      </div>

      {/* Bottom Sticky Utility Bar */}
      <div className="absolute bottom-0 left-0 right-0 h-16 bg-[#121212] border-t border-[#2d2d2d] flex items-center justify-around z-10">
        <button
          onClick={() => setBottomNav("mail")}
          className="flex flex-col items-center justify-center w-16 h-full transition-opacity active:opacity-60"
        >
          <Mail size={18} className={bottomNav === "mail" ? "text-[#8AB4F8]" : "text-[#9AA0A6]"} />
          <span className={`text-[10px] mt-1 font-medium ${bottomNav === "mail" ? "text-[#8AB4F8]" : "text-[#9AA0A6]"}`}>
            Mail
          </span>
        </button>
        <button
          onClick={() => setBottomNav("meet")}
          className="flex flex-col items-center justify-center w-16 h-full transition-opacity active:opacity-60"
        >
          <Video size={18} className={bottomNav === "meet" ? "text-[#8AB4F8]" : "text-[#9AA0A6]"} />
          <span className={`text-[10px] mt-1 font-medium ${bottomNav === "meet" ? "text-[#8AB4F8]" : "text-[#9AA0A6]"}`}>
            Meet
          </span>
        </button>
      </div>

      {/* Detail view overlay layer */}
      {open && <EmailDetail email={open} onBack={() => setOpen(null)} onResumeJourney={onResumeJourney} />}
    </div>
  );
}