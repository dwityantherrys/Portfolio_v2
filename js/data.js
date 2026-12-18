/* Portfolio content. Replace `image` values with real screenshot paths
   (e.g. "assets/screenshots/cassi-1.png") to swap the placeholders for images. */

const LINKEDIN_URL = "https://www.linkedin.com/in/dwityantherrysbektiutomo";

const PROJECTS = [
  {
    id: "cassi",
    category: "ai",
    number: "01",
    layout: "feature",
    kicker: "01 / AI × BUSINESS SYSTEMS",
    detailKicker: "SELECTED PROJECT / 01",
    title: "CASSI — AI BUSINESS ASSISTANT",
    summary:
      "An enterprise AI chatbot connecting local LLMs, ERP systems and dashboards to make company information easier to access.",
    tags: ["AI", "RAG", "CHATBOT", "BUSINESS INTEGRATION"],
    cta: "EXPLORE PROJECT",
    film: {
      title: "CASSI — showcase film",
      kicker: "01 / CASSI · SHOWCASE FILM",
      meta: "00:59 · DECISION ENGINE, PIPELINE & CONTEXT MEMORY",
      src: "assets/CASSI/cassi-film.mp4",
      poster: "assets/CASSI/cassi-film-poster.jpg",
      endTitle: "That's CASSI — connected to the ERP, grounded in product knowledge.",
    },
    gallery: {
      label: "DASHBOARD / SCREENSHOTS",
      short: "CASSI",
      slides: [
        { name: "Screenshot 1", image: "assets/CASSI/Screenshot 1.png" },
        { name: "Screenshot 2", image: "assets/CASSI/Screenshot 2.png" },
        { name: "Screenshot 3", image: "assets/CASSI/Screenshot 3.png" },
        { name: "Screenshot 4", image: "assets/CASSI/Screenshot 4.jpeg" },
      ],
    },
    detail: {
      context:
        "Business knowledge, product catalogs and customer interactions need a connected, context-aware digital experience.",
      solution:
        "An AI assistant bringing knowledge retrieval, conversational UX and business-system connections together.",
      role: "Development focus: AI chatbot development, business knowledge integration and conversational UX.",
      approach:
        "Conceptual architecture, to be confirmed: Extract catalog information, retrieve relevant business knowledge, augment the response context and connect the conversation to enterprise workflows.",
      architecture: ["CATALOG + OCR", "RAG KNOWLEDGE", "AI RESPONSE", "BUSINESS WORKFLOW"],
      stack: "Local LLMs · AI chatbots · ERP integration · Dashboards",
      features:
        "Product catalog intelligence · Building material knowledge systems · Knowledge management · OCR-based catalog information extraction · AI-assisted customer support · Customer interaction workflows · AI response optimization · Business process integration",
      challenges:
        "Add the actual retrieval-quality, catalog extraction and business integration challenges and the decisions used to address them.",
    },
  },
  {
    id: "bi-reporting",
    category: "data",
    number: "02",
    layout: "half",
    detailKicker: "SELECTED PROJECT / 02",
    title: "BUSINESS INTELLIGENCE & REPORTING SYSTEMS",
    summary:
      "Pentaho ETL pipelines, SSRS sales reports, OLAP analysis and SQL data maintenance, plus Python-based route reporting.",
    tags: ["SQL", "ETL", "OLAP", "REPORTING AUTOMATION"],
    cta: "EXPLORE PROJECT",
    gallery: {
      label: "DASHBOARD / SCREENSHOTS",
      short: "BUSINESS INTELLIGENCE & REPORTING",
      slides: [
        { name: "Screenshot 1", image: "assets/BI REPORT/Screenshot 1.jpeg" },
        { name: "Screenshot 2", image: "assets/BI REPORT/Screenshot2.png" },
      ],
    },
    detail: {
      context:
        "Sales and business-performance information needs to be processed and presented clearly for monitoring, analysis and decision-making.",
      solution:
        "Reporting systems that connect data processing, reporting automation and dashboard visualization.",
      role: "Development focus: Business reporting, data processing, integration and dashboard development.",
      approach:
        "Conceptual architecture, to be confirmed: Process business data, shape it for analysis and expose it through reporting and visualization layers.",
      architecture: ["BUSINESS DATA", "ETL PROCESSING", "SQL / OLAP", "REPORTS + VIEWS"],
      stack: "Pentaho · SQL · SSRS · OLAP · Python · GIS",
      features:
        "Sales reporting · Business performance monitoring · Data processing · ETL · SQL · OLAP · Reporting automation · Dashboard development · Data visualization",
      challenges:
        "Add the actual data-quality, transformation and reporting challenges and the decisions used to address them.",
    },
  },
  {
    id: "po-spk",
    category: "workflow",
    number: "03",
    layout: "half",
    detailKicker: "SELECTED PROJECT / 03",
    title: "PURCHASE ORDER & SPK MANAGEMENT",
    summary: "A Laravel website supporting purchase orders and SPK workflows for internal business operations.",
    tags: ["WORKFLOWS", "DOCUMENTS", "APPROVALS"],
    cta: "EXPLORE PROJECT",
    gallery: {
      label: "DASHBOARD / SCREENSHOTS",
      short: "PURCHASE ORDER & SPK",
      slides: [
        { name: "Screenshot 1", image: "assets/PO SPK/Screenshot 1.png" },
        { name: "Screenshot 2", image: "assets/PO SPK/Screenshoot 2.png" },
        { name: "Screenshot 3", image: "assets/PO SPK/Screenshoot 3.png" },
      ],
    },
    detail: {
      context:
        "Purchase-order and SPK-related operations involve documents, connected data and decisions across a workflow.",
      solution:
        "A digital workflow connecting document management, approval processes and operational information.",
      role: "Development focus: Operational workflow development and business-process support.",
      approach:
        "Conceptual architecture, to be confirmed: Capture operational documents, route decisions through review and approval, then connect status to an operational view.",
      architecture: ["DOCUMENT", "REVIEW", "APPROVAL", "OPERATIONS"],
      stack: "Laravel · Purchase orders · SPK workflows",
      features: "Workflow stages · Document management · Approval processes · Data connections · Operational dashboard",
      challenges:
        "Add the actual approval-rule, document and workflow challenges and the decisions used to address them.",
    },
  },
  {
    id: "expense",
    category: "workflow",
    number: "04",
    layout: "half",
    detailKicker: "SELECTED PROJECT / 04",
    title: "COMPANY EXPENSE MANAGEMENT SYSTEM",
    summary: "A Vue.js company-expense application supporting internal business and operational workflows.",
    tags: ["EXPENSE TRACKING", "OPERATIONAL MANAGEMENT"],
    cta: "EXPLORE PROJECT",
    detail: {
      context:
        "Company expense processes require a clear connection between requests, tracking and operational oversight.",
      solution: "A digital expense workflow supported by transaction tracking and management views.",
      role: "Development focus: Expense-process support, data tracking and operational application development.",
      approach:
        "Conceptual architecture, to be confirmed: Connect expense records and review stages with tracking and operational visibility.",
      architecture: ["EXPENSE REQUEST", "REVIEW", "DECISION", "TRACKING"],
      stack: "Vue.js · Company expenses · Internal applications",
      features:
        "Expense analytics concepts · Transaction tracking · Digital approval workflow · Financial visualization concepts",
      challenges:
        "Add the actual expense-policy, approval and tracking challenges and the decisions used to address them.",
    },
  },
  {
    id: "communication",
    category: "workflow",
    number: "05",
    layout: "half",
    detailKicker: "SELECTED PROJECT / 05",
    title: "CUSTOMER COMMUNICATION AUTOMATION",
    summary: "A WhatsApp outreach tool with detailed customer filtering for targeted business communications.",
    tags: ["MESSAGING", "CUSTOMER WORKFLOWS", "AUTOMATION"],
    cta: "EXPLORE PROJECT",
    detail: {
      context:
        "Business outreach and operational communication need organized customer pathways across digital channels.",
      solution: "Communication automation connecting customer segmentation, message flow and digital outreach.",
      role: "Development focus: Communication workflows and customer-engagement solutions.",
      approach:
        "Conceptual architecture, to be confirmed: Connect a customer segment with an organized communication pathway and the relevant digital channel.",
      architecture: ["CUSTOMER SEGMENT", "MESSAGE FLOW", "DIGITAL CHANNEL", "CUSTOMER RESPONSE"],
      stack: "WhatsApp · Customer filtering · CRM workflows",
      features:
        "Customer segmentation · Automated communication pathways · Message flow · Operational communication",
      challenges:
        "Add the actual delivery, consent and customer-workflow challenges and the decisions used to address them.",
    },
  },
  {
    id: "automation",
    category: "ai",
    number: "06",
    layout: "wide",
    detailKicker: "ENGINEERING COLLECTION",
    title: "BUSINESS PROCESS AUTOMATION",
    summary:
      "n8n AI agents and automation, plus YOLOv8 OCR for odometry and fuel invoices with local API integration.",
    tags: ["SYSTEM INTEGRATION", "APIs", "DATA PIPELINES"],
    cta: "EXPLORE ENGINEERING WORK",
    detail: {
      context:
        "Manual handoffs between applications, systems and data can interrupt a connected business workflow.",
      solution:
        "A collection of engineering and integration work connecting applications, APIs, data pipelines and operational workflows.",
      role: "Development focus: Business automation, system integration and connected engineering.",
      approach:
        "Conceptual architecture, to be confirmed: Connect existing business applications through API and data layers to support more cohesive operational workflows.",
      architecture: ["APPLICATIONS", "APIs + DATA", "BUSINESS SYSTEMS", "WORKFLOW"],
      stack: "n8n · YOLOv8 · OCR · Local APIs",
      features:
        "API connections · ERP integrations · Automation workflows · Data pipelines · Connected business applications · Digital workflow nodes",
      challenges:
        "Add the actual system-boundary, data-handoff and integration challenges and the decisions used to address them.",
    },
  },
];

const OUTCOME_PLACEHOLDER =
  "Add approved qualitative outcomes or measured results before publishing. No business-impact metrics have been supplied.";

const CAPABILITIES = [
  {
    title: "BACKEND DEVELOPMENT",
    items: [
      ["Python", "Backend logic and automation."],
      ["Node.js", "JavaScript on the server."],
      ["Laravel", "Structured web application development."],
      ["API Development", "Connecting application capabilities."],
      ["Backend Architecture", "Organizing business logic and services."],
    ],
  },
  {
    title: "FRONTEND DEVELOPMENT",
    items: [
      ["Vue.js", "Component-based frontend interfaces."],
      ["JavaScript", "Interactive application behavior."],
      ["Fullstack Application Development", "Connecting frontend and backend."],
      ["UI Integration", "Bringing interfaces and application logic together."],
    ],
  },
  {
    title: "DATABASE & DATA",
    items: [
      ["SQL", "Querying and shaping business data."],
      ["ETL", "Extracting, transforming and loading data."],
      ["Pentaho", "Data integration and processing workflows."],
      ["OLAP", "Multidimensional business analysis."],
      ["Data Processing", "Preparing information for use."],
      ["Business Reporting", "Making business information accessible."],
    ],
  },
  {
    title: "AI & AUTOMATION",
    items: [
      ["AI Chatbots", "Conversational digital experiences."],
      ["RAG", "Grounding responses in retrieved knowledge."],
      ["LLM Integration", "Connecting language models with applications."],
      ["Local LLM", "Exploring locally hosted language models."],
      ["AI Agents", "Task-oriented intelligent workflows."],
      ["n8n", "Connected automation workflows."],
      ["OCR", "Extracting text from images and documents."],
      ["YOLOv8", "Exploring computer-vision object detection."],
    ],
  },
  {
    title: "INFRASTRUCTURE & DEVELOPMENT",
    items: [
      ["Docker", "Consistent application environments."],
      ["Git", "Versioning and collaborative development."],
      ["System Integration", "Connecting existing applications."],
      ["Deployment", "Bringing applications into use."],
      ["Application Architecture", "Structuring a complete solution."],
    ],
  },
  {
    title: "BUSINESS & SYSTEMS",
    items: [
      ["ERP Integration", "Connecting enterprise workflows."],
      ["CRM Workflows", "Supporting customer-related processes."],
      ["Business Process Automation", "Reducing manual workflow steps."],
      ["Digital Transformation", "Rethinking operations through technology."],
      ["System Design", "Translating needs into connected systems."],
      ["Project Leadership", "Guiding a solution from planning to delivery."],
    ],
  },
];
