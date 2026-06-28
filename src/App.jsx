import React, { useState, useEffect, useCallback, useRef } from "react";
import { ChevronDown, ChevronRight, RotateCcw, Download, Check, Minus, X, HelpCircle, ShieldAlert } from "lucide-react";

/* ---------------------------------------------------------------------------
   DATA — mapped to Regulation (EU) 2022/2554 (DORA) and RTS 2024/1774.
   IDs (RM-1, IM-1, etc.) are ComplianceKitPro's own reference numbering for
   tracking purposes — not official EU/ESA paragraph numbers. Weightings are
   CKP's own risk-based methodology; DORA does not publish an official
   point-based scoring system the way NIST SP 800-171 / SPRS does.
--------------------------------------------------------------------------- */
const PILLARS = [
  { id: "RM", name: "ICT Risk Management Framework", artRef: "Art. 5–15", controls: [
    ["RM-1", "Maintain a sound, comprehensive, well-documented ICT risk management framework as part of the overall risk management system, approved by the management body. (Art. 5)", 3],
    ["RM-2", "Management body bears ultimate responsibility for ICT risk and reviews/approves the framework at least annually. (Art. 5)", 3],
    ["RM-3", "ICT strategy is aligned with the overall business strategy, including a defined risk tolerance for ICT risk. (Art. 5)", 2],
    ["RM-4", "ICT systems, protocols and tools are reliable, resilient, and have sufficient capacity to support operations under stress conditions. (Art. 6)", 2],
    ["RM-5", "ICT systems are kept technologically up to date, with managed exposure from end-of-life or unsupported components. (Art. 6)", 2],
    ["RM-6", "ICT-supported business functions, roles, responsibilities, and information assets are identified, classified, and documented. (Art. 8)", 2],
    ["RM-7", "An up-to-date inventory of ICT assets — hardware, software, network components, and dependencies — is maintained. (Art. 8)", 2],
    ["RM-8", "Criticality and risk classification is performed for all ICT-supported functions and assets, including third-party dependencies. (Art. 8)", 2],
    ["RM-9", "A risk assessment is performed whenever a major change occurs to ICT systems, network, or infrastructure. (Art. 8)", 1],
    ["RM-10", "Policies and protocols protect the confidentiality, integrity, and availability of data, in transit and at rest. (Art. 9)", 2],
    ["RM-11", "Access management enforces least privilege, segregation of duties, and strong or multi-factor authentication. (Art. 9)", 2],
    ["RM-12", "Network security controls, including segmentation, are implemented and periodically reviewed. (Art. 9)", 1],
    ["RM-13", "Patch management and vulnerability remediation procedures are documented and consistently followed. (Art. 9)", 2],
    ["RM-14", "Mechanisms exist to promptly detect anomalous activity, performance issues, and potential ICT-related incidents. (Art. 10)", 2],
    ["RM-15", "Multi-layered detection controls with defined alert thresholds trigger the incident response process. (Art. 10)", 1],
    ["RM-16", "A documented ICT business continuity policy exists with dedicated response and recovery plans. (Art. 11)", 3],
    ["RM-17", "Recovery plans cover critical or important functions, including those supported by ICT third-party providers. (Art. 11)", 2],
    ["RM-18", "Business impact analysis based on severe-but-plausible scenarios informs continuity planning. (Art. 11)", 1],
    ["RM-19", "Business continuity and disaster recovery plans are tested at least annually. (Art. 11)", 2],
    ["RM-20", "Backup policies define scope, frequency, and retention proportionate to the criticality of data and functions. (Art. 12)", 1],
    ["RM-21", "A post-incident review process identifies root causes and feeds improvements back into the ICT risk framework. (Art. 13)", 2],
    ["RM-22", "Mandatory ICT security awareness and digital operational resilience training is provided to staff and management. (Art. 13)", 1],
    ["RM-23", "Crisis communication plans exist for staff, clients, counterparties, and — where required — the public. (Art. 14)", 1],
  ]},
  { id: "IM", name: "Incident Management, Classification & Reporting", artRef: "Art. 17–23", controls: [
    ["IM-1", "A documented ICT-related incident management process exists to detect, manage, and notify incidents. (Art. 17)", 3],
    ["IM-2", "Incident classification criteria are applied consistently based on impact, criticality, and recurrence. (Art. 18)", 2],
    ["IM-3", "A process determines when an incident qualifies as a major ICT-related incident requiring regulatory notification. (Art. 19)", 3],
    ["IM-4", "Initial, intermediate, and final incident reports are prepared using the applicable regulatory templates and timelines. (Art. 19)", 2],
    ["IM-5", "A procedure exists for voluntary notification of significant cyber threats to competent authorities. (Art. 19)", 1],
    ["IM-6", "Incident records and root-cause/impact data are retained for trend analysis and supervisory requests. (Art. 19)", 1],
    ["IM-7", "Incident reports are routed to the relevant competent authority or authorities without unnecessary duplication. (Art. 21)", 1],
    ["IM-8", "A mechanism exists to receive and act on supervisory feedback regarding reported incidents. (Art. 22)", 1],
    ["IM-9", "Payment-related operational or security incidents are reported per applicable sector-specific requirements, where relevant. (Art. 23)", 1],
    ["IM-10", "Incident response roles, escalation paths, and communication owners are pre-assigned and documented. (Art. 17)", 2],
    ["IM-11", "Lessons learned from incidents are formally fed back into the ICT risk management framework. (Art. 13)", 1],
    ["IM-12", "Incident reporting obligations are reviewed for relevance across every jurisdiction and regulator the entity operates under. (Art. 19)", 1],
  ]},
  { id: "RT", name: "Digital Operational Resilience Testing", artRef: "Art. 24–27", controls: [
    ["RT-1", "A risk-based digital operational resilience testing program covers all critical ICT systems and applications. (Art. 24)", 3],
    ["RT-2", "Testing includes vulnerability assessments, scenario-based tests, and network security assessments. (Art. 25)", 2],
    ["RT-3", "Testing cadence and scope are proportionate to the entity's size, risk profile, and criticality. (Art. 24)", 1],
    ["RT-4", "Threat-Led Penetration Testing (TLPT) applicability has been assessed against the in-scope criteria. (Art. 26)", 2],
    ["RT-5", "Where TLPT is required, it is performed at least every three years using authorized testers. (Art. 26)", 2],
    ["RT-6", "Testers used for TLPT and advanced testing meet independence and accreditation requirements. (Art. 27)", 1],
    ["RT-7", "Testing results and identified weaknesses feed into a remediation plan with assigned owners and deadlines. (Art. 24)", 2],
    ["RT-8", "Senior management or the board reviews testing results and tracks remediation progress. (Art. 24)", 1],
  ]},
  { id: "TP", name: "ICT Third-Party Risk Management", artRef: "Art. 28–44", controls: [
    ["TP-1", "A board-approved strategy on ICT third-party risk exists and is periodically reviewed. (Art. 28)", 2],
    ["TP-2", "A Register of Information is maintained for all contractual arrangements with ICT third-party providers. (Art. 28)", 3],
    ["TP-3", "A preliminary assessment of ICT concentration risk is performed before entering new or material arrangements. (Art. 29)", 2],
    ["TP-4", "Due diligence is performed on prospective ICT third-party providers, including their subcontracting chains. (Art. 28)", 2],
    ["TP-5", "Contracts include the key contractual provisions required by DORA — audit rights, exit terms, SLAs, sub-outsourcing notice. (Art. 30)", 3],
    ["TP-6", "An exit or transition plan exists for each critical or important function supported by an ICT third party. (Art. 28)", 2],
    ["TP-7", "Ongoing monitoring tracks ICT third-party performance against SLAs and security requirements. (Art. 28)", 2],
    ["TP-8", "A process identifies whether any provider may meet the criteria for designation as a Critical ICT Third-Party Provider. (Art. 31)", 1],
    ["TP-9", "Sub-outsourcing of critical or important functions is identified, risk-assessed, and contractually controlled. (Art. 30)", 1],
    ["TP-10", "Concentration risk across providers and regions is assessed and reported to the management body. (Art. 29)", 2],
    ["TP-11", "Contingency plans address ICT third-party provider failure or service disruption affecting critical functions. (Art. 28)", 2],
    ["TP-12", "Third-party arrangements are reviewed against the ICT risk management framework before renewal. (Art. 28)", 1],
    ["TP-13", "A notification process exists for material changes to ICT third-party sub-contracting arrangements. (Art. 30)", 1],
    ["TP-14", "The Register of Information is kept current and ready for supervisory submission on request. (Art. 28)", 1],
  ]},
  { id: "IS", name: "Information-Sharing Arrangements", artRef: "Art. 45", controls: [
    ["IS-1", "Participation (or a documented decision not to participate) in voluntary cyber threat intelligence-sharing arrangements. (Art. 45)", 1],
    ["IS-2", "Information-sharing arrangements protect sensitive information and comply with confidentiality and competition rules. (Art. 45)", 2],
    ["IS-3", "A process disseminates relevant cyber threat intelligence internally to risk, security, and business teams. (Art. 45)", 1],
    ["IS-4", "Participation in information-sharing arrangements is reported to competent authorities where required. (Art. 45)", 1],
  ]},
];

const FLAT_CONTROLS = PILLARS.flatMap(p => p.controls);

// Simplified ICT risk management framework — for small/non-interconnected
// entities eligible under Art. 16. Ten elements, lettered (a)-(j).
const SIMPLIFIED_ITEMS = [
  { letter: "a", text: "A clear IT strategy is documented and aligned with the overall business strategy and objectives." },
  { letter: "b", text: "Continuous monitoring of the security and functioning of all ICT systems is in place." },
  { letter: "c", text: "ICT systems used are well-documented and suitable for the entity's operational needs, minimizing ICT risk impact." },
  { letter: "d", text: "All major sources of ICT risk, including reliance on ICT third-party providers, are identified, assessed, and managed." },
  { letter: "e", text: "Mechanisms allow prompt detection of anomalous activities affecting ICT systems." },
  { letter: "f", text: "An ICT business continuity policy and associated response/recovery measures exist and are tested regularly." },
  { letter: "g", text: "ICT security awareness programs and digital operational resilience training are provided to staff and management." },
  { letter: "h", text: "A basic mapping of ICT third-party providers relied upon for critical or important functions is maintained." },
  { letter: "i", text: "Vulnerability assessments are performed where applicable, with timely remediation." },
  { letter: "j", text: "Major changes to network and information systems are assessed before they are made." },
];

const STATUS = {
  met: { label: "Met", icon: Check, color: "#2F6F4E", bg: "#E7F0EA" },
  partial: { label: "Partial", icon: Minus, color: "#B8862B", bg: "#F5EEDD" },
  notmet: { label: "Not Met", icon: X, color: "#9B3A33", bg: "#F3E4E2" },
  na: { label: "N/A", icon: HelpCircle, color: "#6B6B63", bg: "#EAE8E2" },
};

function computeScore(statuses) {
  let deduction = 0, totalWeight = 0;
  let met = 0, partial = 0, notmet = 0, na = 0, unset = 0;
  FLAT_CONTROLS.forEach(([id, , weight]) => {
    totalWeight += weight;
    const s = statuses[id];
    if (s === "met") met++;
    else if (s === "na") na++;
    else if (s === "partial") { partial++; deduction += weight / 2; }
    else if (s === "notmet") { notmet++; deduction += weight; }
    else unset++;
  });
  const score = totalWeight > 0 ? Math.round(100 * (totalWeight - deduction) / totalWeight) : 100;
  return { score, met, partial, notmet, na, unset, total: FLAT_CONTROLS.length };
}

function readinessTier(score, unset) {
  if (unset > 0) return { label: `Incomplete — ${unset} not yet reviewed`, color: "#6B6B63" };
  if (score >= 95) return { label: "Framework substantially implemented", color: "#2F6F4E" };
  if (score >= 80) return { label: "Largely implemented — remediation plan recommended", color: "#B8862B" };
  return { label: "Material gaps — prioritize remediation", color: "#9B3A33" };
}

/* ---------------------------------------------------------------------------
   STORAGE — uses localStorage since this build runs standalone (outside the
   Claude artifact environment, where window.storage isn't available).
--------------------------------------------------------------------------- */
const KEY_STANDARD = "dora-gap-tool-standard-statuses";
const KEY_SIMPLIFIED = "dora-gap-tool-simplified-statuses";
const KEY_META = "dora-gap-tool-meta";

async function loadJSON(key, fallback) {
  try {
    const raw = localStorage.getItem(key);
    if (raw) return JSON.parse(raw);
  } catch (e) { /* ignore — private browsing, storage disabled, etc. */ }
  return fallback;
}
async function saveJSON(key, value) {
  try { localStorage.setItem(key, JSON.stringify(value)); } catch (e) { /* ignore */ }
}

/* ---------------------------------------------------------------------------
   UI PRIMITIVES
--------------------------------------------------------------------------- */
function StatusToggle({ value, onChange }) {
  const order = ["met", "partial", "notmet", "na"];
  return (
    <div className="flex gap-1" role="group" aria-label="Status">
      {order.map(key => {
        const cfg = STATUS[key];
        const active = value === key;
        const Icon = cfg.icon;
        return (
          <button
            key={key}
            type="button"
            onClick={() => onChange(active ? null : key)}
            title={cfg.label}
            aria-pressed={active}
            className="flex items-center gap-1 rounded-sm border px-2 py-1 text-xs font-medium transition-colors focus:outline-none focus-visible:ring-2 focus-visible:ring-offset-1"
            style={{
              borderColor: active ? cfg.color : "#D6D0C2",
              backgroundColor: active ? cfg.bg : "#FFFFFF",
              color: active ? cfg.color : "#6B6B63",
            }}
          >
            <Icon size={13} strokeWidth={2.5} />
            <span className="hidden sm:inline">{cfg.label}</span>
          </button>
        );
      })}
    </div>
  );
}

function WeightChip({ weight }) {
  return (
    <span
      className="font-mono text-[10px] tracking-wide rounded-sm px-1.5 py-0.5 border shrink-0"
      style={{ borderColor: "#D6D0C2", color: "#7A6A3D", backgroundColor: "#F8F4E9" }}
      title="Risk weighting if not met (CKP methodology)"
    >
      {weight}pt
    </span>
  );
}

function ReadinessLedger({ score, met, total, unset }) {
  const pct = (v) => Math.min(100, Math.max(0, v));
  const markerPct = pct(score);
  const tier = readinessTier(score, unset);
  return (
    <div className="rounded-md border p-4" style={{ borderColor: "#D6D0C2", backgroundColor: "#FFFFFF" }}>
      <div className="flex flex-wrap items-baseline justify-between gap-2 mb-3">
        <div>
          <div className="text-[11px] uppercase tracking-widest" style={{ color: "#7A7363" }}>DORA readiness score</div>
          <div className="font-mono text-4xl font-bold leading-none" style={{ color: "#1F3350" }}>{score}%</div>
        </div>
        <div className="text-right">
          <div className="text-[11px] uppercase tracking-widest" style={{ color: "#7A7363" }}>Requirements met</div>
          <div className="font-mono text-2xl font-semibold" style={{ color: "#1F3350" }}>{met}/{total}</div>
        </div>
        <div className="text-right">
          <div className="text-[11px] uppercase tracking-widest" style={{ color: "#7A7363" }}>Status</div>
          <div className="text-sm font-semibold" style={{ color: tier.color }}>{tier.label}</div>
        </div>
      </div>

      <div className="relative h-3 rounded-sm overflow-hidden border" style={{ borderColor: "#D6D0C2" }}>
        <div className="absolute inset-y-0 left-0" style={{ width: "80%", backgroundColor: "#E3CFCB" }} />
        <div className="absolute inset-y-0" style={{ left: "80%", width: "15%", backgroundColor: "#EDE0C2" }} />
        <div className="absolute inset-y-0" style={{ left: "95%", width: "5%", backgroundColor: "#D3E3D8" }} />
        <div
          className="absolute top-[-3px] bottom-[-3px] w-[2px]"
          style={{ left: `calc(${markerPct}% - 1px)`, backgroundColor: "#1F3350" }}
          title={`Current score: ${score}%`}
        />
      </div>
      <div className="flex justify-between text-[10px] font-mono mt-1" style={{ color: "#9B958A" }}>
        <span>0</span>
        <span>80</span>
        <span>95</span>
        <span>100</span>
      </div>
    </div>
  );
}

function PillarSection({ pillar, statuses, onSetStatus, expanded, onToggle }) {
  const counts = pillar.controls.reduce((acc, [id]) => {
    const s = statuses[id];
    if (s) acc[s] = (acc[s] || 0) + 1;
    return acc;
  }, {});
  const metCount = counts.met || 0;
  return (
    <div className="border rounded-md mb-2 overflow-hidden" style={{ borderColor: "#D6D0C2" }}>
      <button
        type="button"
        onClick={onToggle}
        className="w-full flex items-center justify-between px-4 py-3 text-left focus:outline-none"
        style={{ backgroundColor: "#1F3350" }}
      >
        <div className="flex items-center gap-3">
          {expanded ? <ChevronDown size={16} color="#EFECE3" /> : <ChevronRight size={16} color="#EFECE3" />}
          <span className="font-mono text-xs px-1.5 py-0.5 rounded-sm" style={{ backgroundColor: "#A8771F", color: "#1F3350" }}>
            {pillar.artRef}
          </span>
          <span className="text-sm font-semibold" style={{ color: "#EFECE3" }}>{pillar.name}</span>
        </div>
        <span className="font-mono text-xs" style={{ color: "#C9C2B2" }}>{metCount}/{pillar.controls.length} met</span>
      </button>
      {expanded && (
        <div className="divide-y" style={{ borderColor: "#EDEAE0" }}>
          {pillar.controls.map(([id, text, weight]) => (
            <div key={id} className="flex flex-col sm:flex-row sm:items-center gap-2 px-4 py-3" style={{ backgroundColor: "#FFFFFF" }}>
              <div className="flex items-center gap-2 sm:w-24 shrink-0">
                <span className="font-mono text-xs font-semibold" style={{ color: "#1F3350" }}>{id}</span>
                <WeightChip weight={weight} />
              </div>
              <div className="flex-1 text-sm" style={{ color: "#20242B" }}>{text}</div>
              <StatusToggle value={statuses[id] || null} onChange={(v) => onSetStatus(id, v)} />
            </div>
          ))}
        </div>
      )}
    </div>
  );
}

/* ---------------------------------------------------------------------------
   MAIN APP
--------------------------------------------------------------------------- */
export default function DORAGapAssessmentTool() {
  const [framework, setFramework] = useState("standard");
  const [standardStatuses, setStandardStatuses] = useState({});
  const [simplifiedStatuses, setSimplifiedStatuses] = useState({});
  const [meta, setMeta] = useState({ company: "", entity: "" });
  const [expanded, setExpanded] = useState({ RM: true });
  const [loaded, setLoaded] = useState(false);
  const [savedAt, setSavedAt] = useState(null);
  const saveTimer = useRef(null);

  useEffect(() => {
    (async () => {
      const [std, simp, m] = await Promise.all([
        loadJSON(KEY_STANDARD, {}),
        loadJSON(KEY_SIMPLIFIED, {}),
        loadJSON(KEY_META, { company: "", entity: "" }),
      ]);
      setStandardStatuses(std);
      setSimplifiedStatuses(simp);
      setMeta(m);
      setLoaded(true);
    })();
  }, []);

  const scheduleSave = useCallback((key, value) => {
    saveJSON(key, value).then(() => setSavedAt(new Date()));
  }, []);

  const setStandard = (id, val) => {
    setStandardStatuses(prev => {
      const next = { ...prev };
      if (val === null) delete next[id]; else next[id] = val;
      scheduleSave(KEY_STANDARD, next);
      return next;
    });
  };
  const setSimplified = (letter, val) => {
    setSimplifiedStatuses(prev => {
      const next = { ...prev };
      if (val === null) delete next[letter]; else next[letter] = val;
      scheduleSave(KEY_SIMPLIFIED, next);
      return next;
    });
  };
  const updateMeta = (patch) => {
    setMeta(prev => {
      const next = { ...prev, ...patch };
      clearTimeout(saveTimer.current);
      saveTimer.current = setTimeout(() => scheduleSave(KEY_META, next), 500);
      return next;
    });
  };

  const resetCurrent = () => {
    if (!window.confirm("Clear all statuses for the current framework? This cannot be undone.")) return;
    if (framework === "standard") { setStandardStatuses({}); scheduleSave(KEY_STANDARD, {}); }
    else { setSimplifiedStatuses({}); scheduleSave(KEY_SIMPLIFIED, {}); }
  };

  const exportSummary = () => {
    let lines = [];
    lines.push(`DORA ${framework === "standard" ? "Standard ICT Risk Management Framework" : "Simplified Framework (Art. 16)"} Gap Assessment`);
    lines.push(`Company: ${meta.company || "[Company Name]"}`);
    lines.push(`Entity / Business Unit: ${meta.entity || "[Entity Name]"}`);
    lines.push(`Exported: ${new Date().toLocaleString()}`);
    lines.push("");
    if (framework === "standard") {
      const r = computeScore(standardStatuses);
      lines.push(`Readiness Score: ${r.score}% | Met: ${r.met}/${r.total} | Partial: ${r.partial} | Not Met: ${r.notmet} | N/A: ${r.na}`);
      lines.push("");
      PILLARS.forEach(p => {
        lines.push(`${p.id} — ${p.name} (${p.artRef})`);
        p.controls.forEach(([id, text]) => {
          lines.push(`  [${(standardStatuses[id] || "unset").toUpperCase()}] ${id} - ${text}`);
        });
      });
    } else {
      const metCount = SIMPLIFIED_ITEMS.filter(it => simplifiedStatuses[it.letter] === "met" || simplifiedStatuses[it.letter] === "na").length;
      lines.push(`Met/N-A: ${metCount}/${SIMPLIFIED_ITEMS.length} (simplified framework — CKP recommends addressing all elements)`);
      lines.push("");
      SIMPLIFIED_ITEMS.forEach(it => {
        lines.push(`  [${(simplifiedStatuses[it.letter] || "unset").toUpperCase()}] (${it.letter}) - ${it.text}`);
      });
    }
    const blob = new Blob([lines.join("\n")], { type: "text/plain" });
    const url = URL.createObjectURL(blob);
    const a = document.createElement("a");
    a.href = url;
    a.download = `DORA_${framework}_Gap_Assessment_Export.txt`;
    a.click();
    URL.revokeObjectURL(url);
  };

  if (!loaded) {
    return (
      <div className="min-h-screen flex items-center justify-center" style={{ backgroundColor: "#EFECE3" }}>
        <div className="text-sm font-mono" style={{ color: "#7A7363" }}>Loading assessment workspace…</div>
      </div>
    );
  }

  const r = computeScore(standardStatuses);
  const simplifiedMet = SIMPLIFIED_ITEMS.filter(it => simplifiedStatuses[it.letter] === "met" || simplifiedStatuses[it.letter] === "na").length;
  const simplifiedAllMet = simplifiedMet === SIMPLIFIED_ITEMS.length;

  return (
    <div className="min-h-screen pb-16" style={{ backgroundColor: "#EFECE3", fontFamily: "ui-sans-serif, system-ui, -apple-system, Segoe UI, Roboto, sans-serif" }}>
      {/* MASTHEAD */}
      <div style={{ backgroundColor: "#1F3350" }} className="px-4 sm:px-8 py-5">
        <div className="max-w-5xl mx-auto">
          <div className="text-[11px] uppercase tracking-[0.2em] mb-1" style={{ color: "#A8771F" }}>Assessment Workspace</div>
          <h1 className="text-xl sm:text-2xl font-bold" style={{ color: "#EFECE3" }}>DORA Gap Assessment Tool</h1>
          <p className="text-xs mt-1" style={{ color: "#9FB0C4" }}>Regulation (EU) 2022/2554 (DORA) / RTS 2024/1774 — self-assessment workspace, not an official supervisory scoring tool</p>
          <div className="flex flex-wrap gap-3 mt-4">
            <input
              type="text"
              placeholder="Company name"
              value={meta.company}
              onChange={e => updateMeta({ company: e.target.value })}
              className="text-sm px-3 py-1.5 rounded-sm border-0 font-mono w-full sm:w-56 focus:outline-none focus-visible:ring-2"
              style={{ backgroundColor: "#2C4566", color: "#EFECE3" }}
            />
            <input
              type="text"
              placeholder="Entity / business unit name"
              value={meta.entity}
              onChange={e => updateMeta({ entity: e.target.value })}
              className="text-sm px-3 py-1.5 rounded-sm border-0 font-mono w-full sm:w-56 focus:outline-none focus-visible:ring-2"
              style={{ backgroundColor: "#2C4566", color: "#EFECE3" }}
            />
          </div>
        </div>
      </div>

      <div className="max-w-5xl mx-auto px-4 sm:px-8 mt-6">
        {/* FRAMEWORK TABS */}
        <div className="flex flex-wrap items-center justify-between gap-2 mb-4">
          <div className="flex gap-1">
            {["standard", "simplified"].map(fw => (
              <button
                key={fw}
                onClick={() => setFramework(fw)}
                className="px-4 py-2 text-sm font-semibold rounded-sm transition-colors focus:outline-none"
                style={{
                  backgroundColor: framework === fw ? "#1F3350" : "#FFFFFF",
                  color: framework === fw ? "#EFECE3" : "#1F3350",
                  border: "1px solid #D6D0C2",
                }}
              >
                {fw === "standard" ? "Standard Framework" : "Simplified Framework"}
                <span className="hidden sm:inline">{fw === "standard" ? ` (${FLAT_CONTROLS.length} requirements)` : ` (Art. 16 — ${SIMPLIFIED_ITEMS.length} elements)`}</span>
              </button>
            ))}
          </div>
          <div className="flex gap-2">
            <button onClick={exportSummary} className="flex items-center gap-1 px-3 py-2 text-xs font-medium rounded-sm border focus:outline-none" style={{ borderColor: "#D6D0C2", color: "#1F3350", backgroundColor: "#FFFFFF" }}>
              <Download size={14} /> Export
            </button>
            <button onClick={resetCurrent} className="flex items-center gap-1 px-3 py-2 text-xs font-medium rounded-sm border focus:outline-none" style={{ borderColor: "#D6D0C2", color: "#9B3A33", backgroundColor: "#FFFFFF" }}>
              <RotateCcw size={14} /> Reset
            </button>
          </div>
        </div>

        {framework === "standard" ? (
          <>
            <ReadinessLedger score={r.score} met={r.met} total={r.total} unset={r.unset} />
            <div className="text-xs mt-2 mb-5 flex items-start gap-2" style={{ color: "#7A7363" }}>
              <ShieldAlert size={14} className="mt-0.5 shrink-0" />
              <span>Weightings reflect ComplianceKitPro's own risk-based methodology, calibrated to DORA's proportionality principle — DORA does not publish an official point-based scoring system the way NIST SP 800-171 / SPRS does. This tool is for internal planning only; confirm conclusions with your DORA program lead and qualified compliance/legal advisors.</span>
            </div>
            {PILLARS.map(pillar => (
              <PillarSection
                key={pillar.id}
                pillar={pillar}
                statuses={standardStatuses}
                onSetStatus={setStandard}
                expanded={!!expanded[pillar.id]}
                onToggle={() => setExpanded(prev => ({ ...prev, [pillar.id]: !prev[pillar.id] }))}
              />
            ))}
          </>
        ) : (
          <>
            <div className="rounded-md border p-4 mb-5 flex items-center justify-between" style={{ borderColor: "#D6D0C2", backgroundColor: "#FFFFFF" }}>
              <div>
                <div className="text-[11px] uppercase tracking-widest" style={{ color: "#7A7363" }}>Elements met or N/A</div>
                <div className="font-mono text-3xl font-bold" style={{ color: "#1F3350" }}>{simplifiedMet}/{SIMPLIFIED_ITEMS.length}</div>
              </div>
              <div className="text-sm font-semibold text-right" style={{ color: simplifiedAllMet ? "#2F6F4E" : "#9B3A33" }}>
                {simplifiedAllMet ? "All Art. 16 elements addressed" : "Not yet complete — CKP recommends addressing all elements before relying on the simplified regime"}
              </div>
            </div>
            <div className="border rounded-md overflow-hidden" style={{ borderColor: "#D6D0C2" }}>
              <div className="divide-y" style={{ borderColor: "#EDEAE0" }}>
                {SIMPLIFIED_ITEMS.map(it => (
                  <div key={it.letter} className="flex flex-col sm:flex-row sm:items-center gap-2 px-4 py-3" style={{ backgroundColor: "#FFFFFF" }}>
                    <div className="flex items-center gap-2 sm:w-24 shrink-0">
                      <span className="font-mono text-xs font-semibold px-1.5 py-0.5 rounded-sm border" style={{ borderColor: "#D6D0C2", color: "#1F3350" }}>Art. 16({it.letter})</span>
                    </div>
                    <div className="flex-1 text-sm" style={{ color: "#20242B" }}>{it.text}</div>
                    <StatusToggle value={simplifiedStatuses[it.letter] || null} onChange={(v) => setSimplified(it.letter, v)} />
                  </div>
                ))}
              </div>
            </div>
          </>
        )}

        <div className="text-[11px] font-mono mt-6 text-center" style={{ color: "#9B958A" }}>
          {savedAt ? `Saved ${savedAt.toLocaleTimeString()} — progress is stored in this browser` : "Progress saves automatically"}
        </div>
      </div>
    </div>
  );
}
