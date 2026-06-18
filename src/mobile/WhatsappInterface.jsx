import { useState, useEffect, useRef, useCallback } from "react";
import { addEvent, updateJourney, getActiveId, EVENT_TYPES } from "../journey/JourneyStore.js";

/* ═══════════════════════════════════════════════════════
    WhatsApp Interface — SwiftLoan Chat Only UI (Dark Mode)
   ═══════════════════════════════════════════════════════ */

const INITIAL_MESSAGES = [
  { id: 1, type: "received", kind: "system", text: "🔒 Messages are end-to-end encrypted. No one outside of this chat can read or listen to them.", time: "10:00 AM" },
  { id: 2, type: "received", kind: "text", text: "👋 Welcome to *SwiftLoan*! I'm your personal loan assistant.", time: "10:01 AM" },
];

const Icon = {
  DotsV: () => <svg width="18" height="18" viewBox="0 0 24 24" fill="currentColor"><circle cx="12" cy="5" r="1.75"/><circle cx="12" cy="12" r="1.75"/><circle cx="12" cy="19" r="1.75"/></svg>,
  Phone: () => <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.5" strokeLinecap="round" strokeLinejoin="round"><path d="M22 16.92v3a2 2 0 0 1-2.18 2 19.79 19.79 0 0 1-8.63-3.07A19.5 19.5 0 0 1 4.73 12a19.79 19.79 0 0 1-3.07-8.67A2 2 0 0 1 3.64 1h3a2 2 0 0 1 2 1.72c.13.96.36 1.9.7 2.81a2 2 0 0 1-.45 2.11L7.91 8.65a16 16 0 0 0 6 6l.95-.95a2 2 0 0 1 2.11-.45c.91.34 1.85.57 2.81.7a2 2 0 0 1 2.11 2v3z"/></svg>,
  VideoCall: () => <svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.5" strokeLinecap="round" strokeLinejoin="round"><polygon points="23 7 16 12 23 17 23 7"/><rect x="1" y="5" width="15" height="14" rx="2" ry="2"/></svg>,
  Emoji: () => <svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"><circle cx="12" cy="12" r="10"/><path d="M8 14s1.5 2 4 2 4-2 4-2"/><line x1="9" y1="9" x2="9.01" y2="9"/><line x1="15" y1="9" x2="15.01" y2="9"/></svg>,
  Attach: () => <svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"><path d="m21.44 11.05-9.19 9.19a6 6 0 0 1-8.49-8.49l8.57-8.57A4 4 0 1 1 18 8.84l-8.59 8.57a2 2 0 0 1-2.83-2.83l8.49-8.48"/></svg>,
  Camera: () => <svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"><path d="M23 19a2 2 0 0 1-2 2H3a2 2 0 0 1-2-2V8a2 2 0 0 1 2-2h4l2-3h6l2 3h4a2 2 0 0 1 2 2z"/><circle cx="12" cy="13" r="4"/></svg>,
  Send: () => <svg width="18" height="18" viewBox="0 0 24 24" fill="currentColor"><path d="M3.478 2.405a.75.75 0 0 0-.926.94l2.432 7.905H13.5a.75.75 0 0 1 0 1.5H4.984l-2.432 7.905a.75.75 0 0 0 .926.94 60.519 60.519 0 0 0 18.445-8.986.75.75 0 0 0 0-1.218A60.517 60.517 0 0 0 3.478 2.405z"/></svg>,
  Mic: () => <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"><path d="M12 1a3 3 0 0 0-3 3v8a3 3 0 0 0 6 0V4a3 3 0 0 0-3-3z"/><path d="M19 10v2a7 7 0 0 1-14 0v-2"/><line x1="12" y1="19" x2="12" y2="23"/><line x1="8" y1="23" x2="16" y2="23"/></svg>,
  Tick2: () => <svg width="15" height="10" viewBox="0 0 16 11"><path d="M11.071.653 4.42 7.304l-2.49-2.491-.942.942 3.432 3.432 7.594-7.592-.943-.942zm2.314 0-7.652 7.651-.942-.942.943-.942 6.709-6.709.942.942zM.653 7.745l3.432 3.432.942-.942-3.432-3.431-.942.941z" fill="currentColor"/></svg>,
  Tick1: () => <svg width="10" height="10" viewBox="0 0 11 11"><path d="M8.071.653 1.42 7.304l-2.49-2.491-.942.942 3.432 3.432 7.594-7.592-.943-.942z" fill="currentColor"/></svg>,
};

const FormattedText = ({ text }) => {
  const parts = text.split(/(\*[^*]+\*)/g);
  return (
    <span>
      {parts.map((p, i) =>
        p.startsWith("*") && p.endsWith("*") ? <strong key={i} className="font-semibold">{p.slice(1, -1)}</strong> : <span key={i}>{p}</span>
      )}
    </span>
  );
};

const MessageBubble = ({ msg, onCtaClick, onOpenLink, ctaUsed }) => {
  const isSent = msg.type === "sent";

  if (msg.kind === "system") {
    return (
      <div className="text-center my-2.5 mx-3">
        <span className="inline-block bg-[#182229] text-[#8696a0] text-[11.5px] py-1.5 px-3.5 rounded-e-lg text-center leading-normal border border-[#222e35]">
          {msg.text}
        </span>
      </div>
    );
  }

  if (msg.kind === "cta-link") {
    const { body, url, sender } = msg.ctaLink;
    return (
      <div className="flex justify-start p-1 mb-0.5 w-full animate-[wa-slide-in_0.2s_cubic-bezier(0.1,0.8,0.3,1)]">
        <div className="max-w-[85%] rounded-lg rounded-tl-none bg-[#202c33] pt-2 pb-1 px-2.5 shadow-[0_1px_1px_rgba(0,0,0,0.15)]">
          <div className="text-[14.2px] text-[#e9edef] leading-snug whitespace-pre-line pr-2">
            <span className="font-semibold">{body.split("\n")[0]}</span>{"\n"}
            {body.split("\n").slice(1).join("\n")}{" "}
            <a
              href="#"
              onClick={(e) => {
                e.preventDefault();
                if (ctaUsed) return;
                const jid = getActiveId();
                if (jid) {
                  addEvent(jid, { type: EVENT_TYPES.CHANNEL_SWITCH, channel: "whatsapp", label: "Tapped broadcast link in WhatsApp" });
                  addEvent(jid, { type: EVENT_TYPES.RESUMED, channel: "whatsapp", label: "Journey resumed via WhatsApp link" });
                  updateJourney(jid, { lastChannel: "whatsapp" });
                }
                onCtaClick?.(); onOpenLink?.("JRN_78421");
              }}
              className="text-[#53bdeb] underline break-all"
            >
              {url}
            </a>
            {"\n"}
            <span>{sender}</span>
          </div>
          <div className="flex items-center justify-end gap-1 mt-0.5">
            <span className="text-[10.5px] text-[#8696a0]">{msg.time}</span>
            <div className="flex items-center text-[#53bdeb]">
              <Icon.Tick2 />
            </div>
          </div>
        </div>
      </div>
    );
  }

  return (
    <div className={`flex p-1 mb-0.5 w-full animate-[wa-slide-in_0.2s_cubic-bezier(0.1,0.8,0.3,1)] ${isSent ? "justify-end" : "justify-start"}`}>
      <div className={`max-w-[78%] rounded-lg pt-2 pb-1 px-2.5 relative shadow-[0_1px_1px_rgba(0,0,0,0.15)] break-words ${isSent ? "bg-[#005c4b] rounded-tr-none" : "bg-[#202c33] rounded-tl-none"}`}>
        {msg.text && (
          <div className="text-[14.2px] text-[#e9edef] leading-relaxed pr-3">
            <FormattedText text={msg.text} />
          </div>
        )}
        <div className="flex items-center justify-end gap-1 mt-0.5">
          <span className={`text-[10.5px] ${isSent ? "text-[#a6b7be]" : "text-[#8696a0]"}`}>{msg.time}</span>
          {isSent && (
            <div className={`flex items-center ${msg.ticks === 2 ? "text-[#53bdeb]" : "text-[#8696a0]"}`}>
              {msg.ticks === 2 ? <Icon.Tick2 /> : <Icon.Tick1 />}
            </div>
          )}
        </div>
      </div>
    </div>
  );
};

export default function WhatsappInterface({ onCtaClick, onOpenLink, injectMessage, resetKey }) {
  const [messages, setMessages] = useState(INITIAL_MESSAGES);
  const [inputVal, setInputVal] = useState("");
  const [typing, setTyping] = useState(false);
  const [ctaUsed, setCtaUsed] = useState(false);
  const bottomRef = useRef(null);
  const nextId = useRef(100);

  // ── Guards: track the LAST VALUE we acted on, not just a boolean.
  // This survives StrictMode double-invoke AND prevents re-firing if
  // the parent passes a new truthy value/object/timestamp on re-render.
  const lastInjectRef = useRef(null);
  const timersRef = useRef([]);

  const clearTimers = useCallback(() => {
    timersRef.current.forEach(clearTimeout);
    timersRef.current = [];
  }, []);

  // Only scroll when the message COUNT changes, not on every render
  const prevCountRef = useRef(messages.length);
  useEffect(() => {
    if (messages.length !== prevCountRef.current || typing) {
      bottomRef.current?.scrollIntoView({ behavior: "smooth", block: "end" });
      prevCountRef.current = messages.length;
    }
  }, [messages.length, typing]);

  // Reset on key change
  useEffect(() => {
    clearTimers();
    lastInjectRef.current = null;
    // This is a legitimate reset case when resetKey changes
    // eslint-disable-next-line
    setMessages(INITIAL_MESSAGES);
    setInputVal("");
    setTyping(false);
    setCtaUsed(false);
  }, [resetKey, clearTimers]);

  // Receive an injected message from Preview — same once-per-value guard
  useEffect(() => {
    if (!injectMessage) return;
    if (lastInjectRef.current === injectMessage) return;
    lastInjectRef.current = injectMessage;

    setTyping(true);
    const t = setTimeout(() => {
      setTyping(false);
      setMessages(m => [...m, {
        id: nextId.current++,
        type: "received",
        kind: "intervention",
        text: injectMessage,
        time: new Date().toLocaleTimeString("en-US", { hour: "2-digit", minute: "2-digit", hour12: true }),
      }]);
    }, 1800);
    timersRef.current.push(t);
  }, [injectMessage]);

  // Cleanup all pending timers on unmount
  useEffect(() => clearTimers, [clearTimers]);

  const sendMessage = (text) => {
    if (!text.trim()) return;
    const newMsg = {
      id: nextId.current++, type: "sent", kind: "text",
      text: text.trim(),
      time: new Date().toLocaleTimeString("en-US", { hour: "2-digit", minute: "2-digit", hour12: true }),
      ticks: 1,
    };
    setMessages(m => [...m, newMsg]);
    setInputVal("");

    setTyping(true);
    const t = setTimeout(() => {
      setTyping(false);
      setMessages(m => [
        ...m.map(msg => msg.id === newMsg.id ? { ...msg, ticks: 2 } : msg),
        {
          id: nextId.current++, type: "received", kind: "text",
          text: " Got it! Is there anything else I can help you with regarding your loan?",
          time: new Date().toLocaleTimeString("en-US", { hour: "2-digit", minute: "2-digit", hour12: true }),
        },
      ]);
    }, 1200);
    timersRef.current.push(t);
  };

  const handleKeyDown = (e) => {
    if (e.key === "Enter" && !e.shiftKey) {
      e.preventDefault();
      sendMessage(inputVal);
    }
  };

  return (
    <div className="w-full h-full flex flex-col bg-[#0b141a] overflow-hidden relative text-[14px] color-[#e9edef] pt-[60px] px-2.5 font-sans antialiased">

      <style>{`
        .wa-chat-bg-pattern {
          background-image: url("data:image/svg+xml,%3Csvg xmlns='http://www.w3.org/2000/svg' width='60' height='60' opacity='0.03'%3E%3Cpath d='M10 10 Q20 5 30 10 Q40 15 50 10' stroke='%238696a0' fill='none' stroke-width='1'/%3E%3C/svg%3E");
        }
        @keyframes wa-slide-in {
          from { opacity: 0; transform: translateY(6px); }
          to { opacity: 1; transform: translateY(0); }
        }
        @keyframes wa-bounce {
          0%, 60%, 100% { transform: translateY(0); }
          30% { transform: translateY(-5px); }
        }
      `}</style>

      <div className="bg-[#1f2c34] p-3 px-3.5 flex items-center gap-3 shrink-0 border-b border-[#222e35] -mx-2.5">
        <div className="flex-1 flex items-center gap-3 cursor-pointer">
          <div className="w-[38px] h-[38px] rounded-full overflow-hidden shrink-0">
            <img className="w-full h-full object-cover" src="https://ui-avatars.com/api/?name=SwiftLoan&background=00a884&color=fff&bold=true&size=128" alt="SwiftLoan" />
          </div>
          <div className="flex-1 min-w-0">
            <div className="text-[15px] font-semibold text-[#e9edef]">SwiftLoan</div>
            <div className="text-[12px] text-[#8696a0] mt-px">online</div>
          </div>
        </div>
        <div className="flex gap-5 items-center text-[#aebac1]">
          <Icon.VideoCall />
          <Icon.Phone />
          <Icon.DotsV />
        </div>
      </div>

      <div className="wa-chat-bg-pattern flex-1 overflow-y-auto py-3 bg-[#0b141a] relative scrollbar-none">
        <div className="text-center my-3">
          <span className="inline-block bg-[#182229] text-[#8696a0] text-[11.5px] p-1.5 px-3 rounded-lg shadow-[0_1px_2px_rgba(0,0,0,0.2)] font-medium">
            Today
          </span>
        </div>

        {messages.map(msg => (
          <MessageBubble
            key={msg.id}
            msg={msg}
            onCtaClick={onCtaClick}
            onOpenLink={(jid) => { setCtaUsed(true); onOpenLink?.(jid); }}
            ctaUsed={ctaUsed}
          />
        ))}

        {typing && (
          <div className="flex justify-start p-1 mb-0.5 w-full">
            <div className="bg-[#202c33] rounded-lg pt-2 pb-1 px-2.5 rounded-tl-none shadow-[0_1px_1px_rgba(0,0,0,0.15)]">
              <div className="flex items-center gap-1 p-1.5 px-2.5">
                <div className="w-1.5 h-1.5 bg-[#8696a0] rounded-full animate-[wa-bounce_1.4s_infinite]" />
                <div className="w-1.5 h-1.5 bg-[#8696a0] rounded-full animate-[wa-bounce_1.4s_infinite_0.2s]" />
                <div className="w-1.5 h-1.5 bg-[#8696a0] rounded-full animate-[wa-bounce_1.4s_infinite_0.4s]" />
              </div>
            </div>
          </div>
        )}
        <div ref={bottomRef} className="h-3" />
      </div>

      <div className="flex items-end gap-2 shrink-0 pb-2">
        <div className="flex-1 w-[15px] bg-[#2a3942] rounded-[24px] flex items-end p-1.5 px-7 gap-2.5 min-h-[40px] shadow-[0_1px_2px_rgba(0,0,0,0.1)]">
          <div className="text-[#8696a0] cursor-pointer shrink-0 py-0.5 active:text-[#e9edef]"><Icon.Emoji /></div>
          <textarea
            className="flex-1 border-none outline-none resize-none text-[14.5px] text-[#e9edef] max-h-24 bg-transparent leading-relaxed py-px font-inherit placeholder-[#8696a0]"
            placeholder="Message"
            rows={1}
            value={inputVal}
            onChange={e => setInputVal(e.target.value)}
            onKeyDown={handleKeyDown}
          />
          <div className="text-[#8696a0] cursor-pointer shrink-0 py-0.5 active:text-[#e9edef]"><Icon.Attach /></div>
          <div className="text-[#8696a0] cursor-pointer shrink-0 py-0.5 active:text-[#e9edef]"><Icon.Camera /></div>
        </div>

        {inputVal.trim() ? (
          <div className="w-10 h-10 bg-[#00a884] rounded-full flex items-center justify-center cursor-pointer shrink-0 shadow-[0_2px_4px_rgba(0,0,0,0.2)] active:bg-[#008f70]" onClick={() => sendMessage(inputVal)}>
            <Icon.Send />
          </div>
        ) : (
          <div className="w-10 h-10 bg-[#00a884] rounded-full flex items-center justify-center cursor-pointer shrink-0 shadow-[0_2px_4px_rgba(0,0,0,0.2)] active:bg-[#008f70]">
            <div className="text-white"><Icon.Mic /></div>
          </div>
        )}
      </div>
    </div>
  );
}