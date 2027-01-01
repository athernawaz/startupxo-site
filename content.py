# Startupxo site content: one file per page.
# Section types: hero, head, split, phases, steps, line, also, statement, industries_teaser, highlight,
# partners, cards, stat, logos, glance, missionvision, pillars, testimonials, contact,
# products, cases, bullets_split, journey, routines, meaning, ownagent

NAME = "Startupxo"
# The line that stands next to the name wherever a stranger meets it first (Ather, 2026-12-24)
LINE = "AI agents with a named owner"
# Who answers for what. Startupxo signs contracts as a company; the person's name is in the proposal, never on the site.
OWNERS = "Someone in your company owns what the agent decides. Someone at Startupxo answers for how it is built and run."

# Where every "Book a free intro call" button goes. None = fall back to the contact page (LinkedIn).
BOOKING_URL = "https://calendly.com/athe/startupxo-intro-call-30-min"

SERVICES = [
    ("digital-transformation", "AI Agents & Automation"),
    ("data-and-ai", "AI-Ready Data & Governance"),
    ("cloud-computing", "Sovereign Cloud & Security"),
    # not in the main menu: listed under "Also available" on the services page
    ("custom-development", "Custom Software & Products"),
    ("business-application-services", "Business Platforms"),
    ("it-outsourcing-consulting", "Team Extension & Advisory"),
]

TESTI = {}

# Sources behind the figures on the data and cloud pages (checked 22 Dec 2026)
SRC_CLOUD = "https://www.gartner.com/en/newsroom/press-releases/2025-10-20-gartner-identifies-the-top-strategic-technology-trends-for-2026"
SRC_AIACT = "https://digital-strategy.ec.europa.eu/en/policies/regulatory-framework-ai"
SRC_DK_2026 = "https://www.dst.dk/da/Statistik/emner/uddannelse-og-viden/informationssamfundet/it-anvendelse-i-virksomheder"
SRC_DK_2023 = "https://www.dst.dk/da/Statistik/udgivelser/NytHtml?cid=55352"

# Figures shown under the first text on a service page: (text, [(link text, url)])
FACTS = {
    "data-and-ai": [
        ("The EU AI Act's transparency rules have applied since August 2026. Rules for high-risk uses follow from December 2027.", [("European Commission", SRC_AIACT)]),
        ("59% of Danish companies with 10 or more employees now use AI, up from 15% in 2023.", [("Statistics Denmark 2026", SRC_DK_2026), ("2023", SRC_DK_2023)]),
    ],
    "cloud-computing": [
        ("By 2030, more than 75% of European and Middle Eastern enterprises will move virtual workloads to reduce geopolitical risk, up from less than 5% in 2025.", [("Gartner forecast, October 2025", SRC_CLOUD)]),
    ],
}

PAGES = {}

# Short pitch for the managed option, shown near the end of each service page
MANAGED_BAND = {
    "digital-transformation": dict(h="Let us run your agents", p="Managed AI Agents: we monitor, tune and improve your agents every month for a fixed fee."),
    "data-and-ai": dict(h="Let us run your data platform", p="Managed Data & AI Governance: pipelines, data quality and EU AI Act records kept in order for a fixed monthly fee."),
    "cloud-computing": dict(h="Let us run your cloud", p="Managed Cloud & Security: monitoring, patching, backups, NIS2 evidence and FinOps reporting for a fixed monthly fee."),
    "business-application-services": dict(h="Let us look after your platforms", p="Managed platform support: admin, fixes, releases and new AI features for a fixed monthly fee."),
    "_": dict(h="Want us to run it after launch?", p="Everything we build can be handed to our managed service team for a fixed monthly fee."),
}

# The front page stays short (Ather, 2026-12-26): one line per point, about 450 words. Detail belongs on the page behind it.
PAGES["home"] = dict(title=f"{NAME} · {LINE}, for Nordic companies",
    desc="We build and run AI agents for invoices, month-end close and other routine work in Danish and Nordic companies. Every agent has a named owner.",
    sections=[
    dict(t="hero", eyebrow=LINE, place="Copenhagen · Nordics", h="AI agents that do real work.", accent="Your people stay in control.",
         p="We build and run AI agents that take over routine work, such as matching invoices and preparing the month-end close.",
         buttons=[("Book a free intro call", "book", True), ("Take the free AI Readiness Scorecard", "scorecard", False)]),
    dict(t="cases", eyebrow="Routine work", h="Start with the work that keeps coming back", intro="Pick your industry and see who does what."),
    dict(t="split", eyebrow="Our rule", h="No owner, no agent", p=[OWNERS], textlink=("See an agent we run ourselves", "blog"), scene="reviewer", flip=True),
    dict(t="reportteaser", eyebrow="Sample report", h="See what you get before you book",
         p="A complete example of our AI Readiness Assessment, from ranked use cases to a 90-day plan.",
         button=("Read the sample report", "sample-report")),
    dict(t="steps", dark="glow", eyebrow="Three ways to start", h="Start small, prove value, then let us run it", items=[
        ("AI Readiness Assessment", "2 weeks · fixed price", "A ranked list of where AI is worth using."),
        ("AI Agent Pilot", "6 to 8 weeks · fixed price", "One agent, tested on your real work."),
        ("Managed Services", "Fixed monthly fee", "We run, watch and improve your agents."),
    ], button=("See what each step includes", "services", "ways-to-start")),
    dict(t="also", eyebrow="What makes it safe", h="Data you can trust, in cloud you control", items=[
        ("AI-ready data & governance", "Get your data and rules ready for AI and the EU AI Act.", "data-and-ai"),
        ("Sovereign cloud & security", "Secure European cloud, with your costs under control.", "cloud-computing"),
    ]),
    dict(t="line", text="We bring six products: two agents that do the work, and four tools for the person who owns an agent.", button=("See our products", "products")),
])

# One page for everything we build and run (Ather, 2026-12-31). It took over the old /managed-services/ page, which now redirects to #managed-services.
PAGES["services"] = dict(title=f"AI, data and cloud services, built and managed · {NAME}", desc="AI agents, AI-ready data and sovereign cloud for Danish and Nordic companies. We build it, and we can run it as a managed service for a fixed monthly fee.", sections=[
    dict(t="head", eyebrow="Services", h="Services that turn AI into results", p="AI agents, data and cloud. We build it, and when it is live we can run it for you for a fixed monthly fee.", button=("Book a free intro call", "book")),
    # (number, name, line, what we build, what we run, page)
    dict(t="practices", items=[
        ("01", "AI Agents & Automation", "Agents and automation that take over routine work, with people in control.",
         ["Agent discovery and design", "Copilot, Agentforce and custom agents", "Connections to the systems you use"],
         ["Quality, accuracy and cost monitoring", "Tuning and incident handling", "New use cases from a shared backlog"], "digital-transformation"),
        ("02", "AI-Ready Data & Governance", "Trusted data foundations and EU AI Act readiness.",
         ["Modern data platforms", "AI governance and risk", "Analytics and BI"],
         ["Pipeline and data quality monitoring", "EU AI Act records kept current", "Access reviews and GDPR housekeeping"], "data-and-ai"),
        ("03", "Sovereign Cloud & Security", "European, secure and cost-efficient cloud, ready for AI.",
         ["Cloud strategy and migration", "Security and NIS2 readiness", "Cost control (FinOps)"],
         ["Monitoring, alerting and patching", "Backup and restore tests", "NIS2 evidence and a monthly cost review"], "cloud-computing"),
    ]),
    dict(t="offers", dark=True, id="ways-to-start", eyebrow="Three ways to start", h="Start small, prove value, then let us run it",
         intro="Clear scope, fixed price and a named contact from day one. Begin with an assessment, and move to a managed service once the value is proven.",
         free=("Free first step · about 5 minutes", "AI Readiness Scorecard", "Not ready for a call? Answer 10 questions and get your score, your weakest area and three next steps.", "Take the free scorecard", "scorecard"),
         items=[
            ("Step 1", "AI Readiness Assessment", "2 weeks · fixed price",
             "We map your processes, data and risks and hand you a ranked list of AI use cases with expected value.",
             ["Workshops with the people who do the work", "Data, security and EU AI Act check", "Roadmap you can act on, with or without us"], "book"),
            ("Step 2", "AI Agent Pilot", "6 to 8 weeks · fixed price",
             "One agent or automation built on your real data and tools, tested with real users and measured against agreed goals.",
             ["Working agent in production-like use", "Success measures agreed up front", "Go or no-go decision based on results"], "book"),
            ("Step 3", "Managed Services", "Fixed monthly fee",
             "We run, monitor and improve your AI agents, data platform and cloud, so your team can focus on the business.",
             ["One fixed monthly fee per plan", "Monitoring, support and monthly reporting", "Continuous improvement and new use cases"], "managed-services"),
         ]),
    dict(t="split", id="managed-services", eyebrow="Managed Services", h="After launch, we run it for you", scene="watch", flip=True,
         p=["Go-live is where the real work starts. Agents drift, data breaks, cloud bills grow and regulators ask for evidence. We keep it all running, safe and improving.",
            "We can look after systems we built, or systems built by you or another partner. You own your data, code and accounts, always."]),
    dict(t="plans", eyebrow="Plans", h="Three levels of service",
         intro="Every plan has one fixed monthly fee, set after a free review of your systems. No surprise hourly bills.",
         items=[
            ("Run", "Keep it stable", "For systems that work and need to stay that way.",
             ["Monitoring and alerting", "Fixes and support in business hours", "Security and platform updates", "Monthly status report"], False),
            ("Improve", "Keep it getting better", "For teams that want more value every month.",
             ["Everything in Run", "Monthly improvement hours", "Quarterly review with clear KPIs", "Cost and quality tuning", "EU AI Act and NIS2 evidence pack"], True),
            ("Partner", "Grow with AI", "For companies scaling AI across the business.",
             ["Everything in Improve", "Named service lead", "New use cases delivered each quarter", "Roadmap and architecture advice", "Agreed response times for critical issues"], False),
         ]),
    dict(t="faq", h="Questions about the managed service", items=[
        ("What does it cost?", "Each plan has a fixed monthly fee based on the number and size of the systems we look after. We agree the fee after a free review of your systems, so you know the cost before you sign."),
        ("How do we get started?", "Book a free intro call, or email sales@startupxo.dk with a few lines about your systems. After a short review you get a plan, a fixed fee and service levels in writing. Then we document, set up monitoring and agree who does what. You do not have to start with a project."),
        ("Can you take over systems you did not build?", "Yes. We start with a handover check of the documentation, access and current state, and tell you openly if something needs fixing first."),
        ("Who owns the data, code and accounts?", "You do. We work in your accounts and tenants, and everything we build or change belongs to you."),
        ("Can you work alongside our own IT team?", "Yes. We agree clearly who does what, and can cover skills your team does not have in-house."),
        ("Where is our data handled?", "We prefer EU regions and European providers, and we document where your data lives as part of the service."),
    ]),
    dict(t="also", h="Also available", intro="When an AI, data or cloud project needs more, we can help with these too.", items=[
        ("Custom Software & Products", "Web, mobile and AI-powered products built around your users.", "custom-development"),
        ("Business Platforms", "CRM, ERP and collaboration platforms with AI built in.", "business-application-services"),
        ("Team Extension & Advisory", "Experienced people who join your team, and advice when you need it.", "it-outsourcing-consulting"),
    ]),
    dict(t="logos", eyebrow="Platforms we work with", h="Built on platforms you already trust",
         p="We work vendor-neutral and pick the platform that fits your business, your data and your budget.",
         # (name, file in logos/)
         groups=[
             ("Cloud and business platforms", [("Microsoft Azure", "azure"), ("Microsoft 365 Copilot", "copilot"), ("Salesforce", "salesforce"), ("SAP", "sap"), ("AWS", "aws"), ("Google Cloud", "google-cloud")]),
             ("AI platforms and models", [("OpenAI", "openai"), ("Anthropic Claude", "claude"), ("Google Gemini", "gemini"), ("Mistral AI", "mistral"), ("Meta Llama", "meta"), ("Hugging Face", "hugging-face")]),
         ]),
])

# Motion illustration in the page header (see scene() in build2.py)
SVC_SCENES = {"digital-transformation": "reviewer", "data-and-ai": "architect", "cloud-computing": "keeper"}

def svc_page(key, title, intro, s1h, s1p, why_h, why_intro, why, offer_h, offer_intro, offers, stat, j_h, journey, j_close=None, extra=None, desc=None):
    secs = [
        dict(t="head", eyebrow="Service", h=title, p=intro[0], p2=intro[1], scene=SVC_SCENES.get(key)),
        dict(t="split", h=s1h, p=s1p, facts=FACTS.get(key), visual="shape"),
        dict(t="bullets_split", h=why_h, intro=why_intro, bullets=why, button=("Talk to us", "contact")),
    ]
    if extra: secs.append(extra)
    secs += [
        dict(t="cards", dark="glow", h=offer_h, intro=offer_intro, cols=3, items=[(f"{i+1:02d}", t, d, b, None) for i, (t, d, b) in enumerate(offers)]),
        dict(t="journey", h=j_h, items=journey, close=j_close),
        dict(t="managedband", **MANAGED_BAND.get(key, MANAGED_BAND["_"])),
    ]
    PAGES[key] = dict(title=f"{title} · {NAME}", desc=desc or intro[0], sections=secs)

svc_page("digital-transformation", "AI Agents & Automation",
    ["We help you put AI agents to work on real business processes, safely and with measurable results.",
     "Agents that read, decide and act inside your existing systems, with a named person accountable for every outcome."],
    "From AI pilots to agents in production",
    ["Most companies have tried AI. Far fewer have it running in core processes. We redesign the workflow first, then add agents where they clearly beat the old way of working.",
     "Gartner expects many agentic AI projects to be cancelled by 2027. Starting small, measuring value and keeping people in the loop is how you avoid becoming one of them."],
    "Why agents, and why now?", "Done well, agents pay back quickly:",
    [("Faster cycle times", "cases, quotes and reports handled in minutes, not days."),
     ("Freed-up people", "your teams spend time on customers and judgement, not copy-paste."),
     ("Consistent quality", "every case follows the same rules, documented and auditable."),
     ("Scalable service", "handle peaks without hiring for them."),
     ("Control and trust", "humans approve what matters; everything is logged.")],
    "Our AI agents & automation services", "From the first workshop to agents running every day.",
    [("Agent opportunity workshop", "Map your processes and pick the 2-3 use cases with the clearest value.", []),
     ("Agent design & build", "Agents built on Microsoft Copilot Studio, Salesforce Agentforce or custom frameworks.", []),
     ("Integration with your systems", "Agents that work inside your CRM, ERP, email and document tools.", []),
     ("Human-in-the-loop & safety", "Approval steps, guardrails, logging and clear ownership.", []),
     ("Process automation upgrade", "Replace brittle rule-based bots with flexible AI workflows.", []),
     ("Run, monitor & improve", "Quality, cost and usage tracking after go-live.", [])],
    None, "How we work",
    [("Find the value", "Workshops with the people who do the work today."),
     ("Prove it fast", "A working agent on real data in weeks."),
     ("Scale safely", "Governance, training and integration for production."),
     ("Keep improving", "Measure, tune and add the next use case.")],
    desc="Startupxo designs and builds AI agents and intelligent automation for Danish and Nordic companies, with people in control.")

svc_page("data-and-ai", "AI-Ready Data & Governance",
    ["We get your data ready for AI and help you use AI responsibly and in line with the EU AI Act.",
     "Trusted data, clear ownership and documented AI use: the foundation every serious AI initiative needs."],
    "AI is only as good as your data",
    ["Most AI projects stall on data: scattered sources, unclear ownership and quality nobody trusts. We fix the foundation so AI answers are reliable.",
     "At the same time, the EU AI Act brings new duties. We help you know where you stand."],
    "Why it matters now", "A strong data and governance foundation gives you:",
    [("Answers you can trust", "AI and dashboards built on clean, connected data."),
     ("Compliance by design", "EU AI Act and GDPR handled from the start, not bolted on."),
     ("Faster AI delivery", "new use cases reuse the same foundation."),
     ("Clear accountability", "owners for data, models and decisions.")],
    "Our data & governance services", "From strategy to running platforms.",
    [("Data & AI strategy", "Where data and AI create value, and the roadmap to get there.", []),
     ("Modern data platforms", "Microsoft Fabric, Databricks, Snowflake and Azure, set up for AI.", []),
     ("EU AI Act readiness", "AI inventory, risk classification, documentation and transparency.", []),
     ("Data quality & access", "Quality checks, master data and role-based access.", []),
     ("Analytics & BI", "Power BI dashboards and self-service analytics people use.", []),
     ("AI governance operating model", "Policies, roles and review boards that fit your size.", [])],
    None, "Your path to trusted AI",
    [("Assess", "Data, AI use and risk: where are you today?"),
     ("Prioritise", "Fix the data that matters for your top use cases."),
     ("Build", "Platform, pipelines and governance in place."),
     ("Prove", "Documented, compliant AI in production.")],
    j_close="Whether you are just starting or scaling AI across the business, we help you build on solid ground.",
    desc="Startupxo helps companies build AI-ready data platforms and prepare for the EU AI Act with practical AI governance.")

svc_page("cloud-computing", "Sovereign Cloud & Security",
    ["We design, migrate and run secure cloud platforms that keep your data in Europe and your costs under control.",
     "Cloud built for AI workloads, resilience and the growing demand for digital sovereignty."],
    "Cloud you control",
    ["Geopolitics, regulation and rising AI costs are changing how European companies think about cloud.",
     "We help you choose the right mix of global and European providers, with clear data residency, exit plans and strong security."],
    "Why it matters", "The right cloud strategy delivers:",
    [("Data residency", "know where your data lives and who can access it."),
     ("Resilience", "systems that keep running when something fails."),
     ("Security & NIS2", "controls that meet new EU cybersecurity rules."),
     ("Cost control", "transparent cloud and AI spend with FinOps.")],
    "Our cloud & security services", "Full-lifecycle cloud, from first assessment to daily operations.",
    [("Cloud & sovereignty strategy", "Provider choice, data residency and exit planning.", []),
     ("Migration & modernisation", "Move and modernise workloads on Azure, AWS, Google Cloud and EU providers.", []),
     ("Platform engineering & DevOps", "Automated, secure pipelines and infrastructure as code.", []),
     ("Security & NIS2 readiness", "Identity, monitoring, backup and incident response.", []),
     ("AI infrastructure", "Secure environments for AI models and agents.", []),
     ("FinOps", "Visibility, budgets and savings across cloud and AI.", [])],
    None, "Your cloud journey",
    [("Assess", "Workloads, risks and costs today."),
     ("Design", "Target platform with security and sovereignty built in."),
     ("Migrate", "Step by step, with minimal disruption."),
     ("Operate", "Monitoring, security and cost control.")],
    desc="Startupxo delivers secure, sovereign cloud and NIS2-ready security for Danish and Nordic companies.")

svc_page("business-application-services", "Business Platforms",
    ["We implement and improve the platforms your business runs on: Salesforce, Microsoft Dynamics 365, SAP, Oracle and Microsoft 365.",
     "And we add the AI features now built into them, such as Copilot and Agentforce, where they save real time."],
    "Get more from the platforms you already pay for",
    ["Most companies use a fraction of what their CRM and ERP can do. We configure them around your processes and switch on the AI capabilities that matter.",
     "For retail and food & beverage we also deliver order management, point of sale and loyalty solutions."],
    "Connected platforms, connected business", "We connect your applications so data flows and processes run end to end, without manual hand-offs.", [],
    "Our business platform services", "",
    [("CRM", "Salesforce and Dynamics 365 to win and keep customers.", []),
     ("ERP", "SAP, Oracle and Dynamics 365, implemented, upgraded or migrated.", []),
     ("AI in your platforms", "Copilot, Agentforce and embedded AI configured for your teams.", []),
     ("Microsoft 365 & Power Platform", "Collaboration, low-code apps and workflow automation.", []),
     ("Retail & F&B solutions", "Order management, POS and loyalty platforms.", []),
     ("Integration", "APIs and integration platforms that connect everything.", [])],
    None, "How we work",
    [("Understand", "Your processes, pain points and goals."),
     ("Configure", "Platforms set up around how you work."),
     ("Connect", "Integrated with the rest of your landscape."),
     ("Adopt", "Training and support so people use it.")],
    j_close="Let's make your platforms work harder for you.",
    desc="Startupxo implements Salesforce, Dynamics 365, SAP, Oracle and Microsoft 365, with Copilot and Agentforce where they add value.")

svc_page("it-outsourcing-consulting", "Team Extension & Advisory",
    ["Experienced AI, data, cloud and software specialists who join your team when you need them.",
     "Plus senior advice on technology strategy, architecture and transformation."],
    "The right people, when you need them",
    ["Hiring specialists in Denmark takes time. We give you access to experienced people quickly, from a single expert to a complete delivery team.",
     "Our delivery combines a Copenhagen-based team with trusted nearshore and offshore partners, so you get the right mix of proximity and cost."],
    "What we cover", "Common roles we provide:",
    [("AI & data engineers", ""), ("Cloud & DevOps engineers", ""), ("Full-stack developers", ""),
     ("Product & project managers", ""), ("Architects & advisors", "")],
    "Our team extension & advisory services", "",
    [("Specialist team extension", "Skilled professionals who join your team for as long as you need.", []),
     ("Dedicated delivery teams", "Complete teams that own a product or project end to end.", []),
     ("Technology advisory", "Independent advice on strategy, architecture and vendor choice.", [])],
    None, "Why companies choose us",
    [("Fast start", "The right people in place in weeks, not months."),
     ("Flexible scale", "Grow or shrink the team as your needs change."),
     ("Local contact", "A Copenhagen-based partner who knows your market."),
     ("Quality focus", "Experienced, carefully selected specialists.")],
    extra=dict(t="bullets_split", h="The benefits", intro="", bullets=[
        ("Scalability", "grow or shrink capacity quickly."), ("Access to expertise", "specialists without long hiring cycles."),
        ("Cost efficiency", "pay for the skills you need, when you need them."), ("Focus", "free your own people for strategic work.")], button=None),
    desc="Startupxo provides AI, data, cloud and software specialists and technology advisory to Danish and Nordic companies.")

svc_page("custom-development", "Custom Software & Products",
    ["We design and build web, mobile and AI-powered products around your users.",
     "From discovery and UX to launch and continuous improvement, with modern stacks such as TypeScript, Python, .NET and Java."],
    "Products people actually want to use",
    ["Off-the-shelf software rarely fits perfectly. We start with your users, test ideas early and build exactly what creates value, with AI features where they help."],
    f"Why {NAME}", "What sets us apart:",
    [("Product mindset", "we focus on outcomes, not just features."),
     ("User-centred design", "research and testing with real users from the start."),
     ("AI built in", "LLM features, search and assistants where they add value."),
     ("Modern engineering", "cloud-native, secure and well tested."),
     ("Fast delivery", "short cycles and working software every few weeks.")],
    "Our custom software offerings", "Everything you need to turn an idea into a working product.",
    [("Product discovery & UX", "", ["User research and prototypes", "Design systems and accessible UI", "Usability testing"]),
     ("Web & mobile apps", "", ["Modern web applications", "iOS and Android apps", "Customer and employee portals"]),
     ("AI-powered features", "", ["Assistants and smart search", "Document understanding", "Personalisation"]),
     ("APIs & integrations", "", ["Secure, scalable APIs", "Integration with Salesforce, SAP and Microsoft", "Modernisation of existing applications"])],
    None, "Your product journey",
    [("Discover", "Workshops, user research and a clear plan."),
     ("Build", "Design, develop and test in short cycles."),
     ("Launch & grow", "Release, measure and improve continuously.")],
    desc="Startupxo designs and builds web, mobile and AI-powered products for Nordic companies.")

# One example case per industry, all six on the front page, and one each on the data and cloud pages (Ather, 2026-12-29). They are examples of what we could build, not client work: keep the label, no figures, no company names.
# key: the picture in illustrations/industries.py and the address of the case (/#energy). steps: ("agent" or "owner", text). try_: a page where the reader can test something like it.
INDUSTRY_CASES = [
    dict(key="finance", name="Finance & Insurance", task="Getting a claim ready to decide",
         today="A claim arrives as photos, receipts and long emails. A claims handler has to read it all before the real work can start.",
         steps=[("agent", "Sorts the papers and finds the terms that apply"), ("agent", "Lists what is missing and drafts the question to the customer"),
                ("owner", "Decides what is covered and what to pay"), ("agent", "Drafts the letter and files the case")],
         owner="Head of claims", never="Turn down a claim", more=["Checks on new customers", "Month-end close"]),
    dict(key="energy", name="Energy", task="Planning repairs from inspection reports",
         today="Notes and photos come in from every site. A planner reads them one by one to find out what is urgent.",
         steps=[("agent", "Reads the reports and groups them by fault"), ("agent", "Checks earlier repairs and spare parts"),
                ("owner", "Decides what to repair first"), ("agent", "Drafts the work orders and updates the plan")],
         owner="Maintenance manager", never="Switch equipment on or off", more=["Project invoices", "Answers from technical manuals"]),
    dict(key="logistics", name="Logistics", task="Handling a delayed shipment",
         today="The delay arrives in an email from the carrier. Someone looks up the orders and starts calling round.",
         steps=[("agent", "Reads the message and finds the orders it affects"), ("agent", "Lists the options, with time and cost for each"),
                ("owner", "Chooses a new route or a new date"), ("agent", "Updates the order and tells the customer")],
         owner="Operations manager", never="Book extra freight", more=["Freight documents", "Checks of freight invoices"]),
    dict(key="manufacturing", name="Manufacturing", task="Turning an email into an order",
         today="Customers order in their own words. Someone finds the item numbers and types it all into the ERP system.",
         steps=[("agent", "Reads the email and finds the items"), ("agent", "Checks price, stock and delivery date"),
                ("owner", "Picks the right item when two fit, and approves"), ("agent", "Enters the order and sends the confirmation")],
         owner="Customer service manager", never="Change a price", more=["Quotes", "Supplier invoices"], try_=("See how an order is followed", "xo-control")),
    dict(key="life-science", name="Life Science", task="Preparing a deviation report",
         today="Something in production did not go to plan. The facts are spread over logs, forms and emails, and quality has to piece them together.",
         steps=[("agent", "Collects the facts and puts them in order of time"), ("agent", "Finds similar cases and the procedures that apply"),
                ("owner", "Decides the cause and what must change"), ("agent", "Fills in the report and shows the source of each fact")],
         owner="Head of quality", never="Close a case", more=["Updates of procedures", "Preparation for audits"]),
    dict(key="nis2", name="NIS2 Suppliers", task="Answering a security questionnaire",
         today="A large customer asks how you protect their data. Someone searches through policies and old answers to find out.",
         steps=[("agent", "Finds the right words in your own documents"), ("agent", "Drafts each answer and marks those without proof"),
                ("owner", "Approves the answers and decides what to do about the gaps"), ("agent", "Fills in the customer's file")],
         owner="Head of IT security", never="Send an answer nobody has approved", more=["Reviews of your own suppliers", "Records of incidents"], try_=("See how XO Proof does it", "xo-proof")),
]
# The cases also show where they fit best: the routine work table on the AI agents page, one case each on the data and cloud pages
PAGES["digital-transformation"]["sections"].insert(2, dict(t="routines", eyebrow="Routine work", h="What the agent does, and what its owner decides", items=[
        ("Supplier invoices", "Matches each invoice to the order and the delivery.", "Finance decides on mismatches and approves the payment.", "finance-reporting"),
        ("Month-end close", "Prepares the close and drafts the report.", "Finance checks the draft and signs.", "finance-reporting"),
        ("Order handling", "Follows each order and spots delays.", "Operations chooses what happens next.", "xo-control"),
        ("Questions about your rules", "Answers from your own documents and shows the source.", "Your team decides how to use the answer.", "xo-ask"),
    ], textlink=("See an example from your industry", "home", "industry-cases")))
PAGES["data-and-ai"]["sections"].insert(2, dict(t="cases", only="life-science"))
PAGES["cloud-computing"]["sections"].insert(2, dict(t="cases", only="nis2"))

PAGES["software-and-systems"] = dict(title=f"Platforms we work with · {NAME}", desc="The platforms Startupxo works with: Microsoft, Salesforce, SAP, ServiceNow, Databricks, AWS and Google Cloud.", sections=[
    dict(t="head", eyebrow="Platforms", h="Platforms we work with", p="We are vendor-neutral and choose the platform that fits your business, your data and your budget."),
    dict(t="split", h="The right platform for each job",
         p=["From AI agents and data platforms to CRM, ERP and cloud, we know the platforms that power modern Nordic companies.",
            "We integrate them so data and processes flow end to end."], visual="shape"),
    dict(t="products", dark="glow", items=[
        ("Microsoft Copilot & Copilot Studio", "AI assistants and agents", "Copilot in Microsoft 365 and custom agents built in Copilot Studio."),
        ("Microsoft Azure & Fabric", "Cloud, data and AI", "Secure cloud infrastructure, Azure AI services and Microsoft Fabric for analytics."),
        ("Salesforce & Agentforce", "Customer platform with AI agents", "Sales, service and marketing on one platform, with Agentforce agents."),
        ("Microsoft Dynamics 365 & Power Platform", "Business apps and low-code", "Unified CRM and ERP, Power Apps, Power Automate and Power BI."),
        ("SAP", "Intelligent enterprise", "SAP S/4HANA integration, data and process optimisation."),
        ("ServiceNow", "Workflows and service management", "IT and business workflows with built-in AI."),
        ("Databricks & Snowflake", "Modern data platforms", "Lakehouse and cloud data platforms ready for AI."),
        ("AWS & Google Cloud", "Cloud and AI services", "Infrastructure and AI services when they are the best fit."),
    ]),
])

PAGES["about-us"] = dict(title=f"About us: AI consultancy in Copenhagen · {NAME}", desc="Startupxo is a Copenhagen-based technology and consulting firm helping companies become AI-native.", sections=[
    dict(t="head", eyebrow="About us", h="A Copenhagen technology and consulting firm, built around people", social=True,
         p="We help companies become AI-native: practical, responsible and focused on the people who use the technology every day."),
    dict(t="split", h="Rooted in Copenhagen's tech community",
         p=["Startupxo has been part of Copenhagen's startup scene since 2015, at its events, in its communities and in its conversations, from UX Camp to Global Talent Summit.",
            "Together with trusted delivery partners, we provide full-cycle support: strategy, design, build, run and continuous improvement."], visual="shape"),
    dict(t="meaning", eyebrow="Our name", h="X is any work. O is its owner.",
         p=["In our logo, one arm of the X is a ring. The X is the work an agent takes over. The ring is the person who owns it.",
            f"{OWNERS} You get that person's name in the proposal. If nobody in your company can own the agent, we do not build it."]),
    dict(t="ecosystem", dark="glow", eyebrow="In the room", h="Where you will find us",
         p="We learn from the community and give back to it. Read what we took away from the events we joined."),
    dict(t="split", eyebrow="Our commitment", h="Long-term partners, not one-off projects",
         p=["We build lasting relationships. We work proactively, share what we know and measure ourselves on your results.",
            "We are honest about what AI can and cannot do, and we design every solution around the people who will use it."],
         button=("Work with us", "contact"), scene="workshop", flip=True),
    dict(t="missionvision", h="Mission and vision",
         mission="To help companies put AI to work in ways that are useful, responsible and built around people.",
         vision="A Nordic business landscape where every company, not just the largest, benefits from AI."),
    dict(t="pillars", h="What we stand for", items=[
        ("People first", "Technology should make work better for the people who do it."),
        ("Responsible AI", "Transparent, secure and compliant by design."),
        ("Product mindset", "We measure success in outcomes, not hours.")],
         aside=("We also make small games, just for fun.", "Play one of our games", "games")),
    dict(t="partners", eyebrow="Partners", h="Partners who extend what we offer",
         p="Our partners help us deliver more for our clients, from digital marketing to Nordic and international collaboration.",
         partners=[
             ("DigitalNordic", "web and digital marketing", "DigitalNordic designs and builds modern websites and runs results-driven digital marketing.", "https://www.digitalnordic.dk/"),
             ("NordPak Foundation", "Nordic and Pakistani collaboration", "NordPak connects people and institutions in the Nordics and Pakistan across tech, business and culture.", "https://nordpak.org/"),
         ]),
])

# Games: one folder per game in games/ (index.html, cover.webp, cover.jpg). Add a game here and it gets a card on /games/ and an address at /games/<folder>/.
# A game with its own website has url= instead: its folder holds only cover.webp, and the card links to that website.
GAMES = [
    dict(key="bandarkilla", name="Bandar Killa", alt="Children in a sunlit old-city alley run around a wooden pole. One is tied to it with a rope, and another carries off a pair of golden shoes.",
         p="A street game from South Asia. One child is tied to the pole and guards a pile of shoes. The others try to steal them. If you are tagged, it is your turn on the rope.",
         facts=["A journey with nine stages, from a farm house to the big mela", "Make a room and play with up to seven friends", "Phone, computer or PlayStation 5 controller, nothing to install"]),
    dict(key="squishymaker", name="Squishy Maker", url="https://squishymaker.dk/", alt="Three squishies on a shop counter: a blue bear with a heart, a winking pink cat with a star and a pink bun with a heart.",
         p="Run a small squishy shop. Each customer has a wish card. Pick the shape, colour, face, topping and sound, then squish it before you hand it over.",
         facts=["New shapes, colours and sounds to unlock", "Play without logging in", "Opens on its own website, squishymaker.dk"]),
    dict(key="garamjalebi", name="Garam Jalebi", alt="A rider in a red helmet on a red motorbike passes a donkey cart on a country road at sunset, with yellow mustard fields and palm trees behind.",
         p="A motorbike ride through Punjab. You have twelve hot jalebi on the back and they are getting cold. Steer past trucks, goats and potholes, and bring home as many as you can.",
         facts=["Two tracks: jalebi through the villages, or naan paye and harissa through Lahore", "Nine ways to ride, from a motorbike to a tanga, a rickshaw or a donkey cart", "A new order every day, a race against your own best ride, and a link to challenge a friend", "Phone, computer or PlayStation 5 controller, nothing to install"]),
    dict(key="pithugaram", name="Pithu Garam", alt="Children in a sunlit alley watch flat stones fly out of a chalk circle after a green tape ball has hit the tower.",
         p="The street game with seven stones. Knock down the tower with a tape ball, then stack it again while the other team throws at your legs. Draw three rings around it and shout before time runs out.",
         facts=["Four against four, and you play both sides", "Four house rules you can switch on or off", "Phone, computer or PlayStation 5 controller, nothing to install"]),
    dict(key="chorsipahi", name="Chor Sipahi", alt="A cartoon thief runs over a red railway bridge with a crate of mangoes on the shoulder. A policeman with a stick runs behind, next to a green train.",
         p="You have taken a crate of mangoes, and the sipahi has seen you. Run along the railway through Lahore. Change tracks, jump, duck and run over the train roofs, and don't look back.",
         facts=["From Lahore Junction through the old city and over the Ravi to Shahdara Bagh", "Collect rupees for a kite, a goat, a pot of biryani or the cricket cup", "Send a friend a link to the same tracks", "Phone, computer or PlayStation 5 controller, nothing to install"]),
]
PAGES["games"] = dict(title=f"Games · {NAME}", desc="Small games from Startupxo that you can play in your browser, on a phone or a computer. Play Bandar Killa, a street game from South Asia, run a shop in Squishy Maker, ride through Punjab in Garam Jalebi, rebuild the tower in Pithu Garam, or run from the sipahi in Chor Sipahi.", sections=[
    dict(t="games", h="Pick a game. Press play.", p="We make these for fun. They are free, they run in your browser, and you do not need an account."),
])

PAGES["privacy"] = dict(title=f"Privacy & cookies · {NAME}", desc="How Startupxo handles personal data and cookies on startupxo.dk.", sections=[
    dict(t="privacy"),
])

# Press page. No named person here (Ather, 2026-12-22): the spokesperson is given to reporters by email. No client claims.
PAGES["press"] = dict(title=f"Press: facts, logos and contact · {NAME}", desc="For journalists: who Startupxo is, what we can comment on, logos to download and how to reach us.", sections=[
    dict(t="head", eyebrow="Press", h="For journalists", p="Facts about Startupxo, topics we can comment on, and logos you can use."),
    dict(t="press"),
    dict(t="cards", h="What we can comment on", intro="Building and running AI agents is our business, so we have a commercial interest in these topics.", items=[
        ("01", "Who owns an AI agent", "Why each agent needs one named person who decides what it may do, and when to stop it.", None, None),
        ("02", "AI in routine work", "What agents can take over in finance and operations, and what a person should still decide.", None, None),
        ("03", "Getting ready for the AI Act", "What companies can put in order now: a list of their agents, an owner for each, and written limits.", None, None),
    ]),
    dict(t="line", text="Our sample report and product examples show a case company. They are examples and not customer work.", button=("Read the sample report", "sample-report")),
])

PAGES["contact"] = dict(title=f"Contact us: book an AI intro call · {NAME}", desc="Talk to Startupxo about AI agents, AI-ready data or sovereign cloud. Book a free 30-minute intro call, email info@startupxo.dk or message us on LinkedIn.", footer_cta=True, sections=[
    dict(t="contact"),
])

# AI Readiness Scorecard: 10 questions, 4 options each scored 0-3 (max 30)
SCORECARD = dict(
    areas={
        "use": ("Use cases and value", "Pick two or three processes where AI saves real hours, agree how you will measure it, and give each one a named business owner. Start where the data already exists."),
        "data": ("Data", "Map where the data for your top use cases lives, who owns it and how good it is. Fix access and quality for those sources first rather than cleaning everything."),
        "sec": ("Security and cloud", "Decide which AI tools staff may use and with what data, keep sensitive data in EU regions, and put AI and cloud spend on a monthly review."),
        "gov": ("EU AI Act and NIS2", "Keep a simple inventory of every AI system you use or build, with its purpose, owner and risk level, and check whether NIS2 applies to you or your customers."),
    },
    questions=[
        ("use", "How is AI used in your company today?", ["We don't really use it yet", "Some people use chat tools on their own", "We have run one or more pilots", "AI is part of daily work in at least one process"]),
        ("use", "Do you have a ranked list of AI use cases with expected value?", ["No", "We have ideas but no ranking", "A list, but value is not estimated", "Yes, ranked by value and effort"]),
        ("use", "How do you measure whether an AI project worked?", ["We don't measure it", "By how people feel about it", "Some numbers, set after the fact", "Clear goals agreed before we start"]),
        ("data", "Can you get the data your best use case needs without a project to find it?", ["No, we don't know where it is", "Partly, it is spread across systems", "Mostly, with some manual work", "Yes, it is connected and documented"]),
        ("data", "How much do people trust the numbers in your reports?", ["Not much, we argue about them", "Depends on the report", "Mostly, with known gaps", "Fully, there is one version of the truth"]),
        ("data", "Does each important data source have a named owner?", ["No", "A few do", "Most do", "Yes, with clear rules for access and quality"]),
        ("sec", "Do you have rules for which AI tools staff may use, and with what data?", ["No rules", "Informal advice", "Written rules, not enforced", "Written rules, approved tools and training"]),
        ("sec", "Where do your AI and cloud workloads run, and do you know what they cost?", ["We don't know", "Mostly outside the EU, cost unclear", "In the EU, cost reviewed now and then", "In the EU or on our own terms, cost reviewed monthly"]),
        ("gov", "Do you keep a list of the AI systems you use or build, with owner and risk level?", ["No", "We could find out", "Partly", "Yes, and it is kept up to date"]),
        ("gov", "How ready are you for the EU AI Act and NIS2?", ["We haven't looked at it", "We know it matters but haven't started", "We have started mapping what applies", "We know our duties and have a plan"]),
    ],
    levels=[
        (0, "Exploring", "AI is still mostly ideas and individual tools. The quickest win is focus: pick one valuable use case and get the basics right around it.",
         ["Agree two or three use cases with clear business owners", "Write simple rules for which AI tools staff may use", "Find out where the data for those use cases lives"]),
        (11, "Piloting", "You have started, but value is not yet proven or repeatable. The next step is turning pilots into something measured and safe to scale.",
         ["Set success measures before the next pilot starts", "Fix access and quality for the data your pilots need", "Start an inventory of AI systems for the EU AI Act"]),
        (21, "Scaling", "AI is part of how you work. The focus now is running it well: quality, cost and compliance, month after month.",
         ["Monitor accuracy, cost and drift of agents in production", "Review AI and cloud spend monthly", "Keep EU AI Act and NIS2 evidence ready for audits"]),
    ],
)

PAGES["scorecard"] = dict(title=f"Free AI Readiness Scorecard · {NAME}",
    desc="How ready is your company for AI? Answer 10 questions in about 5 minutes and get your score, your weakest area and three next steps. Free, from Startupxo.",
    sections=[
    dict(t="head", scene="workshop", eyebrow="Free AI Readiness Scorecard", h="How ready is your company for AI?",
         p="Answer 10 questions in about 5 minutes. You get your score straight away, then a detailed report with your weakest area and what to do next."),
    dict(t="scorecard"),
])

# Sample AI Readiness Assessment. The company is made up; keep it labelled as an example everywhere.
# Hours saved = volume x minutes per item x share the agent handles, so each row can be checked.
REPORT = dict(
    company="Eksempel Industri A/S", facts="Machine manufacturer · 240 employees · Jutland",
    summary=["Eksempel Industri has tried AI in several teams, but nothing is measured and nobody owns the result. The best first step is an agent that enters customer orders from email and PDF. The volume is high, the rules are clear and the data already exists.",
             "Before the pilot starts, two gaps need closing: written rules for which AI tools staff may use, and a list of the AI systems already in use."],
    level="13 of 30: Piloting",
    scores=[("Use cases and value", 4, 9), ("Data", 5, 9), ("Security and cloud", 3, 6), ("EU AI Act and NIS2", 1, 6)],
    # name, how we estimated it, hours a year, effort, verdict
    cases=[
        ("Order entry from email and PDF", "60 orders a day × 6 minutes × 220 days. The agent handles 70%.", "920", "Medium", "Start here"),
        ("Matching supplier invoices", "900 invoices a month × 5 minutes. The agent handles 60%.", "540", "Medium", "Next"),
        ("Search in service manuals", "25 technicians × 10 minutes a day × 220 days. Search saves 30%.", "275", "Low", "Next"),
        ("First drafts of quotes", "1,500 quotes a year × 40 minutes. The agent saves 40%.", "400", "High", "Later"),
        ("Screening job applications", "Low volume, and a high-risk use under the EU AI Act.", "Not estimated", "High", "Don't do"),
    ],
    checks=[
        ("Order data", "Ready", "Orders and item numbers are in the ERP system, and an API is available."),
        ("Customer data", "Fix first", "About 1 in 10 customers exists twice. Clean the 200 most active customers before the pilot."),
        ("Technical documents", "Fix first", "Manuals sit in three places. Choose one source and one owner."),
        ("Access and hosting", "Ready", "Microsoft 365 and Azure run in EU regions, with multi-factor sign-in for everyone."),
        ("Rules for AI tools", "Missing", "Staff use personal chat accounts with customer data. Approve one tool and write one page of rules."),
    ],
    rules=[
        ("AI inventory", "Missing", "We found six AI tools in use. None had a named owner or a recorded purpose."),
        ("Order entry agent", "Low concern", "It does not look like a high-risk use. Keep a log and let a person approve exceptions."),
        ("AI in recruitment", "Stop", "Sorting job applications is listed as high-risk. Switch the feature off until there is a clear need."),
        ("NIS2", "Likely applies", "Machinery makers of this size are normally covered. Confirm the status and name a responsible manager."),
    ],
    plan=[
        ("Weeks 1 to 2", "Prepare", "Approve one AI tool, write the rules, start the AI inventory and clean the customer list."),
        ("Weeks 3 to 10", "Pilot", "Run the order agent with two people in customer service. They approve every order at first, then only the exceptions."),
        ("Weeks 11 to 13", "Decide", "Compare the result with the goals: 70% of orders handled, fewer than 1% with errors. Then stop, adjust or scale."),
    ],
    decision="Approve the order entry pilot, and name the head of customer service as its owner.",
)

PAGES["sample-report"] = dict(title=f"Sample AI Readiness Assessment report · {NAME}",
    desc="Read a full example of our two-week AI Readiness Assessment: ranked AI use cases, data and security check, EU AI Act and NIS2 status, and a 90-day plan.",
    footer_cta=True, sections=[
    dict(t="head", eyebrow="Sample report", h="AI Readiness Assessment: a complete example",
         p="This is the kind of report you get after our two-week assessment. The company and all its numbers are made up."),
    dict(t="report"),
])

# XO Eval: our own tool for checking AI agents. The app itself is in xo-eval/, and build2.py puts its made-up example at /xo-eval/example/.
# The figures below come from that example (xo-eval/example.js). Keep them the same as in the app, and keep them labelled as made up.
XO_EVAL = dict(
    before=(9, 16), after=(15, 16), agent="Electricity support agent",
    # cases that fail in each version, 1 to 16
    after_failed=[12],
    patterns=[
        ("3", "Customers who need a person are not passed on", "The instructions never say when to hand over."),
        ("2", "Makes up numbers and forecasts", "Nothing tells the agent to stay within the facts."),
        ("1", "Hides that it is an AI", "The instructions do not mention AI."),
        ("1", "Answers in the wrong language", "No language is set, so it falls back to English."),
    ],
)

PAGES["xo-eval"] = dict(title=f"XO Eval: test your AI agent before it goes live · {NAME}",
    desc="XO Eval tests an AI agent on real cases, shows what it gets wrong and lets a named person decide if it goes live. Click through an example check.",
    sections=[
    dict(t="evalhead", eyebrow="XO Eval", h="Can your AI agent go live?",
         p="A demo shows an agent at its best. XO Eval tests it on real cases, shows what it gets wrong, and lets a named person decide."),
    dict(t="motion", loop="eval", eyebrow="In 8 seconds", h="Is the agent good enough?",
         p="Real cases go through the test one by one. The mistakes are lifted out, so nobody can miss them.",
         bullets=[('Test', 'every case is checked against your rules'), ('Find', 'you see exactly what went wrong'), ('Decide', 'a named person chooses go or pause, and signs')]),
    dict(t="journey", h="How a check works", items=[
        ("Collect the cases", "You pick 50 to 100 real questions or tasks, with names and contact details taken out."),
        ("Set the rules", "We agree what a good answer must do, and which mistakes can never be accepted."),
        ("Grade and review", "AI grades every answer against every rule. Your people then review a sample and can overrule any grade."),
        ("Decide", "You see what fails and why, fix it, and test again. A named person signs when the agent is ready.")]),
    dict(t="evalfound", dark="glow", eyebrow="From the example", h="What a check can find",
         p="The example agent answers customers of an electricity company. The company and the answers are made up."),
    dict(t="cards", h="What you get", intro="A clear answer that both your management and your technical team can use.", cols=3, items=[
        ("01", "A result with four conditions", "Ready means that enough answers pass, no critical rule is broken, a person has reviewed the answers, and a named person has signed.", [], None),
        ("02", "A list of what to fix", "Failed answers are grouped by likely cause, with a suggestion for each one.", [], None),
        ("03", "A signed report", "In English or Danish, with every case, grade and decision, so you can show later what was tested.", [], None),
    ]),
    dict(t="faq", h="Questions about XO Eval", items=[
        ("Which agents can you check?", "Any agent that answers in text, whoever built it. We need a file with the messages it received and the answers it gave."),
        ("Do you need our customer data?", "No. We work with anonymised cases only, so names, CPR numbers, addresses and contact details are taken out first."),
        ("Who grades the answers?", "Claude, an AI model from Anthropic, grades each answer against the rules and gives a reason. People review a sample, and their decision always counts over the AI's."),
        ("What happens when the agent changes?", "The same cases can be tested again, so you see what got better and what got worse since the last signed version."),
        ("Does a check make us compliant with the EU AI Act?", "Not on its own. The report documents what was tested and who decided, but it is not legal advice or a certificate."),
        ("Can we use XO Eval ourselves?", "Not yet. We run the check with you. If you would like to run checks on your own, tell us on the intro call."),
    ]),
])
# Shown on the AI agents service page, just before the managed services band
PAGES["digital-transformation"]["sections"].insert(-1, dict(t="evalband", h="Already have an agent?", p="Test it on real cases before it meets your customers. XO Eval shows what it gets wrong, and a named person decides."))

# Our products, in two groups: agents that do the work (XO_WORK), then the tools for the person who owns an agent, in the order a customer meets them. Shown on /products/ and at the end of each product page.
# (page key, name, the question it answers, what it does, status line)
XO_PRODUCTS = [
    ("xo-ask", "XO Ask", "Where does it say that?",
     "Answers from your own documents, with the source next to each one. It looks only where the person who asks may look.", "New: try the example"),
    ("finance-reporting", "Finance & Reporting", "Can we close the month sooner?",
     "An agent matches invoices, prepares the month-end close and drafts the report. Finance decides and signs.", "New: try the example"),
    ("xo-role", "XO Role", "What may the agent do?",
     "A job description for an AI agent. It says what the agent does on its own, when it asks first, and who answers for it.", "New: looking for the first companies"),
    ("xo-eval", "XO Eval", "Is the agent good enough?",
     "A test on real cases before the agent goes live. You see what it gets wrong, and a named person decides.", "Try the example check"),
    ("xo-control", "XO Control", "Is it still doing its job?",
     "One place to see what every agent did, what waits for a person and who decided. You can change a limit or pause an agent at any time.", "New: try the example"),
    ("xo-proof", "XO Proof", "Can you show your customers?",
     "Answers to a customer's security questionnaire, drawn from your own documents, with the proof behind each one.", "Try the example questionnaire"),
]
XO_WORK = ["xo-ask", "finance-reporting"]
# Photos of people at the top of the product pages (static/<key>-people.webp). All of them: Unsplash License, free for commercial use, no credit required.
# Stock photos: never present the people as customers or staff.
XO_PHOTOS = {
    "xo-role": dict(alt="Three colleagues lean over a document and talk it through", credit="Vitaly Gariev",
                    source="https://unsplash.com/photos/three-professionals-discussing-a-document-together-CqKpj9LqvUM"),
    "xo-eval": dict(alt="Four colleagues look at a computer screen while one of them points at it", credit="Vitaly Gariev",
                    source="https://unsplash.com/photos/team-collaborating-around-a-computer-in-an-office-UikYLDQj9_I"),
    "xo-proof": dict(alt="A woman in a grey suit shows a document to a man across the table", credit="Vitaly Gariev",
                     source="https://unsplash.com/photos/woman-in-suit-shows-document-to-man-2AOIg7Qvu8w"),
    "xo-control": dict(alt="A woman leans over a colleague's shoulder and looks at his laptop with him", credit="Vitaly Gariev",
                       source="https://unsplash.com/photos/two-colleagues-collaborating-on-a-computer-screen-0xvyG-lW0oE"),
    "xo-ask": dict(alt="Two colleagues at a desk talk about something on a laptop screen", credit="Vitaly Gariev",
                   source="https://unsplash.com/photos/two-colleagues-collaborating-on-a-laptop-at-a-desk-tp_SwN8pC0A"),
    "finance-reporting": dict(alt="A man in a grey-blue suit reads a document while a colleague stands next to him", credit="Vitaly Gariev",
                              source="https://unsplash.com/photos/two-business-people-reviewing-documents-together-8k5j5z6ZYT4"),
}
def other_products(key):
    return dict(t="also", h="Our other products", intro="Each one works on its own. In all of them, a named person has the last word.",
                items=[(n, d, k) for k, n, q, d, st in XO_PRODUCTS if k != key])

PAGES["products"] = dict(title=f"Products: AI agents, and tools for their owner · {NAME}",
    desc="Two agents that do routine work, and four tools for the person who owns an agent: XO Role, XO Eval, XO Control and XO Proof.",
    sections=[
    dict(t="head", eyebrow="Products", h="Agents that do the work, and tools for their owner",
         p="We bring these when we build and run agents for you. Two agents do the work. Four tools help the owner set the limits, test the agent, watch it and prove it to customers.", button=("Book a free intro call", "book")),
    dict(t="xoproducts"),
    dict(t="journey", h="How we work with you", items=[
        ("Choose one question", "Start with the product that answers what you need to know now. You do not need them all."),
        ("We run it with you", "You bring the task, the agent or the questionnaire. We do the work together with the people who know it."),
        ("A person decides", "AI drafts and grades. A named person in your company approves and signs."),
        ("You keep the result", "You get a document you can use without us: a role sheet, a test report, a log or a filled-in questionnaire.")]),
])

# XO Proof: answers security questionnaires. The app itself is in xo-proof/, and build2.py puts its made-up example at /xo-proof/example/.
# The question, answer and quote below come from that example (xo-proof/example.js, question 10). Keep them the same as in the app.
XO_PROOF = dict(
    q="How quickly will you tell us about an incident that affects us?",
    a="We tell affected customers within 24 hours after we have confirmed an incident.",
    quote="Customers who are affected are told within 24 hours after we have confirmed an incident.",
    source="Incident plan, reviewed 2 June 2026",
)
PAGES["xo-proof"] = dict(title=f"XO Proof: answer security questionnaires with proof · {NAME}",
    desc="XO Proof drafts answers to a customer's security questionnaire from your own documents and shows the exact words behind each one. Try an example.",
    sections=[
    dict(t="proofhead", eyebrow="XO Proof", h="Answer security questionnaires with proof",
         p="Your customer wants to know how you protect their data. XO Proof finds the answers in your own documents, and a person approves each one."),
    dict(t="motion", loop="proof", eyebrow="In 8 seconds", h="Can you show your customers?",
         p="Every answer is tied to the words behind it, in a document you already have.",
         bullets=[('Find', 'the right words in your own documents'), ('Link', 'each answer points to its source'), ('Approve', 'a named person signs before anything is sent')]),
    dict(t="journey", h="How it works", items=[
        ("Collect your documents", "Policies, plans and procedures that show how you work, with passwords, keys and personal data taken out."),
        ("Add the questionnaire", "The Excel file your customer sent, or questions copied from a Word file, a PDF or a portal."),
        ("Get drafts with proof", "AI drafts each answer and points to the words it relies on. A computer check confirms that the words really are in your document."),
        ("Approve and sign", "A person reads and approves the answers one by one. A named person signs, and the file is ready to send.")]),
    dict(t="cards", dark="glow", h="Three honest results", intro="Every answer is marked, so you know where to look before you promise anything to a customer.", cols=3, items=[
        ("01", "Proven", "The words were found in your document, and they support the answer.", [], None),
        ("02", "Check", "There is something in your documents, but it covers only part of the answer. A person takes a closer look.", [], None),
        ("03", "No proof", "Nothing in your documents answers the question. XO Proof says so, and adds it to your list of what to fix.", [], None),
    ]),
    dict(t="cards", h="What you get", intro="One questionnaire answered, and less work with the next one.", cols=3, items=[
        ("01", "Your customer's file, filled in", "If they sent an Excel file, they get the same file back with the approved answers in it.", [], None),
        ("02", "A proof report", "In English or Danish, with every answer, the words behind it and who approved it.", [], None),
        ("03", "A list of what to fix", "What your customer asked for and your documents cannot show yet, sorted by topic.", [], None),
    ]),
    dict(t="faq", h="Questions about XO Proof", items=[
        ("Why do we get these questionnaires?", "Large customers have to know how secure their suppliers are. The EU's NIS2 rules, for example, ask the companies they cover to manage security in their supply chain."),
        ("Who writes the answers?", "Claude, an AI model from Anthropic, writes the drafts from your documents. Nothing goes into your customer's file until a person has approved it."),
        ("What if we do not have a document for something?", "Then the answer is marked as no proof. A person can still answer from their own knowledge, and the report shows that no document stands behind it."),
        ("Is it safe to use our security documents?", "Use only documents you have cleared for this, and take out passwords, keys and personal data first. Claude reads the text when it drafts answers."),
        ("Which files can you use?", "Word, PDF and text files as documents, and Excel or CSV for the questionnaire. Scanned PDFs cannot be read yet."),
        ("Does this make us NIS2 compliant?", "No. XO Proof shows what you can document today and what is missing. It is not a certificate or legal advice."),
        ("Can we use XO Proof ourselves?", "Not yet. We do the questionnaire with you. If you would like to run it on your own, tell us on the intro call."),
    ]),
    other_products("xo-proof"),
])

# XO Role: a method, not an app yet (Ather 2026-12-22: test it on paper first). Say that it is new, and never imply that customers use it.
# The example is made up. Checks: 40 bookings + 6 supplier questions = 46 minutes at 1 minute each; 14 invoices a day = about 16 minutes.
XO_ROLE = dict(agent="Invoice agent", company="Example, case company", steps=[
    ("Match the invoice to the order", "On its own"),
    ("Ask the supplier for missing details", "Asks first"),
    ("Book the invoice", "Asks first"),
    ("Change a supplier's bank details", "Not its job"),
    ("Pay", "Not its job"),
])
PAGES["xo-role"] = dict(title=f"XO Role: a job description for your AI agent · {NAME}",
    desc="XO Role sets what an AI agent may do on its own, when it must ask first and who answers for it, with a trial period and an end date.",
    sections=[
    dict(t="rolehead", eyebrow="XO Role", h="Give your AI agent a job description",
         p="Decide what the agent does on its own, when it asks first, and what is not its job. A named person answers for it and has time to do so."),
    dict(t="motion", loop="role", eyebrow="In 8 seconds", h="What may the agent do?",
         p="The role sheet says what the agent does alone, what needs a yes from a person, and what it never does.",
         bullets=[('On its own', 'routine tasks go straight through'), ('Asks first', 'these steps wait until a person approves'), ('Not its job', 'the agent never does these'), ('Answers for it', 'a named person signs the sheet')]),
    dict(t="cards", h="Four questions for every step", intro="An agent's steps do not carry the same risk, so we look at them one at a time.", cols=2, items=[
        ("01", "Reach", "Who feels a mistake: only you, or a customer, supplier or employee?", [], None),
        ("02", "Repair", "Have you tried putting a mistake right, and how long did it take?", [], None),
        ("03", "Record", "What has this agent shown so far, on real cases?", [], None),
        ("04", "Room", "Does a named person have time to check this every day?", [], None),
    ]),
    dict(t="split_text", dark="glow", eyebrow="From the example", h="Count the checker's time, too",
         p=["A made-up wholesaler gets 40 invoices a day. If a person checks every booking and every question to a supplier, that is 46 checks, or 46 minutes a day. The person has 20.",
            "So the trial starts with 14 invoices a day, which takes about 16 minutes to check. The agent gets more to do when it has shown that it can."]),
    dict(t="journey", h="How it works", items=[
        ("List the steps", "We go through the agent's job with the people who do that work today."),
        ("Sort them", "Each step becomes on its own, asks first, or not its job. Fixed rules make sure the result does not depend on who is in the room."),
        ("Try the limits", "When the agent runs, we try the steps it must not take, and time how long it takes to stop it."),
        ("Sign, with an end date", "A named person signs for a trial period. After that, the role is renewed, changed or ended.")]),
    dict(t="cards", h="What you get", intro="A short set of documents that management, the team and the supplier of the agent can all use.", cols=3, items=[
        ("01", "A role sheet", "One page with the steps, the limits, the named people, their stand-ins and the end date.", [], None),
        ("02", "A setup list", "The exact permissions and limits to switch on, for whoever built the agent.", [], None),
        ("03", "A test log", "Which limits were tried, what happened, and how long the stop took.", [], None),
    ]),
    dict(t="faq", h="Questions about XO Role", items=[
        ("Is XO Role ready to use?", "It is new, and we are looking for the first companies to try it with. It is a working session with us, not an app."),
        ("Do we need to have an agent already?", "No. It is a good first step before you build or buy one. The limits and the stop are tested once the agent runs."),
        ("Can the agent change its own limits?", "No. Only a person can change them. The agent may always stop itself."),
        ("How does it fit with XO Eval?", "XO Role sets the job and the limits. XO Eval then tests whether the agent does that job well enough to go live."),
        ("Does it make us compliant with the EU AI Act?", "Not on its own. It documents who oversees the agent and how, but it is not legal advice or a certificate."),
    ]),
    other_products("xo-role"),
])
PAGES["xo-eval"]["sections"].append(other_products("xo-eval"))

# XO Control, XO Ask and Finance & Reporting (Ather 2026-12-24, from their own prototypes). They are new: say so, and never imply that customers use them.
# The clickable examples are in xo-control/, xo-ask/ and finance-reporting/ (shared look: xo-workspace/). Keep these facts the same as in each app.js.
XO_CONTROL = [("Invoice agent", 571, 37, 4), ("Order agent", 482, 52, 6), ("XO Ask", 611, 22, 15), ("Security answers agent", 31, 11, 0)]  # on its own, asked a person, stopped
XO_ASK = dict(q="When do we need a material certificate?", a="For all goods to offshore and energy customers. It must be in the order folder before the goods leave.", source="Quality rule 14, section 4.1")
FINANCE = [("Fastener supplier", "DKK 14,100", "Matched", "ok"), ("Casting supplier", "DKK 64,200", "Price 4.2% too high", "ask"), ("Seal supplier", "DKK 18,950", "New bank account", "flag")]
PAGES["xo-control"] = dict(title=f"XO Control: see and steer your AI agents · {NAME}",
    desc="XO Control shows what each AI agent did, what waits for a person and who decided. Change a limit or pause an agent at any time. Try an example.",
    sections=[
    dict(t="controlhead", eyebrow="XO Control", h="See what your AI agents do, and step in",
         p="An agent that passed its test can still meet something new. XO Control shows what it did, what waits for a person, and who decided."),
    dict(t="motion", loop="control", eyebrow="In 8 seconds", h="Is it still doing its job?",
         p="The agents work on their own until they reach a limit. Then they stop, and a person decides.",
         bullets=[("See", "what every agent is doing"), ("Decide", "when an agent asks first"), ("Trace", "every step back to a name and a time")]),
    dict(t="cards", h="What you can do", intro="Everything an agent's owner needs, in one place.", cols=2, items=[
        ("01", "Decide what waits", "See what the agent wants to do, why it stopped, and approve it or put it on hold.", [], None),
        ("02", "Change a limit", "Move a step between on its own, asks first and not its job. Work that already waits is checked again.", [], None),
        ("03", "Pause an agent", "Stop one agent with one click. New tasks go to its owner until you start it again.", [], None),
        ("04", "Look back", "The log shows every step, who did it and when. A monthly page sums it up for management.", [], None),
    ]),
    dict(t="orderline", dark="glow", eyebrow="Part of XO Control", h="Follow one order",
         p="The most common question in a busy company is: where is it? Follow one order shows where each order stands, and who has to act. The customer sees an update only after a person has approved it."),
    dict(t="journey", h="How we set it up with you", items=[
        ("Name the owners", "Each agent gets one person who answers for it."),
        ("Agree the limits", "We sort the steps with XO Role, or start from the limits you already have."),
        ("Connect one agent", "We begin with one agent and read its log, before anything else is added."),
        ("Go through it together", "Once a month we look at mistakes, changed limits and time saved.")]),
    dict(t="faq", h="Questions about XO Control", items=[
        ("Is XO Control ready to use?", "It is new, and we are looking for the first companies to try it with. The example shows how it will work. We build the first version around your agent."),
        ("Which agents does it work with?", "That depends on what the agent can tell us about its work, and on where it can be stopped. We check this with you before we start."),
        ("How is it different from XO Eval?", "XO Eval tests an agent before it goes live, and again when something changes. XO Control follows it every day after that."),
        ("What happens to waiting work when we change a limit?", "It is checked against the new limit. A tighter limit can stop it. A looser limit never lets the agent finish it alone, so a person still decides."),
        ("Does it make us compliant with the EU AI Act?", "Not on its own. It gives you a record of who oversees the agent and what they decided, but it is not legal advice or a certificate."),
    ]),
    other_products("xo-control"),
])
PAGES["xo-ask"] = dict(title=f"XO Ask: answers from your own documents, with sources · {NAME}",
    desc="XO Ask answers questions from your own documents and shows the source each time. It respects who may see what, and says so when it does not know.",
    sections=[
    dict(t="askhead", eyebrow="XO Ask", h="Ask your documents, and see where it says so",
         p="Your people ask in plain words. XO Ask answers from the documents and systems they may already use, and shows the exact words behind the answer."),
    dict(t="motion", loop="ask", eyebrow="In 8 seconds", h="Where does it say that?",
         p="Every answer leads back to a page you can open. If a message has to go out, a person sends it.",
         bullets=[("Ask", "in your own words"), ("Check", "the source with one click"), ("Send", "only when a person says yes")]),
    dict(t="cards", dark="glow", h="Three honest answers", intro="A wrong answer that sounds right costs more than no answer.", cols=3, items=[
        ("01", "With source", "The answer, and the page it comes from with the words marked.", [], None),
        ("02", "No source found", "Nothing in the documents answers the question. XO Ask says so and does not guess.", [], None),
        ("03", "Not allowed", "The person who asks has no access to that information, so the answer is not shown.", [], None),
    ]),
    dict(t="cards", h="Good questions to start with", intro="Pick one team and the documents they search every day.", cols=3, items=[
        ("01", "Finance", "Why was this invoice stopped? Which invoices wait for approval?", [], None),
        ("02", "Operations", "Which orders may be late this week? What is missing?", [], None),
        ("03", "Quality", "When do we need a certificate? Which rule says so?", [], None),
    ]),
    dict(t="journey", h="How we set it up with you", items=[
        ("Choose one team", "And the twenty questions they ask most."),
        ("Clean up the sources", "One valid version of each document, with an owner."),
        ("Test with XO Eval", "Real questions, including some it should refuse."),
        ("Start small", "One team uses it, and every answer is in the log.")]),
    dict(t="faq", h="Questions about XO Ask", items=[
        ("Is XO Ask ready to use?", "It is new, and we are looking for the first companies to try it with. The example shows how it will work. We build the first version around your documents."),
        ("How is this different from a normal AI chat?", "A normal chat answers from what the model has learned. XO Ask answers from your documents, shows the page, and says so when it finds nothing."),
        ("Can people see things they should not?", "The rule is that XO Ask may look only where the person who asks may look. We test that before anyone uses it, with questions that must be refused."),
        ("Can it send emails or change data?", "It can write an email. A person reads it and sends it. It does not change anything in your systems."),
        ("Does it work in Danish?", "That is the plan for the first companies, since most of their documents are in Danish. We test it on your own documents first."),
    ]),
    other_products("xo-ask"),
])
PAGES["finance-reporting"] = dict(title=f"Finance & Reporting: an agent prepares, finance signs · {NAME}",
    desc="An AI agent matches invoices, prepares the month-end close and drafts the report. Your finance team decides and signs. Try the clickable example.",
    sections=[
    dict(t="financehead", eyebrow="Finance & Reporting", h="The agent prepares. Finance signs.",
         p="Matching invoices and closing the month takes days of careful, repeated work. An agent can prepare it, so your finance team can spend its time on what does not add up."),
    dict(t="motion", loop="finance", eyebrow="In 8 seconds", h="Can we close the month sooner?",
         p="Order, delivery and invoice must agree. When they do, the agent books the invoice. When they do not, it stops.",
         bullets=[("On its own", "invoices that match the order"), ("Asks first", "a price or quantity that is off"), ("Not its job", "a new bank account, or paying")]),
    dict(t="cards", h="Four jobs, one owner", intro="Start with one of them. We suggest the invoices.", cols=2, items=[
        ("01", "Match invoices", "The agent compares invoice, order and delivery, and shows you only the ones that differ.", [], None),
        ("02", "Close the month", "It prepares each closing step with its result. A person signs them one by one.", [], None),
        ("03", "Draft the report", "Numbers next to the budget, with a short explanation and where it comes from.", [], None),
        ("04", "Look ahead at cash", "The next 90 days, and what happens if a large customer pays late.", [], None),
    ]),
    dict(t="split_text", dark="glow", eyebrow="From the example", h="The invoice it must never let through",
         p=["A supplier writes that they have a new bank account. The invoice looks right, the amount is right, and the order exists. This is how invoice fraud often looks.",
            "The agent stops it, and nobody can approve it with a click. A person calls the supplier on a number the company already has."]),
    dict(t="journey", h="How we set it up with you", items=[
        ("Look at last month", "We go through 50 closed invoices with your team and note why the odd ones took time."),
        ("Set the limits", "How far off may a price be? What must always wait for a person?"),
        ("Run side by side", "The agent prepares, your team works as usual, and we compare the two."),
        ("Let it book", "Only the invoices that match, and only when the test is good enough.")]),
    dict(t="faq", h="Questions about Finance & Reporting", items=[
        ("Is it ready to use?", "It is new, and we are looking for the first companies to try it with. The example shows how it will work. We build the first version around your finance system."),
        ("Can the agent pay an invoice?", "No. Paying is not its job. It prepares, and a person releases the payment in your bank as today."),
        ("Which finance systems does it work with?", "We check your system before we start. It needs a way to read orders, deliveries and invoices, and a safe way to book."),
        ("Who is responsible for the numbers?", "Your finance team, as today. The agent shows where each number comes from, and a named person signs."),
        ("Does it replace our accountant?", "No. It takes over preparation, so your accountant and your team can spend their time on judgement."),
    ]),
    other_products("finance-reporting"),
])
