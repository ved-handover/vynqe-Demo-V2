import { useState, useEffect } from "react";
import { Squircle } from "@squircle-js/react";
import ChromeInterface from "./ChromeInterface";
import GmailInterface from "./GmailInterface";
import WhatsappInterface from "./WhatsappInterface";
import SmsInterface from "./smsinterface";

/* ─────────────────────────────────────────────
   Tailwind Extension Styles & Keyframes
───────────────────────────────────────────── */


const APPS = [
  { id: "chrome",   label: "Chrome",   iconSrc: "/chrome.svg",   bg: "from-[#f8f8f8] to-[#ebebeb]" },
  { id: "gmail",    label: "Gmail",    iconSrc: "/gmail.svg",    bg: "from-[#ffffff] to-[#f5f5f5]" },
  { id: "whatsapp", label: "WhatsApp", iconSrc: "/whatsapp.svg", bg: "from-[#34c759] to-[#248a3d]" },
  { id: "sms",      label: "Messages", iconSrc: "/sms.svg",        bg: "from-[#5AC8FA] via-[#4EBEFA] to-[#0A84FF]" },
];

const APP_COMPONENTS = {
  chrome: ChromeInterface,
  gmail: GmailInterface,
  whatsapp: WhatsappInterface,
  sms: SmsInterface,
};

/* ── Clock Component ── */
function useTime() {
  const [time, setTime] = useState(() => {
    const now = new Date();
    return now.getHours().toString().padStart(2, "0") + ":" + now.getMinutes().toString().padStart(2, "0");
  });
  return time;
}

/* ── Status Bar Component ── */
function StatusBar({ time }) {
  return (
    <div className="absolute top-0 left-0 w-full h-[52px] z-[550] flex items-end justify-between px-[22px] pb-[8px] pointer-events-none">
      <span className="text-[15px] font-semibold text-white tracking-normal font-['Inter']">{time}</span>
      <div className="flex items-center gap-[6px]">
        {/* Signal */}
        <div className="flex items-end gap-[1.5px]">
          {[5, 7, 9, 11, 13].map((h, i) => (
            <div 
              key={i} 
              className="w-[3px] rounded-[1px] bg-white" 
              style={{ height: h, opacity: i < 4 ? 1 : 0.35 }} 
            />
          ))}
        </div>
        {/* WiFi */}
        <svg width="16" height="13" viewBox="0 0 16 13" fill="none">
          <path d="M8 10.5a1.5 1.5 0 100 3 1.5 1.5 0 000-3z" fill="#fff" />
          <path d="M4.2 8.2a5.2 5.2 0 017.6 0" stroke="#fff" strokeWidth="1.5" strokeLinecap="round" fill="none" />
          <path d="M1.4 5.4a8.5 8.5 0 0113.2 0" stroke="#fff" strokeWidth="1.5" strokeLinecap="round" fill="none" opacity="0.5" />
        </svg>
        {/* Battery */}
        <div className="flex items-center gap-[1px]">
          <div className="w-[20px] h-[11px] border-[1.5px] border-white rounded-[2.5px] flex items-center p-[1.5px]">
            <div className="h-full rounded-[1px] bg-white" style={{ width: "72%" }} />
          </div>
          <div className="w-[2px] h-[5px] bg-white rounded-r-[1px]" />
        </div>
      </div>
    </div>
  );
}

/* ── App Icon Component ── */
function AppIcon({ app, onClick, badge }) {
  return (
    <div className="flex flex-col items-center gap-[6px] cursor-pointer select-none [-webkit-tap-highlight-color:transparent] relative" onClick={onClick}>
      <div className="transition-transform duration-150 active:scale-[0.88] relative">
        {badge ? (
          <div className="absolute -top-[4px] -right-[4px] z-20 min-w-[18px] h-[18px] px-1 rounded-full bg-[#ff3b30] text-white text-[8px] font-bold flex items-center justify-center  shadow-[0_0_0_2px_rgba(255,255,255,0.9)] leading-none ">
            {badge}
          </div>
        ) : null}
        <Squircle cornerRadius={14} cornerSmoothing={0.85} width={50} height={50}>
          <div className={`w-full h-full bg-gradient-to-br ${app.bg} flex items-center justify-center relative overflow-hidden`}>
            <div className="absolute inset-0 bg-gradient-to-b from-white/18 to-transparent pointer-events-none" />
            <img className="w-[28px] h-[28px] object-contain" src={app.iconSrc} alt={app.label} />
          </div>
        </Squircle>
      </div>
    </div>
  );
}

/* ── Main Component ── */
export default function IphoneHomeScreen({ injectMessage }) {
  const time = useTime();
  const [activeApp, setActiveApp] = useState(null); 
  const [closingApp, setClosingApp] = useState(null);
  const [unreadWhatsapp, setUnreadWhatsapp] = useState(false);
  const [resumeContext, setResumeContext] = useState(null);

  const isHome = !activeApp;
  const ActiveAppComponent = activeApp ? APP_COMPONENTS[activeApp] : null;
  const ClosingAppComponent = closingApp ? APP_COMPONENTS[closingApp] : null;

  useEffect(() => {
    if (injectMessage) setUnreadWhatsapp(true);
  }, [injectMessage]);

  const openApp = (id, resumeCtx) => {
    if (!APP_COMPONENTS[id]) return;
    if (id === "whatsapp") setUnreadWhatsapp(false);
    setResumeContext(resumeCtx || null);
    setActiveApp(id);
  };

  const goHome = () => {
    if (!activeApp) return;
    setClosingApp(activeApp);
    setActiveApp(null);
    setResumeContext(null);
    setTimeout(() => setClosingApp(null), 280);
  };

  return (
    <div className="w-full h-full flex items-center justify-center antialiased font-['Inter'] [-webkit-font-smoothing:antialiased] box-border m-0 p-0 text-slate-900">

      <div className="w-full h-[700px] flex items-center justify-center max-w-[320px] max-height-[680px]">
        <Squircle
          cornerRadius={52} cornerSmoothing={1}
          width="100%" height="100%"
          style={{ position: "relative", background: "#111", padding: "10px" }}
        >
          {/* Left Side Buttons */}
          <div className="absolute left-[-5px] top-[100px] flex flex-col gap-[10px]">
            <div className="w-[4px] h-[32px] rounded-l-[3px] bg-gradient-to-b from-[#4a4a4a] to-[#2a2a2a]" />
            <div className="w-[4px] h-[44px] rounded-l-[3px] bg-gradient-to-b from-[#4a4a4a] to-[#2a2a2a]" />
            <div className="w-[4px] h-[44px] rounded-l-[3px] bg-gradient-to-b from-[#4a4a4a] to-[#2a2a2a]" />
          </div>

          {/* Right Side Power Button */}
          <div className="absolute right-[-5px] top-[130px]">
            <div className="w-[4px] h-[72px] rounded-r-[3px] bg-gradient-to-b from-[#4a4a4a] to-[#2a2a2a]" />
          </div>

          <Squircle
            cornerRadius={44} cornerSmoothing={1}
            width="100%" height="100%"
            style={{ overflow: "hidden", position: "relative", background: "#000" }}
          >
            {/* Screen Glare Overlay */}
            <div className="absolute top-0 left-0 right-0 h-full bg-gradient-to-br from-white/5 to-transparent pointer-events-none z-[500]" />

            {/* Dynamic Island Notch */}
            <div className="absolute top-0 left-1/2 -translate-x-1/2 w-[150px] h-[30px] bg-black rounded-b-[20px] z-[600] flex items-center justify-between px-[10px]">
              <div className="ihs-notch-speaker" />
              <div className="ihs-notch-cam-wrap">
                <div className="ihs-notch-dot" />
                <div className="ihs-notch-cam" />
              </div>
            </div>

            {/* Status Bar */}
            <StatusBar time={time} />

            {/* Device Background Wallpaper Frame */}
            <div className="absolute inset-0 flex flex-col">
              <div
  className="absolute inset-0 bg-cover bg-center blur-sm"
  style={{
    backgroundImage:
      "url('https://i.pinimg.com/736x/ca/f6/fe/caf6fed473bf92e905223c5c23362e19.jpg')",
  }}
/>
              <div className="absolute inset-0 bg-black/10" />

              {/* Home Screen Base Layout */}
              <div className={`absolute inset-0 z-10 transition-all duration-300 ease-[cubic-bezier(0.22,1,0.36,1)] ${!isHome ? "opacity-0 scale-[1.05] pointer-events-none" : ""}`}>
                <div className="absolute inset-0 flex flex-col justify-between pt-[52px] pb-[24px]">
                  
                  {/* Grid System */}
                  <div className="flex-1 flex items-start justify-center px-4 py-6">
                    <div className="grid grid-cols-4 gap-[18px] w-full">
                      {APPS.map((app) => (
                        <AppIcon
                          key={`grid-${app.id}`}
                          app={app}
                          onClick={() => openApp(app.id)}
                          badge={app.id === "whatsapp" && unreadWhatsapp ? 1 : 0}
                        />
                      ))}
                    </div>
                  </div>
                  
                  {/* Bottom App Dock */}
                  <div className="mx-3 p-3 rounded-[25px] bg-white/22 backdrop-blur-[25px] border border-white/20 flex justify-evenly items-center">
                    {APPS.map((app) => (
                      <AppIcon
                        key={`dock-${app.id}`}
                        app={app}
                        onClick={() => openApp(app.id)}
                        badge={app.id === "whatsapp" && unreadWhatsapp ? 1 : 0}
                      />
                    ))}
                  </div>

                </div>
              </div>

              {/* Transition: Closing App State Container */}
              {ClosingAppComponent && (
                <div key={`closing-${closingApp}`} className="absolute inset-0 z-20 bg-white origin-center overflow-hidden animate-app-close">
                  <ClosingAppComponent onBack={goHome} />
                </div>
              )}

              {/* Transition: Active App State Container */}
              {ActiveAppComponent && (
                <div key={`app-${activeApp}`} className="absolute inset-0 z-20 bg-white origin-center overflow-hidden animate-app-open">
                  <ActiveAppComponent
                    onBack={goHome}
                    {...(activeApp === "chrome" ? {
                      resumeContext,
                      fromChannel: resumeContext?.fromChannel,
                    } : {})}
                    {...(activeApp === "whatsapp" ? {
                      injectMessage,
                      onOpenLink: () => openApp("chrome", { fromChannel: "whatsapp" }),
                      onResumeJourney: () => openApp("chrome", { fromChannel: "whatsapp" }),
                    } : {})}
                    {...(activeApp === "gmail" ? {
                      onResumeJourney: () => openApp("chrome", { fromChannel: "gmail" }),
                    } : {})}
                    {...(activeApp === "sms" ? {
                      onResumeJourney: () => openApp("chrome", { fromChannel: "sms" }),
                    } : {})}
                  />
                </div>
              )}

              {/* Home Gestures Navigation Indicator Bar */}
              {!isHome && (
                <div
                  className="absolute bottom-[8px] left-1/2 -translate-x-1/2 w-[110px] h-[4px] rounded-[2px] bg-black/55 cursor-pointer z-[100] transition-opacity duration-200"
                  onClick={goHome}
                  title="Go home"
                />
              )}
            </div>

          </Squircle>
        </Squircle>
      </div>
    </div>
  );
}