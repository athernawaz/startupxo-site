# Startupxo site content: one file per page.
# Section types: hero, head, split, phases, svcblocks, statement, industries_teaser, highlight,
# partners, cards, stat, logos, workwithus, glance, missionvision, pillars, testimonials, contact,
# products, bullets_split, journey

NAME = "Startupxo"

SERVICES = [
    ("digital-transformation", "AI Agents & Automation"),
    ("data-and-ai", "AI-Ready Data & Governance"),
    ("cloud-computing", "Sovereign Cloud & Security"),
    ("custom-development", "Custom Software & Products"),
    ("business-application-services", "Business Platforms"),
    ("it-outsourcing-consulting", "Team Extension & Advisory"),
]

TESTI = {}

# Sources behind the three trends on the home page (checked 12 Dec 2026)
SRC_AGENTS = "https://digitaltransformationchallenges.com/analysis/digital-transformation-trends/"
SRC_AIACT = "https://www.kaixlabs.com/en/insights/eu-ai-act-2026/"
SRC_DK = "https://danishnews.cphpost.dk/article/ai-use-among-danish-companies-nearly-quadruples-in-three-years"

PAGES = {}

PAGES["home"] = dict(title=f"{NAME} · AI agents, data and cloud for Nordic companies",
    desc="Startupxo helps Danish and Nordic companies put AI agents to work, get their data ready for AI and the EU AI Act, and move to secure, sovereign cloud.",
    sections=[
    dict(t="hero", eyebrow="AI-native transformation from Copenhagen", h="Make AI work in your business, not just in your slides",
         p="We help Danish and Nordic companies move from AI pilots to real results: agents that take over routine work, data you can trust, and secure cloud you control.",
         buttons=[("Book a free intro call", "contact", True), ("See what we do", "services", False)]),
    dict(t="trends", eyebrow="Where companies need help now", h="Three shifts every leadership team is dealing with",
         intro=f"59% of Danish companies with 10 or more employees now use AI, up from 15% in 2023. The hard part is no longer starting. It is making AI safe, useful and part of everyday work.",
         intro_src=SRC_DK,
         items=[
            ("AI agents & automation", "From chatbots to agents that finish real work: handling cases, preparing reports and updating systems, with people in control.",
             "17% of organisations have deployed AI agents, and over 60% expect to within two years.", SRC_AGENTS, "digital-transformation"),
            ("AI-ready data & governance", "Clean, connected data and clear rules, so AI gives answers you can trust and you meet the EU AI Act.",
             "EU AI Act transparency duties apply from August 2026; high-risk rules follow in December 2027.", SRC_AIACT, "data-and-ai"),
            ("Sovereign cloud & security", "Cloud and AI platforms that keep your data in Europe, stay resilient and keep costs under control.",
             "Gartner expects over 75% of European enterprises to move workloads to reduce geopolitical risk by 2030, up from under 5% in 2025.", SRC_AGENTS, "cloud-computing"),
         ]),
    dict(t="svcblocks", items=[
        ("01", "AI agents & automation", "Put AI agents to work on the tasks that slow your teams down",
         "We find the workflows where agents pay off, build them on your existing tools, and keep a named person accountable for every decision.",
         ["Process discovery: where agents create value, and where they don't", "Agents for customer service, finance, HR and operations", "Microsoft Copilot, Salesforce Agentforce and custom agents", "Human-in-the-loop design, monitoring and cost control"], "digital-transformation"),
        ("02", "AI-ready data & governance", "Get your data and rules ready for AI and the EU AI Act",
         "AI is only as good as the data behind it. We connect and clean your data, set up governance and help you document AI use the way regulators expect.",
         ["Data foundations on Microsoft Fabric, Databricks and Snowflake", "AI inventory, risk classification and EU AI Act readiness", "Data quality, access control and GDPR by design", "Dashboards and analytics people actually use"], "data-and-ai"),
        ("03", "Sovereign cloud & security", "Secure, European cloud that grows with you",
         "We design and run cloud platforms with clear data residency, strong security and predictable cost, ready for AI workloads.",
         ["Cloud strategy with EU data residency and exit plans", "Migration and modernisation on Azure, AWS and Google Cloud", "Security, NIS2 readiness and resilience", "FinOps: visibility and control of cloud and AI spend"], "cloud-computing"),
    ]),
    dict(t="phases", intro="Wherever you are on the journey, we start from your situation, not a template.",
         items=[("Explore", ["AI opportunity workshop", "Use-case and value mapping", "Readiness check: data, people, risk"]),
                ("Pilot", ["Working prototype in weeks", "Real users and real data", "Clear success measures"]),
                ("Scale", ["Production-grade agents and data", "Integration with core systems", "Training and change support"]),
                ("Run & improve", ["Monitoring and governance", "Cost and quality tuning", "Ongoing support and new use cases"])]),
    dict(t="statement", text="We are a Copenhagen-based technology and consulting firm that helps companies become AI-native: practical, responsible and built around people.", button=("Meet the team behind Startupxo", "about-us")),
    dict(t="ecosystem", eyebrow="Part of the Nordic ecosystem", h="We show up where Nordic tech happens",
         p="Since 2015 we have been in the room at Copenhagen's startup, design and talent events, learning from founders, designers and the people building Denmark's digital future."),
    dict(t="split", eyebrow="Industries", h="Experience across the industries that move the Nordics",
         p=["We understand the rules, risks and opportunities in regulated and fast-moving sectors, so we can move quickly from day one."],
         bullets=["Banking, financial services & insurance", "Retail & e-commerce", "Logistics, energy & engineering"], visual="shape", flip=True, button=("Explore industries", "industries")),
    dict(t="partners", eyebrow="Partners", h="Partners who extend what we offer",
         p="Our partners help us deliver more for our clients, from digital marketing to Nordic and international collaboration.",
         partners=[
             ("DigitalNordic", "web and digital marketing", "DigitalNordic designs and builds modern websites and runs results-driven digital marketing.", "https://www.digitalnordic.dk/"),
             ("NordPak Foundation", "Nordic and Pakistani collaboration", "NordPak connects people and institutions in the Nordics and Pakistan across tech, business and culture.", "https://nordpak.org/"),
         ]),
])

PAGES["services"] = dict(title=f"Services · {NAME}", desc="AI agents, AI-ready data and governance, sovereign cloud, custom software, business platforms and team extension from Startupxo.", sections=[
    dict(t="head", eyebrow="Services", h="Services that turn AI into results", p="Six practices, one team. We take you from first idea to systems running in production.", button=("Book a free intro call", "contact")),
    dict(t="cards", cols=3, items=[
        ("01", "AI Agents & Automation", "Agents and automation that take over routine work, with people in control.", ["Agent discovery and design", "Copilot, Agentforce and custom agents", "Monitoring and cost control"], "digital-transformation"),
        ("02", "AI-Ready Data & Governance", "Trusted data foundations and EU AI Act readiness.", ["Modern data platforms", "AI governance and risk", "Analytics and BI"], "data-and-ai"),
        ("03", "Sovereign Cloud & Security", "European, secure and cost-efficient cloud, ready for AI.", ["Cloud strategy and migration", "Security and NIS2 readiness", "FinOps"], "cloud-computing"),
        ("04", "Custom Software & Products", "Web, mobile and AI-powered products built around your users.", ["Product discovery and UX", "Web and mobile apps", "APIs and integrations"], "custom-development"),
        ("05", "Business Platforms", "CRM, ERP and collaboration platforms with AI built in.", ["Salesforce and Dynamics 365", "SAP and Oracle", "Microsoft 365 and Power Platform"], "business-application-services"),
        ("06", "Team Extension & Advisory", "Experienced people who join your team, and advice when you need it.", ["AI, data and cloud specialists", "Project and product leadership", "Nearshore and offshore delivery"], "it-outsourcing-consulting"),
    ]),
    dict(t="logos", eyebrow="Platforms we work with", h="Built on platforms you already trust",
         p="We work vendor-neutral and pick the platform that fits your business, your data and your budget.",
         logos=["Microsoft Azure", "Microsoft 365 Copilot", "Salesforce", "SAP", "AWS", "Google Cloud"]),
    dict(t="workwithus"),
])

def svc_page(key, title, intro, s1h, s1p, why_h, why_intro, why, offer_h, offer_intro, offers, stat, j_h, journey, j_close=None, extra=None, desc=None):
    secs = [
        dict(t="head", eyebrow="Service", h=title, p=intro[0], p2=intro[1]),
        dict(t="split", h=s1h, p=s1p, visual="shape"),
        dict(t="bullets_split", h=why_h, intro=why_intro, bullets=why, button=("Talk to us", "contact")),
    ]
    if extra: secs.append(extra)
    secs += [
        dict(t="cards", h=offer_h, intro=offer_intro, cols=3, items=[(f"{i+1:02d}", t, d, b, None) for i, (t, d, b) in enumerate(offers)]),
        dict(t="journey", h=j_h, items=journey, close=j_close),
        dict(t="workwithus"),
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
     "At the same time, the EU AI Act brings new duties. Transparency rules apply from August 2026 and high-risk rules from December 2027. We help you know where you stand."],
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
    ["Geopolitics, regulation and rising AI costs are changing how European companies think about cloud. Gartner expects most European enterprises to rebalance workloads to reduce geopolitical risk by 2030.",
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

PAGES["industries"] = dict(title=f"Industries · {NAME}", desc="Startupxo brings AI, data and cloud expertise to financial services, retail, logistics, energy, healthcare and the public sector.", sections=[
    dict(t="head", eyebrow="Industries", h="Industries", p="Every industry has its own rules, risks and opportunities for AI. We bring that knowledge to every engagement."),
    dict(t="cards", cols=3, items=[
        ("01", "Banking, Financial Services & Insurance", "AI agents for claims and onboarding, fraud detection and compliance-ready data.", [], None),
        ("02", "Retail & E-commerce", "Personalisation, AI-powered customer service and connected commerce platforms.", [], None),
        ("03", "Logistics & Transportation", "Forecasting, route and capacity planning, and automated document flows.", [], None),
        ("04", "Energy & Engineering", "Data platforms for assets and projects, and AI that supports field teams.", [], None),
        ("05", "Healthcare & Life Sciences", "Secure, compliant data and AI that reduces administrative load.", [], None),
        ("06", "Public Sector", "Digital services, responsible AI and secure, sovereign platforms.", [], None),
    ]),
    dict(t="split", eyebrow="Industry expertise", h="Specialised knowledge, practical impact",
         p=["Our team has delivered transformation projects for organisations of every size.",
            "We combine industry knowledge with hands-on AI, data and cloud skills to deliver measurable results."], visual="shape"),
    dict(t="workwithus"),
])

PAGES["software-and-systems"] = dict(title=f"Platforms · {NAME}", desc="The platforms Startupxo works with: Microsoft, Salesforce, SAP, ServiceNow, Databricks, AWS and Google Cloud.", sections=[
    dict(t="head", eyebrow="Platforms", h="Platforms we work with", p="We are vendor-neutral and choose the platform that fits your business, your data and your budget."),
    dict(t="split", h="The right platform for each job",
         p=["From AI agents and data platforms to CRM, ERP and cloud, we know the platforms that power modern Nordic companies.",
            "We integrate them so data and processes flow end to end."], visual="shape"),
    dict(t="products", items=[
        ("Microsoft Copilot & Copilot Studio", "AI assistants and agents", "Copilot in Microsoft 365 and custom agents built in Copilot Studio."),
        ("Microsoft Azure & Fabric", "Cloud, data and AI", "Secure cloud infrastructure, Azure AI services and Microsoft Fabric for analytics."),
        ("Salesforce & Agentforce", "Customer platform with AI agents", "Sales, service and marketing on one platform, with Agentforce agents."),
        ("Microsoft Dynamics 365 & Power Platform", "Business apps and low-code", "Unified CRM and ERP, Power Apps, Power Automate and Power BI."),
        ("SAP", "Intelligent enterprise", "SAP S/4HANA integration, data and process optimisation."),
        ("ServiceNow", "Workflows and service management", "IT and business workflows with built-in AI."),
        ("Databricks & Snowflake", "Modern data platforms", "Lakehouse and cloud data platforms ready for AI."),
        ("AWS & Google Cloud", "Cloud and AI services", "Infrastructure and AI services when they are the best fit."),
    ]),
    dict(t="workwithus"),
])

PAGES["about-us"] = dict(title=f"About · {NAME}", desc="Startupxo is a Copenhagen-based technology and consulting firm helping companies become AI-native.", sections=[
    dict(t="head", eyebrow="About us", h="A Copenhagen technology and consulting firm, built around people", social=True,
         p="We help companies become AI-native: practical, responsible and focused on the people who use the technology every day."),
    dict(t="split", h="Rooted in Copenhagen's tech community",
         p=["Startupxo has been part of Copenhagen's startup scene since 2015, at its events, in its communities and in its conversations, from UX Camp to Global Talent Summit.",
            "Together with trusted delivery partners, we provide full-cycle support: strategy, design, build, run and continuous improvement."], visual="shape"),
    dict(t="ecosystem", eyebrow="In the room", h="Where you will find us",
         p="We learn from the community and give back to it. Read what we took away from the events we joined."),
    dict(t="split", eyebrow="Our commitment", h="Long-term partners, not one-off projects",
         p=["We build lasting relationships. We work proactively, share what we know and measure ourselves on your results.",
            "We are honest about what AI can and cannot do, and we design every solution around the people who will use it."],
         button=("Work with us", "contact"), visual="shape", flip=True),
    dict(t="missionvision", h="Mission and vision",
         mission="To help companies put AI to work in ways that are useful, responsible and built around people.",
         vision="A Nordic business landscape where every company, not just the largest, benefits from AI."),
    dict(t="pillars", h="What we stand for", items=[
        ("People first", "Technology should make work better for the people who do it."),
        ("Responsible AI", "Transparent, secure and compliant by design."),
        ("Product mindset", "We measure success in outcomes, not hours.")]),
])

PAGES["privacy"] = dict(title=f"Privacy & cookies · {NAME}", desc="How Startupxo handles personal data and cookies on startupxo.dk.", sections=[
    dict(t="privacy"),
])

PAGES["contact"] = dict(title=f"Contact · {NAME}", footer_cta=True, sections=[
    dict(t="contact"),
])
