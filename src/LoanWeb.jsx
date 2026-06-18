import { useState, useEffect, useRef } from "react";
import { addEvent, updateJourney, getActiveId, EVENT_TYPES } from "./journey/JourneyStore";
import {
  trackFieldFocus, trackFieldBlur, trackFieldCompleted, trackOptionSelected,
  trackValidationFailed, trackUploadAttempted, trackUploadFailed, trackUploadCompleted,
  trackVerificationStarted, trackSectionEdit, trackConsentToggled,
  trackApplicationSubmitted, trackEntrySource, trackRepaymentRevisit,
} from "./journey/FieldTracker";
import {
  Zap, Lock, Smartphone, Banknote, BarChart2, Target,
  ArrowRight, ArrowLeft, Check, Plus, Star, CheckCircle,
  Building, GraduationCap, CreditCard, FileText, Landmark,
  MessageCircle, Clock, Gift, DollarSign, CircleCheck,
  Circle, Copy, ChevronRight, Shield, Percent
} from "lucide-react";



const globalStyles = `
 .swl-app {
    --brand: #1a56db;
    --brand-dark: #1240a8;
    --brand-light: #ebf1fd;
    --brand-mid: #3b70e8;
    --accent: #f97316;
    --success: #16a34a;
    --success-bg: #f0fdf4;
   
    --radius-sm: 8px;
    --radius-md: 12px;
    --radius-lg: 16px;
    --radius-xl: 22px;
  
   
    background: #fff;
  }
  .swl-app, .swl-app *, .swl-app *::before, .swl-app *::after { box-sizing: border-box; margin:0; padding:0; }
  .swl-app *::-webkit-scrollbar { display: none; }
  .swl-app * { -ms-overflow-style: none; scrollbar-width: none; }

  .page-enter { animation: fadeUp 0.28s ease both; }
  @keyframes fadeUp {
    from { opacity:0; transform:translateY(12px); }
    to   { opacity:1; transform:translateY(0); }
  }

  .gradient-text {
    background: linear-gradient(90deg,#fbbf24,#f97316);
    -webkit-background-clip:text; -webkit-text-fill-color:transparent; background-clip:text;
  }

  .slider { width:100%; -webkit-appearance:none; appearance:none; height:4px; border-radius:100px; background:#e5e7eb; outline:none; cursor:pointer; }
  .slider::-webkit-slider-thumb { -webkit-appearance:none; width:20px; height:20px; border-radius:50%; background:var(--brand); cursor:pointer; ); }

  .progress-fill { height:100%; background:linear-gradient(90deg,var(--brand),var(--brand-mid)); border-radius:100px; transition:width 0.4s ease; }

  .faq-answer { max-height:0; overflow:hidden; transition:max-height 0.3s ease, padding 0.3s ease; }
  .faq-answer.open { max-height:200px; padding-bottom:14px; }
  .faq-icon-wrap { transition:transform 0.22s; }
  .faq-icon-wrap.open { transform:rotate(45deg); }

  .upload-card { border:1.5px dashed #d1d5db; border-radius:var(--radius-md); padding:14px 16px; cursor:pointer; transition:all 0.2s; background:#fff; display:flex; align-items:center; gap:12px; }
  .upload-card:active { border-color:var(--brand); background:var(--brand-light); }
  .upload-card.uploaded { border-style:solid; border-color:var(--success); background:var(--success-bg); }

  .verify-spinner { width:48px; height:48px; border:3px solid #e5e7eb; border-top-color:var(--brand); border-radius:50%; animation:spin 0.8s linear infinite; margin:0 auto 16px; }
  @keyframes spin { to { transform:rotate(360deg); } }

  .bounce-in { animation:bounceIn 0.5s ease; }
  @keyframes bounceIn { 0%{transform:scale(0);opacity:0} 70%{transform:scale(1.08)} 100%{transform:scale(1);opacity:1} }

  .confetti-piece { position:absolute; width:8px; height:8px; opacity:0; animation:confettiFall 2.2s ease forwards; }
  @keyframes confettiFall {
    0% { transform:translateY(-10px) rotate(0deg); opacity:1; }
    100% { transform:translateY(180px) rotate(720deg); opacity:0; }
  }

  .btn-primary { transition:all 0.18s; }
  .btn-primary:active { transform:scale(0.97) !important; }

  .form-input:focus { border-color:var(--brand) !important;  outline:none; }
  .form-input.error { border-color:#dc2626 !important; }

  .benefit-card:active { transform:scale(0.98); }
  .product-card-mini:active { transform:scale(0.98); }

  .font-display { font-family:var(--font-display); }
  .font-body { font-family:var(--font-body); }

  /* Safe area for iPhone notch */
  .safe-top { padding-top: env(safe-area-inset-top, 0px); }
  .safe-bottom { padding-bottom: env(safe-area-inset-bottom, 16px); }
`;

const initialFormData = {
  name:"", mobile:"", email:"", dob:"", city:"", employment:"", income:"",
  gender:"", marital:"", education:"", pincode:"", address:"", pdCity:"", state:"",
  pan:"",
  empCompany:"", empTitle:"", empType:"", empYears:"", empEmail:"",
  salaryUploaded:false, bankUploaded:false,
  consent:false,
  loanAmount:300000, tenure:24, rate:12,
};

function generateRef() {
  return "SWL-2025-" + Math.random().toString(36).toUpperCase().substring(2,8);
}

/* ── Navbar (mobile) ── */
function Navbar({ page, setPage }) {
  return (
    <nav style={{
      position:"sticky", top:0, zIndex:100,
      background:"rgba(255,255,255,0.96)", backdropFilter:"blur(10px)",
      borderBottom:"1px solid #e5e7eb",
      height:52, display:"flex", alignItems:"center",
      padding:"0 16px", gap:0,
    }}>
      <button onClick={() => setPage("home")}
        style={{ background:"none", border:"none", display:"flex", alignItems:"center", gap:5,
          fontFamily:"var(--font-display)", fontSize:17, color:"#111827", cursor:"pointer", padding:0, fontWeight:500 }}>
        <Zap size={18} color="var(--brand)" />
        Swift<strong style={{ color:"var(--brand)" }}>Loan</strong>
      </button>
      <div style={{ marginLeft:"auto" }}>
        <button onClick={() => setPage("eligibility")}
          style={{ background:"var(--brand)", color:"#fff", border:"none", borderRadius:"var(--radius-sm)",
            fontFamily:"var(--font-body)", fontSize:12, fontWeight:600, padding:"7px 13px", cursor:"pointer" }}>
          Apply Now
        </button>
      </div>
    </nav>
  );
}

/* ── Footer (mobile) ── */
function Footer() {
  return (
    <footer style={{ background:"#111827", color:"#9ca3af", padding:"32px 16px 24px" }}>
      <div style={{ fontFamily:"var(--font-display)", fontSize:17, color:"#fff", marginBottom:10,
        display:"flex", alignItems:"center", gap:5 }}>
        <Zap size={17} /> Swift<strong>Loan</strong>
      </div>
    
      <p style={{ fontSize:10, color:"#6b7280", lineHeight:1.65, marginBottom:20 }}>
        Loans subject to eligibility criteria. Interest rates may vary. Please read T&Cs carefully.
      </p>
      <div style={{ display:"grid", gridTemplateColumns:"1fr 1fr", gap:12, marginBottom:20 }}>
        {[
          ["Products",["Personal Loan","Business Loan","Education Loan"]],
          ["Support",["Help Centre","Contact Us","Track Application"]],
        ].map(([heading, links]) => (
          <div key={heading}>
            <h4 style={{ fontSize:11, fontWeight:700, color:"#fff", marginBottom:6 }}>{heading}</h4>
            {links.map(l => (
              <div key={l} style={{ fontSize:11, color:"#9ca3af", marginBottom:4 }}>{l}</div>
            ))}
          </div>
        ))}
      </div>
      <p style={{ fontSize:10, color:"#6b7280", borderTop:"1px solid #1f2937", paddingTop:14 }}>
        © 2026 SwiftLoan Financial Services Pvt. Ltd.
      </p>
    </footer>
  );
}

/* ── HOME ── */
function HomePage({ setPage }) {
  const [openFaq, setOpenFaq] = useState(null);
  const faqs = [
    ["Who is eligible?","Any salaried or self-employed Indian citizen aged 21–58 with a monthly income of ₹15,000+."],
    ["What documents do I need?","PAN card, Aadhaar, last 3 months' salary slips, and 6 months' bank statement — all digital."],
    ["How fast will I get funds?","Within 24 hours of approval. Many customers receive money the same day."],
    ["Is there a processing fee?","Up to 2% + GST, deducted from the disbursed amount. Clearly disclosed upfront."],
    ["Can I prepay my loan?","Yes. Zero prepayment charges after 6 EMIs. Partial prepayments also allowed."],
  ];

  return (
    <div className="page-enter">
      {/* HERO */}
      <section style={{
        background:"linear-gradient(150deg,#0f2b6b 0%,#1a56db 60%,#2563eb 100%)",
        padding:"44px 16px 48px", textAlign:"center",
      }}>
       
        <h1 className="font-display" style={{ fontSize:30, fontWeight:800, color:"#fff", lineHeight:1.12,
          marginBottom:14, letterSpacing:"-0.8px" }}>
          Personal Loan<br /><span className="gradient-text">up to ₹10 Lakhs</span><br />in Minutes
        </h1>
        <p style={{ color:"rgba(255,255,255,0.72)", fontSize:13, marginBottom:24, lineHeight:1.65, maxWidth:280, margin:"0 auto 24px" }}>
          100% digital. No branch visits. Money in your account within 24 hours.
        </p>
        <div style={{ display:"flex", flexDirection:"column", gap:10, marginBottom:24 }}>
          <button className="btn-primary" onClick={() => setPage("eligibility")}
            style={{ background:"#fff", color:"var(--brand)", border:"none", borderRadius:"var(--radius-md)",
              fontFamily:"var(--font-body)", fontSize:14, fontWeight:700, padding:"13px 24px", cursor:"pointer", width:"100%" }}>
            Check Eligibility — It's Free
          </button>
          <button onClick={() => setPage("calculator")}
            style={{ background:"rgba(255,255,255,0.1)", color:"#fff",
              border:"1.5px solid rgba(255,255,255,0.3)", borderRadius:"var(--radius-md)",
              fontFamily:"var(--font-body)", fontSize:13, fontWeight:600, padding:"11px 24px", cursor:"pointer", width:"100%" }}>
            Calculate EMI
          </button>
        </div>
        <div style={{ display:"flex", flexWrap:"wrap", justifyContent:"center", gap:8 }}>
          {["No Credit Score Required","Paperless KYC","Approval in 15 Mins"].map(t => (
            <div key={t} style={{ background:"rgba(255,255,255,0.1)", color:"rgba(255,255,255,0.82)",
              fontSize:10, fontWeight:600, padding:"4px 10px", borderRadius:"100px", display:"flex", alignItems:"center", gap:4 }}>
              <CheckCircle size={10} />{t}
            </div>
          ))}
        </div>

        {/* stats row */}
        <div style={{ display:"flex", justifyContent:"space-around", background:"rgba(255,255,255,0.08)",
          border:"1px solid rgba(255,255,255,0.14)", borderRadius:"var(--radius-lg)",
          padding:"14px 12px", marginTop:28 }}>
          {[["12L+","Loans"],["₹2,400Cr+","Disbursed"],["4.8★","Rating"]].map(([n,l]) => (
            <div key={l} style={{ textAlign:"center" }}>
              <span className="font-display" style={{ display:"block", fontSize:20, fontWeight:800, color:"#fff" }}>{n}</span>
              <span style={{ fontSize:10, color:"rgba(255,255,255,0.6)", fontWeight:500 }}>{l}</span>
            </div>
          ))}
        </div>
      </section>

      {/* BENEFITS */}
      <section style={{ padding:"36px 16px" }}>
        <div style={{ fontSize:10, fontWeight:700, letterSpacing:1.5, color:"var(--brand)", textTransform:"uppercase", marginBottom:8 }}>WHY SWIFTLOAN</div>
        <h2 className="font-display" style={{ fontSize:22, fontWeight:700, color:"#111827", marginBottom:22, letterSpacing:"-0.3px" }}>Built for how you live</h2>
        <div style={{ display:"flex", flexDirection:"column", gap:12 }}>
          {[
            [<Zap size={18}/>, "Instant Approval","Decision in 15 minutes. AI underwriting works 24/7, 365 days."],
            [<Lock size={18}/>, "Bank-Grade Security","256-bit SSL encryption. RBI-compliant data handling."],
            [<Smartphone size={18}/>, "Fully Digital","Apply from your phone. No branch visits, no paperwork."],
            [<Banknote size={18}/>, "Flexible Repayment","6 to 60 months. Zero foreclosure charges after 6 EMIs."],
            [<Percent size={18}/>, "From 10.5% p.a.","Transparent pricing. No hidden fees whatsoever."],
            [<Target size={18}/>, "Purpose-Free","Medical, travel, renovation, education — any reason works."],
          ].map(([icon, title, desc]) => (
            <div key={title} className="benefit-card"
              style={{ background:"#f9fafb", border:"1px solid #e5e7eb", borderRadius:"var(--radius-md)", padding:"14px 16px", display:"flex", gap:12, alignItems:"flex-start" }}>
              <div style={{ color:"var(--brand)", flexShrink:0, marginTop:1 }}>{icon}</div>
              <div>
                <h3 className="font-display" style={{ fontSize:13, fontWeight:700, color:"#111827", marginBottom:3 }}>{title}</h3>
                <p style={{ fontSize:12, color:"#6b7280", lineHeight:1.55 }}>{desc}</p>
              </div>
            </div>
          ))}
        </div>
      </section>

      {/* HOW IT WORKS */}
      <section style={{ background:"#f9fafb", padding:"36px 16px" }}>
        <div style={{ fontSize:10, fontWeight:700, letterSpacing:1.5, color:"var(--brand)", textTransform:"uppercase", marginBottom:8 }}>THE PROCESS</div>
        <h2 className="font-display" style={{ fontSize:22, fontWeight:700, color:"#111827", marginBottom:22, letterSpacing:"-0.3px" }}>4 steps to your loan</h2>
        <div style={{ display:"flex", flexDirection:"column", gap:0 }}>
          {[
            ["01","Check Eligibility","Name, income, employment. Takes under 2 minutes."],
            ["02","Upload Documents","Salary slips and bank statement from your phone."],
            ["03","Get Approved","Instant review. Offer in minutes."],
            ["04","Money in Account","Funds to your bank within 24 hours of approval."],
          ].map(([num, title, desc], i) => (
            <div key={num} style={{ display:"flex", gap:12, marginBottom: i < 3 ? 0 : 0 }}>
              <div style={{ display:"flex", flexDirection:"column", alignItems:"center" }}>
                <div className="font-display" style={{ width:36, height:36, borderRadius:"50%", background:"var(--brand)", color:"#fff",
                  display:"flex", alignItems:"center", justifyContent:"center", fontSize:13, fontWeight:800, flexShrink:0 }}>{num}</div>
                {i < 3 && <div style={{ width:1, flex:1, background:"#d1d5db", margin:"4px 0", minHeight:24 }} />}
              </div>
              <div style={{ paddingBottom: i < 3 ? 20 : 0, paddingTop:6 }}>
                <h3 className="font-display" style={{ fontSize:14, fontWeight:700, color:"#111827", marginBottom:3 }}>{title}</h3>
                <p style={{ fontSize:12, color:"#6b7280", lineHeight:1.55 }}>{desc}</p>
              </div>
            </div>
          ))}
        </div>
        <button className="btn-primary" onClick={() => setPage("eligibility")}
          style={{ marginTop:24, background:"var(--brand)", color:"#fff", border:"none", borderRadius:"var(--radius-md)",
            fontFamily:"var(--font-body)", fontSize:14, fontWeight:600, padding:"13px 24px", cursor:"pointer", width:"100%" }}>
          Start My Application
        </button>
      </section>

      {/* PRODUCTS */}
      <section style={{ padding:"36px 16px" }}>
        <div style={{ fontSize:10, fontWeight:700, letterSpacing:1.5, color:"var(--brand)", textTransform:"uppercase", marginBottom:8 }}>OUR PRODUCTS</div>
        <h2 className="font-display" style={{ fontSize:22, fontWeight:700, color:"#111827", marginBottom:18, letterSpacing:"-0.3px" }}>Loans for every need</h2>
        <div style={{ display:"flex", flexDirection:"column", gap:12 }}>
          {[
            ["Personal Loan","Up to ₹10L","From 10.5% p.a.","6–60 months","#eff6ff","#1d4ed8"],
            ["Business Loan","Up to ₹25L","From 12% p.a.","12–84 months","#fff7ed","#c2410c"],
            ["Education Loan","Up to ₹15L","From 9.5% p.a.","12–84 months","#f0fdf4","#15803d"],
          ].map(([label, amount, rate, tenure, bg, clr]) => (
            <div key={label} className="product-card-mini" onClick={() => setPage("products")}
              style={{ background:"#fff", border:"1.5px solid #e5e7eb", borderRadius:"var(--radius-md)", padding:"14px 16px", cursor:"pointer", display:"flex", alignItems:"center", gap:12 }}>
              <div style={{ flex:1 }}>
                <div style={{ display:"inline-block", fontSize:10, fontWeight:700, letterSpacing:"0.6px", textTransform:"uppercase",
                  padding:"3px 8px", borderRadius:"100px", marginBottom:8, background:bg, color:clr }}>{label}</div>
                <div className="font-display" style={{ fontSize:20, fontWeight:800, color:"#111827", marginBottom:2 }}>{amount}</div>
                <div style={{ fontSize:12, color:"#6b7280" }}>{rate} · {tenure}</div>
              </div>
              <ChevronRight size={18} color="#9ca3af" />
            </div>
          ))}
        </div>
      </section>

      {/* FAQ */}
      <section style={{ padding:"0 16px 40px" }}>
        <div style={{ fontSize:10, fontWeight:700, letterSpacing:1.5, color:"var(--brand)", textTransform:"uppercase", marginBottom:8 }}>FAQ</div>
        <h2 className="font-display" style={{ fontSize:22, fontWeight:700, color:"#111827", marginBottom:18, letterSpacing:"-0.3px" }}>Common questions</h2>
        {faqs.map(([q,a],i) => (
          <div key={i} style={{ border:"1px solid #e5e7eb", borderRadius:"var(--radius-md)", marginBottom:8, overflow:"hidden" }}>
            <div onClick={() => setOpenFaq(openFaq===i?null:i)}
              style={{ display:"flex", justifyContent:"space-between", alignItems:"center",
                padding:"14px 14px", cursor:"pointer", fontWeight:600, color:"#1f2937", fontSize:13, background:"#fff", gap:8 }}>
              <span style={{ flex:1 }}>{q}</span>
              <span className={`faq-icon-wrap ${openFaq===i?"open":""}`} style={{ display:"flex", color:"var(--brand)", flexShrink:0 }}>
                <Plus size={16} />
              </span>
            </div>
            <div className={`faq-answer ${openFaq===i?"open":""}`} style={{ padding:"0 14px", fontSize:12, color:"#6b7280", lineHeight:1.65 }}>
              {a}
            </div>
          </div>
        ))}
      </section>
    </div>
  );
}

/* ── PRODUCTS PAGE ── */
function ProductsPage({ setPage }) {
  const products = [
    { bg:"linear-gradient(150deg,#1740b0,#1a56db)", icon:<CreditCard size={28}/>, title:"Personal Loan", tag:"Most Popular",
      desc:"Medical, travel, weddings, or anything you need right now.",
      specs:[["Amount","₹10K–₹10L"],["Rate","10.5–24% p.a."],["Tenure","6–60 mo"],["Processing","Up to 2%+GST"],["Disbursal","24 hrs"],["Prepay","Nil after 6 EMIs"]],
      features:["Salaried & self-employed","Min. income ₹15K/month","Fully digital","No collateral"],
    },
    { bg:"linear-gradient(150deg,#92400e,#d97706)", icon:<Building size={28}/>, title:"Business Loan", tag:null,
      desc:"Fund inventory, expansion, or working capital.",
      specs:[["Amount","₹50K–₹25L"],["Rate","12–28% p.a."],["Tenure","12–84 mo"],["Processing","Up to 2.5%+GST"],["Disbursal","2–5 days"],["Collateral","Not req. up to ₹10L"]],
      features:["GST-registered businesses","Min. 2 years vintage","Annual turnover ₹5L+","Overdraft available"],
    },
    { bg:"linear-gradient(150deg,#14532d,#16a34a)", icon:<GraduationCap size={28}/>, title:"Education Loan", tag:null,
      desc:"Invest in your future without worrying about fees today.",
      specs:[["Amount","₹50K–₹15L"],["Rate","9.5–16% p.a."],["Tenure","12–84 mo"],["Processing","Up to 1.5%+GST"],["Moratorium","Course+6 mo"],["Prepay","Nil anytime"]],
      features:["Domestic & overseas courses","Co-applicant accepted","80E tax benefit","No collateral up to ₹7.5L"],
    },
  ];

  return (
    <div className="page-enter">
      <div style={{ background:"linear-gradient(135deg,#f0f4ff,#e8effd)", borderBottom:"1px solid #e5e7eb", padding:"24px 16px 20px" }}>
        <button onClick={() => setPage("home")} style={{ background:"none", border:"none", color:"var(--brand)", fontSize:13, fontWeight:600, cursor:"pointer", fontFamily:"var(--font-body)", padding:0, display:"flex", alignItems:"center", gap:4, marginBottom:12 }}>
          <ArrowLeft size={13}/> Back
        </button>
        <h1 className="font-display" style={{ fontSize:22, fontWeight:800, color:"#111827", letterSpacing:"-0.3px" }}>Our Loan Products</h1>
        <p style={{ color:"#6b7280", fontSize:13, marginTop:4 }}>Transparent pricing. No hidden charges.</p>
      </div>
      <div style={{ padding:"20px 16px 40px", display:"flex", flexDirection:"column", gap:20 }}>
        {products.map(p => (
          <div key={p.title} style={{ borderRadius:"var(--radius-xl)", overflow:"hidden", border:"1px solid #e5e7eb" }}>
            <div style={{ background:p.bg, color:"#fff", padding:"22px 18px 20px" }}>
              {p.tag && <div style={{ display:"inline-block", background:"rgba(255,255,255,0.2)", fontSize:10, fontWeight:700, textTransform:"uppercase", letterSpacing:0.8, padding:"3px 8px", borderRadius:"100px", marginBottom:12 }}>{p.tag}</div>}
              <div style={{ marginBottom:10 }}>{p.icon}</div>
              <h2 className="font-display" style={{ fontSize:20, fontWeight:800, marginBottom:6 }}>{p.title}</h2>
              <p style={{ fontSize:12, opacity:0.8, lineHeight:1.6 }}>{p.desc}</p>
            </div>
            <div style={{ background:"#fff", padding:"18px" }}>
              <div style={{ display:"grid", gridTemplateColumns:"1fr 1fr", gap:10, marginBottom:16 }}>
                {p.specs.map(([label,val]) => (
                  <div key={label} style={{ background:"#f9fafb", border:"1px solid #e5e7eb", borderRadius:"var(--radius-sm)", padding:"10px 12px" }}>
                    <span style={{ display:"block", fontSize:9, fontWeight:600, textTransform:"uppercase", letterSpacing:"0.6px", color:"#9ca3af", marginBottom:2 }}>{label}</span>
                    <span style={{ fontSize:12, fontWeight:700, color:"#1f2937" }}>{val}</span>
                  </div>
                ))}
              </div>
              <ul style={{ listStyle:"none", marginBottom:16, display:"flex", flexDirection:"column", gap:6, padding:0 }}>
                {p.features.map(f => (
                  <li key={f} style={{ fontSize:12, color:"#4b5563", fontWeight:500, display:"flex", alignItems:"center", gap:6 }}>
                    <Check size={11} style={{ color:"var(--success)", flexShrink:0 }}/>{f}
                  </li>
                ))}
              </ul>
              <button className="btn-primary" onClick={() => setPage("eligibility")}
                style={{ background:"var(--brand)", color:"#fff", border:"none", borderRadius:"var(--radius-md)", fontFamily:"var(--font-body)", fontSize:13, fontWeight:600, padding:"11px 20px", cursor:"pointer", width:"100%" }}>
                Apply Now
              </button>
            </div>
          </div>
        ))}
      </div>
    </div>
  );
}

/* ── CALCULATOR ── */
function CalculatorPage({ setPage, formData, setFormData, onBehavior }) {
  const [amount, setAmount] = useState(formData.loanAmount);
  const [tenure, setTenure] = useState(formData.tenure);
  const [rate, setRate] = useState(formData.rate);

  const calcEMI = (a,t,r) => {
    const m = r/12/100;
    if (m===0) return a/t;
    return (a*m*Math.pow(1+m,t))/(Math.pow(1+m,t)-1);
  };
  const emi = calcEMI(amount,tenure,rate);
  const totalRepay = emi*tenure;
  const totalInterest = totalRepay-amount;
  const principalPct = ((amount/totalRepay)*100).toFixed(1);
  const interestPct = ((totalInterest/totalRepay)*100).toFixed(1);
  const fmt = n => "₹"+Math.round(n).toLocaleString("en-IN");

  return (
    <div className="page-enter">
      <div style={{ background:"linear-gradient(135deg,#f0f4ff,#e8effd)", borderBottom:"1px solid #e5e7eb", padding:"24px 16px 20px" }}>
        <button onClick={() => setPage("home")} style={{ background:"none", border:"none", color:"var(--brand)", fontSize:13, fontWeight:600, cursor:"pointer", fontFamily:"var(--font-body)", padding:0, display:"flex", alignItems:"center", gap:4, marginBottom:12 }}>
          <ArrowLeft size={13}/> Back
        </button>
        <h1 className="font-display" style={{ fontSize:22, fontWeight:800, color:"#111827", letterSpacing:"-0.3px" }}>EMI Calculator</h1>
        <p style={{ color:"#6b7280", fontSize:13, marginTop:4 }}>Find the loan that fits your budget.</p>
      </div>

      <div style={{ padding:"20px 16px 40px" }}>
        <div style={{ background:"#fff", border:"1px solid #e5e7eb", borderRadius:"var(--radius-xl)", padding:20 }}> 
          {/* EMI result at top */}
          <div style={{ background:"var(--brand)", borderRadius:"var(--radius-lg)", padding:"18px", textAlign:"center", marginBottom:24 }}>
            <span style={{ display:"block", fontSize:11, fontWeight:600, textTransform:"uppercase", letterSpacing:"0.8px", color:"rgba(255,255,255,0.7)", marginBottom:6 }}>Monthly EMI</span>
            <span className="font-display" style={{ fontSize:38, fontWeight:800, color:"#fff" }}>{fmt(emi)}</span>
          </div>

          <div style={{ display:"flex", flexDirection:"column", gap:22, marginBottom:22 }}>
            {/* Amount */}
            <div>
              <div style={{ display:"flex", justifyContent:"space-between", alignItems:"center", marginBottom:10 }}>
                <label style={{ fontSize:13, fontWeight:600, color:"#374151" }}>Loan Amount</label>
                <span className="font-display" style={{ fontSize:16, fontWeight:800, color:"var(--brand)" }}>{fmt(amount)}</span>
              </div>
              <input type="range" className="slider" min={10000} max={1000000} value={amount} step={10000} onChange={e => { setAmount(+e.target.value); const jid=getActiveId(); if(jid) addEvent(jid,{type:EVENT_TYPES.EMI_EDIT,channel:"website",label:"Amount changed"}); }} />
              <div style={{ display:"flex", justifyContent:"space-between", marginTop:5, fontSize:10, color:"#9ca3af", fontWeight:500 }}>
                <span>₹10,000</span><span>₹10,00,000</span>
              </div>
            </div>
            {/* Tenure */}
            <div>
              <div style={{ display:"flex", justifyContent:"space-between", alignItems:"center", marginBottom:10 }}>
                <label style={{ fontSize:13, fontWeight:600, color:"#374151" }}>Tenure</label>
                <span className="font-display" style={{ fontSize:16, fontWeight:800, color:"var(--brand)" }}>{tenure} Months</span>
              </div>
              <input type="range" className="slider" min={6} max={60} value={tenure} step={6} onChange={e => { setTenure(+e.target.value); const jid=getActiveId(); if(jid) addEvent(jid,{type:EVENT_TYPES.EMI_EDIT,channel:"website",label:"Tenure changed"}); }} />
              <div style={{ display:"flex", justifyContent:"space-between", marginTop:5, fontSize:10, color:"#9ca3af", fontWeight:500 }}>
                <span>6 Mo</span><span>60 Mo</span>
              </div>
            </div>
            {/* Rate */}
            <div>
              <div style={{ display:"flex", justifyContent:"space-between", alignItems:"center", marginBottom:10 }}>
                <label style={{ fontSize:13, fontWeight:600, color:"#374151" }}>Interest Rate</label>
                <span className="font-display" style={{ fontSize:16, fontWeight:800, color:"var(--brand)" }}>{rate}%</span>
              </div>
              <input type="range" className="slider" min={10.5} max={24} value={rate} step={0.5} onChange={e => setRate(+e.target.value)} />
              <div style={{ display:"flex", justifyContent:"space-between", marginTop:5, fontSize:10, color:"#9ca3af", fontWeight:500 }}>
                <span>10.5%</span><span>24%</span>
              </div>
            </div>
          </div>

          <div style={{ display:"grid", gridTemplateColumns:"1fr 1fr", gap:10, marginBottom:16 }}>
            {[["Total Interest",fmt(totalInterest)],["Total Repayment",fmt(totalRepay)]].map(([label,val]) => (
              <div key={label} style={{ background:"#f9fafb", border:"1px solid #e5e7eb", borderRadius:"var(--radius-md)", padding:14, textAlign:"center" }}>
                <span style={{ display:"block", fontSize:10, fontWeight:600, textTransform:"uppercase", letterSpacing:"0.6px", color:"#9ca3af", marginBottom:5 }}>{label}</span>
                <span className="font-display" style={{ fontSize:16, fontWeight:800, color:"#374151" }}>{val}</span>
              </div>
            ))}
          </div>

          {/* Bar */}
          <div style={{ height:8, borderRadius:"100px", overflow:"hidden", display:"flex", marginBottom:10, background:"#e5e7eb" }}>
            <div style={{ background:"var(--brand)", height:"100%", width:`${principalPct}%`, transition:"width 0.4s ease" }}/>
            <div style={{ background:"var(--accent)", height:"100%", width:`${interestPct}%`, transition:"width 0.4s ease" }}/>
          </div>
          <div style={{ display:"flex", gap:16, marginBottom:20 }}>
            {[["var(--brand)",`Principal ${principalPct}%`],["var(--accent)",`Interest ${interestPct}%`]].map(([bg,label]) => (
              <div key={label} style={{ display:"flex", alignItems:"center", gap:6, fontSize:11, color:"#4b5563", fontWeight:500 }}>
                <span style={{ width:8, height:8, borderRadius:"50%", background:bg, flexShrink:0 }}/>
                {label}
              </div>
            ))}
          </div>

          <button className="btn-primary" onClick={() => { setFormData(f => ({...f, loanAmount:amount, tenure, rate})); setPage("eligibility"); }}
            style={{ width:"100%", background:"var(--brand)", color:"#fff", border:"none", borderRadius:"var(--radius-md)", fontFamily:"var(--font-body)", fontSize:14, fontWeight:600, padding:14, cursor:"pointer" }}>
            Continue with This Loan
          </button>
        </div>
      </div>
    </div>
  );
}

/* ── FORM HELPERS ── */
const inp = { width:"100%", padding:"11px 12px", border:"1.5px solid #e5e7eb", borderRadius:"var(--radius-sm)", fontFamily:"var(--font-body)", fontSize:14, color:"#111827", background:"#fff", outline:"none", appearance:"none" };
const FormInput = ({ value, onChange, ...props }) => <input value={value} onChange={onChange} className="form-input" style={inp} {...props}/>;
const FormSelect = ({ value, onChange, children, ...props }) => <select value={value} onChange={onChange} className="form-input" style={{...inp, cursor:"pointer"}} {...props}>{children}</select>;

const ProgressBar = ({ pct, step, total }) => (
  <div style={{ flex:1 }}>
    <div style={{ height:4, background:"#e5e7eb", borderRadius:"100px", marginBottom:4, overflow:"hidden" }}>
      <div className="progress-fill" style={{ width:`${pct}%` }}/>
    </div>
    <span style={{ fontSize:11, color:"#9ca3af", fontWeight:600 }}>Step {step} of {total}</span>
  </div>
);

const FormError = ({ msg }) => msg ? (
  <div style={{ background:"#fef2f2", border:"1px solid #fecaca", borderRadius:"var(--radius-sm)", padding:"10px 12px", fontSize:12, color:"#dc2626", marginTop:10 }}>{msg}</div>
) : null;

const BackBtn = ({ onClick }) => (
  <button onClick={onClick} style={{ background:"none", border:"none", color:"var(--brand)", fontSize:13, fontWeight:600, cursor:"pointer", padding:0, fontFamily:"var(--font-body)", display:"flex", alignItems:"center", gap:4, flexShrink:0 }}>
    <ArrowLeft size={13}/> Back
  </button>
);

const PrimaryBtn = ({ children, onClick }) => (
  <button className="btn-primary" onClick={onClick}
    style={{ background:"var(--brand)", color:"#fff", border:"none", borderRadius:"var(--radius-md)", fontFamily:"var(--font-body)", fontSize:14, fontWeight:600, padding:"14px", cursor:"pointer", width:"100%", marginTop:16 }}>
    {children}
  </button>
);

const FieldWrap = ({ label, children, span }) => (
  <div style={{ gridColumn: span ? "1/-1" : undefined, display:"flex", flexDirection:"column", gap:5 }}>
    <label style={{ fontSize:12, fontWeight:600, color:"#374151" }}>{label} <span style={{ color:"#dc2626" }}>*</span></label>
    {children}
  </div>
);

function EligibilityPage({ setPage, formData, setFormData }) {
const [error, setError] = useState("");  const f = formData;

  const upd = (k) => (e) =>
    setFormData((d) => ({
      ...d,
      [k]: e.target.value,
    }));

  const trackBlur = (field) => () => {
    const hadValue = !!String(f[field] || "").trim();
    trackFieldBlur("eligibility", field, hadValue);
    if (hadValue) trackFieldCompleted("eligibility", field);
  };

  const submit = () => {
    if (
      !f.name ||
      !f.mobile ||
      !f.email ||
      !f.dob ||
      !f.city ||
      !f.employment ||
      !f.income
    ) {
      trackValidationFailed("eligibility", "missing required fields");
      return setError("Please fill in all required fields.");
    }

    if (f.mobile.length !== 10) {
      trackValidationFailed("eligibility", "invalid mobile number");
      return setError("Enter a valid 10-digit mobile number.");
    }

    setError("");
    setPage("personal");
  };

  return (
    <div className="page-enter">
      <div
        style={{
          maxWidth: "420px",
          width: "100%",
          margin: "0 auto",
          padding: "16px",
          boxSizing: "border-box",
        }}
      >
        {/* Header */}
        <div
          style={{
            display: "flex",
            alignItems: "center",
            gap: "12px",
            marginBottom: "18px",
          }}
        >
          <BackBtn onClick={() => setPage("home")} />
          <ProgressBar pct={14} step={1} total={7} />
        </div>

        {/* Title */}
        <h2
          style={{
            fontSize: "22px",
            fontWeight: "800",
            color: "#111827",
            marginBottom: "4px",
          }}
        >
          Check your eligibility
        </h2>

        <p
          style={{
            fontSize: "12px",
            color: "#6b7280",
            marginBottom: "18px",
          }}
        >
          Won't affect your credit score. Takes 2 minutes.
        </p>

        {/* Form */}
        <div
          style={{
            display: "flex",
            flexDirection: "column",
            gap: "12px",
          }}
        >
          {/* Name */}
          <FieldWrap label="Full Name">
            <FormInput
              value={f.name}
              onChange={upd("name")}
              onBlur={trackBlur("name")}
              placeholder="As per PAN card"
            />
          </FieldWrap>

          {/* Mobile */}
          <FieldWrap label="Mobile Number">
            <div
              style={{
                display: "flex",
                border: "1px solid #e5e7eb",
                borderRadius: "12px",
                overflow: "hidden",
                height: "44px",
              }}
            >
              <div
                style={{
                  padding: "0 12px",
                  background: "#f9fafb",
                  borderRight: "1px solid #e5e7eb",
                  display: "flex",
                  alignItems: "center",
                  fontSize: "14px",
                  fontWeight: "600",
                  color: "#6b7280",
                }}
              >
                +91
              </div>

              <input
                type="tel"
                value={f.mobile}
                onChange={upd("mobile")}
                onFocus={() => trackFieldFocus("eligibility", "mobile")}
                onBlur={trackBlur("mobile")}
                maxLength={10}
                placeholder="9876543210"
                style={{
                  flex: 1,
                  border: "none",
                  outline: "none",
                  padding: "0 12px",
                  fontSize: "14px",
                }}
              />
            </div>
          </FieldWrap>

          {/* Email */}
          <FieldWrap label="Email Address">
            <FormInput
              type="email"
              value={f.email}
              onChange={upd("email")}
              onBlur={trackBlur("email")}
              placeholder="your@email.com"
            />
          </FieldWrap>

          {/* DOB */}
          <FieldWrap label="Date of Birth">
            <FormInput
              type="date"
              value={f.dob}
              onChange={upd("dob")}
              onBlur={trackBlur("dob")}
            />
          </FieldWrap>

          {/* City */}
          <FieldWrap label="Current City">
            <FormInput
              value={f.city}
              onChange={upd("city")}
              onBlur={trackBlur("city")}
              placeholder="Mumbai"
            />
          </FieldWrap>

          {/* Employment */}
          <FieldWrap label="Employment Type">
            <FormSelect
              value={f.employment}
              onChange={(e) => { upd("employment")(e); trackOptionSelected("eligibility", "employment", e.target.value); }}
            >
              <option value="">Select employment</option>
              <option>Salaried – Private</option>
              <option>Salaried – Govt/PSU</option>
              <option>Self-Employed</option>
              <option>Business Owner</option>
            </FormSelect>
          </FieldWrap>

          {/* Income */}
          <FieldWrap label="Monthly Income">
            <div
              style={{
                display: "flex",
                border: "1px solid #e5e7eb",
                borderRadius: "12px",
                overflow: "hidden",
                height: "44px",
              }}
            >
              <div
                style={{
                  padding: "0 14px",
                  background: "#f9fafb",
                  borderRight: "1px solid #e5e7eb",
                  display: "flex",
                  alignItems: "center",
                  fontWeight: "600",
                  color: "#6b7280",
                }}
              >
                ₹
              </div>

              <input
                type="number"
                value={f.income}
                onChange={upd("income")}
                onFocus={() => trackFieldFocus("eligibility", "income")}
                onBlur={trackBlur("income")}
                placeholder="45000"
                style={{
                  flex: 1,
                  border: "none",
                  outline: "none",
                  padding: "0 12px",
                  fontSize: "14px",
                }}
              />
            </div>
          </FieldWrap>
        </div>

        <FormError msg={error} />

        {/* CTA */}
        <div
          style={{
            position: "sticky",
            bottom: 0,
            background: "#fff",
            paddingTop: "16px",
            marginTop: "18px",
          }}
        >
          <PrimaryBtn onClick={submit}>
            Continue
          </PrimaryBtn>

          <p
            style={{
              fontSize: "10px",
              color: "#9ca3af",
              textAlign: "center",
              marginTop: "10px",
              lineHeight: "1.5",
            }}
          >
            By continuing, you agree to our{" "}
            <a href="#" style={{ color: "#2563eb" }}>
              Privacy Policy
            </a>{" "}
            and{" "}
            <a href="#" style={{ color: "#2563eb" }}>
              Terms of Use
            </a>
            .
          </p>
        </div>
      </div>
    </div>
  );
}

/* ── PERSONAL DETAILS ── */
function PersonalPage({ setPage, formData, setFormData }) {
  const [error, setError] = useState("");
  const f = formData;
  const upd = k => e => setFormData(d => ({...d, [k]:e.target.value}));
  const trackBlur = (field) => () => {
    const hadValue = !!String(f[field] || "").trim();
    trackFieldBlur("personal", field, hadValue);
    if (hadValue) trackFieldCompleted("personal", field);
  };

  const submit = () => {
    if (!f.gender||!f.marital||!f.education||!f.pincode||!f.address||!f.pdCity||!f.state) {
      trackValidationFailed("personal", "missing required fields");
      return setError("Please fill in all required fields.");
    }
    setError(""); setPage("pan");
  };

  return (
    <div className="page-enter">
      <div style={{ maxWidth:370, margin:"0 auto", padding:"20px 16px 60px" }}>
        <div style={{ display:"flex", alignItems:"center", gap:14, marginBottom:24 }}>
          <BackBtn onClick={() => setPage("eligibility")}/>
          <ProgressBar pct={28} step={2} total={7}/>
        </div>
        <h2 className="font-display" style={{ fontSize:22, fontWeight:800, color:"#111827", marginBottom:4 }}>Personal Details</h2>
        <p style={{ fontSize:12, color:"#6b7280", marginBottom:22 }}>A few more details to complete your profile.</p>
        <div style={{ display:"grid", gridTemplateColumns:"1fr 1fr", gap:14 }}>
          <div style={{ gridColumn:"1/-1", display:"flex", flexDirection:"column", gap:5 }}>
            <label style={{ fontSize:12, fontWeight:600, color:"#374151" }}>Gender *</label>
            <div style={{ display:"flex", gap:8 }}>
              {["Male","Female","Other"].map(g => (
                <button key={g} onClick={() => { setFormData(d => ({...d, gender:g})); trackOptionSelected("personal", "gender", g); }}
                  style={{ flex:1, padding:"9px 0", border:`1.5px solid ${f.gender===g?"var(--brand)":"#e5e7eb"}`,
                    borderRadius:"var(--radius-sm)", background:f.gender===g?"var(--brand-light)":"#fff",
                    color:f.gender===g?"var(--brand)":"#374151", fontSize:13, fontWeight:f.gender===g?700:500, cursor:"pointer" }}>
                  {g}
                </button>
              ))}
            </div>
          </div>
          <FieldWrap label="Marital Status">
            <FormSelect value={f.marital} onChange={(e) => { upd("marital")(e); trackOptionSelected("personal", "marital", e.target.value); }}>
              <option value="">Select</option>
              {["Single","Married","Divorced","Widowed"].map(o=><option key={o}>{o}</option>)}
            </FormSelect>
          </FieldWrap>
          <FieldWrap label="Education">
            <FormSelect value={f.education} onChange={(e) => { upd("education")(e); trackOptionSelected("personal", "education", e.target.value); }}>
              <option value="">Select</option>
              {["Post Graduate","Graduate","HSC / 12th","SSC / 10th","Other"].map(o=><option key={o}>{o}</option>)}
            </FormSelect>
          </FieldWrap>
          <FieldWrap label="Pincode">
            <FormInput value={f.pincode} onChange={upd("pincode")} onBlur={trackBlur("pincode")} placeholder="6-digit" maxLength={6}/>
          </FieldWrap>
          <FieldWrap label="Address" span>
            <FormInput value={f.address} onChange={upd("address")} onBlur={trackBlur("address")} placeholder="Flat/House No., Street, Area"/>
          </FieldWrap>
          <FieldWrap label="City">
            <FormInput value={f.pdCity} onChange={upd("pdCity")} onBlur={trackBlur("pdCity")} placeholder="City"/>
          </FieldWrap>
          <FieldWrap label="State">
            <FormSelect value={f.state} onChange={(e) => { upd("state")(e); trackOptionSelected("personal", "state", e.target.value); }}>
              <option value="">Select</option>
              {["Maharashtra","Delhi","Karnataka","Tamil Nadu","Gujarat","Telangana","West Bengal","Uttar Pradesh","Rajasthan","Other"].map(o=><option key={o}>{o}</option>)}
            </FormSelect>
          </FieldWrap>
        </div>
        <FormError msg={error}/>
        <PrimaryBtn onClick={submit}>Continue →</PrimaryBtn>
      </div>
    </div>
  );
}

/* ── PAN ── */
function PanPage({ setPage, formData, setFormData }) {
  const [error, setError] = useState("");
  const [status, setStatus] = useState("input");
  const f = formData;
  const displayPan = f.pan.padEnd(10,"_").split("").join(" ");

  const PAN_REGEX = /^[A-Z]{5}[0-9]{4}[A-Z]$/;

  const verify = () => {
    if (!PAN_REGEX.test(f.pan)) {
      setError("Enter a valid PAN number (format: AAAAA9999A).");
      const jid=getActiveId(); if(jid) addEvent(jid,{type:EVENT_TYPES.KYC_RETRY,channel:"website",label:"PAN verification failed — invalid format"});
      return;
    }
    setError(""); setStatus("verifying");
    trackVerificationStarted("pan", "pan");
    setTimeout(() => setStatus("success"), 2500);
  };

  return (
    <div className="page-enter">
      <div style={{ maxWidth:370, margin:"0 auto", padding:"20px 16px 60px" }}>
        <div style={{ display:"flex", alignItems:"center", gap:14, marginBottom:24 }}>
          <BackBtn onClick={() => setPage("personal")}/>
          <ProgressBar pct={42} step={3} total={7}/>
        </div>
        <h2 className="font-display" style={{ fontSize:22, fontWeight:800, color:"#111827", marginBottom:4 }}>PAN Verification</h2>
        <p style={{ fontSize:12, color:"#6b7280", marginBottom:22 }}>Required for credit assessment per RBI guidelines.</p>

        {status==="input" && (
          <>
            <div style={{ background:"linear-gradient(135deg,#1a2b5e,#2650a8)", borderRadius:12, padding:"20px 18px", color:"#fff", marginBottom:22, position:"relative", overflow:"hidden" }}>
              <div style={{ display:"flex", justifyContent:"space-between", fontSize:9, fontWeight:700, letterSpacing:"1.2px", textTransform:"uppercase", color:"rgba(255,255,255,0.55)", marginBottom:20 }}>
                <span>INCOME TAX DEPT</span><span>GOVT. OF INDIA</span>
              </div>
              <div style={{ fontFamily:"'Courier New',monospace", fontSize:18, fontWeight:700, letterSpacing:5, color:"#fff", marginBottom:14, minHeight:28 }}>{displayPan}</div>
              <div style={{ fontSize:8, letterSpacing:2, textTransform:"uppercase", color:"rgba(255,255,255,0.45)" }}>PERMANENT ACCOUNT NUMBER</div>
            </div>
            <div style={{ display:"flex", flexDirection:"column", gap:5 }}>
              <label style={{ fontSize:12, fontWeight:600, color:"#374151" }}>PAN Number *</label>
              <FormInput value={f.pan} onChange={e => setFormData(d => ({...d, pan:e.target.value.toUpperCase()}))}
                onFocus={() => trackFieldFocus("pan", "pan")}
                onBlur={() => trackFieldBlur("pan", "pan", !!f.pan.trim())}
                placeholder="e.g. ABCDE1234F" maxLength={10} style={{ textTransform:"uppercase", letterSpacing:3, fontWeight:600 }}/>
              <span style={{ fontSize:11, color:"#9ca3af" }}>Format: 5 letters + 4 digits + 1 letter</span>
            </div>
            <FormError msg={error}/>
            <PrimaryBtn onClick={verify}>Verify PAN →</PrimaryBtn>
          </>
        )}

        {status==="verifying" && (
          <div style={{ textAlign:"center", padding:"40px 0" }}>
            <div className="verify-spinner"/>
            <p style={{ fontSize:15, fontWeight:600, color:"#1f2937", marginBottom:4 }}>Verifying with NSDL…</p>
            <p style={{ fontSize:12, color:"#9ca3af" }}>Usually takes 5–10 seconds</p>
          </div>
        )}

        {status==="success" && (
          <>
            <div style={{ textAlign:"center", padding:"28px 0 20px" }}>
              <h3 className="font-display" style={{ fontSize:20, fontWeight:800, color:"var(--success)", marginBottom:6 }}>PAN Verified!</h3>
              <p style={{ fontSize:13, color:"#6b7280", marginBottom:18 }}>Your PAN has been verified successfully.</p>
              <div style={{ display:"inline-flex", alignItems:"center", gap:10, background:"var(--success-bg)", border:"1px solid #bbf7d0", borderRadius:"var(--radius-md)", padding:"10px 16px" }}>
                <span style={{ fontFamily:"'Courier New',monospace", fontSize:16, fontWeight:700, color:"#111827", letterSpacing:2 }}>{f.pan}</span>
                <span style={{ fontSize:11, fontWeight:700, color:"var(--success)", background:"#dcfce7", padding:"2px 8px", borderRadius:"100px" }}>✓ Verified</span>
              </div>
            </div>
            <PrimaryBtn onClick={() => setPage("employment")}>Continue →</PrimaryBtn>
          </>
        )}
      </div>
    </div>
  );
}

/* ── EMPLOYMENT ── */
function EmploymentPage({ setPage, formData, setFormData }) {
  const [error, setError] = useState("");
  const f = formData;
  const upd = k => e => setFormData(d => ({...d, [k]:e.target.value}));
  const trackBlur = (field) => () => {
    const hadValue = !!String(f[field] || "").trim();
    trackFieldBlur("employment", field, hadValue);
    if (hadValue) trackFieldCompleted("employment", field);
  };

  const submit = () => {
    if (!f.empCompany||!f.empTitle||!f.empType||!f.empYears) {
      trackValidationFailed("employment", "missing required fields");
      return setError("Please fill in all required fields.");
    }
    setError(""); setPage("income");
  };

  return (
    <div className="page-enter">
      <div style={{ maxWidth:370, margin:"0 auto", padding:"20px 16px 60px" }}>
        <div style={{ display:"flex", alignItems:"center", gap:14, marginBottom:24 }}>
          <BackBtn onClick={() => setPage("pan")}/>
          <ProgressBar pct={57} step={4} total={7}/>
        </div>
        <h2 className="font-display" style={{ fontSize:22, fontWeight:800, color:"#111827", marginBottom:4 }}>Employment Details</h2>
        <p style={{ fontSize:12, color:"#6b7280", marginBottom:22 }}>Tell us about where you work.</p>
        <div style={{ display:"grid", gridTemplateColumns:"1fr 1fr", gap:14 }}>
          <FieldWrap label="Company Name" span>
            <FormInput value={f.empCompany} onChange={upd("empCompany")} onBlur={trackBlur("empCompany")} placeholder="e.g. Tata Consultancy Services"/>
          </FieldWrap>
          <FieldWrap label="Job Title" span>
            <FormInput value={f.empTitle} onChange={upd("empTitle")} onBlur={trackBlur("empTitle")} placeholder="e.g. Senior Software Engineer"/>
          </FieldWrap>
          <FieldWrap label="Employment Type">
            <FormSelect value={f.empType} onChange={(e) => { upd("empType")(e); trackOptionSelected("employment", "empType", e.target.value); }}>
              <option value="">Select</option>
              {["Full-Time Permanent","Full-Time Contract","Part-Time","Consultant"].map(o=><option key={o}>{o}</option>)}
            </FormSelect>
          </FieldWrap>
          <FieldWrap label="Years at Employer">
            <FormSelect value={f.empYears} onChange={(e) => { upd("empYears")(e); trackOptionSelected("employment", "empYears", e.target.value); }}>
              <option value="">Select</option>
              {["< 6 months","6 mo – 1 yr","1–2 years","2–5 years","5+ years"].map(o=><option key={o}>{o}</option>)}
            </FormSelect>
          </FieldWrap>
          <div style={{ gridColumn:"1/-1", display:"flex", flexDirection:"column", gap:5 }}>
            <label style={{ fontSize:12, fontWeight:600, color:"#374151" }}>Work Email (optional)</label>
            <FormInput type="email" value={f.empEmail} onChange={upd("empEmail")} onBlur={trackBlur("empEmail")} placeholder="you@company.com"/>
          </div>
        </div>
        <FormError msg={error}/>
        <PrimaryBtn onClick={submit}>Continue →</PrimaryBtn>
      </div>
    </div>
  );
}

/* ── INCOME / UPLOAD ── */
function IncomePage({ setPage, formData, setFormData }) {
  const [error, setError] = useState("");
  const [salaryStatus, setSalaryStatus] = useState("idle"); // idle | failed | done
  const [bankStatus, setBankStatus] = useState("idle");
  const [salaryFileName, setSalaryFileName] = useState("");
  const [bankFileName, setBankFileName] = useState("");
  const [salaryErrorMsg, setSalaryErrorMsg] = useState("");
  const [bankErrorMsg, setBankErrorMsg] = useState("");
  const salaryInputRef = useRef(null);
  const bankInputRef = useRef(null);

  const RULES = {
    salary: { docType: "Salary Slips", types: ["application/pdf","image/jpeg","image/jpg","image/png"], maxBytes: 5*1024*1024, hint: "PDF, JPG, PNG · Max 5MB" },
    bank:   { docType: "Bank Statement", types: ["application/pdf"], maxBytes: 10*1024*1024, hint: "PDF · Max 10MB" },
  };

  const openPicker = (type) => {
    trackUploadAttempted("income", RULES[type].docType);
    if (type==="salary") salaryInputRef.current?.click();
    else bankInputRef.current?.click();
  };

  const handleFile = (type, file) => {
    if (!file) return;
    const rule = RULES[type];
    let failReason = null;
    if (!rule.types.includes(file.type)) failReason = "unsupported format";
    else if (file.size > rule.maxBytes) failReason = "file too large";

    if (failReason) {
      trackUploadFailed("income", rule.docType, failReason, file.name);
      if (type==="salary") { setSalaryStatus("failed"); setSalaryErrorMsg(`${file.name} — ${failReason}. ${rule.hint}.`); }
      else { setBankStatus("failed"); setBankErrorMsg(`${file.name} — ${failReason}. ${rule.hint}.`); }
      return;
    }

    trackUploadCompleted("income", rule.docType, file.name);
    const jid=getActiveId(); if(jid) addEvent(jid,{type:EVENT_TYPES.DOCUMENT_UPLOADED,channel:"website",label:`${rule.docType} uploaded — ${file.name}`});
    if (type==="salary") {
      setSalaryStatus("done"); setSalaryFileName(file.name); setSalaryErrorMsg("");
      setFormData(d => ({...d, salaryUploaded:true}));
    } else {
      setBankStatus("done"); setBankFileName(file.name); setBankErrorMsg("");
      setFormData(d => ({...d, bankUploaded:true}));
    }
  };

  const submit = () => {
    if (!formData.salaryUploaded||!formData.bankUploaded) {
      trackValidationFailed("income", "missing required documents");
      return setError("Please upload both salary slips and bank statement.");
    }
    setError(""); setPage("review");
  };

  const UploadCard = ({ type, icon, title, desc, hint, status, fileName, errorMsg }) => (
    <div>
      <div className={`upload-card ${status==="done"?"uploaded":""}`} style={status==="failed"?{borderColor:"#dc2626"}:undefined} onClick={() => (status==="idle"||status==="failed")&&openPicker(type)}>
        <div style={{ fontSize:26, color:status==="done"?"var(--success)":status==="failed"?"#dc2626":"#9ca3af", flexShrink:0 }}>
          {status==="done" ? <CheckCircle size={26}/> : icon}
        </div>
        <div style={{ flex:1 }}>
          <h4 style={{ fontSize:13, fontWeight:700, color:"#111827", marginBottom:2 }}>{title}</h4>
          <p style={{ fontSize:11, color:"#6b7280" }}>{status==="done" ? fileName : desc}</p>
          <span style={{ fontSize:10, color:"#9ca3af" }}>{hint}</span>
        </div>
        <div style={{ flexShrink:0 }}>
          {status==="idle"&&<span style={{ fontSize:12, fontWeight:600, color:"var(--brand)" }}>+ Upload</span>}
          {status==="failed"&&<span style={{ fontSize:12, fontWeight:600, color:"#dc2626" }}>Retry</span>}
          {status==="done"&&<span style={{ fontSize:12, fontWeight:600, color:"var(--success)" }}>✓ Done</span>}
        </div>
      </div>
      {status==="failed" && <FormError msg={errorMsg}/>}
    </div>
  );

  return (
    <div className="page-enter">
      <div style={{ maxWidth:370, margin:"0 auto", padding:"20px 16px 60px" }}>
        <div style={{ display:"flex", alignItems:"center", gap:14, marginBottom:24 }}>
          <BackBtn onClick={() => setPage("employment")}/>
          <ProgressBar pct={71} step={5} total={7}/>
        </div>
        <h2 className="font-display" style={{ fontSize:22, fontWeight:800, color:"#111827", marginBottom:4 }}>Income Verification</h2>
        <p style={{ fontSize:12, color:"#6b7280", marginBottom:22 }}>Upload documents to verify your income. All data is encrypted.</p>

        <input ref={salaryInputRef} type="file" accept=".pdf,.jpg,.jpeg,.png" style={{display:"none"}}
          onChange={e => { handleFile("salary", e.target.files?.[0]); e.target.value=""; }}/>
        <input ref={bankInputRef} type="file" accept=".pdf" style={{display:"none"}}
          onChange={e => { handleFile("bank", e.target.files?.[0]); e.target.value=""; }}/>

        <div style={{ display:"flex", flexDirection:"column", gap:12, marginBottom:20 }}>
          <UploadCard type="salary" icon={<FileText size={26}/>} title="Salary Slips" desc="Last 3 months" hint={RULES.salary.hint} status={salaryStatus} fileName={salaryFileName} errorMsg={salaryErrorMsg}/>
          <UploadCard type="bank" icon={<Landmark size={26}/>} title="Bank Statement" desc="Last 6 months" hint={RULES.bank.hint} status={bankStatus} fileName={bankFileName} errorMsg={bankErrorMsg}/>
        </div>

        <div style={{ background:"var(--brand-light)", border:"1px solid #c7d9fb", borderRadius:"var(--radius-md)", padding:"12px 14px", marginBottom:16, display:"flex", alignItems:"flex-start", gap:10 }}>
          <Shield size={16} style={{ color:"var(--brand)", flexShrink:0, marginTop:1 }}/>
          <div>
            <strong style={{ display:"block", fontSize:12, color:"#111827", marginBottom:2 }}>Your data is safe</strong>
            <p style={{ fontSize:11, color:"#4b5563", lineHeight:1.55 }}>AES-256 encrypted. ISO 27001 certified servers. Auto-deleted after 90 days.</p>
          </div>
        </div>

        <FormError msg={error}/>
        <PrimaryBtn onClick={submit}>Continue →</PrimaryBtn>
      </div>
    </div>
  );
}

function ReviewPage({ setPage, formData, setFormData }) {
  const [error, setError] = useState("");
  const [consent, setConsent] = useState(false);

  const f = formData;

  const submit = () => {
    if (!consent) {
      trackValidationFailed("review", "consent not given");
      return setError(
        "Please agree to the terms before submitting."
      );
    }

    setError("");
    trackApplicationSubmitted("website");

    setFormData((d) => ({
      ...d,
      refNumber: generateRef(),
    }));

    setPage("success");
  };

  const Section = ({
    title,
    onEdit,
    children,
  }) => (
    <div
      style={{
        border: "1px solid #e5e7eb",
        borderRadius: "12px",
        padding: "12px",
        marginBottom: "10px",
        background: "#fff",
      }}
    >
      <div
        style={{
          display: "flex",
          justifyContent: "space-between",
          alignItems: "center",
          marginBottom: "10px",
        }}
      >
        <span
          style={{
            fontSize: "13px",
            fontWeight: "700",
            color: "#111827",
          }}
        >
          {title}
        </span>

        <button
          onClick={onEdit}
          style={{
            border: "none",
            background: "none",
            color: "var(--brand)",
            cursor: "pointer",
            fontSize: "12px",
            fontWeight: "600",
          }}
        >
          Edit
        </button>
      </div>

      {children}
    </div>
  );

  const Item = ({ label, val }) => (
    <div>
      <div
        style={{
          fontSize: "10px",
          color: "#9ca3af",
          textTransform: "uppercase",
          letterSpacing: "0.4px",
          marginBottom: "2px",
        }}
      >
        {label}
      </div>

      <div
        style={{
          fontSize: "13px",
          fontWeight: "500",
          color: "#111827",
          wordBreak: "break-word",
        }}
      >
        {val || "—"}
      </div>
    </div>
  );

  return (
    <div className="page-enter">
      <div
        style={{
          maxWidth: "420px",
          width: "100%",
          margin: "0 auto",
          padding: "16px",
          boxSizing: "border-box",
        }}
      >
        {/* Header */}
        <div
          style={{
            display: "flex",
            alignItems: "center",
            gap: "12px",
            marginBottom: "18px",
          }}
        >
          <BackBtn
            onClick={() => setPage("income")}
          />
          <ProgressBar
            pct={86}
            step={6}
            total={7}
          />
        </div>

        <h2
          style={{
            fontSize: "22px",
            fontWeight: "800",
            color: "#111827",
            marginBottom: "4px",
          }}
        >
          Review Application
        </h2>

        <p
          style={{
            fontSize: "12px",
            color: "#6b7280",
            marginBottom: "18px",
          }}
        >
          Verify your details before submission.
        </p>

        {/* Personal */}
        <Section
          title="Personal Details"
          onEdit={() => {
            trackSectionEdit("personal");
            setPage("eligibility");
          }}
        >
          <div
            style={{
              display: "grid",
              gridTemplateColumns:
                "repeat(2,minmax(0,1fr))",
              gap: "10px",
            }}
          >
            <Item
              label="Name"
              val={f.name}
            />
            <Item
              label="Mobile"
              val={
                f.mobile
                  ? `+91 ${f.mobile}`
                  : ""
              }
            />
            <Item
              label="Email"
              val={f.email}
            />
            <Item
              label="DOB"
              val={f.dob}
            />
            <Item
              label="Employment"
              val={f.employment}
            />
            <Item
              label="Income"
              val={
                f.income
                  ? `₹${Number(
                      f.income
                    ).toLocaleString(
                      "en-IN"
                    )}`
                  : ""
              }
            />
          </div>
        </Section>

        {/* PAN */}
        <Section
          title="PAN Verification"
          onEdit={() => { trackSectionEdit("pan"); setPage("pan"); }}
        >
          <div
            style={{
              display: "grid",
              gridTemplateColumns:
                "repeat(2,minmax(0,1fr))",
              gap: "10px",
            }}
          >
            <Item
              label="PAN"
              val={f.pan}
            />

            <Item
              label="Status"
              val="✓ Verified"
            />
          </div>
        </Section>

        {/* Employment */}
        <Section
          title="Employment Details"
          onEdit={() => {
            trackSectionEdit("employment");
            setPage("employment");
          }}
        >
          <div
            style={{
              display: "grid",
              gridTemplateColumns:
                "repeat(2,minmax(0,1fr))",
              gap: "10px",
            }}
          >
            <Item
              label="Company"
              val={f.empCompany}
            />

            <Item
              label="Designation"
              val={f.empTitle}
            />

            <Item
              label="Employment Type"
              val={f.empType}
            />

            <Item
              label="Work Experience"
              val={f.empYears}
            />
          </div>
        </Section>

        {/* Documents */}
        <Section
          title="Documents"
          onEdit={() => {
            trackSectionEdit("documents");
            setPage("income");
          }}
        >
          <div
            style={{
              display: "flex",
              flexDirection: "column",
              gap: "8px",
            }}
          >
            {[
              [
                "Salary Slips",
                f.salaryUploaded,
              ],
              [
                "Bank Statement",
                f.bankUploaded,
              ],
            ].map(([label, done]) => (
              <div
                key={label}
                style={{
                  display: "flex",
                  alignItems: "center",
                  justifyContent:
                    "space-between",
                  fontSize: "13px",
                }}
              >
                <span>{label}</span>

                <span
                  style={{
                    color: done
                      ? "#16a34a"
                      : "#9ca3af",
                    fontWeight: "600",
                  }}
                >
                  {done
                    ? "Uploaded"
                    : "Pending"}
                </span>
              </div>
            ))}
          </div>
        </Section>

        {/* Consent */}
        <div
          style={{
            border: "1px solid #e5e7eb",
            borderRadius: "12px",
            padding: "12px",
            marginBottom: "8px",
          }}
        >
          <label
            style={{
              display: "flex",
              gap: "10px",
              cursor: "pointer",
            }}
          >
            <input
              type="checkbox"
              checked={consent}
              onChange={(e) => {
                setConsent(e.target.checked);
                trackConsentToggled(e.target.checked);
              }}
              style={{
                marginTop: "2px",
              }}
            />

            <span
              style={{
                fontSize: "11px",
                color: "#4b5563",
                lineHeight: "1.6",
              }}
            >
              I confirm the information
              provided is accurate and
              authorize verification,
              bureau checks and loan
              processing. I agree to the
              Loan Agreement and Privacy
              Policy.
            </span>
          </label>
        </div>

        <FormError msg={error} />

        {/* Sticky CTA */}
        <div
          style={{
            position: "sticky",
            bottom: 0,
            background: "#fff",
            paddingTop: "12px",
          }}
        >
          <PrimaryBtn onClick={submit}>
            Submit Application
          </PrimaryBtn>
        </div>
      </div>
    </div>
  );
}

/* ── SUCCESS ── */
function SuccessPage({ setPage, formData }) {
  const refNumber = formData.refNumber||"SWL-2025-XXXXXX";
  const [copied, setCopied] = useState(false);
  const [refCopied, setRefCopied] = useState(false);
  const copy = (text, setter) => { navigator.clipboard.writeText(text).catch(()=>{}); setter(true); setTimeout(()=>setter(false),2000); };

  const confetti = Array.from({length:14},(_,i) => ({
    left:`${Math.random()*100}%`,
    color:["#1a56db","#f97316","#16a34a","#fbbf24","#ef4444"][i%5],
    delay:`${Math.random()*1.2}s`,
    shape:i%3===0?"circle":"square",
  }));

  return (
    <div className="page-enter">
      <div style={{ maxWidth:370, margin:"0 auto", padding:"40px 16px 60px", position:"relative" }}>
        <div style={{ position:"absolute", top:0, left:0, width:"100%", height:180, pointerEvents:"none", overflow:"hidden" }}>
          {confetti.map((p,i) => (
            <div key={i} className="confetti-piece" style={{ left:p.left, background:p.color, borderRadius:p.shape==="circle"?"50%":2, animationDelay:p.delay, top:0 }}/>
          ))}
        </div>

        <div style={{ textAlign:"center" }}>
          <h1 className="font-display" style={{ fontSize:26, fontWeight:800, color:"#111827", marginBottom:10, letterSpacing:"-0.4px" }}>Application Submitted!</h1>
          <p style={{ fontSize:13, color:"#6b7280", marginBottom:24, lineHeight:1.65 }}>Your application has been received. Our team will review and get back to you.</p>

          {/* Ref */}
          <div style={{ background:"#111827", borderRadius:"var(--radius-lg)", padding:"18px 16px", marginBottom:20, display:"flex", alignItems:"center", justifyContent:"space-between", gap:12 }}>
            <div style={{ textAlign:"left" }}>
              <span style={{ display:"block", fontSize:9, fontWeight:700, textTransform:"uppercase", letterSpacing:"1.2px", color:"#9ca3af", marginBottom:4 }}>Reference Number</span>
              <span style={{ fontFamily:"'Courier New',monospace", fontSize:18, fontWeight:700, color:"#fff", letterSpacing:2 }}>{refNumber}</span>
            </div>
            <button onClick={() => copy(refNumber, setCopied)}
              style={{ background:"rgba(255,255,255,0.1)", border:"1px solid rgba(255,255,255,0.2)", color:"#fff", fontSize:11, fontWeight:600, padding:"5px 10px", borderRadius:6, cursor:"pointer", fontFamily:"var(--font-body)", flexShrink:0 }}>
              {copied?"Copied!":"Copy"}
            </button>
          </div>

          {/* Status */}
          <div style={{ background:"#f9fafb", border:"1px solid #e5e7eb", borderRadius:"var(--radius-lg)", padding:16, marginBottom:20, textAlign:"left" }}>
            {[
              [true,"Application Received","Just now"],
              [false,"Document Verification","Within 2 hours"],
              [false,"Credit Assessment","Within 4 hours"],
              [false,"Loan Offer & Disbursal","Within 24 hours"],
            ].map(([done,label,time]) => (
              <div key={label} style={{ display:"flex", alignItems:"center", gap:12, padding:"10px 0", borderBottom:label!=="Loan Offer & Disbursal"?"1px solid #e5e7eb":"none" }}>
                <div style={{ width:24, height:24, borderRadius:"50%", display:"flex", alignItems:"center", justifyContent:"center", fontSize:12, fontWeight:700, flexShrink:0, background:done?"var(--success)":"#e5e7eb", color:done?"#fff":"#9ca3af" }}>
                  {done?"✓":"○"}
                </div>
                <div style={{ flex:1 }}>
                  <strong style={{ display:"block", fontSize:13, color:"#1f2937", fontWeight:600 }}>{label}</strong>
                  <span style={{ fontSize:11, color:"#9ca3af" }}>{time}</span>
                </div>
              </div>
            ))}
          </div>

          {/* Referral */}
          <div style={{ background:"linear-gradient(135deg,#fffbeb,#fef3c7)", border:"1px solid #fde68a", borderRadius:"var(--radius-xl)", padding:18, marginBottom:24, textAlign:"left" }}>
            <div style={{ display:"inline-block", background:"#fef3c7", border:"1px solid #fde68a", color:"#92400e", fontSize:10, fontWeight:700, padding:"3px 10px", borderRadius:"100px", marginBottom:10 }}>Referral Program</div>
            <h3 className="font-display" style={{ fontSize:18, fontWeight:800, color:"#111827", marginBottom:6 }}>Earn ₹500 per referral</h3>
            <p style={{ fontSize:12, color:"#4b5563", marginBottom:14, lineHeight:1.6 }}>Share your link. Earn ₹500 in your SwiftLoan wallet for every approved loan.</p>
            <div style={{ display:"flex", alignItems:"center", gap:8, background:"rgba(255,255,255,0.7)", border:"1px solid #fde68a", borderRadius:"var(--radius-md)", padding:"10px 12px" }}>
              <span style={{ fontSize:12, fontWeight:600, color:"#374151", flex:1, fontFamily:"'Courier New',monospace", overflow:"hidden", textOverflow:"ellipsis", whiteSpace:"nowrap" }}>swiftloan.in/ref/ABCD1234</span>
              <button onClick={() => copy("swiftloan.in/ref/ABCD1234", setRefCopied)}
                style={{ background:"var(--accent)", border:"none", color:"#fff", fontSize:11, fontWeight:600, padding:"5px 10px", borderRadius:6, cursor:"pointer", fontFamily:"var(--font-body)", flexShrink:0 }}>
                {refCopied?"Copied!":"Copy"}
              </button>
            </div>
          </div>

          <button onClick={() => setPage("home")}
            style={{ background:"transparent", color:"var(--brand)", border:"1.5px solid var(--brand)", borderRadius:"var(--radius-md)", fontFamily:"var(--font-body)", fontSize:14, fontWeight:600, padding:"12px 28px", cursor:"pointer", width:"100%" }}>
            Back to Home
          </button>
        </div>
      </div>
    </div>
  );
}

/* ── ROOT ── */
export default function LoanWeb({ onPageChange, onBehavior, initialPage, resumeContext }) {
  const [page, setPage] = useState(initialPage||"home");
  const [formData, setFormData] = useState(initialFormData);
  const [bannerVisible, setBannerVisible] = useState(!!resumeContext);
  const visitedStepsRef = useRef(new Set([initialPage||"home"]));

  // V2 Phase 1: record entry source exactly once on mount
  useEffect(() => {
    trackEntrySource(resumeContext?.fromChannel || null, initialPage || "home");
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  const navigate = (p) => {
    setPage(p);
    onPageChange?.(p);
    onBehavior?.({ type:"page_change", to:p, ts:Date.now() });
    window.scrollTo({ top:0, behavior:"smooth" });
    // V2: emit step event to JourneyStore
    const jid = getActiveId();
    if (jid) {
      addEvent(jid, { type: EVENT_TYPES.STEP_COMPLETED, channel: "website", label: `Navigated to ${p}` });
      updateJourney(jid, { currentStep: p, lastChannel: "website" });
    }
    // V2 Phase 1: real repayment/calculator revisit detection
    if (p === "calculator" && visitedStepsRef.current.has("calculator")) {
      trackRepaymentRevisit("website");
    }
    visitedStepsRef.current.add(p);
  };

  const CHANNEL_META = {
    whatsapp: { emoji: "💬", name: "WhatsApp" },
    gmail:    { emoji: "✉️", name: "Gmail" },
    sms:      { emoji: "💬", name: "SMS" },
  };
  const channelMeta = CHANNEL_META[resumeContext?.fromChannel] || { emoji: "🔗", name: "another channel" };

  const pageMap = {
    home: <HomePage setPage={navigate} onBehavior={onBehavior}/>,
    products: <ProductsPage setPage={navigate}/>,
    calculator: <CalculatorPage setPage={navigate} formData={formData} setFormData={setFormData} onBehavior={onBehavior}/>,
    eligibility: <EligibilityPage setPage={navigate} formData={formData} setFormData={setFormData} onBehavior={onBehavior}/>,
    personal: <PersonalPage setPage={navigate} formData={formData} setFormData={setFormData}/>,
    pan: <PanPage setPage={navigate} formData={formData} setFormData={setFormData}/>,
    employment: <EmploymentPage setPage={navigate} formData={formData} setFormData={setFormData}/>,
    income: <IncomePage setPage={navigate} formData={formData} setFormData={setFormData}/>,
    review: <ReviewPage setPage={navigate} formData={formData} setFormData={setFormData}/>,
    success: <SuccessPage setPage={navigate} formData={formData}/>,
  };

  return (
    <>
      <style>{globalStyles}</style>
<div className="swl-app " style={{ width:"100%", minHeight:"100%", display:"flex", flexDirection:"column", fontFamily:"var(--font-body)", background:"#fff", fontSize:14, lineHeight:1.6, overflowX:"hidden" }}>        <Navbar page={page} setPage={navigate}/>
        {bannerVisible && resumeContext && (
          <div style={{ background:"linear-gradient(90deg,#eff6ff,#dbeafe)", borderBottom:"1px solid #bfdbfe", padding:"7px 14px", display:"flex", alignItems:"center", justifyContent:"space-between", fontSize:11, color:"#1e40af", fontFamily:"var(--font-body)" }}>
            <div><span style={{ fontWeight:700 }}>{channelMeta.emoji} Welcome back.</span> Resuming via {channelMeta.name}</div>
            <div onClick={() => setBannerVisible(false)} style={{ cursor:"pointer", color:"#93c5fd", fontWeight:700, fontSize:14, paddingLeft:8 }}>×</div>
          </div>
        )}
        <main style={{ flex:1 }}>
          {pageMap[page]||pageMap["home"]}
        </main>
        <Footer/>
      </div>
    </>
  );
}