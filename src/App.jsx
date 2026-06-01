import { useState } from "react";

const COLORS = {
  bg: "#080b14", surface: "#0f1421", card: "#141926", cardHover: "#1a2035",
  border: "#1e2740", borderHover: "#2d3a5e",
  awareness: "#38bdf8", desire: "#fb7185", knowledge: "#c084fc",
  ability: "#4ade80", reinforcement: "#fbbf24",
  sponsorship: "#94a3b8", coalition: "#22d3ee", urgency: "#f97316",
  text: "#e2e8f0", textMuted: "#64748b", textDim: "#475569",
};

// Lift: how much total CSM effort (prep + execution + follow-up + coordination)
// 1 = Light (AI does most of it, CSM reviews/sends)
// 2 = Moderate (1-2 focused hours across prep + delivery)
// 3 = Heavy (scheduling, sustained presence, political navigation)

// Impact: how much this moves the adoption needle
// 3 = High (directly unblocks the primary failure mode)
// 2 = Medium (supporting move, meaningful but not the lever)
// 1 = Foundational (lower immediate impact, enables everything else — e.g. sponsor activation)
// Note: foundational moves get a priority boost when org-layer issues are present

const ADKAR_META = {
  awareness: { color: "#38bdf8", icon: "◎", label: "Awareness", sub: "Do they understand WHY?" },
  desire:    { color: "#fb7185", icon: "♥", label: "Desire",    sub: "Are they motivated to change?" },
  knowledge: { color: "#c084fc", icon: "◈", label: "Knowledge", sub: "Do they know what to do?" },
  ability:   { color: "#4ade80", icon: "◉", label: "Ability",   sub: "Can they do it consistently?" },
  reinforcement: { color: "#fbbf24", icon: "◆", label: "Reinforcement", sub: "Is it being sustained?" },
};

const ORG_META = {
  sponsorship: { color: "#94a3b8", icon: "★", label: "Sponsorship" },
  urgency:     { color: "#f97316", icon: "⚡", label: "Urgency" },
  coalition:   { color: "#22d3ee", icon: "⬡", label: "Coalition" },
};

const LIFT_META = {
  1: { label: "Light",    color: "#4ade80", desc: "AI does most of it — CSM reviews and sends" },
  2: { label: "Moderate", color: "#fbbf24", desc: "1–2 focused hours across prep and delivery" },
  3: { label: "Heavy",    color: "#fb7185", desc: "Scheduling, sustained presence, or political navigation" },
};

const IMPACT_META = {
  high:         { label: "High Impact",    color: "#4ade80", priority: 3 },
  medium:       { label: "Medium Impact",  color: "#fbbf24", priority: 2 },
  foundational: { label: "Foundational",   color: "#60a5fa", priority: 1 },
};

const SWITCH_META = {
  Rider:    { color: "#60a5fa", desc: "Logic & Direction" },
  Elephant: { color: "#f472b6", desc: "Emotion & Motivation" },
  Path:     { color: "#4ade80", desc: "Environment Design" },
};

const questions = [
  {
    id: "sponsor", layer: "org", dimension: "sponsorship", layerLabel: "ORG LAYER · KOTTER",
    question: "Is there an executive sponsor who is visibly and actively driving this change?",
    context: "Projects with highly effective sponsors are 3× more likely to meet objectives than those with ineffective ones.",
    options: [
      { value: 1, label: "No active sponsor", desc: "Signed off commercially but no exec is visibly leading it" },
      { value: 2, label: "Nominally present",  desc: "Named but rarely visible or communicating" },
      { value: 3, label: "Active and vocal",   desc: "Regularly communicating, attending sessions, asking about progress" },
    ],
  },
  {
    id: "urgency", layer: "org", dimension: "urgency", layerLabel: "ORG LAYER · KOTTER",
    question: "Does the organisation have a compelling reason to change now?",
    context: "Without urgency, change competes with everything else — and usually loses.",
    options: [
      { value: 1, label: "No urgency",         desc: "\"We'll get around to it\" — no deadline or consequence" },
      { value: 2, label: "Soft pressure",       desc: "Awareness of the need but no specific event making it urgent" },
      { value: 3, label: "Clear burning platform", desc: "A real business event, risk, or deadline driving action" },
    ],
  },
  {
    id: "coalition", layer: "org", dimension: "coalition", layerLabel: "ORG LAYER · KOTTER",
    question: "Are there internal champions or informal leaders driving adoption from within the team?",
    context: "Change led entirely from outside the customer org is fragile. Internal champions are what make it self-sustaining.",
    options: [
      { value: 1, label: "None",                desc: "Adoption is CSM-driven with no internal advocates" },
      { value: 2, label: "One potential",        desc: "An engaged user exists but hasn't been activated as a change agent" },
      { value: 3, label: "Active coalition",     desc: "Multiple internal advocates are helping drive the change" },
    ],
  },
  {
    id: "awareness", layer: "adkar", dimension: "awareness", layerLabel: "ADKAR LAYER",
    question: "Do key users understand WHY this change matters specifically to them — not just to the business?",
    context: "Organisational arguments create intellectual agreement, not behavioural motivation. Personal relevance is what moves people.",
    options: [
      { value: 1, label: "No personal relevance", desc: "Told to use it but don't see why it matters for their role" },
      { value: 2, label: "General understanding", desc: "Understand the org case but haven't connected it to their work" },
      { value: 3, label: "Personally relevant",   desc: "Can articulate the direct impact on their own outcomes" },
    ],
  },
  {
    id: "desire", layer: "adkar", dimension: "desire", layerLabel: "ADKAR LAYER",
    question: "Are the people who need to change motivated to actually do so?",
    context: "The most misdiagnosed failure. Teams often respond with more training when the real blocker is motivation.",
    options: [
      { value: 1, label: "Active resistance",  desc: "Pushback, workarounds, and reversion to old methods" },
      { value: 2, label: "Passive / neutral",  desc: "No strong resistance but no enthusiasm or urgency either" },
      { value: 3, label: "Motivated",          desc: "Actively engaged and helping others adopt" },
    ],
  },
  {
    id: "knowledge", layer: "adkar", dimension: "knowledge", layerLabel: "ADKAR LAYER",
    question: "Do users know what they need to do differently in their actual day-to-day workflow?",
    context: "Generic training rarely produces role-specific clarity. Test: can each person name the 3 things they do differently today?",
    options: [
      { value: 1, label: "Unclear guidance",    desc: "Training happened but users can't translate it to their role" },
      { value: 2, label: "General awareness",   desc: "Trained but not applied to specific workflows for their role" },
      { value: 3, label: "Clear and role-specific", desc: "Know exactly what to do differently and when" },
    ],
  },
  {
    id: "ability", layer: "adkar", dimension: "ability", layerLabel: "ADKAR LAYER",
    question: "Can users actually execute the new workflow consistently in their real environment?",
    context: "This is the Switch 'Path' problem — the new behaviour may be harder than the old one due to friction, missing integrations, or workflow design.",
    options: [
      { value: 1, label: "Struggling / reverting", desc: "Trying but defaulting to old tools regularly" },
      { value: 2, label: "Inconsistent",           desc: "Can do it sometimes but not reliably or independently" },
      { value: 3, label: "Proficient",             desc: "Executing the new workflow consistently without support" },
    ],
  },
  {
    id: "reinforcement", layer: "adkar", dimension: "reinforcement", layerLabel: "ADKAR LAYER",
    question: "Is the new behaviour being recognised, tracked, and sustained over time?",
    context: "70% of organisations that neglect reinforcement see significant regression within 6 months. Adoption without reinforcement is temporary.",
    options: [
      { value: 1, label: "No visibility",     desc: "No metrics, no celebration, no consequence for reverting" },
      { value: 2, label: "CSM-monitored",     desc: "Tracked by CSM but not embedded in the customer's own processes" },
      { value: 3, label: "Embedded",          desc: "In team KPIs, recognised by leadership, becoming self-sustaining" },
    ],
  },
];

const INTERVENTIONS = {
  awareness: [
    {
      id: "cost-inaction", title: "Cost of Inaction", switchLens: "Rider",
      lift: 1, impact: "high", adkar: "awareness",
      summary: "Quantify what continuing the old behaviour is costing the org right now",
      whyNow: "High-impact, low-lift. AI builds the calculation; you validate and deliver it in one conversation.",
      steps: [
        "Ask: 'What does the old approach still own?' Identify the specific workflow.",
        "With AI: estimate time, error, or risk cost in numbers they'd recognise from their own reporting.",
        "Frame as 'what is this costing you' — not 'here's what our product does'.",
      ],
      ai: "Build the full calculation, draft the framing, pull relevant industry benchmarks to anchor the numbers. Can be done in under 10 minutes.",
      human: "Validate the numbers with the customer — they need to own the math. Your calculation means nothing; theirs is decisive.",
    },
    {
      id: "biz-case", title: "Business Case Reframe", switchLens: "Rider",
      lift: 1, impact: "high", adkar: "awareness",
      summary: "Rebuild the value narrative using the customer's own metrics, not product language",
      whyNow: "AI generates the draft. The CSM's job is to personalise the framing and deliver it in a meeting.",
      steps: [
        "Pull current usage data and identify the gap between current and potential value.",
        "Translate into their commercial language: hours saved, error rate, revenue risk.",
        "Deliver as a one-page value story tailored to the sponsor — not a product deck.",
      ],
      ai: "Pull usage data summary, find industry benchmarks, draft the full value narrative. One of the highest-leverage AI tasks in this playbook.",
      human: "Present it in conversation. Written comms rarely shift awareness — the dialogue does.",
    },
    {
      id: "peer-context", title: "Peer Benchmarking", switchLens: "Rider",
      lift: 1, impact: "medium", adkar: "awareness",
      summary: "Show what peers or direct competitors are achieving with the same capability",
      whyNow: "AI researches and drafts. Moderate impact but quick to deploy and can shift a stuck sponsor.",
      steps: [
        "Identify 2–3 reference customers or benchmarks specific to their sector and role.",
        "Frame as peer context — 'here's what orgs like yours are seeing' — not product proof.",
        "Let the customer draw the conclusion. Social pressure works better when self-generated.",
      ],
      ai: "Research and compile benchmarks, identify relevant reference customers, draft the framing.",
      human: "Choose the right references for this specific customer. Generic benchmarks don't move conviction.",
    },
  ],
  desire: [
    {
      id: "wiifm", title: "WIIFM Mapping", switchLens: "Elephant",
      lift: 1, impact: "high", adkar: "desire",
      summary: "Map 'What's In It For Me' for each key persona and lead every communication with it",
      whyNow: "AI drafts all versions. Low lift, high return — changes the entire tone of your communications at no extra cost.",
      steps: [
        "For each role, identify what they care most about: time, risk, visibility, career, recognition.",
        "Build a one-line WIIFM for each persona.",
        "Lead every communication for that persona with their WIIFM — never with the product value prop.",
      ],
      ai: "Draft WIIFM statements per persona. Use call transcripts to pattern-match what each person actually cares about.",
      human: "Validate with real people in those roles. Generic WIIFM fails. Nuance comes from listening.",
    },
    {
      id: "champion-activate", title: "Champion Activation", switchLens: "Elephant",
      lift: 2, impact: "high", adkar: "desire",
      summary: "Find one motivated person and build them into an internal change advocate",
      whyNow: "Moderate lift but one of the highest leverage moves — a good champion multiplies your reach without adding to your load.",
      steps: [
        "Use product data to identify the most successful user in the team.",
        "Meet 1:1 — understand what works for them and why it matters to them personally.",
        "Give them a role: 'help us help your team' — resources, visibility, and recognition.",
      ],
      ai: "Flag top users from product data, draft the 1:1 outreach, prepare talking points for the activation conversation.",
      human: "The 1:1 conversation and the ongoing champion relationship. Champions are made through trust, not appointment.",
    },
    {
      id: "urgency-create", title: "Urgency Creation", switchLens: "Elephant",
      lift: 1, impact: "high", adkar: "desire",
      summary: "Connect adoption to a near-term business event that creates real consequence",
      whyNow: "AI identifies the event and drafts the framing. The CSM delivers it in the next call. Low lift, high unlock.",
      steps: [
        "Identify an upcoming QBR, audit, board cycle, or strategic initiative in the customer's calendar.",
        "Connect the adoption gap to specific risk at that event in quantifiable terms.",
        "Reframe: 'before [event] we need to be at [Y]' — replace abstract timelines with real ones.",
      ],
      ai: "Research upcoming customer events and business cycles. Draft the urgency framing.",
      human: "The conversation that makes urgency personal and real. Urgency set by an outsider rarely sticks.",
    },
    {
      id: "quick-win", title: "Quick Win Design", switchLens: "Elephant",
      lift: 2, impact: "high", adkar: "desire",
      summary: "Manufacture a visible early success to create momentum and social proof",
      whyNow: "Requires some orchestration but pays back fast — one visible win can shift team-wide motivation.",
      steps: [
        "Find the simplest use case where the product clearly outperforms the old approach.",
        "Get a small group of willing users to run it deliberately and document the output.",
        "Make the win visible to the broader team through the sponsor or champion — not through you.",
      ],
      ai: "Identify highest-impact, lowest-effort use case from product usage patterns. Draft the success story template.",
      human: "Design and orchestrate the win. It needs human intent to feel genuine rather than manufactured.",
    },
    {
      id: "sponsor-coach", title: "Sponsor Coaching", switchLens: "Elephant",
      lift: 2, impact: "foundational", adkar: "desire",
      summary: "Equip the executive sponsor to act as a visible change leader — not just a signatory",
      whyNow: "Foundational — highest-leverage single move in CS when org-layer sponsorship is weak. Moderate lift but the prep is mostly AI.",
      steps: [
        "Brief the sponsor on what active sponsorship looks like in practice: specific behaviours, not sentiment.",
        "Give them 2–3 concrete actions for this week: a team message, attending a session, asking in 1:1s.",
        "Check in on follow-through — most sponsors want to help but don't know what to do.",
      ],
      ai: "Prepare the sponsor briefing, draft the communications they need to send, summarise adoption progress in a format they can use.",
      human: "The sponsor relationship and the coaching conversation. Without trust here, the coaching doesn't land. Entirely irreplaceable.",
    },
  ],
  knowledge: [
    {
      id: "job-aid", title: "Role-Specific Job Aid", switchLens: "Rider",
      lift: 1, impact: "high", adkar: "knowledge",
      summary: "A one-page reference showing exactly what a specific role needs to do differently",
      whyNow: "Highest AI leverage in the playbook. A complete, useful deliverable produced in minutes. Deploy immediately.",
      steps: [
        "Identify the 2–3 workflows that matter most for that role.",
        "Build a 'before / now' guide — old step vs. new step, side by side.",
        "Make it immediately usable — a tool, not a course.",
      ],
      ai: "Draft the entire job aid based on role and workflows. One of the clearest AI wins in this playbook — fast to produce, high immediate value.",
      human: "Validate accuracy with one real user from that role before distributing. One conversation saves multiple correction cycles.",
    },
    {
      id: "faq-build", title: "Objection & FAQ Handler", switchLens: "Rider",
      lift: 1, impact: "high", adkar: "knowledge",
      summary: "Ready-to-use responses to the most common reasons people push back or get stuck",
      whyNow: "AI synthesises from tickets and transcripts at speed. Give it to your champion and it multiplies their effectiveness.",
      steps: [
        "Collect the top 5 objections from CSM conversations and support tickets.",
        "Build honest answers — not marketing copy. Address the real objection, not the easy version.",
        "Give it to champions and managers to use in their own conversations with the team.",
      ],
      ai: "Generate the FAQ from support ticket patterns and call transcripts at scale. Synthesis at speed.",
      human: "Validate that answers are honest and address the real objection — not just deflect it.",
    },
    {
      id: "one-workflow", title: "'One Workflow First' Focus", switchLens: "Path",
      lift: 1, impact: "medium", adkar: "knowledge",
      summary: "Remove overwhelm by aligning the whole team on mastering one workflow before anything else",
      whyNow: "AI identifies the right workflow. The CSM facilitates the agreement — one short conversation.",
      steps: [
        "From product data, identify the single workflow that drives the most downstream value.",
        "Agree with the team: master this before anything else.",
        "Build all support around that workflow until it's genuinely embedded — then move to the next.",
      ],
      ai: "Identify the highest-value workflow from product usage data. Draft the focus rationale and plan.",
      human: "Facilitate the agreement. People need to explicitly commit to the focus — being told doesn't create ownership.",
    },
  ],
  ability: [
    {
      id: "friction-audit", title: "Friction Audit", switchLens: "Path",
      lift: 1, impact: "high", adkar: "ability",
      summary: "Identify what makes the new behaviour harder than the old one — then remove it",
      whyNow: "Lowest-lift Ability intervention. One direct question in your next call, AI synthesises patterns across accounts.",
      steps: [
        "Ask directly: 'What's the one thing that still makes it easier to do it the old way?'",
        "Categorise: product issue, data issue, process issue, or pure habit.",
        "For product/process issues, escalate internally with a clear customer impact case — this is CS advocacy work.",
      ],
      ai: "Analyse support tickets and call notes to identify friction patterns across multiple accounts at scale.",
      human: "The question, the diagnosis, and the advocacy to fix it. Judgment and relationship required throughout.",
    },
    {
      id: "super-user", title: "Super-User Network", switchLens: "Path",
      lift: 2, impact: "high", adkar: "ability",
      summary: "Pair struggling users with confident users from the same role as peer coaches",
      whyNow: "Moderate setup lift but creates self-sustaining peer support that reduces your long-term load on that account.",
      steps: [
        "Use product data to identify 2–3 power users willing to support peers.",
        "Give them a defined role and minimal time commitment — 20–30 min/week.",
        "Set up a simple peer channel and celebrate the network's help publicly through the sponsor.",
      ],
      ai: "Identify best power users from product data, draft the programme brief, monitor network activity.",
      human: "Setting up the relationships and keeping the network alive. Peer trust doesn't form without human intent.",
    },
    {
      id: "live-practice", title: "Live Working Session", switchLens: "Path",
      lift: 3, impact: "high", adkar: "ability",
      summary: "Hands-on guided practice using a real task in the actual work environment",
      whyNow: "Highest lift in the playbook — but uniquely effective when Ability is the genuine blocker and nothing else will shift it.",
      steps: [
        "Book a working session (not a training session) — users bring a real current task.",
        "CSM or champion present to unstick and coach — not to demo or present.",
        "Follow up within 48 hours: what worked, what didn't, what's next.",
      ],
      ai: "Prepare the session agenda, identify the best real tasks to use, generate the follow-up summary and action points.",
      human: "Fully human. In-the-moment problem solving, reading when someone is stuck but not saying so. Cannot be replicated.",
    },
  ],
  reinforcement: [
    {
      id: "regression", title: "Regression Alert Response", switchLens: "Path",
      lift: 1, impact: "high", adkar: "reinforcement",
      summary: "Automate the monitoring — and when a signal fires, diagnose before you intervene",
      whyNow: "AI owns the monitoring entirely. The CSM only steps in when something needs human diagnosis. Lowest lift, high protection.",
      steps: [
        "Set up automated monitoring for key adoption signals and regression triggers.",
        "When a signal fires, diagnose first: Ability (skills), Desire (motivation lost), or Reinforcement failure?",
        "Apply the matching intervention — not the default one, which is almost always 'more training'.",
      ],
      ai: "Fully automate the monitoring, alerting, and initial triage. Clearest AI use case in the playbook.",
      human: "Diagnosing why it's regressing. Data tells you it is; human judgment tells you why.",
    },
    {
      id: "scorecard", title: "Adoption Scorecard", switchLens: "Rider",
      lift: 1, impact: "medium", adkar: "reinforcement",
      summary: "A regular, simple view of adoption progress that keeps the sponsor engaged and accountable",
      whyNow: "AI generates the scorecard and drafts the narrative. CSM's job is the conversation about what the numbers mean.",
      steps: [
        "Agree 2–3 metrics that reflect real behaviour change — not just logins or seats activated.",
        "Deliver a one-page summary fortnightly or monthly.",
        "Format it so the sponsor can use it in their own team conversations without translating it.",
      ],
      ai: "Generate the scorecard from product data. Draft the narrative interpretation. Schedule and send. High-value automation.",
      human: "Interpret the data in business terms and have the conversation about what the numbers mean for next steps.",
    },
    {
      id: "celebrate", title: "Milestone Celebration", switchLens: "Elephant",
      lift: 1, impact: "medium", adkar: "reinforcement",
      summary: "Make progress visible and celebrate it to sustain momentum",
      whyNow: "AI monitors for triggers and drafts the message. The human delivers it through the right internal voice.",
      steps: [
        "Identify a specific, meaningful milestone — first team to hit X, 50% adoption crossed.",
        "Make it visible through the sponsor or manager — not through the CSM.",
        "Keep celebrating at regular milestones. Momentum is a compound effect.",
      ],
      ai: "Monitor for milestone triggers, draft the celebration message, identify who to credit and how to frame it.",
      human: "The sponsor or manager must deliver recognition. Vendor celebration has limited impact — internal leadership recognition is transformative.",
    },
    {
      id: "manager-loop", title: "Manager Accountability Loop", switchLens: "Path",
      lift: 2, impact: "foundational", adkar: "reinforcement",
      summary: "Connect adoption to something managers are already measured on",
      whyNow: "Foundational for long-term sustainability. Moderate lift but once set up, runs itself. Invest early in high-value accounts.",
      steps: [
        "Identify what the manager's team is already measured on that adoption directly affects.",
        "Show the link between adoption and that metric in their language.",
        "Give managers a simple 'how is my team doing' view they can act on independently.",
      ],
      ai: "Build the data connection, generate the manager-facing report format, draft the framing conversation.",
      human: "The conversation with the manager. Requires trust and often a delicate negotiation about accountability.",
    },
  ],
  sponsorship: [
    {
      id: "sponsor-plan", title: "Sponsor Activation Plan", switchLens: "Elephant",
      lift: 2, impact: "foundational", adkar: "sponsorship",
      summary: "Turn a passive signatory into a visible, active change leader",
      whyNow: "Foundational blocker. Without an active sponsor nothing else sticks. AI preps everything; CSM delivers the conversation.",
      steps: [
        "Brief the sponsor with a one-page 'active sponsorship' guide — specific behaviours, not sentiment.",
        "Give them 3 concrete actions they can take this week with zero prep on their part.",
        "Schedule a monthly 15-min sponsor update to keep them connected to progress.",
      ],
      ai: "Prepare the briefing, draft the communications they need to send, produce the progress summary they need.",
      human: "The sponsor relationship. Entirely human. Without trust here, the coaching doesn't land.",
    },
  ],
  coalition: [
    {
      id: "stakeholder-map", title: "Stakeholder Map", switchLens: "Path",
      lift: 1, impact: "foundational", adkar: "coalition",
      summary: "Map who is motivated vs resistant — and who has influence — to direct your energy",
      whyNow: "AI drafts from CRM and call notes. Takes one hour to build. Changes how you spend every subsequent hour on that account.",
      steps: [
        "Map stakeholders on Influence (high/low) × Motivation (positive/resistant).",
        "Mobilise high-influence supporters; plan deliberately around high-influence resistors.",
        "Update at each touchpoint — the map changes as relationships do.",
      ],
      ai: "Pull stakeholder data from CRM, draft initial map from meeting notes and call transcripts.",
      human: "The intelligence gathering and the relationship moves. Entirely human judgment and observation.",
    },
    {
      id: "blocker", title: "Blocker Navigation", switchLens: "Elephant",
      lift: 3, impact: "foundational", adkar: "coalition",
      summary: "Address the person or dynamic that is preventing the coalition from forming",
      whyNow: "Highest lift — politically sensitive and can't be rushed. But if a blocker exists and isn't addressed, nothing else in the playbook will fully work.",
      steps: [
        "Name the blocker explicitly to yourself and your champion — don't pretend it isn't there.",
        "Understand their real objection — it's almost never what they say on the surface.",
        "Find an approach that addresses it or routes momentum around it via other stakeholders.",
      ],
      ai: "Help research background context, draft conversation framing, prepare talking points.",
      human: "Entirely human. The most politically sensitive work in CS. No playbook fully covers this one.",
    },
  ],
  urgency_org: [
    {
      id: "biz-event", title: "Business Event Connection", switchLens: "Elephant",
      lift: 1, impact: "high", adkar: "urgency",
      summary: "Tie the adoption timeline to an upcoming business event that creates real consequence",
      whyNow: "AI finds the event and drafts the framing. Deliver in the next call. One of the most under-used levers in CS.",
      steps: [
        "Research upcoming customer events: board cycles, QBRs, audits, product launches, competitive pressures.",
        "Connect the adoption gap to specific risk at that event.",
        "Reframe in terms of that event — not an abstract deadline from the CSM.",
      ],
      ai: "Research customer's upcoming business cycle and events, draft the urgency framing.",
      human: "The conversation that makes urgency personal. Urgency framed by an outsider rarely sticks.",
    },
  ],
};

function getResults(answers) {
  const adkarOrder = ["awareness", "desire", "knowledge", "ability", "reinforcement"];
  const adkarScores = adkarOrder.map(d => ({ dimension: d, score: answers[d] || 1 }));
  const sorted = [...adkarScores].sort((a, b) => a.score - b.score);
  const primaryFailure = sorted[0].dimension;
  const secondaryFailure = sorted[1].dimension;

  const sponsorScore = answers.sponsor || 1;
  const coalitionScore = answers.coalition || 1;
  const urgencyScore = answers.urgency || 1;

  // Score each intervention: higher = better priority
  // Score = (impact_priority * 10) - (lift * 2) + dimension_boost
  const getDimensionBoost = (iv) => {
    if (iv.adkar === primaryFailure) return 8;
    if (iv.adkar === secondaryFailure) return 4;
    if (iv.adkar === "sponsorship" && sponsorScore < 3) return 6;
    if (iv.adkar === "coalition" && coalitionScore < 3) return 5;
    if (iv.adkar === "urgency" && urgencyScore < 3) return 4;
    return 0;
  };

  const allIvs = Object.values(INTERVENTIONS).flat();
  const scored = allIvs.map(iv => {
    const impactPriority = IMPACT_META[iv.impact]?.priority || 1;
    const boost = getDimensionBoost(iv);
    // Only include if relevant (targets a failing dimension or has high general impact)
    const relevant =
      iv.adkar === primaryFailure ||
      iv.adkar === secondaryFailure ||
      (iv.adkar === "sponsorship" && sponsorScore < 3) ||
      (iv.adkar === "coalition" && coalitionScore < 3) ||
      (iv.adkar === "urgency" && urgencyScore < 3) ||
      boost > 0;
    const score = (impactPriority * 10) - (iv.lift * 2) + boost;
    return { ...iv, priorityScore: score, relevant };
  });

  const priorityList = scored
    .filter(iv => iv.relevant)
    .sort((a, b) => b.priorityScore - a.priorityScore);

  const orgAlerts = [];
  if (sponsorScore < 3) orgAlerts.push({ key: "sponsorship", score: sponsorScore, ...ORG_META.sponsorship });
  if (urgencyScore < 3)  orgAlerts.push({ key: "urgency", score: urgencyScore, ...ORG_META.urgency });
  if (coalitionScore < 3) orgAlerts.push({ key: "coalition", score: coalitionScore, ...ORG_META.coalition });

  return { adkarScores, sorted, primaryFailure, secondaryFailure, orgAlerts, priorityList, allIvs: scored.sort((a,b) => b.priorityScore - a.priorityScore) };
}

// ─── Sub-components ───────────────────────────────────────────────

function ScoreBar({ label, score, color, isPrimary }) {
  const pct = ((score - 1) / 2) * 100;
  const barColor = score === 1 ? "#ef4444" : score === 2 ? "#f59e0b" : "#22c55e";
  return (
    <div style={{ marginBottom: 10 }}>
      <div style={{ display: "flex", justifyContent: "space-between", alignItems: "center", marginBottom: 5 }}>
        <div style={{ display: "flex", alignItems: "center", gap: 7 }}>
          <div style={{ width: 7, height: 7, borderRadius: "50%", background: color }} />
          <span style={{ fontSize: 12, fontWeight: isPrimary ? 700 : 500, color: isPrimary ? COLORS.text : COLORS.textMuted }}>
            {label}
          </span>
          {isPrimary && (
            <span style={{ fontSize: 9, background: "#ef444420", color: "#ef4444", borderRadius: 4, padding: "1px 6px", fontFamily: "monospace", fontWeight: 700 }}>
              PRIMARY
            </span>
          )}
        </div>
        <span style={{ fontSize: 11, color: barColor, fontFamily: "monospace", fontWeight: 700 }}>{score}/3</span>
      </div>
      <div style={{ height: 4, background: COLORS.border, borderRadius: 2 }}>
        <div style={{ height: "100%", width: `${pct || 5}%`, background: barColor, borderRadius: 2, transition: "width 0.5s ease" }} />
      </div>
    </div>
  );
}

function LiftImpactBadges({ lift, impact }) {
  const lm = LIFT_META[lift];
  const im = IMPACT_META[impact];
  return (
    <div style={{ display: "flex", gap: 6, flexWrap: "wrap" }}>
      <span style={{ fontSize: 9, padding: "2px 7px", borderRadius: 4, background: `${lm.color}15`, color: lm.color, fontFamily: "monospace", fontWeight: 700, letterSpacing: "0.03em" }}>
        ↑ {lm.label} Lift
      </span>
      <span style={{ fontSize: 9, padding: "2px 7px", borderRadius: 4, background: `${im.color}15`, color: im.color, fontFamily: "monospace", fontWeight: 700, letterSpacing: "0.03em" }}>
        ◉ {im.label}
      </span>
    </div>
  );
}

function InterventionCard({ intervention, rank }) {
  const [open, setOpen] = useState(false);
  const sw = SWITCH_META[intervention.switchLens] || SWITCH_META.Rider;
  const adkarMeta = ADKAR_META[intervention.adkar] || ORG_META[intervention.adkar] || { color: "#94a3b8", label: intervention.adkar };

  return (
    <div style={{
      background: COLORS.card,
      border: `1px solid ${open ? COLORS.borderHover : COLORS.border}`,
      borderLeft: `3px solid ${adkarMeta.color}`,
      borderRadius: "0 10px 10px 0",
      overflow: "hidden", transition: "border-color 0.2s",
    }}>
      <button
        onClick={() => setOpen(!open)}
        style={{ width: "100%", background: "transparent", border: "none", cursor: "pointer", padding: "14px 16px", textAlign: "left", display: "flex", alignItems: "flex-start", gap: 12 }}
      >
        <div style={{ width: 22, height: 22, borderRadius: 5, background: COLORS.border, display: "flex", alignItems: "center", justifyContent: "center", fontSize: 9, color: COLORS.textMuted, fontFamily: "monospace", flexShrink: 0, marginTop: 2, fontWeight: 700 }}>
          {String(rank).padStart(2, "0")}
        </div>
        <div style={{ flex: 1, minWidth: 0 }}>
          <div style={{ display: "flex", alignItems: "center", gap: 8, marginBottom: 5, flexWrap: "wrap" }}>
            <span style={{ fontSize: 13, fontWeight: 700, color: COLORS.text }}>{intervention.title}</span>
            <span style={{ fontSize: 9, padding: "2px 6px", borderRadius: 4, background: `${sw.color}15`, color: sw.color, fontFamily: "monospace", fontWeight: 700 }}>
              {intervention.switchLens}
            </span>
            <span style={{ fontSize: 9, padding: "2px 6px", borderRadius: 4, background: `${adkarMeta.color}15`, color: adkarMeta.color, fontFamily: "monospace", fontWeight: 700 }}>
              {adkarMeta.label?.toUpperCase()}
            </span>
          </div>
          <LiftImpactBadges lift={intervention.lift} impact={intervention.impact} />
          <div style={{ fontSize: 12, color: COLORS.textMuted, lineHeight: 1.5, marginTop: 6 }}>{intervention.summary}</div>
        </div>
        <div style={{ color: COLORS.textDim, fontSize: 16, flexShrink: 0, marginTop: 4, transform: open ? "rotate(90deg)" : "none", transition: "transform 0.2s" }}>›</div>
      </button>

      {open && (
        <div style={{ borderTop: `1px solid ${COLORS.border}`, padding: "14px 16px 16px", paddingLeft: 50 }}>
          {/* Why now */}
          <div style={{ marginBottom: 14, background: `${adkarMeta.color}08`, border: `1px solid ${adkarMeta.color}20`, borderRadius: 8, padding: "10px 12px" }}>
            <div style={{ fontSize: 10, fontWeight: 700, color: adkarMeta.color, fontFamily: "monospace", letterSpacing: "0.08em", marginBottom: 4 }}>WHY THIS, WHY NOW</div>
            <div style={{ fontSize: 12, color: COLORS.textMuted, lineHeight: 1.6 }}>{intervention.whyNow}</div>
          </div>

          {/* Steps */}
          <div style={{ marginBottom: 14 }}>
            <div style={{ fontSize: 10, fontWeight: 700, color: COLORS.textDim, letterSpacing: "0.1em", textTransform: "uppercase", fontFamily: "monospace", marginBottom: 8 }}>HOW TO RUN IT</div>
            {intervention.steps.map((step, i) => (
              <div key={i} style={{ display: "flex", gap: 9, marginBottom: 7 }}>
                <div style={{ width: 16, height: 16, borderRadius: "50%", background: COLORS.border, display: "flex", alignItems: "center", justifyContent: "center", fontSize: 9, color: COLORS.textDim, flexShrink: 0, marginTop: 2, fontFamily: "monospace" }}>{i + 1}</div>
                <div style={{ fontSize: 12, color: COLORS.textMuted, lineHeight: 1.6 }}>{step}</div>
              </div>
            ))}
          </div>

          {/* AI / Human */}
          <div style={{ display: "grid", gridTemplateColumns: "1fr 1fr", gap: 8 }}>
            <div style={{ background: "#1e3a5f20", border: "1px solid #1e3a5f", borderRadius: 8, padding: "10px 12px" }}>
              <div style={{ fontSize: 10, fontWeight: 700, color: "#60a5fa", marginBottom: 5, fontFamily: "monospace" }}>🤖 AI ASSIST</div>
              <div style={{ fontSize: 11, color: COLORS.textMuted, lineHeight: 1.6 }}>{intervention.ai}</div>
            </div>
            <div style={{ background: "#4c1d9510", border: "1px solid #4c1d95", borderRadius: 8, padding: "10px 12px" }}>
              <div style={{ fontSize: 10, fontWeight: 700, color: "#c084fc", marginBottom: 5, fontFamily: "monospace" }}>👤 HUMAN REQUIRED</div>
              <div style={{ fontSize: 11, color: COLORS.textMuted, lineHeight: 1.6 }}>{intervention.human}</div>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}

// ─── Screens ──────────────────────────────────────────────────────

function IntroScreen({ onStart }) {
  return (
    <div style={{ maxWidth: 660, margin: "0 auto", padding: "48px 24px" }}>
      <div style={{ fontSize: 11, letterSpacing: "0.15em", color: COLORS.textMuted, textTransform: "uppercase", fontFamily: "monospace", marginBottom: 8 }}>CSM TOOLKIT · CHANGE MANAGEMENT</div>
      <h1 style={{ fontSize: 34, fontWeight: 800, color: COLORS.text, margin: "0 0 14px", lineHeight: 1.15, fontFamily: "'Sora', sans-serif" }}>
        Change Diagnostic<br /><span style={{ color: COLORS.awareness }}>& Intervention Playbook</span>
      </h1>
      <p style={{ fontSize: 15, color: COLORS.textMuted, margin: "0 0 36px", lineHeight: 1.7 }}>
        Diagnose exactly where adoption is stalling. Get a prioritised intervention list ordered by <strong style={{ color: COLORS.text }}>impact-to-lift ratio</strong> — so you act on what moves the needle most, given everything else on your plate.
      </p>

      <div style={{ display: "grid", gridTemplateColumns: "1fr 1fr 1fr", gap: 10, marginBottom: 36 }}>
        {[
          { color: COLORS.awareness, label: "ADKAR", desc: "Where is the individual or group stuck?" },
          { color: COLORS.desire, label: "Switch", desc: "Rider, Elephant, or Path intervention?" },
          { color: COLORS.reinforcement, label: "Kotter", desc: "Urgency, coalition, and visible wins" },
        ].map(f => (
          <div key={f.label} style={{ background: COLORS.card, border: `1px solid ${COLORS.border}`, borderRadius: 10, padding: "14px 14px" }}>
            <div style={{ fontSize: 11, fontWeight: 700, letterSpacing: "0.1em", color: f.color, marginBottom: 6, fontFamily: "monospace" }}>{f.label}</div>
            <div style={{ fontSize: 11, color: COLORS.textMuted, lineHeight: 1.5 }}>{f.desc}</div>
          </div>
        ))}
      </div>

      <div style={{ background: COLORS.card, border: `1px solid ${COLORS.border}`, borderRadius: 12, padding: "18px 22px", marginBottom: 8 }}>
        <div style={{ fontSize: 11, fontWeight: 600, color: COLORS.textMuted, marginBottom: 10, textTransform: "uppercase", letterSpacing: "0.08em", fontFamily: "monospace" }}>PRIORITISATION LOGIC</div>
        <div style={{ display: "grid", gridTemplateColumns: "1fr 1fr", gap: 16 }}>
          <div>
            <div style={{ fontSize: 11, fontWeight: 700, color: COLORS.text, marginBottom: 6 }}>Lift</div>
            {Object.entries(LIFT_META).map(([k, v]) => (
              <div key={k} style={{ display: "flex", alignItems: "flex-start", gap: 8, marginBottom: 6 }}>
                <span style={{ fontSize: 9, padding: "2px 0", borderRadius: 4, background: `${v.color}15`, color: v.color, fontFamily: "monospace", fontWeight: 700, flexShrink: 0, width: 62, textAlign: "center", display: "inline-block" }}>{v.label}</span>
                <span style={{ fontSize: 11, color: COLORS.textMuted, lineHeight: 1.4 }}>{v.desc}</span>
              </div>
            ))}
          </div>
          <div>
            <div style={{ fontSize: 11, fontWeight: 700, color: COLORS.text, marginBottom: 6 }}>Impact</div>
            {Object.entries(IMPACT_META).map(([k, v]) => (
              <div key={k} style={{ display: "flex", alignItems: "flex-start", gap: 8, marginBottom: 6 }}>
                <span style={{ fontSize: 9, padding: "2px 0", borderRadius: 4, background: `${v.color}15`, color: v.color, fontFamily: "monospace", fontWeight: 700, flexShrink: 0, width: 84, textAlign: "center", display: "inline-block" }}>{v.label}</span>
                <span style={{ fontSize: 11, color: COLORS.textMuted, lineHeight: 1.4 }}>
                  {k === "high" ? "Directly unblocks the primary failure mode" : k === "medium" ? "Supporting move — meaningful but not the main lever" : "Lower immediate effect but enables everything else"}
                </span>
              </div>
            ))}
          </div>
        </div>
      </div>
      <p style={{ fontSize: 11, color: COLORS.textDim, marginBottom: 32, lineHeight: 1.5 }}>
        Interventions are ranked by impact-to-lift ratio, boosted for your primary failure mode. The playbook adapts to your diagnostic — so you see what to do first given your account context, not a generic list.
      </p>

      <button onClick={onStart} style={{ background: COLORS.awareness, color: "#000", border: "none", borderRadius: 10, padding: "13px 30px", fontSize: 13, fontWeight: 700, cursor: "pointer", letterSpacing: "0.05em", textTransform: "uppercase", fontFamily: "monospace" }}>
        Start Diagnostic →
      </button>
    </div>
  );
}

function DiagnosticScreen({ currentQ, onAnswer, onBack }) {
  const q = questions[currentQ];
  const progress = (currentQ / questions.length) * 100;
  const isOrg = q.layer === "org";
  const accentColor = isOrg ? COLORS.urgency : (ADKAR_META[q.dimension]?.color || COLORS.awareness);
  const dimLabel = isOrg ? ORG_META[q.dimension]?.label : ADKAR_META[q.dimension]?.label;

  return (
    <div style={{ maxWidth: 600, margin: "0 auto", padding: "32px 24px" }}>
      <div style={{ marginBottom: 28 }}>
        <div style={{ display: "flex", justifyContent: "space-between", alignItems: "center", marginBottom: 6 }}>
          <div style={{ fontSize: 10, color: COLORS.textMuted, fontFamily: "monospace", letterSpacing: "0.1em" }}>{q.layerLabel}</div>
          <div style={{ fontSize: 10, color: COLORS.textMuted, fontFamily: "monospace" }}>{currentQ + 1} / {questions.length}</div>
        </div>
        <div style={{ height: 3, background: COLORS.border, borderRadius: 2 }}>
          <div style={{ height: "100%", background: accentColor, borderRadius: 2, width: `${progress}%`, transition: "width 0.3s ease" }} />
        </div>
      </div>

      <div style={{ display: "flex", alignItems: "center", gap: 8, marginBottom: 10 }}>
        <div style={{ width: 8, height: 8, borderRadius: "50%", background: accentColor }} />
        <div style={{ fontSize: 11, fontWeight: 700, color: accentColor, fontFamily: "monospace", letterSpacing: "0.08em", textTransform: "uppercase" }}>{dimLabel}</div>
      </div>

      <h2 style={{ fontSize: 21, fontWeight: 700, color: COLORS.text, margin: "0 0 10px", lineHeight: 1.35, fontFamily: "'Sora', sans-serif" }}>{q.question}</h2>
      <p style={{ fontSize: 12, color: COLORS.textDim, margin: "0 0 24px", lineHeight: 1.6, borderLeft: `2px solid ${COLORS.border}`, paddingLeft: 12 }}>{q.context}</p>

      <div style={{ display: "flex", flexDirection: "column", gap: 8, marginBottom: 28 }}>
        {q.options.map(opt => (
          <button
            key={opt.value}
            onClick={() => onAnswer(q.id, opt.value)}
            style={{ background: COLORS.card, border: `1px solid ${COLORS.border}`, borderRadius: 10, padding: "14px 16px", cursor: "pointer", textAlign: "left", transition: "all 0.15s", display: "flex", alignItems: "flex-start", gap: 12 }}
            onMouseEnter={e => { e.currentTarget.style.borderColor = accentColor; e.currentTarget.style.background = COLORS.cardHover; }}
            onMouseLeave={e => { e.currentTarget.style.borderColor = COLORS.border; e.currentTarget.style.background = COLORS.card; }}
          >
            <div style={{ width: 20, height: 20, borderRadius: "50%", border: `2px solid ${COLORS.border}`, display: "flex", alignItems: "center", justifyContent: "center", fontSize: 9, color: COLORS.textMuted, flexShrink: 0, marginTop: 2, fontFamily: "monospace" }}>{opt.value}</div>
            <div>
              <div style={{ fontSize: 13, fontWeight: 600, color: COLORS.text, marginBottom: 2 }}>{opt.label}</div>
              <div style={{ fontSize: 11, color: COLORS.textMuted, lineHeight: 1.5 }}>{opt.desc}</div>
            </div>
          </button>
        ))}
      </div>

      {currentQ > 0 && (
        <button onClick={onBack} style={{ background: "transparent", border: `1px solid ${COLORS.border}`, borderRadius: 8, padding: "7px 14px", fontSize: 11, color: COLORS.textMuted, cursor: "pointer", fontFamily: "monospace" }}>
          ← Back
        </button>
      )}
    </div>
  );
}

function ResultsScreen({ answers, onReset }) {
  const r = getResults(answers);
  const [tab, setTab] = useState("priority");
  const [liftFilter, setLiftFilter] = useState(null);
  if (!r) return null;

  const primaryMeta = ADKAR_META[r.primaryFailure];
  const displayList = tab === "priority" ? r.priorityList : r.allIvs;
  const filtered = liftFilter ? displayList.filter(iv => iv.lift === liftFilter) : displayList;

  const diagnoses = {
    awareness: "People know about the change but don't feel it's relevant to them. More training won't help — the Rider needs a better argument, and it needs to be personal.",
    desire: "They understand why but aren't motivated. This is an Elephant problem. Logic and training won't fix it. Focus on motivation, quick wins, and identity.",
    knowledge: "Motivation is there but the path isn't clear. People need role-specific, workflow-level guidance — not another generic training session.",
    ability: "They know what to do but can't do it consistently. This is a Path problem — friction, environment, and practice. Not more information.",
    reinforcement: "Early adoption happened but isn't sustaining. Without consequence and visibility, behaviour reverts. Embed it in their own metrics before it slides.",
  };

  return (
    <div style={{ maxWidth: 720, margin: "0 auto", padding: "28px 24px 64px" }}>
      <div style={{ marginBottom: 24 }}>
        <div style={{ fontSize: 11, color: COLORS.textMuted, fontFamily: "monospace", letterSpacing: "0.1em", marginBottom: 6 }}>DIAGNOSTIC COMPLETE</div>
        <h2 style={{ fontSize: 24, fontWeight: 800, color: COLORS.text, margin: "0 0 6px", fontFamily: "'Sora', sans-serif" }}>Your Change Profile</h2>
        <p style={{ fontSize: 13, color: COLORS.textMuted, margin: 0, lineHeight: 1.6 }}>
          Primary failure: <span style={{ color: primaryMeta.color, fontWeight: 700 }}>{primaryMeta.label}</span>.
          {r.orgAlerts.length > 0 && <> Org blockers: <span style={{ color: COLORS.text }}>{r.orgAlerts.map(a => a.label).join(", ")}</span>.</>}
          {" "}Interventions are ordered by impact-to-lift ratio for your specific profile.
        </p>
      </div>

      {/* Profile grid */}
      <div style={{ display: "grid", gridTemplateColumns: "1fr 1fr", gap: 14, marginBottom: 20 }}>
        <div style={{ background: COLORS.card, border: `1px solid ${COLORS.border}`, borderRadius: 12, padding: "16px 18px" }}>
          <div style={{ fontSize: 10, fontWeight: 700, color: COLORS.textDim, letterSpacing: "0.1em", textTransform: "uppercase", fontFamily: "monospace", marginBottom: 12 }}>ADKAR SCORES</div>
          {r.adkarScores.map(({ dimension, score }) => (
            <ScoreBar key={dimension} label={ADKAR_META[dimension].label} score={score} color={ADKAR_META[dimension].color} isPrimary={dimension === r.primaryFailure} />
          ))}
        </div>
        <div style={{ display: "flex", flexDirection: "column", gap: 12 }}>
          <div style={{ background: COLORS.card, border: `1px solid ${COLORS.border}`, borderRadius: 12, padding: "16px 18px" }}>
            <div style={{ fontSize: 10, fontWeight: 700, color: COLORS.textDim, letterSpacing: "0.1em", textTransform: "uppercase", fontFamily: "monospace", marginBottom: 12 }}>ORG LAYER</div>
            {[["sponsor","sponsorship"],["urgency","urgency"],["coalition","coalition"]].map(([key, meta]) => (
              <ScoreBar key={key} label={ORG_META[meta].label} score={answers[key] || 1} color={ORG_META[meta].color} isPrimary={false} />
            ))}
          </div>
          <div style={{ background: `${primaryMeta.color}0d`, border: `1px solid ${primaryMeta.color}30`, borderRadius: 12, padding: "14px 16px", flex: 1 }}>
            <div style={{ fontSize: 10, fontWeight: 700, color: primaryMeta.color, letterSpacing: "0.1em", textTransform: "uppercase", fontFamily: "monospace", marginBottom: 6 }}>DIAGNOSIS</div>
            <div style={{ fontSize: 12, color: COLORS.textMuted, lineHeight: 1.65 }}>{diagnoses[r.primaryFailure]}</div>
          </div>
        </div>
      </div>

      {/* Tabs + filters */}
      <div style={{ display: "flex", alignItems: "center", justifyContent: "space-between", borderBottom: `1px solid ${COLORS.border}`, marginBottom: 14 }}>
        <div style={{ display: "flex" }}>
          {[{ id: "priority", label: "Priority Actions" }, { id: "full", label: "Full Playbook" }].map(t => (
            <button key={t.id} onClick={() => setTab(t.id)} style={{ background: "transparent", border: "none", cursor: "pointer", padding: "9px 18px", fontSize: 12, fontWeight: 600, color: tab === t.id ? COLORS.awareness : COLORS.textMuted, borderBottom: `2px solid ${tab === t.id ? COLORS.awareness : "transparent"}`, marginBottom: -1 }}>
              {t.label}
            </button>
          ))}
        </div>
        {/* Lift filter */}
        <div style={{ display: "flex", gap: 6, paddingBottom: 8 }}>
          <span style={{ fontSize: 10, color: COLORS.textDim, alignSelf: "center", fontFamily: "monospace" }}>FILTER LIFT:</span>
          {[null, 1, 2, 3].map(v => {
            const active = liftFilter === v;
            const meta = v ? LIFT_META[v] : null;
            return (
              <button key={String(v)} onClick={() => setLiftFilter(v)} style={{ background: active ? (meta ? `${meta.color}20` : COLORS.border) : "transparent", border: `1px solid ${active ? (meta?.color || COLORS.borderHover) : COLORS.border}`, borderRadius: 5, padding: "3px 9px", fontSize: 10, color: active ? (meta?.color || COLORS.text) : COLORS.textDim, cursor: "pointer", fontFamily: "monospace", fontWeight: 600 }}>
                {v ? LIFT_META[v].label : "All"}
              </button>
            );
          })}
        </div>
      </div>

      {/* Legend */}
      <div style={{ display: "flex", gap: 14, marginBottom: 12, flexWrap: "wrap" }}>
        {Object.entries(SWITCH_META).map(([k, v]) => (
          <div key={k} style={{ display: "flex", alignItems: "center", gap: 5 }}>
            <div style={{ width: 5, height: 5, borderRadius: "50%", background: v.color }} />
            <span style={{ fontSize: 10, color: COLORS.textDim, fontFamily: "monospace" }}>{k} = {v.desc}</span>
          </div>
        ))}
      </div>

      {/* Intervention list */}
      <div style={{ display: "flex", flexDirection: "column", gap: 6 }}>
        {filtered.length === 0 && (
          <div style={{ textAlign: "center", padding: "32px", color: COLORS.textMuted, fontSize: 13 }}>No interventions match this filter for your profile.</div>
        )}
        {filtered.map((iv, i) => <InterventionCard key={iv.id} intervention={iv} rank={i + 1} />)}
      </div>

      <button onClick={onReset} style={{ marginTop: 28, background: "transparent", border: `1px solid ${COLORS.border}`, borderRadius: 8, padding: "9px 18px", fontSize: 11, color: COLORS.textMuted, cursor: "pointer", fontFamily: "monospace", letterSpacing: "0.05em" }}>
        ↺ Run a new diagnostic
      </button>
    </div>
  );
}

// ─── Root ─────────────────────────────────────────────────────────

export default function App() {
  const [phase, setPhase] = useState("intro");
  const [answers, setAnswers] = useState({});
  const [currentQ, setCurrentQ] = useState(0);

  const handleAnswer = (questionId, value) => {
    const next = { ...answers, [questionId]: value };
    setAnswers(next);
    if (currentQ < questions.length - 1) setTimeout(() => setCurrentQ(q => q + 1), 200);
    else setTimeout(() => setPhase("results"), 300);
  };

  return (
    <div style={{ minHeight: "100vh", background: COLORS.bg, color: COLORS.text, fontFamily: "'Sora', 'DM Sans', system-ui, sans-serif" }}>
      <style>{`
        @import url('https://fonts.googleapis.com/css2?family=Sora:wght@400;500;600;700;800&display=swap');
        * { box-sizing: border-box; } button:focus { outline: none; }
        ::-webkit-scrollbar { width: 4px; }
        ::-webkit-scrollbar-track { background: #0f1421; }
        ::-webkit-scrollbar-thumb { background: #1e2740; border-radius: 2px; }
      `}</style>
      {phase === "intro"      && <IntroScreen onStart={() => setPhase("diagnostic")} />}
      {phase === "diagnostic" && <DiagnosticScreen currentQ={currentQ} onAnswer={handleAnswer} onBack={() => currentQ > 0 && setCurrentQ(q => q - 1)} />}
      {phase === "results"    && <ResultsScreen answers={answers} onReset={() => { setPhase("intro"); setAnswers({}); setCurrentQ(0); }} />}
    </div>
  );
}
