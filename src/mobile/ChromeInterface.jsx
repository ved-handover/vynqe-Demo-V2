import { useState, useRef, useEffect } from "react";
import { ArrowLeft, ArrowRight, RotateCcw, Shield, MoreVertical, Share2, Bookmark, Star, Download, Printer, Info } from "lucide-react";
import LoanWeb from "../LoanWeb";
import { addEvent, updateJourney, getActiveId, getActiveJourney, EVENT_TYPES } from "../journey/JourneyStore.js";

const chromeStyles = `
  @import url('https://fonts.googleapis.com/css2?family=Google+Sans:wght@400;500;600&family=Roboto:wght@300;400;500&display=swap');

  :root {
    --chrome-bg: #202124;
    --chrome-toolbar: #35363a;
    --chrome-toolbar-hover: #404144;
    --chrome-omni-bg: #2a2b2f;
    --chrome-omni-focus: #1e1f23;
    --chrome-text: #e8eaed;
    --chrome-text-muted: #9aa0a6;
    --chrome-accent: #8ab4f8;
    --chrome-green: #81c995;
    --chrome-border: #3c4043;
    --chrome-tab-active: #2d2e32;
    --chrome-tab-inactive: #202124;
    --status-bar-h: 44px;
    --toolbar-h: 52px;
    --find-h: 44px;
    --bottom-bar-h: 52px;
    --font-ui: 'Google Sans', 'Roboto', -apple-system, sans-serif;
  }

  .chrome-root {
    width: 100%;
    height: 100%;
    background: var(--chrome-bg);
    display: flex;
    flex-direction: column;
    font-family: var(--font-ui);
    overflow: hidden;
    position: relative;
    -webkit-font-smoothing: antialiased;
  }

  /* Status bar */
  .status-bar {
    height: var(--status-bar-h);
    background: var(--chrome-bg);
    display: flex;
    align-items: flex-end;
    padding: 0 18px 10px;
    justify-content: space-between;
    flex-shrink: 0;
    z-index: 50;
  }

  .status-time {
    font-size: 15px;
    font-weight: 600;
    color: var(--chrome-text);
    letter-spacing: -0.2px;
  }

  .status-icons {
    display: flex;
    align-items: center;
    gap: 6px;
  }

  /* Toolbar */
  .chrome-toolbar {
    height: var(--toolbar-h);
    background: var(--chrome-bg);
    display: flex;
    align-items: center;
    padding: 0 6px;
    gap: 2px;
    flex-shrink: 0;
    border-bottom: 1px solid var(--chrome-border);
  }

  .chrome-btn {
    width: 36px;
    height: 36px;
    border-radius: 50%;
    display: flex;
    align-items: center;
    justify-content: center;
    background: none;
    border: none;
    cursor: pointer;
    color: var(--chrome-text-muted);
    transition: background 0.15s;
    flex-shrink: 0;
  }
  .chrome-btn:active { background: rgba(255,255,255,0.1); }
  .chrome-btn.enabled { color: var(--chrome-text); }
  .chrome-btn:disabled { opacity: 0.3; cursor: default; }

  /* Omnibox */
  .omnibox {
    flex: 1;
    height: 36px;
    background: var(--chrome-omni-bg);
    border-radius: 18px;
    display: flex;
    align-items: center;
    gap: 8px;
    padding: 0 12px;
    cursor: text;
    transition: background 0.15s;
    border: none;
    outline: none;
  }
  .omnibox:active { background: var(--chrome-omni-focus); }
  .omnibox.focused { background: #3c4043; }

  .omnibox-secure {
    display: flex;
    align-items: center;
    gap: 3px;
    flex-shrink: 0;
  }
  .omnibox-url {
    flex: 1;
    display: flex;
    align-items: baseline;
    gap: 0;
    min-width: 0;
    font-size: 13px;
    line-height: 1;
  }
  .omnibox-origin {
    color: var(--chrome-text);
    font-weight: 500;
    white-space: nowrap;
    overflow: hidden;
    text-overflow: ellipsis;
  }
  .omnibox-path {
    color: var(--chrome-text-muted);
    white-space: nowrap;
    overflow: hidden;
    text-overflow: ellipsis;
    font-size: 12px;
  }

  /* Tab bar */
  .tab-bar {
    height: 38px;
    background: var(--chrome-bg);
    display: flex;
    align-items: flex-end;
    padding: 0 6px;
    gap: 0;
    flex-shrink: 0;
    overflow-x: auto;
    overflow-y: hidden;
    scrollbar-width: none;
  }
  .tab-bar::-webkit-scrollbar { display: none; }

  .chrome-tab {
    display: flex;
    align-items: center;
    gap: 8px;
    padding: 0 14px;
    height: 32px;
    border-radius: 10px 10px 0 0;
    cursor: pointer;
    min-width: 0;
    max-width: 160px;
    flex-shrink: 0;
    position: relative;
    font-size: 11.5px;
    transition: background 0.15s;
  }
  .chrome-tab.active {
    background: #2d2e32;
    color: var(--chrome-text);
    font-weight: 500;
  }
  .chrome-tab.inactive {
    background: transparent;
    color: var(--chrome-text-muted);
  }
  .chrome-tab.inactive:active { background: rgba(255,255,255,0.06); }
  .tab-favicon { width: 14px; height: 14px; flex-shrink: 0; }
  .tab-title { overflow: hidden; text-overflow: ellipsis; white-space: nowrap; flex: 1; }
  .tab-close {
    width: 16px; height: 16px; border-radius: 50%;
    background: none; border: none; cursor: pointer;
    display: flex; align-items: center; justify-content: center;
    color: var(--chrome-text-muted); font-size: 13px; line-height: 1;
    flex-shrink: 0; padding: 0;
    transition: background 0.1s, color 0.1s;
  }
  .tab-close:active { background: rgba(255,255,255,0.12); color: var(--chrome-text); }
  .new-tab-btn {
    width: 28px; height: 28px; border-radius: 50%;
    background: none; border: none; cursor: pointer;
    display: flex; align-items: center; justify-content: center;
    color: var(--chrome-text-muted); margin-left: 4px; font-size: 18px; line-height:1;
    transition: background 0.15s;
  }
  .new-tab-btn:active { background: rgba(255,255,255,0.1); }

/* Web content area */
.web-content {
  flex: 1;
  background: #fff;
  overflow-y: auto;
  overflow-x: hidden;
  position: relative;

  /* Hide scrollbar */
  scrollbar-width: none;      /* Firefox */
  -ms-overflow-style: none;   /* IE and Edge */
}

.web-content::-webkit-scrollbar {
  display: none;              /* Chrome, Safari, Opera */
}
  /* Loading bar */
  .loading-bar {
    height: 2px;
    background: var(--chrome-accent);
    position: absolute;
    top: 0; left: 0;
    animation: loadingSlide 1.2s ease-out forwards;
    z-index: 10;
  }
  @keyframes loadingSlide {
    0% { width: 0%; opacity: 1; }
    70% { width: 85%; opacity: 1; }
    100% { width: 100%; opacity: 0; }
  }

  /* Bottom navigation bar */
  .bottom-bar {
    height: var(--bottom-bar-h);
    background: var(--chrome-bg);
    border-top: 1px solid var(--chrome-border);
    display: flex;
    align-items: center;
    justify-content: space-around;
    padding: 0 4px;
    flex-shrink: 0;
    padding-bottom: env(safe-area-inset-bottom, 0px);
  }

  .bottom-btn {
    flex: 1;
    height: 100%;
    display: flex;
    align-items: center;
    justify-content: center;
    background: none;
    border: none;
    cursor: pointer;
    color: var(--chrome-text-muted);
    border-radius: 8px;
    transition: background 0.15s;
  }
  .bottom-btn:active { background: rgba(255,255,255,0.08); color: var(--chrome-text); }
  .bottom-btn.enabled { color: var(--chrome-text); }

  /* Tab count badge */
  .tab-count {
    min-width: 18px; height: 18px;
    border: 1.5px solid var(--chrome-text-muted);
    border-radius: 4px;
    display: flex; align-items: center; justify-content: center;
    font-size: 11px; font-weight: 600; color: var(--chrome-text-muted);
    padding: 0 3px;
  }

  /* Page action menu */
  .page-menu {
    position: absolute;
    top: calc(var(--status-bar-h) + var(--toolbar-h) + var(--tab-bar-h, 38px) + 4px);
    right: 8px;
    background: #3c4043;
    border-radius: 8px;
    padding: 6px 0;
    min-width: 220px;
    z-index: 200;
    box-shadow: 0 4px 20px rgba(0,0,0,0.5);
    animation: menuPop 0.12s ease;
  }
  @keyframes menuPop {
    from { opacity:0; transform:scale(0.95) translateY(-4px); }
    to { opacity:1; transform:scale(1) translateY(0); }
  }
  .menu-item {
    display: flex; align-items: center; gap: 14px;
    padding: 10px 18px;
    color: var(--chrome-text);
    font-size: 14px;
    cursor: pointer;
    transition: background 0.1s;
  }
  .menu-item:active { background: rgba(255,255,255,0.08); }
  .menu-divider { height: 1px; background: var(--chrome-border); margin: 4px 0; }

  /* Find in page bar */
  .find-bar {
    height: var(--find-h);
    background: var(--chrome-toolbar);
    border-top: 1px solid var(--chrome-border);
    display: flex;
    align-items: center;
    padding: 0 10px;
    gap: 8px;
    flex-shrink: 0;
    animation: slideDown 0.2s ease;
  }
  @keyframes slideDown {
    from { transform: translateY(-100%); opacity: 0; }
    to { transform: translateY(0); opacity: 1; }
  }
  .find-input {
    flex: 1; height: 30px;
    background: rgba(255,255,255,0.08); border: none;
    border-radius: 4px; padding: 0 10px;
    color: var(--chrome-text); font-size: 14px;
    font-family: var(--font-ui); outline: none;
  }
  .find-input::placeholder { color: var(--chrome-text-muted); }

  /* Page indicator dots */
  .page-indicator {
    display: flex; gap: 4px; justify-content: center;
    padding: 4px 0;
    background: #2d2e32;
    flex-shrink: 0;
  }
  .page-dot {
    width: 4px; height: 4px; border-radius: 50%;
    background: rgba(255,255,255,0.2);
    transition: all 0.2s;
  }
  .page-dot.active {
    width: 12px; border-radius: 2px;
    background: var(--chrome-accent);
  }

  /* Favicon SVG */
  .favicon-circle {
    width: 14px; height: 14px; border-radius: 50%;
    background: #1a56db;
    display: flex; align-items: center; justify-content: center;
    font-size: 8px; color: #fff; font-weight: 800;
    font-family: sans-serif; flex-shrink: 0;
  }

  /* Signal/battery icons */
  .signal-bars { display: flex; align-items: flex-end; gap: 1.5px; }
  .signal-bar { width: 3px; border-radius: 1px; background: var(--chrome-text); }
  .battery-icon {
    display: flex; align-items: center; gap: 1px;
  }
  .battery-body {
    width: 20px; height: 11px; border: 1.5px solid var(--chrome-text);
    border-radius: 2.5px; position: relative; display: flex; align-items: center;
    padding: 1.5px;
  }
  .battery-fill {
    height: 100%; border-radius: 1px;
    background: var(--chrome-text);
  }
  .battery-tip {
    width: 2px; height: 5px; background: var(--chrome-text);
    border-radius: 0 1px 1px 0;
  }
`;

/* ── Tab data ── */
const DEFAULT_TABS = [
  { id:"1", title:"SwiftLoan – Personal Loan", url:"swiftloan.com/apply", path:"/apply", active:true },
  { id:"2", title:"New Tab", url:"newtab", path:"", active:false },
];

/* ── Page title map ── */
const PAGE_TITLES = {
  home:"SwiftLoan – Personal Loan up to ₹10L",
  products:"Our Loan Products – SwiftLoan",
  calculator:"EMI Calculator – SwiftLoan",
  eligibility:"Check Eligibility – SwiftLoan",
  personal:"Personal Details – SwiftLoan",
  pan:"PAN Verification – SwiftLoan",
  employment:"Employment Details – SwiftLoan",
  income:"Income Verification – SwiftLoan",
  review:"Review Application – SwiftLoan",
  success:"Application Submitted – SwiftLoan",
};

const PAGE_PATHS = {
  home:"/",
  products:"/products",
  calculator:"/emi-calculator",
  eligibility:"/apply/eligibility",
  personal:"/apply/personal-details",
  pan:"/apply/pan-verification",
  employment:"/apply/employment",
  income:"/apply/income-verification",
  review:"/apply/review",
  success:"/apply/submitted",
};

/* ── Clock ── */
function useTime() {
  const [time, setTime] = useState(() => {
    const now = new Date();
    return now.getHours().toString().padStart(2,"0") + ":" + now.getMinutes().toString().padStart(2,"0");
  });
  return time;
}

/* ── Status Bar ── */
function StatusBar({ time }) {
  return (
    <div className="status-bar">
     
    </div>
  );
}

/* ── Omnibox ── */
function Omnibox({ currentPath, isLoading, onRefresh }) {
  const [focused, setFocused] = useState(false);
  const origin = "swiftloan.com";
  const path = currentPath || "/";

  return (
    <div className={`omnibox ${focused?"focused":""}`} onFocus={() => setFocused(true)} onBlur={() => setFocused(false)}>
      <div className="omnibox-secure">
        <Shield size={10} color="var(--chrome-green)" style={{ flexShrink:0 }}/>
      </div>
      <div className="omnibox-url">
        <span className="omnibox-origin">{origin}</span>
        <span className="omnibox-path">{path !== "/" ? path : ""}</span>
      </div>
      {isLoading ? (
        <div style={{ width:14, height:14, border:"1.5px solid transparent", borderTopColor:"var(--chrome-accent)", borderRadius:"50%", animation:"spin 0.7s linear infinite", flexShrink:0 }}/>
      ) : (
        <RotateCcw size={14} color="var(--chrome-text-muted)" style={{ flexShrink:0, cursor:"pointer" }} onClick={onRefresh}/>
      )}
    </div>
  );
}

/* ── Tab ── */
function ChromeTab({ tab, onClose, onClick }) {
  return (
    <div className={`chrome-tab ${tab.active?"active":"inactive"}`} onClick={onClick} style={{ minWidth: tab.active ? 140 : 100 }}>
      <div className="favicon-circle">S</div>
      <span className="tab-title">{tab.title}</span>
      <button className="tab-close" onClick={e => { e.stopPropagation(); onClose(tab.id); }}>✕</button>
    </div>
  );
}

/* ── Page Menu ── */
function PageMenu({ onClose, onFind }) {
  const items = [
    [<Star size={18}/>, "Add to Reading List"],
    [<Bookmark size={18}/>, "Bookmark Page"],
    [<Share2 size={18}/>, "Share…"],
    [<Download size={18}/>, "Download Page"],
    [<Printer size={18}/>, "Print"],
    "divider",
    [<Info size={18}/>, "Site Information"],
  ];

  return (
    <div className="page-menu" onClick={e => e.stopPropagation()}>
      {items.map((item, i) => (
        item === "divider"
          ? <div key={i} className="menu-divider"/>
          : <div key={i} className="menu-item" onClick={onClose}>
              {item[0]}
              <span>{item[1]}</span>
            </div>
      ))}
    </div>
  );
}

/* ── Main Chrome Interface ── */
export default function ChromeInterface({ onBack, resumeContext, fromChannel }) {
  const time = useTime();
  const _initialPage = getActiveJourney()?.currentStep || "home";
  const [currentPage, setCurrentPage] = useState(_initialPage);
  const [isLoading, setIsLoading] = useState(false);
  const [menuOpen, setMenuOpen] = useState(false);
  const [findOpen, setFindOpen] = useState(false);
  const [tabs, setTabs] = useState(DEFAULT_TABS);
  const [navHistory, setNavHistory] = useState([_initialPage]);
  const [navIndex, setNavIndex] = useState(0);
  const contentRef = useRef(null);
  const loadingTimer = useRef(null);

  // V2: emit channel switch event when Chrome opens from another channel
  useEffect(() => {
    const jid = getActiveId();
    if (jid && fromChannel && fromChannel !== "website") {
      addEvent(jid, { type: EVENT_TYPES.CHANNEL_SWITCH, channel: fromChannel, label: `Switched to Chrome from ${fromChannel}` });
      updateJourney(jid, { lastChannel: "website" });
    }
  }, []); // eslint-disable-line react-hooks/exhaustive-deps

  const currentPath = PAGE_PATHS[currentPage] || "/";
  const canGoBack = navIndex > 0;
  const canGoForward = navIndex < navHistory.length - 1;

  const handlePageChange = (page) => {
    setIsLoading(true);
    clearTimeout(loadingTimer.current);
    loadingTimer.current = setTimeout(() => setIsLoading(false), 600);
    setCurrentPage(page);
    // Update history
    const newHistory = navHistory.slice(0, navIndex+1);
    newHistory.push(page);
    setNavHistory(newHistory);
    setNavIndex(newHistory.length - 1);
    // Update active tab title
    setTabs(tabs => tabs.map(t => t.active ? { ...t, title: PAGE_TITLES[page] || "SwiftLoan", path: PAGE_PATHS[page] || "/" } : t));
  };

  const handleBack = () => {
    if (!canGoBack) return;
    const newIdx = navIndex - 1;
    setNavIndex(newIdx);
    setCurrentPage(navHistory[newIdx]);
    setIsLoading(true);
    clearTimeout(loadingTimer.current);
    loadingTimer.current = setTimeout(() => setIsLoading(false), 400);
  };

  const handleForward = () => {
    if (!canGoForward) return;
    const newIdx = navIndex + 1;
    setNavIndex(newIdx);
    setCurrentPage(navHistory[newIdx]);
    setIsLoading(true);
    clearTimeout(loadingTimer.current);
    loadingTimer.current = setTimeout(() => setIsLoading(false), 400);
  };

  const handleRefresh = () => {
    setIsLoading(true);
    clearTimeout(loadingTimer.current);
    loadingTimer.current = setTimeout(() => setIsLoading(false), 800);
  };

  const handleCloseTab = (id) => {
    setTabs(prev => {
      const filtered = prev.filter(t => t.id !== id);
      if (filtered.length === 0) return DEFAULT_TABS;
      if (!filtered.some(t => t.active)) return filtered.map((t,i) => i===0?{...t,active:true}:t);
      return filtered;
    });
  };

  const handleNewTab = () => {
    const id = Date.now().toString();
    setTabs(prev => [...prev.map(t=>({...t,active:false})), { id, title:"New Tab", url:"newtab", path:"", active:true }]);
  };

  const activeTabs = tabs.length;

  return (
    <>
      <style>{chromeStyles}</style>
      <div className="chrome-root" onClick={() => { if (menuOpen) setMenuOpen(false); }}>
        
        {/* Status Bar */}
        <StatusBar time={time}/>

        {/* Tab Bar */}
        <div className="tab-bar">
          {tabs.map(tab => (
            <ChromeTab key={tab.id} tab={tab} onClose={handleCloseTab} onClick={() => setTabs(tabs.map(t => ({...t, active:t.id===tab.id})))}/>
          ))}
          <button className="new-tab-btn" onClick={handleNewTab}>+</button>
        </div>

        {/* Toolbar */}
        <div className="chrome-toolbar">
          <button className={`chrome-btn ${canGoBack?"enabled":""}`} onClick={handleBack} disabled={!canGoBack}>
            <ArrowLeft size={20}/>
          </button>
          <button className={`chrome-btn ${canGoForward?"enabled":""}`} onClick={handleForward} disabled={!canGoForward}>
            <ArrowRight size={20}/>
          </button>
          <Omnibox currentPath={currentPath} isLoading={isLoading} onRefresh={handleRefresh}/>
          <button className="chrome-btn enabled" onClick={() => setMenuOpen(!menuOpen)}>
            <MoreVertical size={20}/>
          </button>
        </div>

        {/* Find bar */}
        {findOpen && (
          <div className="find-bar">
            <input className="find-input" placeholder="Find in page…" autoFocus/>
            <button className="chrome-btn" onClick={() => setFindOpen(false)} style={{ width:28, height:28 }}>
              <span style={{ fontSize:16, color:"var(--chrome-text-muted)" }}>✕</span>
            </button>
          </div>
        )}

        {/* Menu */}
        {menuOpen && <PageMenu onClose={() => setMenuOpen(false)} onFind={() => { setMenuOpen(false); setFindOpen(true); }}/>}

        {/* Web Content */}
        <div className="web-content" ref={contentRef}>
          {isLoading && <div className="loading-bar"/>}
          <LoanWeb
            onPageChange={handlePageChange}
            onBehavior={() => {}}
            initialPage={currentPage}
            resumeContext={resumeContext}
          />
        </div>

        {/* Bottom bar */}
        <div className="bottom-bar">
          <button className={`bottom-btn ${canGoBack?"enabled":""}`} onClick={handleBack} disabled={!canGoBack}>
            <ArrowLeft size={22}/>
          </button>
          <button className={`bottom-btn ${canGoForward?"enabled":""}`} onClick={handleForward} disabled={!canGoForward}>
            <ArrowRight size={22}/>
          </button>
          <button className="bottom-btn enabled" onClick={handleRefresh}>
            <RotateCcw size={20}/>
          </button>
          <button className="bottom-btn enabled" onClick={handleNewTab}>
            <div className="tab-count">{activeTabs > 9 ? "9+" : activeTabs}</div>
          </button>
          <button className="bottom-btn enabled" onClick={() => setMenuOpen(!menuOpen)}>
            <MoreVertical size={22}/>
          </button>
        </div>
      </div>
    </>
  );
}