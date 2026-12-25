/* Waized Exam Engine v1 - https://github.com/waized-tech/waized-exam-engine
   Practice platform for professional exams. Questions are original practice questions.
   Firebase: anonymous + Google + email-link sign-in, Firestore for the question bank and saved progress. */
const FB_VERSION = "13.4.0";
const FB_CONFIG = {
  apiKey: "AIzaSyB-4oPI4nl1xS68dZNumLynju0siEC42us",
  authDomain: "waized-exam-prep.firebaseapp.com",
  projectId: "waized-exam-prep",
  storageBucket: "waized-exam-prep.firebasestorage.app",
  messagingSenderId: "702051880725",
  appId: "1:702051880725:web:a12639be80a5e3b8f4231c"
};
const DATA_BASE = window.WZ_DATA_BASE ? window.WZ_DATA_BASE + "/data/" : new URL("data/", import.meta.url).href; /* the data folder next to this engine.js, in the same release */
const CHUNK = 25;

/* ---------------- Exam structures (ICAN from the 2025 syllabus, updated) ---------------- */
const FMT_FOUNDATION = { mcq: 20, written: 6, choose: 4, wmarks: 20, minutes: 180, reading: 15 };
const FMT_SKILLS = { kind: "skills", written: 7, minutes: 180, reading: 15,
  secs: [{ s: "A", n: 1, choose: 1, marks: 30 }, { s: "B", n: 3, choose: 2, marks: 20 }, { s: "C", n: 3, choose: 2, marks: 15 }] };
const FMT_OT = { kind: "ot", mcq: 50, minutes: 120, reading: 0 };
const FMT_AS = { kind: "as", mcq: 15, mmark: 2, written: 3, choose: 3, wmix: [30, 20, 20], bmax: 70, wmarks: 20, minutes: 180, reading: 15 };
const FMT_SP = { kind: "skills", written: 3, minutes: 180, reading: 15, secs: [{ s: "A", n: 1, choose: 1, marks: 50 }, { s: "B", n: 2, choose: 2, marks: 25 }] };
const FMT_SBL = { kind: "case", minutes: 195, reading: 0, card: "Case study exam: compulsory requirements, 3 hours 15 minutes", about: "a case study with several compulsory requirements, which include marks for professional skills such as analysis, evaluation, commercial acumen, scepticism and communication. Read the exhibits, then answer all the requirements in 3 hours 15 minutes. Spend time on planning, because marks reward reasoned judgement and recommendations, not copying from the case." };
const FMT_CASE = { kind: "case", minutes: 240, reading: 0 };
const BODIES = {
  ican: {
    name: "ICAN", full: "Institute of Chartered Accountants of Nigeria", pass: 50,
    levels: [
      { id: "foundation", name: "Foundation", live: true, papers: [
        { id: "be", name: "Business Environment", fmt: FMT_FOUNDATION, topics: [
          { k: "A", n: "Business Processes and Environment", w: 25 }, { k: "B", n: "The Role of Accountancy in Business and Society", w: 15 },
          { k: "C", n: "Management and Organisational Behaviour", w: 20 }, { k: "D", n: "Elements of Microeconomics and Macroeconomics", w: 20 },
          { k: "E", n: "Technology and Data Analysis", w: 20 }] },
        { id: "fa", name: "Financial Accounting", fmt: FMT_FOUNDATION, topics: [
          { k: "A", n: "Accounting Framework", w: 10 }, { k: "B", n: "Recording Financial Transactions", w: 15 },
          { k: "C", n: "Reconciliation in Financial Accounting", w: 15 }, { k: "D", n: "Accounting for Transactions in Financial Statements", w: 20 },
          { k: "E", n: "Partnership, Not-for-Profit Entities and Incomplete Records", w: 15 }, { k: "F", n: "Financial Statements", w: 15 },
          { k: "G", n: "Computerised and Virtual Accounting Systems", w: 10 }] },
        { id: "ma", name: "Management Accounting", fmt: FMT_FOUNDATION, topics: [
          { k: "A", n: "Management Information", w: 15 }, { k: "B", n: "Accounting for Cost Elements", w: 10 },
          { k: "C", n: "Costing Methods and Techniques", w: 20 }, { k: "D", n: "Forecasting, Budgeting and Budgetary Control", w: 20 },
          { k: "E", n: "Standard Costing and Basic Variance Analysis", w: 15 }, { k: "F", n: "Decision Making Techniques", w: 20 }] },
        { id: "cbl", name: "Corporate and Business Law", fmt: FMT_FOUNDATION, topics: [
          { k: "A", n: "The Nigerian Legal and Court Systems", w: 5 }, { k: "B", n: "Partnerships, Business Names, Company and Insolvency Laws", w: 35 },
          { k: "C", n: "Criminal Law", w: 10 }, { k: "D", n: "Laws of Commercial Transactions", w: 35 },
          { k: "E", n: "Employment Law", w: 5 }, { k: "F", n: "Law of Trusts and Administration of Estate", w: 5 },
          { k: "G", n: "Alternative Dispute Resolution Mechanisms", w: 5 }] }
      ] },
      { id: "skills", name: "Skills", live: true, papers: [
        { id: "fr", name: "Financial Reporting", fmt: FMT_SKILLS, topics: [{ k: "A", n: "Conceptual and Legal Frameworks for Financial Reporting", w: 10 }, { k: "B", n: "IFRS Accounting Standards and Policies for Specific Transactions", w: 15 }, { k: "C", n: "Single Entity General Purpose Financial Statements", w: 20 }, { k: "D", n: "Financial Statements of a Simple Group", w: 20 }, { k: "E", n: "Analysis and Interpretation of Financial Statements", w: 15 }, { k: "F", n: "Sustainability Reporting Framework", w: 10 }, { k: "G", n: "Ethics, Current and Technological Developments", w: 10 }] },
        { id: "aaf", name: "Audit, Assurance and Forensics", fmt: FMT_SKILLS, topics: [{ k: "A", n: "Legal and Regulatory Frameworks of Audit and Assurance", w: 20 }, { k: "B", n: "The Nature and Use of Internal Control", w: 20 }, { k: "C", n: "Gathering Evidence and Audit Report", w: 25 }, { k: "D", n: "Forensic Accounting Services", w: 15 }, { k: "E", n: "Professional Ethics and Public Interest", w: 15 }, { k: "F", n: "Application of Technology in Audit, Assurance and Forensics", w: 5 }] },
        { id: "tax", name: "Taxation", fmt: FMT_SKILLS, topics: [{ k: "A", n: "Introduction to Taxation, Tax Administration and Ethics", w: 20 }, { k: "B", n: "Transactions Taxes", w: 20 }, { k: "C", n: "Personal Income Tax", w: 25 }, { k: "D", n: "Companies Income Tax", w: 30 }, { k: "E", n: "Application of Information Technology in Taxation", w: 5 }] },
        { id: "pm", name: "Performance Management", fmt: FMT_SKILLS, topics: [{ k: "A", n: "Management Information Systems and Data Analytics", w: 10 }, { k: "B", n: "Advanced Costing Techniques", w: 15 }, { k: "C", n: "Decision Making Techniques", w: 25 }, { k: "D", n: "Budgeting and Control", w: 20 }, { k: "E", n: "Performance Measurement, Control and Management Systems", w: 15 }, { k: "F", n: "Performance Evaluation and Corporate Failure", w: 10 }, { k: "G", n: "Emerging Issues in Performance Management", w: 5 }] },
        { id: "fm", name: "Financial Management", fmt: FMT_SKILLS, topics: [{ k: "A", n: "Financial Management Function and Environment", w: 10 }, { k: "B", n: "Working Capital Management", w: 15 }, { k: "C", n: "Investment Appraisal", w: 25 }, { k: "D", n: "Business Finance", w: 20 }, { k: "E", n: "Business Valuations", w: 15 }, { k: "F", n: "Risk Management", w: 15 }] },
        { id: "psaf", name: "Public Sector Accounting and Finance", fmt: FMT_SKILLS, topics: [{ k: "A", n: "Regulatory and Conceptual Frameworks of Public Sector Accounting", w: 20 }, { k: "B", n: "Planning and Budgeting", w: 20 }, { k: "C", n: "Report and Audit", w: 20 }, { k: "D", n: "Public Finance", w: 20 }, { k: "E", n: "Public Finance Management and Accountability", w: 10 }, { k: "F", n: "Sustainability and Sustainable Development", w: 10 }] }
      ] },
      { id: "professional", name: "Professional", live: true, papers: [
        { id: "sbr", name: "Strategic Business Reporting", fmt: FMT_SKILLS, topics: [{ k: "A", n: "Ethical Issues in, and Regulatory Framework of, Strategic Business Reporting", w: 5 }, { k: "B", n: "Reporting of Entity's Performance to Stakeholders", w: 25 }, { k: "C", n: "Group Financial Statements", w: 30 }, { k: "D", n: "Interpreting Financial Statements, Sustainability Disclosures and Other Reports", w: 20 }, { k: "E", n: "Sustainability and Integrated Reporting", w: 10 }, { k: "F", n: "Impact of Changes in Accounting Regulations", w: 5 }, { k: "G", n: "Other Current Developments in and Beyond Financial Reporting", w: 5 }] },
        { id: "aaaf", name: "Advanced Audit, Assurance and Forensics", fmt: FMT_SKILLS, topics: [{ k: "A", n: "Laws and Regulations on Audit and Assurance Engagements", w: 20 }, { k: "B", n: "Quality Management for Professional Firms and Engagements", w: 15 }, { k: "C", n: "Planning and Undertaking Audit Work", w: 30 }, { k: "D", n: "Drawing Conclusions and Reporting", w: 20 }, { k: "E", n: "Application of Information Technology in Auditing", w: 10 }, { k: "F", n: "Current Issues and Development in Audit and Assurance", w: 5 }] },
        { id: "sfm", name: "Strategic Financial Management", fmt: FMT_SKILLS, topics: [{ k: "A", n: "Introduction to Business Strategy and Financial Management", w: 10 }, { k: "B", n: "Strategic Management", w: 10 }, { k: "C", n: "Risk Management", w: 5 }, { k: "D", n: "Governance", w: 5 }, { k: "E", n: "Advanced Investment Appraisal", w: 30 }, { k: "F", n: "Acquisitions, Mergers, Corporate Reconstruction and Re-organisation", w: 25 }, { k: "G", n: "Advanced Risk Management Techniques", w: 15 }] },
        { id: "atax", name: "Advanced Taxation", fmt: FMT_SKILLS, topics: [{ k: "A", n: "Tax Administration", w: 5 }, { k: "B", n: "Taxation of Companies and Investment Income", w: 35 }, { k: "C", n: "International Taxation", w: 20 }, { k: "D", n: "Current Issues and Emerging Trends", w: 10 }, { k: "E", n: "Tax Management and Planning", w: 10 }, { k: "F", n: "Taxation of Incomes of Extractive Industries", w: 20 }] },
        { id: "cs", name: "Case Study", fmt: FMT_CASE, topics: [{ k: "A", n: "Professional skills: analysis, judgement, report writing", w: 100 }] }
      ] },
    ]
  },
  anan: {
    name: "ANAN", full: "Association of National Accountants of Nigeria", pass: 50, official: false,
    topicNote: ". Original practice questions for the Professional Examination A and B (PEA and PEB) papers listed by the Nigerian College of Accountancy. Topic areas are our own grouping of each paper, not official ANAN weightings.",
    levels: [
      { id: "pea", name: "Professional Examination A (PEA)", live: true, papers: [
        { id: "itb", name: "Information Technology for Business", fmt: FMT_FOUNDATION, topics: [{ k: "A", n: "IT Systems, Hardware, Software and Networks", w: 15 }, { k: "B", n: "Information Systems in Accounting and Business", w: 20 }, { k: "C", n: "Data Management, Databases and Spreadsheets", w: 20 }, { k: "D", n: "Cybersecurity, Controls and Data Protection", w: 20 }, { k: "E", n: "E-Business, Digital Payments and Emerging Technologies", w: 15 }, { k: "F", n: "IT Governance, Ethics and Project Management", w: 10 }] },
        { id: "ffm", name: "Finance and Financial Management", fmt: FMT_FOUNDATION, topics: [{ k: "A", n: "Financial Management Function and Environment", w: 10 }, { k: "B", n: "Working Capital Management", w: 20 }, { k: "C", n: "Investment Appraisal", w: 25 }, { k: "D", n: "Sources of Finance and Cost of Capital", w: 20 }, { k: "E", n: "Financial Markets and Business Valuation", w: 15 }, { k: "F", n: "Risk and Financial Analysis", w: 10 }] },
        { id: "ed", name: "Entrepreneurial Development", fmt: FMT_FOUNDATION, topics: [{ k: "A", n: "Entrepreneurship and the Nigerian Business Environment", w: 15 }, { k: "B", n: "Opportunities, Business Ideas and Business Plans", w: 20 }, { k: "C", n: "Starting and Financing a Small Business", w: 20 }, { k: "D", n: "Marketing and Operations for Small Businesses", w: 15 }, { k: "E", n: "Managing People, Records and Growth", w: 15 }, { k: "F", n: "Innovation, Ethics and Legal Matters", w: 15 }] },
        { id: "aas", name: "Auditing and Assurance Services", fmt: FMT_FOUNDATION, topics: [{ k: "A", n: "Legal and Regulatory Framework of Audit", w: 15 }, { k: "B", n: "Planning and Risk Assessment", w: 20 }, { k: "C", n: "Internal Control", w: 15 }, { k: "D", n: "Audit Evidence and Procedures", w: 25 }, { k: "E", n: "Completion and Reporting", w: 15 }, { k: "F", n: "Ethics and Independence", w: 10 }] },
        { id: "cr", name: "Corporate Reporting", fmt: FMT_FOUNDATION, topics: [{ k: "A", n: "Conceptual and Regulatory Frameworks", w: 10 }, { k: "B", n: "Reporting Performance and Single Entity Statements", w: 25 }, { k: "C", n: "Group Financial Statements", w: 25 }, { k: "D", n: "Specific Standards: Leases, Provisions, Financial Instruments, Tax", w: 20 }, { k: "E", n: "Analysis and Interpretation", w: 10 }, { k: "F", n: "Sustainability and Current Developments", w: 10 }] },
        { id: "eog", name: "Environmental, Oil and Gas Accounting", fmt: FMT_FOUNDATION, topics: [{ k: "A", n: "Environmental Accounting and Management", w: 15 }, { k: "B", n: "The Nigerian Oil and Gas Industry and Its Regulation", w: 15 }, { k: "C", n: "Upstream Accounting: Exploration, Development and Production", w: 25 }, { k: "D", n: "Joint Arrangements, Production Sharing and Cost Recovery", w: 15 }, { k: "E", n: "Decommissioning, Environmental Liabilities and Reporting", w: 15 }, { k: "F", n: "Petroleum Fiscal Regime and Taxes", w: 15 }] },
        { id: "pvea", name: "Professional Values and Ethics in Accounting", fmt: FMT_FOUNDATION, topics: [{ k: "A", n: "Ethical Theory and Professional Values", w: 15 }, { k: "B", n: "Fundamental Principles of Professional Ethics", w: 20 }, { k: "C", n: "Threats and Safeguards", w: 20 }, { k: "D", n: "Independence, Conflicts of Interest and Confidentiality", w: 15 }, { k: "E", n: "Fraud, Money Laundering and Whistleblowing", w: 15 }, { k: "F", n: "Professional Regulation and Discipline", w: 15 }] }
      ] },
      { id: "peb", name: "Professional Examination B (PEB)", live: true, papers: [
        { id: "acr", name: "Advanced Corporate Reporting", fmt: FMT_FOUNDATION, topics: [{ k: "A", n: "Regulatory, Ethical and Conceptual Frameworks", w: 10 }, { k: "B", n: "Complex Group Reporting", w: 30 }, { k: "C", n: "Financial Instruments and Share-Based Payment", w: 20 }, { k: "D", n: "Performance Reporting and Current Developments", w: 15 }, { k: "E", n: "Integrated and Sustainability Reporting", w: 15 }, { k: "F", n: "Analysis and Interpretation of Financial Statements", w: 10 }] },
        { id: "atx", name: "Advanced Taxation", fmt: FMT_FOUNDATION, topics: [{ k: "A", n: "Tax Administration and Planning", w: 15 }, { k: "B", n: "Corporate Taxation", w: 25 }, { k: "C", n: "Personal and Investment Income Taxation", w: 15 }, { k: "D", n: "Transaction Taxes and Capital Gains", w: 15 }, { k: "E", n: "International Taxation", w: 15 }, { k: "F", n: "Extractive Industries and Current Issues", w: 15 }] },
        { id: "ama", name: "Advanced Management Accounting", fmt: FMT_FOUNDATION, topics: [{ k: "A", n: "Strategic Management Accounting", w: 15 }, { k: "B", n: "Advanced Costing Techniques", w: 20 }, { k: "C", n: "Decision Making and Risk", w: 20 }, { k: "D", n: "Budgeting, Transfer Pricing and Divisional Performance", w: 20 }, { k: "E", n: "Advanced Variance Analysis", w: 15 }, { k: "F", n: "Contemporary and Sustainability Management Accounting", w: 10 }] },
        { id: "cl", name: "Corporate Law", fmt: FMT_FOUNDATION, topics: [{ k: "A", n: "Company Formation, Constitution and Corporate Personality", w: 20 }, { k: "B", n: "Directors, Officers and Members' Rights", w: 20 }, { k: "C", n: "Share Capital, Debentures and Charges", w: 20 }, { k: "D", n: "Meetings, Resolutions and Minority Protection", w: 15 }, { k: "E", n: "Insolvency, Arrangements and Restructuring", w: 15 }, { k: "F", n: "Securities, Takeovers and Regulatory Bodies", w: 10 }] },
        { id: "fora", name: "Forensic Accounting", fmt: FMT_FOUNDATION, topics: [{ k: "A", n: "Fraud: Nature, Theory and Risk", w: 15 }, { k: "B", n: "Investigation Techniques", w: 20 }, { k: "C", n: "Evidence and Expert Witness Practice", w: 15 }, { k: "D", n: "Financial Crime, Corruption and Money Laundering", w: 20 }, { k: "E", n: "Digital Forensics and Data Analytics", w: 15 }, { k: "F", n: "Litigation Support and Reporting", w: 15 }] },
        { id: "psaf", name: "Public Sector Accounting and Finance", fmt: FMT_FOUNDATION, topics: [{ k: "A", n: "Regulatory and Conceptual Frameworks", w: 15 }, { k: "B", n: "Public Sector Budgeting and Planning", w: 20 }, { k: "C", n: "Public Sector Financial Reporting", w: 25 }, { k: "D", n: "Public Revenue, Expenditure and Debt", w: 15 }, { k: "E", n: "Public Sector Audit and Accountability", w: 15 }, { k: "F", n: "Performance and Public Financial Management Reform", w: 10 }] },
        { id: "cg", name: "Corporate Governance", fmt: FMT_FOUNDATION, topics: [{ k: "A", n: "Governance Concepts and Theories", w: 15 }, { k: "B", n: "Codes and Regulatory Framework", w: 20 }, { k: "C", n: "Board Structure, Committees and Evaluation", w: 20 }, { k: "D", n: "Risk Management, Internal Control and Audit Committee", w: 20 }, { k: "E", n: "Directors' Remuneration and Business Ethics", w: 15 }, { k: "F", n: "Stakeholders, Sustainability and Whistleblowing", w: 10 }] }
      ] }
    ]
  },
  acca: {
    name: "ACCA", full: "Association of Chartered Certified Accountants", pass: 50, official: false,
    topicNote: ". Original practice questions for the ACCA Applied Knowledge papers (BT, MA and FA) the Applied Skills papers FR, PM, FM, AA, LW (Global) and TX (UK), and the Strategic Professional papers SBL, SBR, AFM, APM, AAA and ATX (UK). Tax papers follow UK rules, with rates and reliefs stated as assumptions inside each question. Topic areas are our own grouping of each paper, not official ACCA weightings. ACCA is changing its qualification structure from 2027, so check the latest ACCA syllabus.",
    levels: [
      { id: "ak", name: "Applied Knowledge", live: true, papers: [
        { id: "bt", name: "Business and Technology (BT)", fmt: FMT_OT, topics: [{ k: "A", n: "The Business Organisation and Its Stakeholders", w: 15 }, { k: "B", n: "Strategy, Structure and the External Environment", w: 15 }, { k: "C", n: "Governance, Ethics and Social Responsibility", w: 15 }, { k: "D", n: "Accounting, Finance and Internal Control", w: 20 }, { k: "E", n: "Technology, Data and Cyber Security", w: 15 }, { k: "F", n: "Leadership, Management, People and Communication", w: 20 }] },
        { id: "ma", name: "Management Accounting (MA)", fmt: FMT_OT, topics: [{ k: "A", n: "Nature, Source and Purpose of Management Information", w: 15 }, { k: "B", n: "Cost Accounting: Costs, Overheads and Costing Methods", w: 25 }, { k: "C", n: "Budgeting", w: 15 }, { k: "D", n: "Standard Costing and Variances", w: 15 }, { k: "E", n: "Performance Measurement", w: 15 }, { k: "F", n: "Decision Making: Relevant Costs and CVP", w: 15 }] },
        { id: "fa", name: "Financial Accounting (FA)", fmt: FMT_OT, topics: [{ k: "A", n: "Conceptual and Regulatory Framework", w: 10 }, { k: "B", n: "Double Entry and Accounting Records", w: 20 }, { k: "C", n: "Accounting for Transactions", w: 25 }, { k: "D", n: "Preparing Financial Statements", w: 20 }, { k: "E", n: "Reconciliations and Error Correction", w: 10 }, { k: "F", n: "Cash Flows and Interpretation", w: 15 }] }
      ] },
      { id: "as", name: "Applied Skills", live: true, papers: [
        { id: "fr", name: "Financial Reporting (FR)", fmt: FMT_AS, topics: [{ k: "A", n: "Conceptual and Regulatory Framework", w: 10 }, { k: "B", n: "Accounting for Transactions in Financial Statements", w: 25 }, { k: "C", n: "Single Entity Financial Statements", w: 20 }, { k: "D", n: "Consolidated Financial Statements", w: 25 }, { k: "E", n: "Cash Flows and Interpretation of Financial Statements", w: 15 }, { k: "F", n: "Reporting Developments, Ethics and Sustainability", w: 5 }] },
        { id: "pm", name: "Performance Management (PM)", fmt: FMT_AS, topics: [{ k: "A", n: "Management Information, Strategy and Performance", w: 10 }, { k: "B", n: "Advanced Costing Techniques", w: 20 }, { k: "C", n: "Budgeting and Variance Control", w: 20 }, { k: "D", n: "Decision Making and Risk", w: 20 }, { k: "E", n: "Performance Measurement", w: 20 }, { k: "F", n: "Data Analytics and Contemporary Issues", w: 10 }] },
        { id: "fm", name: "Financial Management (FM)", fmt: FMT_AS, topics: [{ k: "A", n: "Financial Management Function and Environment", w: 10 }, { k: "B", n: "Working Capital Management", w: 15 }, { k: "C", n: "Investment Appraisal", w: 25 }, { k: "D", n: "Business Finance and Cost of Capital", w: 25 }, { k: "E", n: "Business Valuation", w: 10 }, { k: "F", n: "Risk Management", w: 15 }] },
        { id: "aa", name: "Audit and Assurance (AA)", fmt: FMT_AS, topics: [{ k: "A", n: "Audit Framework and Regulation", w: 15 }, { k: "B", n: "Ethics, Professional Scepticism and Quality", w: 15 }, { k: "C", n: "Planning and Risk Assessment", w: 20 }, { k: "D", n: "Internal Control", w: 15 }, { k: "E", n: "Audit Evidence and Procedures", w: 20 }, { k: "F", n: "Review, Completion and Reporting", w: 15 }] },
        { id: "lw", name: "Corporate and Business Law (LW Global)", fmt: FMT_AS, topics: [{ k: "A", n: "Essential Elements of the Legal System", w: 10 }, { k: "B", n: "Contract and Tort (Law of Obligations)", w: 25 }, { k: "C", n: "Employment and Agency Law", w: 15 }, { k: "D", n: "Formation, Constitution and Capital of Companies", w: 20 }, { k: "E", n: "Management, Administration and Regulation of Companies", w: 15 }, { k: "F", n: "Insolvency, Fraud, Corruption and Money Laundering", w: 15 }] },
        { id: "tx", name: "Taxation (TX UK)", fmt: FMT_AS, topics: [{ k: "A", n: "The UK Tax System and its Administration", w: 10 }, { k: "B", n: "Income Tax Liabilities", w: 25 }, { k: "C", n: "Chargeable Gains and Inheritance Tax", w: 15 }, { k: "D", n: "National Insurance and Employment Taxes", w: 10 }, { k: "E", n: "Corporation Tax Liabilities", w: 20 }, { k: "F", n: "Value Added Tax", w: 20 }] }
      ] },
      { id: "sp", name: "Strategic Professional", live: true, papers: [
        { id: "sbl", name: "Strategic Business Leader (SBL)", fmt: FMT_SBL, topics: [{ k: "A", n: "Strategic leadership, governance, ethics, risk, change and digital strategy", w: 100 }] },
        { id: "sbr", name: "Strategic Business Reporting (SBR)", fmt: FMT_SP, topics: [{ k: "A", n: "Ethics and the Regulatory Framework", w: 10 }, { k: "B", n: "Group Financial Statements", w: 30 }, { k: "C", n: "Reporting Performance and Complex Single-Entity Issues", w: 25 }, { k: "D", n: "Specialised and Complex Transactions", w: 15 }, { k: "E", n: "Sustainability, Integrated and Other Reporting", w: 10 }, { k: "F", n: "Analysis, Evaluation and Reporting Developments", w: 10 }] },
        { id: "afm", name: "Advanced Financial Management (AFM)", fmt: FMT_SP, topics: [{ k: "A", n: "Financial Strategy and Ethics", w: 10 }, { k: "B", n: "Advanced Investment Appraisal", w: 25 }, { k: "C", n: "Acquisitions, Mergers and Restructuring", w: 25 }, { k: "D", n: "Treasury and Advanced Risk Management", w: 25 }, { k: "E", n: "Business Valuation and Raising Finance", w: 10 }, { k: "F", n: "Emerging Issues and ESG", w: 5 }] },
        { id: "apm", name: "Advanced Performance Management (APM)", fmt: FMT_SP, topics: [{ k: "A", n: "Strategic Planning, Control and the Performance Hierarchy", w: 10 }, { k: "B", n: "Performance Measurement Frameworks and Divisional Evaluation", w: 25 }, { k: "C", n: "Corporate Failure and Financial and Non-Financial Analysis", w: 20 }, { k: "D", n: "Management Control Systems and Risk", w: 20 }, { k: "E", n: "Strategic Costing, Pricing and Data", w: 15 }, { k: "F", n: "Emerging Issues, Behaviour and Sustainability", w: 10 }] },
        { id: "aaa", name: "Advanced Audit and Assurance (AAA)", fmt: FMT_SP, topics: [{ k: "A", n: "Regulatory and Ethical Frameworks", w: 15 }, { k: "B", n: "Quality and Risk Management in Firms", w: 20 }, { k: "C", n: "Planning, Risk and Group Audits", w: 20 }, { k: "D", n: "Evidence, Data and Technology in Audit", w: 20 }, { k: "E", n: "Reporting and Review Engagements", w: 15 }, { k: "F", n: "Emerging Issues and Other Assurance", w: 10 }] },
        { id: "atx", name: "Advanced Taxation (ATX UK)", fmt: FMT_SP, topics: [{ k: "A", n: "Ethics, Tax Planning and Administration", w: 15 }, { k: "B", n: "Income Tax and NIC for Individuals and Owner-Managed Businesses", w: 20 }, { k: "C", n: "Chargeable Gains and Inheritance Tax Planning", w: 20 }, { k: "D", n: "Corporation Tax and Groups", w: 20 }, { k: "E", n: "Overseas Aspects and Residence", w: 10 }, { k: "F", n: "VAT, Stamp Taxes and Wider Reliefs", w: 15 }] }
      ] }
    ]
  },
  cis: { name: "CIS", full: "Chartered Institute of Stockbrokers", levels: [] },
  cibn: { name: "CIBN", full: "Chartered Institute of Bankers of Nigeria", levels: [] }
};

/* ---------------- helpers ---------------- */
const mount = document.getElementById("waized-exam");

function el(t, c, x) { const e = document.createElement(t); if (c) e.className = c; if (x != null) e.textContent = x; return e; }
function hd(c, x, l) { const e = el("div", "hd " + c, x); e.setAttribute("role", "heading"); e.setAttribute("aria-level", l || "2"); return e; }
function clear(n) { while (n.firstChild) n.removeChild(n.firstChild); }
function btn(label, cls, fn) { const b = el("button", "btn " + (cls || "b4"), label); b.type = "button"; if (fn) b.onclick = fn; return b; }
function shuffle(a) { a = a.slice(); for (let i = a.length - 1; i > 0; i--) { const j = Math.floor(Math.random() * (i + 1)); [a[i], a[j]] = [a[j], a[i]]; } return a; }
function fmt(s) { s = Math.max(0, Math.round(s)); const h = Math.floor(s / 3600), m = Math.floor((s % 3600) / 60), r = s % 60; const p = (n) => (n < 10 ? "0" : "") + n; return (h ? h + ":" : "") + p(m) + ":" + p(r); }
function lsGet(k) { try { return JSON.parse(localStorage.getItem(k)); } catch (e) { return null; } }
function lsSet(k, v) { try { localStorage.setItem(k, JSON.stringify(v)); } catch (e) { /* storage unavailable */ } }
function lsDel(k) { try { localStorage.removeItem(k); } catch (e) { /* ignore */ } }
function dur(m) { const h = Math.floor(m / 60), r = m % 60; return h + (h === 1 ? " hour" : " hours") + (r ? " " + r + " minutes" : ""); }
function pct(a, b) { return b ? Math.round((a / b) * 100) : 0; }

const CSS = `
#wz{--g:#00573A;--ink:#1A1A1A;--mut:#444;--line:#D9D9D9;--soft:#F3F3F3;font:400 17px/1.6 system-ui,-apple-system,"Segoe UI",Roboto,Arial,sans-serif;color:var(--ink);background:#fff;text-align:left}
#wz *{box-sizing:border-box}
#wz *::first-letter{float:none!important;font-size:inherit!important;line-height:inherit!important;padding:0!important;margin:0!important;color:inherit!important;font-weight:inherit!important}
#wz .hd{display:block!important;float:none!important;font-weight:700!important;line-height:1.2!important;letter-spacing:-.01em;margin:0 0 .5em!important;padding:0!important;color:inherit!important;text-transform:none!important;border:0!important;background:none!important;font-style:normal!important}
#wz .h2{font-size:clamp(1.4rem,3.4vw,2rem)!important}
#wz .h3{font-size:1.12rem!important;margin-top:1.3em!important}
#wz p{margin:0 0 1em;max-width:70ch;color:inherit}
#wz a{color:#00573A;text-decoration:underline}
#wz .btn{display:inline-block;padding:11px 20px;border-radius:999px;font:600 .98rem inherit;font-family:inherit;border:2px solid transparent;cursor:pointer;line-height:1.2;text-decoration:none}
#wz .btn:disabled{opacity:.45;cursor:not-allowed}
#wz .btn:focus-visible,#wz .card:focus-visible,#wz .pb:focus-visible,#wz .fl:focus-visible,#wz input:focus-visible,#wz textarea:focus-visible,#wz select:focus-visible{outline:3px solid #00573A;outline-offset:2px}
#wz .b3{background:#00573A!important;color:#fff!important;border-color:#00573A!important}
#wz .b4{background:#fff!important;color:#00573A!important;border-color:#00573A!important}
#wz .acts{display:flex;gap:10px;flex-wrap:wrap;margin:14px 0}
#wz .note{font-size:.9rem;color:var(--mut)}
#wz .bar2{display:flex;gap:10px;flex-wrap:wrap;align-items:center;justify-content:space-between;background:var(--soft);border-radius:12px;padding:10px 14px;margin-bottom:18px;font-size:.92rem}
#wz .bar2 .l{display:flex;gap:8px;flex-wrap:wrap;align-items:center}
#wz .msg{background:var(--soft);border-left:5px solid #00573A;border-radius:8px;padding:10px 14px;margin:0 0 14px;font-size:.93rem}
#wz .grid{display:grid;grid-template-columns:repeat(auto-fill,minmax(220px,1fr));gap:14px;margin:14px 0}
#wz .card{background:#fff;border:2px solid var(--line);border-radius:16px;padding:16px;text-align:left;font-family:inherit;color:var(--ink);display:flex;flex-direction:column;gap:4px}
#wz button.card{cursor:pointer}
#wz button.card:hover{border-color:#00573A}
#wz .card.off{background:var(--soft);border-style:dashed}
#wz .cn{font-weight:700;color:#00573A}
#wz .cm{font-size:.85rem;color:var(--mut)}
#wz .tabs{display:flex;gap:8px;flex-wrap:wrap;margin:6px 0 4px}
#wz .stat{display:grid;grid-template-columns:repeat(auto-fit,minmax(130px,1fr));gap:10px;margin:10px 0 18px}
#wz .stat div{background:var(--soft);border-radius:12px;padding:12px}
#wz .stat b{display:block;font-size:1.6rem;color:#00573A;line-height:1.1}
#wz .stat span{font-size:.82rem;color:var(--mut)}
#wz table{border-collapse:collapse;width:100%;font-size:.92rem;margin:8px 0 14px}
#wz th,#wz td{text-align:left;padding:7px 10px;border-bottom:1px solid var(--line)}
#wz th{font-weight:700;background:var(--soft)}
#wz .opt{display:flex;gap:12px;align-items:flex-start;border:2px solid var(--line);border-radius:12px;padding:12px 14px;cursor:pointer;margin:8px 0}
#wz .opt input{margin-top:5px;accent-color:#00573A;width:18px;height:18px}
#wz .opt small{display:block;color:var(--mut);font-size:.88rem}
#wz .row{display:flex;gap:8px;flex-wrap:wrap;margin:8px 0}
#wz .row label{display:flex;gap:6px;align-items:center;border:2px solid var(--line);border-radius:10px;padding:8px 14px;cursor:pointer}
#wz select,#wz input[type=text],#wz input[type=email],#wz textarea{font:inherit;font-size:1rem;padding:10px 12px;border:1px solid #9AA5A0;border-radius:10px;background:#fff;color:var(--ink);max-width:100%}
#wz textarea{width:100%;min-height:260px;line-height:1.5}
#wz .ehead{display:flex;justify-content:space-between;gap:12px;flex-wrap:wrap;align-items:center;background:#00573A;color:#fff;border-radius:12px;padding:12px 16px;margin-bottom:16px}
#wz .ehead span{font-size:.85rem;display:block}
#wz .timer{font-weight:700;font-size:1.15rem;font-variant-numeric:tabular-nums}
#wz .timer.low{background:#fff;color:#00573A;border-radius:8px;padding:2px 10px}
#wz .eview{display:grid;grid-template-columns:1fr 220px;gap:20px;align-items:start}
#wz .qmeta{font-size:.85rem;font-weight:600;color:var(--mut);margin-bottom:6px}
#wz .qtext{font-size:1.12rem;font-weight:600;max-width:none;white-space:pre-wrap}
#wz .qopt{display:flex;align-items:center;gap:12px;border:2px solid var(--line);border-radius:12px;padding:12px 14px;cursor:pointer;margin:10px 0}
#wz .qopt input{position:absolute;opacity:0;pointer-events:none}
#wz .qopt .lt{flex:0 0 32px;height:32px;border-radius:50%;border:2px solid #00573A;color:#00573A;display:grid;place-items:center;font-weight:700}
#wz .qopt:has(input:checked){border-color:#00573A;background:var(--soft)}
#wz .qopt:has(input:checked) .lt{background:#00573A;color:#fff}
#wz .qopt:has(input:focus-visible){outline:3px solid #00573A;outline-offset:2px}
#wz .qopt.right,#wz .qopt.right:has(input:checked){border-color:#00573A;background:#00573A;color:#fff}
#wz .qopt.right .lt,#wz .qopt.right:has(input:checked) .lt{background:#fff;color:#00573A;border-color:#fff}
#wz .qopt.wrong,#wz .qopt.wrong:has(input:checked){border-style:dashed;border-color:#555;background:var(--soft);color:var(--ink)}
#wz .qopt.wrong .tx{text-decoration:line-through}
#wz .fb{border-radius:12px;padding:14px 16px;margin:6px 0 14px;border-left:5px solid #00573A;background:var(--soft)}
#wz .fb p{margin:6px 0 0;color:var(--mut)}
#wz .fb.no{border-left-color:#555}
#wz .enav{display:flex;gap:10px;flex-wrap:wrap;margin-top:12px}
#wz .eside{background:var(--soft);border-radius:14px;padding:16px;position:sticky;top:12px}
#wz .pal{display:grid;grid-template-columns:repeat(5,1fr);gap:6px;margin:10px 0}
#wz .pb{aspect-ratio:1;border:2px solid #9a9a9a;background:#fff;border-radius:8px;font:600 .9rem inherit;font-family:inherit;color:var(--ink);cursor:pointer;padding:0}
#wz .pb.ans{background:#00573A;color:#fff;border-color:#00573A}
#wz .pb.flg{box-shadow:inset 0 -5px 0 #555;border-style:dashed}
#wz .pb.cur{outline:3px solid #00573A;outline-offset:2px}
#wz .score{display:flex;gap:20px;align-items:center;background:#00573A;color:#fff;border-radius:16px;padding:20px 24px;margin:14px 0}
#wz .score .big{font-weight:800;font-size:3.2rem;line-height:1}
#wz .sd{display:flex;flex-direction:column;gap:2px}
#wz .sd span{font-size:.92rem}
#wz .tr{display:grid;grid-template-columns:minmax(140px,1.4fr) 2fr auto;gap:10px;align-items:center;font-size:.92rem;margin:6px 0}
#wz .bar{height:10px;background:var(--soft);border:1px solid var(--line);border-radius:6px;overflow:hidden;display:block}
#wz .bar i{display:block;height:100%;background:#00573A}
#wz .fl{padding:7px 16px;border:2px solid #00573A;border-radius:999px;background:#fff;color:#00573A;font:600 .92rem inherit;font-family:inherit;cursor:pointer}
#wz .fl[aria-pressed=true]{background:#00573A;color:#fff}
#wz .rv{border:1px solid var(--line);border-left:6px solid #00573A;border-radius:10px;padding:14px 16px;margin-bottom:12px}
#wz .rv.no{border-left-color:#555}
#wz .rv p{margin:4px 0}
#wz .ex{color:var(--mut);font-size:.93rem}
#wz .ca{font-weight:700}
#wz .link{background:none;border:0;color:#00573A;text-decoration:underline;font:inherit;cursor:pointer;padding:4px 0}
#wz .guide label{display:flex;gap:10px;align-items:flex-start;padding:8px 0;border-bottom:1px solid var(--line);cursor:pointer}
#wz .guide input{margin-top:5px;accent-color:#00573A;width:18px;height:18px;flex:0 0 auto}
#wz .guide b{margin-left:auto;white-space:nowrap}
#wz .wq{border:2px solid var(--line);border-radius:14px;padding:14px 16px;margin:12px 0}
#wz .wq.sel{border-color:#00573A}
@media (max-width:820px){#wz .eview{grid-template-columns:1fr}#wz .eside{position:static}#wz .score{flex-direction:column;align-items:flex-start}#wz .tr{grid-template-columns:1fr}}
@media (prefers-reduced-motion:reduce){#wz *{transition:none!important}}
`;

function boot() {
  const BODY = mount.dataset.body || "ican";
  const MODE = mount.dataset.mode || "";
  const B = BODIES[BODY];
  const PASSLBL = B.official === false ? "practice benchmark" : "pass mark";
  const stl = document.createElement("style"); stl.textContent = CSS; document.head.appendChild(stl);
  clear(mount);
  const root = el("div"); root.id = "wz"; mount.appendChild(root);
  if (!B) { root.appendChild(el("p", null, "Unknown exam.")); return; }

  let fb = null, user = null, anonFailed = false, pendingLink = false, notice = "";
  let prog = loadProg(), bankCache = {}, timer = null, sess = null, syncT = null;
  let view = { name: "home" };
  const papersOf = (lv) => lv.papers;
  const liveLevels = B.levels.filter((l) => l.live);
  const allPapers = () => liveLevels.reduce((a, l) => a.concat(l.papers), []);
  const paperById = (id) => allPapers().find((p) => p.id === id);

  /* ---------- progress ---------- */
  function emptyProg() { return { attempts: [], errors: {}, written: {}, updated: 0 }; }
  function loadProg() { const p = lsGet("wz_prog_v1"); return p && p.attempts ? p : emptyProg(); }
  function saveProg() { prog.updated = Date.now(); lsSet("wz_prog_v1", prog); scheduleSync(); }
  function mergeProg(a, b) {
    const seen = {}, att = [];
    [].concat(a.attempts || [], b.attempts || []).forEach((x) => { const k = x.t + "|" + x.paper + "|" + x.mode; if (!seen[k]) { seen[k] = 1; att.push(x); } });
    att.sort((x, y) => y.t - x.t);
    const err = {}; [a.errors || {}, b.errors || {}].forEach((e) => Object.keys(e).forEach((k) => { if (!err[k] || e[k].t > err[k].t) err[k] = e[k]; }));
    const w = {}; [a.written || {}, b.written || {}].forEach((e) => Object.keys(e).forEach((k) => { if (!w[k] || e[k].s > w[k].s) w[k] = e[k]; }));
    return { attempts: att.slice(0, 100), errors: err, written: w, updated: Date.now() };
  }
  function scheduleSync() { if (!fb || !user || user.isAnonymous) return; clearTimeout(syncT); syncT = setTimeout(pushProg, 1500); }
  async function pushProg() {
    try { await fb.F.setDoc(fb.F.doc(fb.db, "users", user.uid), { attempts: prog.attempts, errors: prog.errors, written: prog.written, updated: prog.updated }); } catch (e) { /* offline: stays on device */ }
  }
  async function pullProg() {
    try {
      const s = await fb.F.getDoc(fb.F.doc(fb.db, "users", user.uid));
      if (s.exists()) { prog = mergeProg(prog, s.data()); lsSet("wz_prog_v1", prog); }
      await pushProg();
    } catch (e) { /* ignore */ }
  }
  function record(att) { att.t = Date.now(); att.body = BODY; prog.attempts.unshift(att); prog.attempts = prog.attempts.slice(0, 100); saveProg(); }
  function noteAnswer(q, ok) {
    if (ok) { const e = prog.errors[q.id]; if (e) { e.s = (e.s || 0) + 1; e.t = Date.now(); if (e.s >= 2) delete prog.errors[q.id]; } }
    else { const e = prog.errors[q.id] || { w: 0, s: 0 }; e.w++; e.s = 0; e.t = Date.now(); e.p = q.paper; prog.errors[q.id] = e; }
    saveProg();
  }
  function topicStats(paperId) {
    const m = {};
    prog.attempts.forEach((a) => { if (a.paper !== paperId || !a.topics) return; Object.keys(a.topics).forEach((k) => { const t = m[k] || (m[k] = [0, 0]); t[0] += a.topics[k][0]; t[1] += a.topics[k][1]; }); });
    return m;
  }

  /* ---------- firebase + auth ---------- */
  async function initFb() {
    try {
      const base = "https://www.gstatic.com/firebasejs/" + FB_VERSION + "/";
      const mods = await Promise.all([import(base + "firebase-app.js"), import(base + "firebase-auth.js"), import(base + "firebase-firestore.js")]);
      const app = mods[0].initializeApp(FB_CONFIG);
      fb = { A: mods[1], F: mods[2], auth: mods[1].getAuth(app), db: mods[2].getFirestore(app) };
    } catch (e) { fb = null; }
  }
  function quiet() { return ["home", "paper", "errlog", "admin"].indexOf(view.name) > -1; }
  async function startAuth() {
    if (!fb) { render(); return; }
    pendingLink = fb.A.isSignInWithEmailLink(fb.auth, location.href);
    fb.A.onAuthStateChanged(fb.auth, async (u) => {
      if (!u) { try { await fb.A.signInAnonymously(fb.auth); } catch (e) { anonFailed = true; user = null; if (quiet()) render(); } return; }
      user = u;
      if (pendingLink) { await completeLink(); return; }
      if (!u.isAnonymous) await pullProg();
      if (quiet()) render();
    });
  }
  async function completeLink() {
    pendingLink = false;
    let email = lsGet("wz_email");
    if (!email) email = window.prompt("Please confirm your email address to finish signing in:");
    if (email) {
      const cred = fb.A.EmailAuthProvider.credentialWithLink(email, location.href);
      try {
        if (user && user.isAnonymous) {
          try { await fb.A.linkWithCredential(user, cred); }
          catch (e) { if (e.code === "auth/credential-already-in-use" || e.code === "auth/email-already-in-use") await fb.A.signInWithCredential(fb.auth, cred); else throw e; }
        } else await fb.A.signInWithCredential(fb.auth, cred);
      } catch (e) { notice = "The sign-in link did not work: " + (e.code || e.message); }
    }
    try { history.replaceState(null, "", location.pathname + location.hash); } catch (e) { /* ignore */ }
    lsDel("wz_email");
    user = fb.auth.currentUser;
    if (user && !user.isAnonymous) await pullProg();
    render();
  }
  async function google() {
    if (!fb) { notice = "Sign-in is unavailable right now."; render(); return; }
    const prov = new fb.A.GoogleAuthProvider();
    try {
      if (user && user.isAnonymous) {
        try { await fb.A.linkWithPopup(user, prov); }
        catch (e) { if (e.code === "auth/credential-already-in-use") await fb.A.signInWithCredential(fb.auth, fb.A.GoogleAuthProvider.credentialFromError(e)); else throw e; }
      } else await fb.A.signInWithPopup(fb.auth, prov);
      user = fb.auth.currentUser; notice = "";
      await pullProg();
    } catch (e) { if (e.code !== "auth/popup-closed-by-user" && e.code !== "auth/cancelled-popup-request") notice = "Sign-in failed: " + (e.code || e.message); }
    render();
  }
  async function sendLink(email) {
    try {
      await fb.A.sendSignInLinkToEmail(fb.auth, email, { url: location.origin + location.pathname, handleCodeInApp: true });
      lsSet("wz_email", email); notice = "We emailed a sign-in link to " + email + ". Open it on this device to finish signing in.";
    } catch (e) { notice = "Could not send the link: " + (e.code || e.message); }
    render();
  }
  async function signOut() {
    try { await fb.A.signOut(fb.auth); } catch (e) { /* ignore */ }
    prog = emptyProg(); lsSet("wz_prog_v1", prog); notice = "You are signed out. Sign in again to see your saved progress."; render();
  }
  async function deleteAccount() {
    if (!window.confirm("Delete your account and all saved progress? This cannot be undone.")) return;
    try {
      await fb.F.deleteDoc(fb.F.doc(fb.db, "users", user.uid));
      await fb.A.deleteUser(fb.auth.currentUser);
      prog = emptyProg(); lsSet("wz_prog_v1", prog); notice = "Your account and saved progress have been deleted.";
    } catch (e) { notice = e.code === "auth/requires-recent-login" ? "For security, please sign out, sign in again, then delete your account." : "Could not delete the account: " + (e.code || e.message); }
    render();
  }
  function authBar() {
    const bar = el("div", "bar2"); const l = el("div", "l"); bar.appendChild(l);
    if (!fb) { l.appendChild(el("span", null, "Offline mode: your progress is saved on this device only.")); return bar; }
    if (user && !user.isAnonymous) {
      l.appendChild(el("span", null, "Signed in as " + (user.email || "your account") + ". Progress syncs across your devices."));
      const r = el("div", "l"); r.appendChild(btn("Sign out", "b4", signOut)); r.appendChild(btn("Delete my account", "b4", deleteAccount)); bar.appendChild(r);
      return bar;
    }
    l.appendChild(el("span", null, anonFailed ? "Practising on this device only. Sign in to save progress across devices." : "Practising as a guest. Sign in to save your progress across devices."));
    const r = el("div", "l");
    r.appendChild(btn("Sign in with Google", "b3", google));
    const f = el("form", "l"); const em = el("input"); em.type = "email"; em.placeholder = "Email for a sign-in link"; em.setAttribute("aria-label", "Email address"); em.required = true;
    f.appendChild(em); f.appendChild(btn("Email me a link", "b4")); f.lastChild.type = "submit";
    f.onsubmit = (ev) => { ev.preventDefault(); if (em.value.trim()) sendLink(em.value.trim()); };
    r.appendChild(f); bar.appendChild(r);
    return bar;
  }
  function msg(t) { return el("div", "msg", t); }

  /* ---------- question bank ---------- */
  async function loadBank(paperId) {
    const key = BODY + "_" + paperId;
    if (bankCache[key]) return bankCache[key];
    let items = null, source = "";
    if (fb && user) {
      try {
        const ms = await fb.F.getDoc(fb.F.doc(fb.db, "bankMeta", key));
        if (ms.exists()) {
          const m = ms.data(), c = lsGet("wz_bank_" + key);
          if (c && c.v === m.v) { items = c.items; source = "live"; }
          else {
            const arr = [];
            for (let i = 1; i <= m.chunks; i++) { const s = await fb.F.getDoc(fb.F.doc(fb.db, "bank", key + "_" + i)); if (s.exists()) arr.push.apply(arr, s.data().items || []); }
            items = arr; lsSet("wz_bank_" + key, { v: m.v, items: arr }); source = "live";
          }
        }
      } catch (e) { items = null; }
    }
    if (!items) { try { const r = await fetch(DATA_BASE + BODY + "-" + paperId + ".json"); items = await r.json(); source = "sample"; } catch (e) { items = []; source = "none"; } }
    return (bankCache[key] = { items: items, source: source });
  }
  function pickWeighted(items, paper, n) {
    const by = {}; paper.topics.forEach((t) => { by[t.k] = shuffle(items.filter((i) => i.topic === t.k)); });
    const al = paper.topics.map((t) => { const x = t.w * n / 100, f = Math.floor(x); return { k: t.k, n: f, r: x - f }; });
    let left = n - al.reduce((s, a) => s + a.n, 0);
    al.slice().sort((a, b) => b.r - a.r).forEach((a) => { if (left > 0) { a.n++; left--; } });
    let out = [], rest = [];
    al.forEach((a) => { out = out.concat(by[a.k].slice(0, a.n)); rest = rest.concat(by[a.k].slice(a.n)); });
    if (out.length < n) out = out.concat(shuffle(rest).slice(0, n - out.length));
    return shuffle(out).slice(0, n);
  }
  const mcqs = (items) => items.filter((i) => i.type === "mcq");
  const writs = (items) => items.filter((i) => i.type === "written");
  const topicName = (paper, k) => { const t = paper.topics.find((x) => x.k === k); return t ? t.n : k; };

  function stop() { if (timer) { clearInterval(timer); timer = null; } }
  function top() { try { mount.scrollIntoView({ block: "start" }); } catch (e) { /* ignore */ } }
  const KIND = { drill: "Topic drill", otest: "Full objective test", secA: "Section A mock", errlog: "Error log practice", written: "Written practice", sim: "Full paper simulator" };
  const L = ["A", "B", "C", "D"];

  /* ---------- home ---------- */
  function home() {
    view = { name: "home" }; stop(); clear(root); root.appendChild(authBar());
    if (notice) { root.appendChild(msg(notice)); notice = ""; }
    const saved = lsGet("wz_sess");
    if (saved && saved.qs && !saved.done && saved.body === BODY) {
      const rb = el("div", "msg"); rb.appendChild(el("p", null, "You have an unfinished " + (KIND[saved.kind] || "session") + " (" + Object.keys(saved.ans).length + " of " + saved.qs.length + " answered)."));
      const a = el("div", "acts"); a.appendChild(btn("Resume", "b3", () => { sess = saved; view = { name: "run" }; runner(); })); a.appendChild(btn("Discard", "b4", () => { lsDel("wz_sess"); home(); })); rb.appendChild(a); root.appendChild(rb);
    }
    root.appendChild(hd("h2", B.name + " exam practice"));
    if (!liveLevels.length) {
      root.appendChild(el("p", null, B.full + " practice is coming soon. See the exam prep hub for the bodies that are open now."));
      return;
    }
    root.appendChild(el("p", "note", B.full + (B.topicNote || ". Original practice questions arranged by the published syllabus topics and weightings.")));
    const mine = prog.attempts.filter((a) => a.body === BODY);
    const m = mine.filter((a) => a.type === "mcq");
    const avg = m.length ? Math.round(m.reduce((s, a) => s + pct(a.correct, a.n), 0) / m.length) : null;
    const st = el("div", "stat");
    [[mine.length, "attempts"], [avg == null ? "-" : avg + "%", "average on MCQs"], [Object.keys(prog.errors).length, "questions in your error log"], [Object.keys(prog.written).length, "written questions marked"]].forEach((x) => { const d = el("div"); d.appendChild(el("b", null, String(x[0]))); d.appendChild(el("span", null, x[1])); st.appendChild(d); });
    root.appendChild(st);
    if (Object.keys(prog.errors).length) root.appendChild(btn("Open my error log", "b4", errlog));
    B.levels.forEach((lv) => {
      root.appendChild(hd("h3", lv.name + " level", 3));
      const g = el("div", "grid");
      lv.papers.forEach((p) => {
        if (lv.live) {
          const c = el("button", "card"); c.type = "button"; c.appendChild(el("span", "cn", p.name)); c.appendChild(el("span", "cm", p.fmt.kind === "case" ? (p.fmt.card || "Pre-seen case study: one report, " + dur(p.fmt.minutes)) : p.fmt.kind === "ot" ? p.fmt.mcq + " objective test questions, " + (p.fmt.minutes / 60) + " hours" : p.fmt.kind === "as" ? p.fmt.mcq + " MCQs + " + p.fmt.written + " written questions, " + (p.fmt.minutes / 60) + " hours" : p.fmt.kind === "skills" ? (p.fmt.secs.length === 3 ? "7 written questions: 1 compulsory + 4 chosen" : p.fmt.written + " compulsory written questions, " + (p.fmt.minutes / 60) + " hours") : p.fmt.mcq + " MCQs + " + p.fmt.written + " written questions (answer " + p.fmt.choose + ")")); c.onclick = () => paperScreen(p.id); g.appendChild(c);
        } else { const c = el("div", "card off"); c.appendChild(el("span", "cn", p.name)); c.appendChild(el("span", "cm", "Coming soon")); g.appendChild(c); }
      });
      root.appendChild(g);
    });
    root.appendChild(el("p", "note", (B.official === false ? "Practice benchmark for each paper is " + B.pass + "%. Please check the official pass mark with " + B.name + ". " : "Pass mark for each " + B.name + " paper is " + B.pass + "%. ") + "Practice results here do not predict exam results."));
    if (MODE !== "admin") top();
  }

  /* ---------- paper screen ---------- */
  async function paperScreen(pid) {
    view = { name: "paper", pid: pid }; stop(); clear(root); root.appendChild(authBar());
    if (notice) { root.appendChild(msg(notice)); notice = ""; }
    const P = paperById(pid);
    root.appendChild(btn("← All papers", "b4", home));
    root.appendChild(hd("h2", B.name + " " + P.name));
    const ld = el("p", "note", "Loading questions..."); root.appendChild(ld);
    const bank = await loadBank(pid);
    if (view.name !== "paper" || view.pid !== pid) return;
    ld.remove();
    const M = mcqs(bank.items), W = writs(bank.items), f = P.fmt;
    if (f.kind === "skills") { skillsScreen(pid, P, bank, W); return; }
    if (f.kind === "case") { caseScreen(pid, P, bank, W); return; }
    const OT = f.kind === "ot";
    if (bank.source === "sample") root.appendChild(msg("You are seeing the starter sample set. The full question bank loads once it is published."));
    if (bank.source === "none") root.appendChild(msg("Questions could not be loaded. Check your connection and try again."));
    const AS = f.kind === "as";
    if (AS) root.appendChild(el("p", null, (B.official === false ? "Practice format (modelled on a common layout, not the official " + B.name + " format): " : "Real exam format: ") + "Section A has " + f.mcq + " multiple-choice questions of " + f.mmark + " marks each (" + (f.mcq * f.mmark) + " marks). Section B has " + f.written + " written questions of " + f.wmix.join(", ") + " marks (" + f.bmax + " marks), all compulsory. Time: " + Math.floor(f.minutes / 60) + " hours plus " + f.reading + " minutes' reading time. " + (B.official === false ? "Practice benchmark " : "Pass mark ") + B.pass + "%."));
    else if (OT) root.appendChild(el("p", null, (B.official === false ? "Practice format (modelled on a common layout, not the official " + B.name + " format): " : "Real exam format: ") + f.mcq + " objective test questions in " + (f.minutes / 60) + " hours, all multiple choice. " + (B.official === false ? "Practice benchmark " : "Pass mark ") + B.pass + "%."));
    else root.appendChild(el("p", null, (B.official === false ? "Practice format (modelled on a common layout, not the official " + B.name + " format): Section A has " : "Real exam format: Section A has ") + f.mcq + " multiple-choice questions (" + f.mcq + " marks). Section B has " + f.written + " questions of " + f.wmarks + " marks each; you answer " + f.choose + ". Time: " + Math.floor(f.minutes / 60) + " hours plus " + f.reading + " minutes' reading time. " + (B.official === false ? "Practice benchmark " : "Pass mark ") + B.pass + "%."));
    const ts = topicStats(pid), tb = el("table"); const hr = el("tr");
    ["Topic", "Weight", "MCQs here", "Your accuracy"].forEach((h) => hr.appendChild(el("th", null, h))); tb.appendChild(hr);
    P.topics.forEach((t) => { const r = el("tr"); const s = ts[t.k]; [t.k + ". " + t.n, t.w + "%", String(M.filter((q) => q.topic === t.k).length), s ? pct(s[0], s[1]) + "% (" + s[0] + "/" + s[1] + ")" : "-"].forEach((x) => r.appendChild(el("td", null, x))); tb.appendChild(r); });
    root.appendChild(tb);

    // topic drill
    root.appendChild(hd("h3", "1. Topic drill (multiple choice)", 3));
    root.appendChild(el("p", "note", "Practice mode: you see the answer and explanation straight after each question."));
    const tsel = el("select"); tsel.setAttribute("aria-label", "Topic");
    const o0 = el("option", null, "All topics"); o0.value = ""; tsel.appendChild(o0);
    P.topics.forEach((t) => { const o = el("option", null, t.k + ". " + t.n); o.value = t.k; tsel.appendChild(o); });
    const nsel = el("select"); nsel.setAttribute("aria-label", "Number of questions"); [5, 10, 20].forEach((n) => { const o = el("option", null, n + " questions"); o.value = n; nsel.appendChild(o); }); nsel.value = 10;
    const ra = el("div", "acts"); ra.appendChild(tsel); ra.appendChild(nsel);
    ra.appendChild(btn("Start drill", "b3", () => { const pool = shuffle(M.filter((q) => !tsel.value || q.topic === tsel.value)).slice(0, +nsel.value); if (!pool.length) { notice = "No questions yet for that topic."; paperScreen(pid); return; } startMcq("drill", pid, pool, "practice", 0); }));
    root.appendChild(ra);

    // section A mock
    root.appendChild(hd("h3", OT ? "2. Full objective test (timed)" : "2. Section A mock (timed)", 3));
    const nA = Math.min(f.mcq, M.length), mins = OT ? Math.round(nA * (f.minutes / f.mcq)) : Math.round(nA * (f.minutes / 100) * (f.mmark || 1));
    root.appendChild(el("p", "note", nA < f.mcq ? "Only " + M.length + " questions are available so far, so this mock has " + nA + " (guide time " + mins + " minutes)." : f.mcq + " questions chosen by syllabus weighting. Guide time " + mins + " minutes (the same pace as the real paper). No feedback until you submit."));
    const ma = el("div", "acts"); const bA = btn(OT ? "Start the full objective test" : "Start Section A mock", "b3", () => startMcq(OT ? "otest" : "secA", pid, pickWeighted(M, P, nA), "mock", mins * 60)); bA.disabled = nA < 5; ma.appendChild(bA); root.appendChild(ma);

    // written
    if (!OT) {
    root.appendChild(hd("h3", "3. Written practice (Section B style)", 3));
    root.appendChild(el("p", "note", "Write your answer, then reveal the marking guide and mark yourself honestly, point by point."));
    if (!W.length) root.appendChild(el("p", "note", "No written questions yet for this paper."));
    W.forEach((q) => {
      const c = el("div", "wq"); c.appendChild(el("b", null, q.title || "Written question")); c.appendChild(el("div", "cm", "Topic " + q.topic + ". " + topicName(P, q.topic) + " · " + q.marks + " marks" + (prog.written[q.id] ? " · best " + prog.written[q.id].s + "/" + prog.written[q.id].m : "")));
      const a = el("div", "acts"); a.appendChild(btn("Attempt", "b4", () => openWritten(pid, q))); c.appendChild(a); root.appendChild(c);
    });

    // simulator
    root.appendChild(hd("h3", "4. Full paper simulator", 3));
    const can = M.length >= f.mcq && (f.wmix ? !!pickWritten(W, f) : W.length >= f.written);
    root.appendChild(el("p", "note", can ? "Section A and Section B in one sitting: " + f.reading + " minutes' reading time, then " + Math.floor(f.minutes / 60) + " hours. " + (AS ? "Answer all " + f.written + " written questions (" + f.wmix.join(", ") + " marks)." : "Choose " + f.choose + " of " + f.written + " written questions.") + " Written answers are self-marked at the end." : "Unlocks when this paper has at least " + f.mcq + " multiple-choice questions and enough written questions" + (AS ? " (at least one of " + Math.max.apply(null, f.wmix) + " marks and two of " + Math.min.apply(null, f.wmix) + " marks)" : " (" + f.written + ")") + ". Now: " + M.length + " and " + W.length + "."));
    const sa = el("div", "acts"); const sb = btn("Start the simulator", "b3", () => startSim(pid, M, W)); sb.disabled = !can; sa.appendChild(sb); root.appendChild(sa);
    }

    // error log
    const myErr = Object.keys(prog.errors).filter((id) => M.some((q) => q.id === id));
    root.appendChild(hd("h3", (OT ? "3" : "5") + ". My error log", 3));
    root.appendChild(el("p", "note", myErr.length ? myErr.length + " question(s) you got wrong are waiting. Get each one right twice in a row to clear it." : "Questions you get wrong are collected here for revision."));
    const ea = el("div", "acts"); const eb = btn("Practise my errors", "b3", () => startMcq("errlog", pid, shuffle(M.filter((q) => prog.errors[q.id])).slice(0, 20), "practice", 0)); eb.disabled = !myErr.length; ea.appendChild(eb); root.appendChild(ea);
    top();
  }
  function errlog() {
    view = { name: "errlog" }; clear(root); root.appendChild(authBar());
    root.appendChild(btn("← Back", "b4", home)); root.appendChild(hd("h2", "My error log"));
    const keys = Object.keys(prog.errors);
    if (!keys.length) { root.appendChild(el("p", null, "Nothing here yet. Questions you get wrong will be collected for revision.")); return; }
    allPapers().forEach((P) => {
      const n = keys.filter((k) => prog.errors[k].p === P.id).length;
      if (n) { root.appendChild(el("p", null, P.name + ": " + n + " question(s)")); root.appendChild(btn("Open " + P.name, "b4", () => paperScreen(P.id))); }
    });
  }

  /* ---------- multiple-choice runner ---------- */
  function startMcq(kind, pid, items, mode, limit) {
    sess = { kind: kind, body: BODY, paper: pid, mode: mode, qs: items.map((q) => ({ q: q, perm: shuffle([0, 1, 2, 3]) })), ans: {}, flag: {}, locked: {}, idx: 0, used: 0, limit: limit || 0, done: false };
    lsSet("wz_sess", sess); view = { name: "run" }; runner();
  }
  let tEl = null, qv = null;
  function runner() {
    stop(); clear(root); const P = paperById(sess.paper);
    const head = el("div", "ehead"), info = el("div"); info.appendChild(el("b", null, B.name + " " + P.name)); info.appendChild(el("span", null, KIND[sess.kind] + (sess.mode === "mock" ? " (timed)" : "")));
    head.appendChild(info); tEl = el("div", "timer"); head.appendChild(tEl); root.appendChild(head);
    qv = el("div", "eview"); root.appendChild(qv); tick0();
    timer = setInterval(() => { sess.used++; tick0(); if (sess.used % 10 === 0) lsSet("wz_sess", sess); if (sess.limit && sess.used >= sess.limit) finishMcq(true); }, 1000);
    paintQ(); top();
  }
  function tick0() { if (!tEl) return; if (sess.limit) { const left = sess.limit - sess.used; tEl.textContent = "Time left " + fmt(left); tEl.className = "timer" + (left <= 60 ? " low" : ""); } else tEl.textContent = "Time " + fmt(sess.used); }
  function paintQ() {
    clear(qv); const n = sess.qs.length, k = sess.idx, Q = sess.qs[k], q = Q.q, P = paperById(sess.paper);
    const main = el("div"); main.appendChild(el("div", "qmeta", "Question " + (k + 1) + " of " + n + " · " + topicName(P, q.topic)));
    main.appendChild(el("p", "qtext", q.q));
    const grp = el("div"); grp.setAttribute("role", "radiogroup"); grp.setAttribute("aria-label", "Answer options");
    const locked = sess.mode === "practice" && sess.locked[k];
    Q.perm.forEach((orig, pos) => {
      const lab = el("label", "qopt"); const i = el("input"); i.type = "radio"; i.name = "wzq"; i.checked = sess.ans[k] === orig; i.disabled = !!locked;
      if (locked) { if (orig === q.a) lab.className += " right"; else if (sess.ans[k] === orig) lab.className += " wrong"; }
      i.onchange = () => choose(k, orig);
      lab.appendChild(i); lab.appendChild(el("span", "lt", L[pos])); lab.appendChild(el("span", "tx", q.o[orig])); grp.appendChild(lab);
    });
    main.appendChild(grp);
    if (locked) {
      const ok = sess.ans[k] === q.a, fbk = el("div", "fb " + (ok ? "ok" : "no")); fbk.setAttribute("role", "status");
      fbk.appendChild(el("b", null, ok ? "Correct. " : "Not quite. ")); if (!ok) fbk.appendChild(document.createTextNode("The right answer is " + L[Q.perm.indexOf(q.a)] + ": " + q.o[q.a] + ". "));
      fbk.appendChild(el("p", null, q.e)); if (q.trap) fbk.appendChild(el("p", null, "Watch out: " + q.trap));
      const rp = el("button", "link", "Report a problem with this question"); rp.type = "button"; rp.onclick = () => report(q); fbk.appendChild(rp); main.appendChild(fbk);
    }
    const nav = el("div", "enav"); const pv = btn("Previous", "b4", () => go(k - 1)); pv.disabled = k === 0; nav.appendChild(pv);
    nav.appendChild(btn(sess.flag[k] ? "Unflag" : "Flag for review", "b4", () => { if (sess.flag[k]) delete sess.flag[k]; else sess.flag[k] = true; lsSet("wz_sess", sess); paintQ(); }));
    if (k < n - 1) nav.appendChild(btn("Next", "b3", () => go(k + 1))); else nav.appendChild(btn("Submit", "b3", () => finishMcq(false)));
    main.appendChild(nav); qv.appendChild(main);
    const side = el("div", "eside"); side.appendChild(el("b", null, "Questions")); const pal = el("div", "pal");
    for (let j = 0; j < n; j++) { const b = el("button", "pb" + (j === k ? " cur" : "") + (sess.ans[j] !== undefined ? " ans" : "") + (sess.flag[j] ? " flg" : ""), String(j + 1)); b.type = "button"; b.setAttribute("aria-label", "Question " + (j + 1) + (sess.ans[j] !== undefined ? ", answered" : ", unanswered") + (sess.flag[j] ? ", flagged" : "")); b.onclick = () => go(j); pal.appendChild(b); }
    side.appendChild(pal); const sb = btn("Submit now", "b4", () => finishMcq(false)); sb.style.width = "100%"; side.appendChild(sb); qv.appendChild(side);
  }
  function go(i) { if (i < 0 || i >= sess.qs.length) return; sess.idx = i; lsSet("wz_sess", sess); paintQ(); }
  function choose(k, orig) {
    if (sess.mode === "practice" && sess.locked[k]) return;
    sess.ans[k] = orig;
    if (sess.mode === "practice") { sess.locked[k] = true; noteAnswer(sess.qs[k].q, orig === sess.qs[k].q.a); }
    lsSet("wz_sess", sess); paintQ();
  }
  document.addEventListener("keydown", (e) => {
    if (view.name !== "run" || !sess || sess.done || !root.contains(qv)) return;
    const t = e.target && e.target.tagName; if ((t === "INPUT" && e.target.type !== "radio") || t === "TEXTAREA" || t === "SELECT") return;
    if (e.ctrlKey || e.metaKey || e.altKey) return;
    const k = sess.idx, Q = sess.qs[k], key = e.key, li = "abcd".indexOf(key.toLowerCase());
    if (key.length === 1 && li > -1) { choose(k, Q.perm[li]); e.preventDefault(); }
    else if (key === "ArrowRight") go(k + 1); else if (key === "ArrowLeft") go(k - 1);
    else if (key.toLowerCase() === "f") { if (sess.flag[k]) delete sess.flag[k]; else sess.flag[k] = true; paintQ(); }
  });
  function finishMcq(timeUp) {
    const n = sess.qs.length; let un = 0; for (let j = 0; j < n; j++) if (sess.ans[j] === undefined) un++;
    if (!timeUp && un > 0 && !window.confirm("You have " + un + " unanswered question" + (un > 1 ? "s" : "") + ". Submit anyway?")) return;
    stop(); let correct = 0; const topics = {}, wrong = [];
    sess.qs.forEach((Q, j) => { const ok = sess.ans[j] === Q.q.a; if (ok) correct++; else wrong.push(Q.q); const t = topics[Q.q.topic] || (topics[Q.q.topic] = [0, 0]); t[1]++; if (ok) t[0]++; if (sess.mode === "mock" && sess.ans[j] !== undefined) noteAnswer(Q.q, ok); else if (sess.mode === "mock") noteAnswer(Q.q, false); });
    record({ paper: sess.paper, mode: sess.kind, type: "mcq", n: n, correct: correct, topics: topics, used: sess.used });
    lsDel("wz_sess"); sess.done = true; view = { name: "result" };
    mcqResults({ timeUp: timeUp, correct: correct, n: n, un: un, topics: topics, wrong: wrong });
  }
  function mcqResults(R) {
    clear(root); root.appendChild(authBar()); const s = sess, P = paperById(s.paper), p = pct(R.correct, R.n);
    root.appendChild(hd("h2", R.timeUp ? "Time is up. Here are your results" : "Your results"));
    const sc = el("div", "score"); sc.appendChild(el("div", "big", p + "%")); const d = el("div", "sd"); d.appendChild(el("b", null, R.correct + " of " + R.n + " correct"));
    d.appendChild(el("span", null, (R.n - R.correct - R.un) + " wrong · " + R.un + " unanswered · time " + fmt(s.used))); d.appendChild(el("span", null, p >= B.pass ? "At or above the " + B.pass + "% " + PASSLBL + "." : "Below the " + B.pass + "% " + PASSLBL + ". Review and try again.")); sc.appendChild(d); root.appendChild(sc);
    const ks = Object.keys(R.topics);
    if (ks.length > 1) { root.appendChild(hd("h3", "By topic", 3)); ks.sort().forEach((k) => { const t = R.topics[k], r = el("div", "tr"); r.appendChild(el("span", null, k + ". " + topicName(P, k))); const bar = el("span", "bar"), fi = el("i"); fi.style.width = pct(t[0], t[1]) + "%"; bar.appendChild(fi); r.appendChild(bar); r.appendChild(el("span", null, t[0] + "/" + t[1])); root.appendChild(r); }); }
    const acts = el("div", "acts");
    if (R.wrong.length) acts.appendChild(btn("Practise the " + R.wrong.length + " I missed", "b3", () => startMcq("errlog", s.paper, R.wrong, "practice", 0)));
    acts.appendChild(btn("Back to " + P.name, "b4", () => paperScreen(s.paper))); acts.appendChild(btn("All papers", "b4", home)); root.appendChild(acts);
    root.appendChild(hd("h3", "Review your answers", 3));
    const fl = el("div", "tabs"), list = el("div"); let cur = "all";
    [["all", "All"], ["wrong", "Wrong or unanswered"], ["flag", "Flagged"]].forEach((f) => { const b = el("button", "fl", f[1]); b.type = "button"; b.setAttribute("aria-pressed", f[0] === "all" ? "true" : "false"); b.onclick = () => { cur = f[0]; Array.prototype.forEach.call(fl.children, (x) => x.setAttribute("aria-pressed", x === b ? "true" : "false")); draw(); }; fl.appendChild(b); });
    root.appendChild(fl); root.appendChild(list);
    function draw() {
      clear(list);
      s.qs.forEach((Q, j) => {
        const q = Q.q, a = s.ans[j], ok = a === q.a; if (cur === "wrong" && ok) return; if (cur === "flag" && !s.flag[j]) return;
        const c = el("div", "rv " + (ok ? "ok" : "no")); c.appendChild(el("div", "qmeta", "Q" + (j + 1) + " · " + topicName(P, q.topic) + (s.flag[j] ? " · flagged" : "")));
        c.appendChild(el("p", "qtext", q.q)); c.appendChild(el("p", null, "Your answer: " + (a === undefined ? "not answered" : L[Q.perm.indexOf(a)] + ". " + q.o[a])));
        if (!ok) c.appendChild(el("p", "ca", "Correct answer: " + L[Q.perm.indexOf(q.a)] + ". " + q.o[q.a]));
        c.appendChild(el("p", "ex", q.e)); if (q.trap && !ok) c.appendChild(el("p", "ex", "Watch out: " + q.trap));
        const rp = el("button", "link", "Report a problem with this question"); rp.type = "button"; rp.onclick = () => report(q); c.appendChild(rp); list.appendChild(c);
      });
      if (!list.firstChild) list.appendChild(el("p", "note", "Nothing to show here."));
    }
    draw(); top();
  }
  async function report(q) {
    if (!fb || !user) { window.alert("Reporting needs a connection. Please try again later."); return; }
    const note = window.prompt("What is wrong with this question? (up to 400 characters)"); if (!note) return;
    try { await fb.F.addDoc(fb.F.collection(fb.db, "reports"), { qid: q.id, body: BODY, paper: q.paper, note: note.slice(0, 400), uid: user.uid, t: Date.now() }); window.alert("Thank you. We will review it."); }
    catch (e) { window.alert("The report could not be sent."); }
  }

  /* ---------- Skills level: written-only papers ---------- */
  function skillsScreen(pid, P, bank, W) {
    const f = P.fmt;
    if (bank.source === "sample") root.appendChild(msg("You are seeing the starter sample set. The full question bank loads once it is published."));
    if (bank.source === "none") root.appendChild(msg("Questions could not be loaded. Check your connection and try again."));
    root.appendChild(el("p", null, (B.official === false ? "Practice format (modelled on a common layout, not the official " + B.name + " format): " : "Real exam format: ") + (f.secs.length === 3 ? "seven written questions. Section A is one compulsory 30-mark question. In Section B you answer two of three questions (20 marks each). In Section C you answer two of three questions (15 marks each)." : f.secs.map((S) => "Section " + S.s + (S.choose === S.n ? (S.n === 1 ? " is one compulsory " + S.marks + "-mark question." : " has " + S.n + " compulsory questions of " + S.marks + " marks each.") : ": answer " + S.choose + " of " + S.n + " questions of " + S.marks + " marks each.")).join(" ")) + " Time: " + Math.floor(f.minutes / 60) + " hours plus " + f.reading + " minutes' reading time. " + (B.official === false ? "Practice benchmark " : "Pass mark ") + B.pass + "%."));
    const tb = el("table"), hr = el("tr"); ["Topic", "Weight", "Questions here", "Your best marks"].forEach((h) => hr.appendChild(el("th", null, h))); tb.appendChild(hr);
    P.topics.forEach((t) => {
      const qs = W.filter((q) => q.topic === t.k), done = qs.filter((q) => prog.written[q.id]);
      const sc = done.reduce((a, q) => a + prog.written[q.id].s, 0), mx = done.reduce((a, q) => a + prog.written[q.id].m, 0);
      const r = el("tr"); [t.k + ". " + t.n, t.w + "%", String(qs.length), mx ? pct(sc, mx) + "% (" + done.length + " marked)" : "-"].forEach((x) => r.appendChild(el("td", null, x))); tb.appendChild(r);
    });
    root.appendChild(tb);
    root.appendChild(hd("h3", "1. Written practice", 3));
    root.appendChild(el("p", "note", "Pick a question, write your answer, then reveal the marking guide and mark yourself honestly, point by point."));
    f.secs.forEach((S) => {
      const list = W.filter((q) => q.sect === S.s);
      root.appendChild(hd("h3", "Section " + S.s + (S.choose === S.n ? " (compulsory, " : " (") + S.marks + " marks)", 4));
      if (!list.length) root.appendChild(el("p", "note", "No questions yet in this section."));
      list.forEach((q) => {
        const c = el("div", "wq"); c.appendChild(el("b", null, q.title || "Written question"));
        c.appendChild(el("div", "cm", "Topic " + q.topic + ". " + topicName(P, q.topic) + " · " + q.marks + " marks" + (prog.written[q.id] ? " · best " + prog.written[q.id].s + "/" + prog.written[q.id].m : "")));
        const a = el("div", "acts"); a.appendChild(btn("Attempt", "b4", () => openWritten(pid, q))); c.appendChild(a); root.appendChild(c);
      });
    });
    root.appendChild(hd("h3", "2. Full paper simulator", 3));
    const have = f.secs.map((S) => W.filter((q) => q.sect === S.s).length), can = f.secs.every((S, i) => have[i] >= S.n);
    root.appendChild(el("p", "note", can ? "All sections in one sitting: " + f.reading + " minutes' reading time, then " + Math.floor(f.minutes / 60) + " hours. " + f.secs.map((S) => S.choose === S.n ? "Section " + S.s + " is compulsory." : "In Section " + S.s + " answer " + S.choose + " of " + S.n + ".").join(" ") + " Written answers are self-marked at the end." : "Unlocks when the paper has at least " + f.secs.map((S) => S.n + " Section " + S.s).join(", ") + " questions. Now: " + have.join(", ") + "."));
    const sa = el("div", "acts"); const sb = btn("Start the simulator", "b3", () => startSimSkills(pid, W)); sb.disabled = !can; sa.appendChild(sb); root.appendChild(sa);
    top();
  }
  function startSimSkills(pid, W) {
    const P = paperById(pid), f = P.fmt, sim = { phase: "read", t: 0, sec: {}, chosen: {}, draft: {} };
    f.secs.forEach((S) => { sim.sec[S.s] = shuffle(W.filter((q) => q.sect === S.s)).slice(0, S.n); });
    view = { name: "sim" }; stop(); clear(root);
    const head = el("div", "ehead"), info = el("div"); info.appendChild(el("b", null, B.name + " " + P.name + " - full paper")); const ph = el("span"); info.appendChild(ph); head.appendChild(info);
    const tmr = el("div", "timer"); head.appendChild(tmr); root.appendChild(head);
    const bar = el("div", "acts"); const skip = btn("Skip reading time and start writing", "b4", () => { sim.phase = "write"; sim.t = 0; lock(); upd(); }); bar.appendChild(skip); root.appendChild(bar);
    const tabs = el("div", "tabs"), panes = {}, tbs = {}, cnts = {}, boxes = [];
    f.secs.forEach((S) => { const b = el("button", "fl", "Section " + S.s + (S.choose === S.n ? " (compulsory)" : " (answer " + S.choose + " of " + S.n + ")")); b.type = "button"; tabs.appendChild(b); tbs[S.s] = b; panes[S.s] = el("div"); });
    root.appendChild(tabs); f.secs.forEach((S) => root.appendChild(panes[S.s]));
    function show(w) { f.secs.forEach((S) => { panes[S.s].style.display = S.s === w ? "" : "none"; tbs[S.s].setAttribute("aria-pressed", S.s === w ? "true" : "false"); }); }
    f.secs.forEach((S) => { tbs[S.s].onclick = () => show(S.s); });
    function count() {
      f.secs.forEach((S) => { if (S.choose === S.n) { cnts[S.s].textContent = "Compulsory: you must answer this question."; return; } const n = sim.sec[S.s].filter((q) => sim.chosen[q.id]).length; cnts[S.s].textContent = "Chosen " + n + " of " + S.choose + ". You may answer at most " + S.choose + "."; });
      boxes.forEach((x) => { if (!x.cb) return; const S = f.secs.find((z) => z.s === x.s), n = sim.sec[x.s].filter((q) => sim.chosen[q.id]).length; x.cb.disabled = sim.phase === "read" || (!x.cb.checked && n >= S.choose); });
    }
    f.secs.forEach((S) => {
      const pane = panes[S.s], comp = S.choose === S.n, cnt = el("p", "note"); pane.appendChild(cnt); cnts[S.s] = cnt;
      sim.sec[S.s].forEach((q, k) => {
        const c = el("div", "wq"); c.appendChild(el("div", "qmeta", "Question " + S.s + (comp ? "" : (k + 1)) + " · " + q.marks + " marks")); c.appendChild(el("p", "qtext", q.q));
        const ta = el("textarea"); ta.setAttribute("aria-label", "Your answer to Section " + S.s + " question " + (k + 1)); ta.oninput = () => { sim.draft[q.id] = ta.value; };
        const rec = { q: q, s: S.s, ta: ta, cb: null };
        if (comp) { sim.chosen[q.id] = true; } else {
          const l = el("label"); l.style.cssText = "display:flex;gap:8px;align-items:center;margin:8px 0;font-weight:600"; const cb = el("input"); cb.type = "checkbox"; l.appendChild(cb); l.appendChild(el("span", null, "I will answer this question")); c.appendChild(l);
          ta.style.display = "none"; rec.cb = cb;
          cb.onchange = () => { sim.chosen[q.id] = cb.checked; ta.style.display = cb.checked ? "" : "none"; c.className = "wq" + (cb.checked ? " sel" : ""); count(); };
        }
        c.appendChild(ta); boxes.push(rec); pane.appendChild(c);
      });
    });
    const sub = el("div", "acts"); sub.appendChild(btn("Submit paper", "b3", () => submit(false))); root.appendChild(sub);
    function lock() { const lk = sim.phase === "read"; boxes.forEach((x) => { x.ta.disabled = lk; }); count(); skip.style.display = lk ? "" : "none"; ph.textContent = lk ? "Reading time: you may read but not write" : "Writing time"; }
    function upd() { const left = (sim.phase === "read" ? f.reading * 60 : f.minutes * 60) - sim.t; tmr.textContent = (sim.phase === "read" ? "Reading " : "Time left ") + fmt(left); tmr.className = "timer" + (sim.phase === "write" && left <= 300 ? " low" : ""); }
    lock(); upd(); show("A");
    timer = setInterval(() => { sim.t++; if (sim.phase === "read" && sim.t >= f.reading * 60) { sim.phase = "write"; sim.t = 0; lock(); } else if (sim.phase === "write" && sim.t >= f.minutes * 60) { submit(true); return; } upd(); }, 1000);
    function submit(auto) {
      if (!auto && !window.confirm("Submit the whole paper now?")) return;
      stop(); view = { name: "simmark" }; clear(root);
      const items = boxes.filter((x) => sim.chosen[x.q.id]);
      root.appendChild(hd("h2", "Mark your written answers"));
      root.appendChild(el("p", null, "Mark each answer against its guide. Tick only the points your answer really made."));
      const ms = [];
      items.forEach((x) => {
        const c = el("div", "wq"); c.appendChild(el("b", null, "Section " + x.s + ": " + (x.q.title || "question") + " (" + x.q.marks + " marks)")); c.appendChild(el("p", "qtext", x.q.q));
        c.appendChild(el("div", "qmeta", "Your answer")); const pre = el("p", null, sim.draft[x.q.id] || "(no answer written)"); pre.style.whiteSpace = "pre-wrap"; c.appendChild(pre);
        const m = markUI(x.q); ms.push({ s: x.s, m: m }); c.appendChild(m.node); root.appendChild(c);
      });
      root.appendChild(btn("Finish and see my result", "b3", () => {
        const by = { A: 0, B: 0, C: 0 }; ms.forEach((z) => { by[z.s] += z.m.total(); });
        const tot = by.A + by.B + by.C, used = sim.t + (sim.phase === "write" ? f.reading * 60 : 0);
        record({ paper: pid, mode: "sim", type: "paper", n: 100, correct: tot, max: 100, secA: by.A, secB: by.B, secC: by.C, used: used });
        clear(root); root.appendChild(authBar()); view = { name: "result" };
        root.appendChild(hd("h2", "Your paper result")); const sc = el("div", "score"); sc.appendChild(el("div", "big", tot + "%")); const d = el("div", "sd");
        d.appendChild(el("b", null, tot + " / 100")); d.appendChild(el("span", null, f.secs.map((S) => "Section " + S.s + " " + by[S.s] + " / " + (S.choose * S.marks)).join(" · "))); d.appendChild(el("span", null, tot >= B.pass ? "At or above the " + B.pass + "% " + PASSLBL + " (self-marked)." : "Below the " + B.pass + "% " + PASSLBL + " (self-marked)."));
        sc.appendChild(d); root.appendChild(sc);
        root.appendChild(el("p", "note", "Written marks are self-assessed, so treat this as a guide. Real markers may be stricter."));
        const ac = el("div", "acts"); ac.appendChild(btn("Back to " + P.name, "b3", () => paperScreen(pid))); ac.appendChild(btn("All papers", "b4", home)); root.appendChild(ac); top();
      }));
      top();
    }
    top();
  }

  /* ---------- Case Study: pre-seen case, one report ---------- */
  function caseScreen(pid, P, bank, W) {
    if (bank.source === "sample") root.appendChild(msg("You are seeing the starter sample set. The full question bank loads once it is published."));
    if (bank.source === "none") root.appendChild(msg("Questions could not be loaded. Check your connection and try again."));
    root.appendChild(el("p", null, (P.fmt.about ? (B.official === false ? "Practice format (modelled on the published style of the paper, not the official " + B.name + " format): " : "Real exam format: ") + P.fmt.about : null) || "Real exam format: you study a pre-seen case beforehand, then at the start of the exam you receive the unseen requirements and write one report in 4 hours. Marks reward professional skills: using the information, structuring problems, judgement, conclusions and recommendations, integration, and good appendices. About 20% of the marks go to the executive summary and about 10% to ethical issues. Suggested timing: 1 hour reading and planning, 1 hour calculations, 2 hours drafting."));
    root.appendChild(el("p", "note", "Practice cases are original and invented. They follow the style of the exam but are not " + B.name + " cases."));
    if (!W.length) root.appendChild(el("p", "note", "No cases yet."));
    W.forEach((q) => {
      const c = el("div", "wq"); c.appendChild(el("b", null, q.title));
      c.appendChild(el("div", "cm", q.marks + " marks · " + dur(P.fmt.minutes) + (prog.written[q.id] ? " · best " + prog.written[q.id].s + "/" + prog.written[q.id].m : "")));
      const a = el("div", "acts"); a.appendChild(btn(P.fmt.about ? "Read the exhibits" : "Read the pre-seen", "b4", () => openPreseen(pid, q))); a.appendChild(btn("Start the exam", "b3", () => openCase(pid, q))); c.appendChild(a); root.appendChild(c);
    });
    top();
  }
  function exhibits(q, openAll) {
    const wrap = el("div");
    q.exhibits.forEach((x, i) => { const d = document.createElement("details"); if (openAll || i === 0) d.open = true; d.appendChild(el("summary", null, "Exhibit " + (i + 1) + ": " + x.t)); const p = el("p", "qtext", x.x); p.style.whiteSpace = "pre-wrap"; d.appendChild(p); wrap.appendChild(d); });
    return wrap;
  }
  function openPreseen(pid, q) {
    view = { name: "written", pid: pid }; stop(); clear(root);
    root.appendChild(btn("← Back", "b4", () => paperScreen(pid)));
    root.appendChild(hd("h2", q.title + ": pre-seen material"));
    root.appendChild(el("p", "note", "Read this before the exam and do your own analysis. In the real exam the pre-seen material is given back to you together with the unseen requirements."));
    root.appendChild(exhibits(q, false));
    const a = el("div", "acts"); a.appendChild(btn("Start the exam (" + dur(paperById(pid).fmt.minutes) + ")", "b3", () => openCase(pid, q))); root.appendChild(a); top();
  }
  function openCase(pid, q) {
    view = { name: "written", pid: pid }; stop(); clear(root);
    root.appendChild(btn("← Back", "b4", () => { if (window.confirm("Leave the exam? Your draft stays saved on this device.")) paperScreen(pid); }));
    root.appendChild(hd("h2", q.title + ": exam"));
    q.review && root.appendChild(msg("This case is awaiting review by a subject tutor."));
    const tm = el("div", "timer"); let used = 0; const total = paperById(pid).fmt.minutes * 60;
    function upd() { const left = total - used; tm.textContent = "Time left " + fmt(left); tm.className = "timer" + (left <= 600 ? " low" : ""); }
    upd(); root.appendChild(tm);
    timer = setInterval(() => { used++; upd(); if (used >= total) { stop(); window.alert("Time is up. Mark your report against the guide."); finish(); } }, 1000);
    const GEN = !!paperById(pid).fmt.about;
    root.appendChild(el("p", "note", GEN ? "Answer every requirement. Plan for the first 15 to 20 minutes, show your workings, and give reasoned recommendations, not just descriptions." : "Suggested: 1 hour reading and planning, 1 hour analysis and appendices, 2 hours drafting the report. Include an executive summary, your analysis, conclusions and recommendations, ethical issues, and appendices with workings."));
    root.appendChild(hd("h3", GEN ? "Case exhibits" : "Pre-seen material", 3)); root.appendChild(exhibits(q, false));
    root.appendChild(hd("h3", GEN ? "Requirements" : "Unseen requirements", 3)); const rq = el("p", "qtext", q.q); rq.style.whiteSpace = "pre-wrap"; root.appendChild(rq);
    const lab = el("label", null, GEN ? "Your answer (saved on this device as you type)" : "Your report (saved on this device as you type)"); lab.style.fontWeight = "600"; lab.style.display = "block"; root.appendChild(lab);
    const ta = el("textarea"); ta.style.minHeight = "420px"; ta.value = lsGet("wz_draft_" + q.id) || ""; ta.oninput = () => lsSet("wz_draft_" + q.id, ta.value); root.appendChild(ta);
    const area = el("div"); root.appendChild(area); const acts = el("div", "acts"); root.appendChild(acts);
    function finish() {
      stop(); clear(area); area.appendChild(hd("h3", "Marking guide", 3));
      area.appendChild(el("p", "note", "Tick each point your report covered. Marks are for professional skills and reasoned judgement, not for restating the case, so tick a point only if you analysed it and reached a conclusion."));
      const m = markUI(q); area.appendChild(m.node);
      if (q.trap) area.appendChild(el("p", "ex", "Watch out: " + q.trap));
      area.appendChild(btn("Save my score", "b3", () => { const s = m.total(); prog.written[q.id] = { s: s, m: q.marks, t: Date.now(), p: pid }; record({ paper: pid, mode: "written", type: "written", n: 1, correct: s, max: q.marks }); notice = "Saved: " + s + "/" + q.marks + " on “" + q.title + "”."; paperScreen(pid); }));
      acts.style.display = "none"; area.scrollIntoView();
    }
    acts.appendChild(btn("Finish and mark my report", "b3", () => { if (window.confirm("Finish and see the marking guide?")) finish(); }));
    top();
  }

  /* ---------- written practice ---------- */
  function markUI(q, onChange) {
    const wrap = el("div", "guide"), boxes = [];
    const sum = el("p", "ca");
    function total() { return boxes.reduce((s, b) => s + (b[0].checked ? b[1] : 0), 0); }
    function update() { sum.textContent = "Your score: " + total() + " / " + q.marks; if (onChange) onChange(total()); }
    q.guide.forEach((g) => { const l = el("label"), c = el("input"); c.type = "checkbox"; c.onchange = update; boxes.push([c, g.m]); l.appendChild(c); l.appendChild(el("span", null, g.p)); l.appendChild(el("b", null, g.m + (g.m === 1 ? " mark" : " marks"))); wrap.appendChild(l); });
    wrap.appendChild(sum); update();
    return { node: wrap, total: total };
  }
  function openWritten(pid, q) {
    view = { name: "written", pid: pid }; stop(); clear(root); const P = paperById(pid);
    root.appendChild(btn("← Back", "b4", () => paperScreen(pid)));
    root.appendChild(hd("h2", q.title || "Written question"));
    root.appendChild(el("div", "qmeta", "Topic " + q.topic + ". " + topicName(P, q.topic) + " · " + q.marks + " marks · guide time " + (q.minutes || Math.round(q.marks * 1.8)) + " minutes"));
    if (q.review) root.appendChild(msg("This question is awaiting review by a subject tutor."));
    const tm = el("div", "timer"); let used = 0; tm.textContent = "Time " + fmt(0); root.appendChild(tm);
    timer = setInterval(() => { used++; tm.textContent = "Time " + fmt(used); }, 1000);
    root.appendChild(el("p", "qtext", q.q));
    const lab = el("label", null, "Your answer (saved on this device as you type)"); lab.style.fontWeight = "600"; lab.style.display = "block"; root.appendChild(lab);
    const ta = el("textarea"); ta.value = lsGet("wz_draft_" + q.id) || ""; ta.oninput = () => lsSet("wz_draft_" + q.id, ta.value); root.appendChild(ta);
    const area = el("div"); root.appendChild(area);
    const acts = el("div", "acts"); root.appendChild(acts);
    acts.appendChild(btn("Show marking guide", "b3", () => {
      stop(); clear(area); area.appendChild(hd("h3", "Marking guide", 3)); area.appendChild(el("p", "note", "Tick each point your answer covered. Be honest: partial credit is not given for points you only half made."));
      const m = markUI(q); area.appendChild(m.node);
      if (q.trap) area.appendChild(el("p", "ex", "Watch out: " + q.trap));
      area.appendChild(btn("Save my score", "b3", () => { const s = m.total(); prog.written[q.id] = { s: s, m: q.marks, t: Date.now(), p: pid }; record({ paper: pid, mode: "written", type: "written", n: 1, correct: s, max: q.marks }); notice = "Saved: " + s + "/" + q.marks + " on “" + (q.title || "written question") + "”."; paperScreen(pid); }));
      acts.style.display = "none";
    }));
    top();
  }

  /* ---------- full paper simulator ---------- */
  function pickWritten(W, f) {
    if (!f.wmix) return shuffle(W).slice(0, f.written);
    const pool = shuffle(W), out = [];
    for (const m of f.wmix) { const i = pool.findIndex((q) => q.marks === m && out.indexOf(q) < 0); if (i < 0) return null; out.push(pool[i]); }
    return out;
  }
  function startSim(pid, M, W) {
    const P = paperById(pid), f = P.fmt;
    const sim = { pid: pid, phase: "read", t: 0, secA: pickWeighted(M, P, f.mcq).map((q) => ({ q: q, perm: shuffle([0, 1, 2, 3]) })), ans: {}, wq: pickWritten(W, f), chosen: {}, draft: {} };
    view = { name: "sim" }; stop(); clear(root);
    const head = el("div", "ehead"), info = el("div"); info.appendChild(el("b", null, B.name + " " + P.name + " - full paper")); const ph = el("span"); info.appendChild(ph); head.appendChild(info);
    const tmr = el("div", "timer"); head.appendChild(tmr); root.appendChild(head);
    const bar = el("div", "acts"); const skip = btn("Skip reading time and start writing", "b4", () => { sim.phase = "write"; sim.t = 0; lock(); upd(); }); bar.appendChild(skip); root.appendChild(bar);
    const tabs = el("div", "tabs"); const tA = el("button", "fl", "Section A (" + f.mcq + " MCQs)"), tB = el("button", "fl", f.wmix ? "Section B (" + f.bmax + " marks, answer all)" : "Section B (answer " + f.choose + " of " + f.written + ")"); [tA, tB].forEach((b) => { b.type = "button"; tabs.appendChild(b); }); root.appendChild(tabs);
    const pA = el("div"), pB = el("div"); root.appendChild(pA); root.appendChild(pB);
    function show(w) { pA.style.display = w === "A" ? "" : "none"; pB.style.display = w === "B" ? "" : "none"; tA.setAttribute("aria-pressed", w === "A" ? "true" : "false"); tB.setAttribute("aria-pressed", w === "B" ? "true" : "false"); }
    tA.onclick = () => show("A"); tB.onclick = () => show("B");
    sim.secA.forEach((Q, k) => {
      const c = el("div", "wq"); c.appendChild(el("div", "qmeta", "Question " + (k + 1))); c.appendChild(el("p", "qtext", Q.q.q));
      Q.perm.forEach((orig, pos) => { const lab = el("label", "qopt"), i = el("input"); i.type = "radio"; i.name = "wzs" + k; i.onchange = () => { sim.ans[k] = orig; }; lab.appendChild(i); lab.appendChild(el("span", "lt", L[pos])); lab.appendChild(el("span", "tx", Q.q.o[orig])); c.appendChild(lab); }); pA.appendChild(c);
    });
    const cnt = el("p", "note"); pB.appendChild(cnt);
    function countChosen() { const n = Object.keys(sim.chosen).filter((k) => sim.chosen[k]).length; cnt.textContent = "Chosen " + n + " of " + f.choose + ". You may answer at most " + f.choose + "."; boxes.forEach((x) => { x.cb.disabled = sim.phase === "read" || (!x.cb.checked && n >= f.choose); }); }
    const boxes = [];
    sim.wq.forEach((q, k) => {
      const c = el("div", "wq"); c.appendChild(el("div", "qmeta", "Question " + (k + 1) + " · " + q.marks + " marks")); c.appendChild(el("p", "qtext", q.q));
      const l = el("label"); l.style.cssText = "display:flex;gap:8px;align-items:center;margin:8px 0;font-weight:600"; const cb = el("input"); cb.type = "checkbox"; l.appendChild(cb); l.appendChild(el("span", null, "I will answer this question")); c.appendChild(l);
      const ta = el("textarea"); ta.style.display = "none"; ta.setAttribute("aria-label", "Your answer to question " + (k + 1)); ta.oninput = () => { sim.draft[k] = ta.value; }; c.appendChild(ta);
      cb.onchange = () => { sim.chosen[k] = cb.checked; ta.style.display = cb.checked ? "" : "none"; c.className = "wq" + (cb.checked ? " sel" : ""); countChosen(); };
      boxes.push({ cb: cb, ta: ta }); pB.appendChild(c);
    });
    const sub = el("div", "acts"); sub.appendChild(btn("Submit paper", "b3", () => submit(false))); root.appendChild(sub);
    function lock() { const lk = sim.phase === "read"; pA.querySelectorAll("input").forEach((i) => { i.disabled = lk; }); boxes.forEach((x) => { x.ta.disabled = lk; }); countChosen(); skip.style.display = lk ? "" : "none"; ph.textContent = lk ? "Reading time: you may read but not write" : "Writing time"; }
    function upd() { const left = (sim.phase === "read" ? f.reading * 60 : f.minutes * 60) - sim.t; tmr.textContent = (sim.phase === "read" ? "Reading " : "Time left ") + fmt(left); tmr.className = "timer" + (sim.phase === "write" && left <= 300 ? " low" : ""); }
    lock(); upd(); show("A");
    timer = setInterval(() => { sim.t++; if (sim.phase === "read" && sim.t >= f.reading * 60) { sim.phase = "write"; sim.t = 0; lock(); } else if (sim.phase === "write" && sim.t >= f.minutes * 60) { submit(true); return; } upd(); }, 1000);
    function submit(auto) {
      if (!auto && !window.confirm("Submit the whole paper now?")) return;
      stop(); view = { name: "simmark" }; clear(root);
      let a = 0; sim.secA.forEach((Q, k) => { if (sim.ans[k] === Q.q.a) a++; });
      const chosen = sim.wq.map((q, k) => ({ q: q, k: k })).filter((x) => sim.chosen[x.k]);
      root.appendChild(hd("h2", "Mark your written answers"));
      root.appendChild(el("p", null, "Section A is marked automatically: " + a + " / " + f.mcq + (f.mmark ? " (" + (a * f.mmark) + " / " + (f.mcq * f.mmark) + " marks)" : "") + ". Now mark each written answer against its guide."));
      const ms = [];
      if (!chosen.length) root.appendChild(el("p", "note", "You did not choose any written questions."));
      chosen.forEach((x) => {
        const c = el("div", "wq"); c.appendChild(el("b", null, "Question " + (x.k + 1) + " (" + x.q.marks + " marks)")); c.appendChild(el("p", "qtext", x.q.q));
        c.appendChild(el("div", "qmeta", "Your answer")); const pre = el("p", null, sim.draft[x.k] || "(no answer written)"); pre.style.whiteSpace = "pre-wrap"; c.appendChild(pre);
        const m = markUI(x.q); ms.push(m); c.appendChild(m.node); root.appendChild(c);
      });
      root.appendChild(btn("Finish and see my result", "b3", () => {
        const b = ms.reduce((s, m) => s + m.total(), 0), am = a * (f.mmark || 1), tot = am + b, used = sim.t + (sim.phase === "write" ? f.reading * 60 : 0);
        record({ paper: pid, mode: "sim", type: "paper", n: 100, correct: tot, max: 100, secA: am, secB: b, used: used });
        clear(root); root.appendChild(authBar()); view = { name: "result" };
        root.appendChild(hd("h2", "Your paper result")); const sc = el("div", "score"); sc.appendChild(el("div", "big", tot + "%")); const d = el("div", "sd");
        d.appendChild(el("b", null, tot + " / 100")); d.appendChild(el("span", null, "Section A " + am + " / " + (f.mcq * (f.mmark || 1)) + " · Section B " + b + " / " + (f.bmax || f.choose * f.wmarks))); d.appendChild(el("span", null, tot >= B.pass ? "At or above the " + B.pass + "% " + PASSLBL + " (self-marked)." : "Below the " + B.pass + "% " + PASSLBL + " (self-marked)."));
        sc.appendChild(d); root.appendChild(sc);
        root.appendChild(el("p", "note", "Written marks are self-assessed, so treat this as a guide. Real markers may be stricter."));
        const ac = el("div", "acts"); ac.appendChild(btn("Back to " + P.name, "b3", () => paperScreen(pid))); ac.appendChild(btn("All papers", "b4", home)); root.appendChild(ac); top();
      }));
      top();
    }
    top();
  }

  /* ---------- admin: import the question bank into Firestore ---------- */
  function validate(items, P) {
    const errs = [], ids = {};
    if (!Array.isArray(items)) return ["The file must contain a list of questions."];
    items.forEach((q, i) => {
      const w = "Item " + (i + 1) + " (" + (q && q.id) + "): ";
      if (!q || typeof q.id !== "string" || !q.id) { errs.push(w + "missing id"); return; }
      if (ids[q.id]) errs.push(w + "duplicate id"); ids[q.id] = 1;
      if (q.paper !== P.id) errs.push(w + "paper should be " + P.id);
      if (!P.topics.some((t) => t.k === q.topic)) errs.push(w + "unknown topic " + q.topic);
      if (P.fmt && P.fmt.kind === "case") {
        if (q.type !== "written") errs.push(w + "Case Study papers have written cases only");
        else { if (q.marks !== 100) errs.push(w + "a case carries 100 marks"); if (!Array.isArray(q.exhibits) || !q.exhibits.length) errs.push(w + "needs a list of exhibits"); else if (q.exhibits.some((x) => !x || typeof x.t !== "string" || typeof x.x !== "string")) errs.push(w + "each exhibit needs t (title) and x (text)"); }
      }
      if (P.fmt && P.fmt.kind === "as" && q.type === "written" && P.fmt.wmix.indexOf(q.marks) < 0) errs.push(w + "written questions carry " + P.fmt.wmix.join(" or ") + " marks");
      if (P.fmt && P.fmt.kind === "ot" && q.type !== "mcq") errs.push(w + "objective test papers have multiple-choice questions only");
      if (P.fmt && P.fmt.kind === "skills") {
        if (q.type !== "written") errs.push(w + "Skills papers have written questions only");
        else { const S = P.fmt.secs.find((z) => z.s === q.sect); if (!S) errs.push(w + "sect must be one of " + P.fmt.secs.map((z) => z.s).join(", ")); else if (q.marks !== S.marks) errs.push(w + "Section " + q.sect + " questions carry " + S.marks + " marks"); }
      }
      if (q.type === "mcq") {
        if (typeof q.q !== "string" || !q.q) errs.push(w + "missing question text");
        if (!Array.isArray(q.o) || q.o.length !== 4 || new Set(q.o).size !== 4) errs.push(w + "needs four different options");
        if (!(q.a >= 0 && q.a <= 3)) errs.push(w + "answer index must be 0 to 3");
        if (typeof q.e !== "string" || !q.e) errs.push(w + "missing explanation");
      } else if (q.type === "written") {
        if (!q.q || !q.title) errs.push(w + "missing title or text");
        if (!Array.isArray(q.guide) || !q.guide.length) errs.push(w + "missing marking guide");
        else if (q.guide.reduce((s, g) => s + g.m, 0) !== q.marks) errs.push(w + "guide marks do not add up to " + q.marks);
      } else errs.push(w + "type must be mcq or written");
    });
    return errs;
  }
  async function publish(P, items) {
    const F = fb.F, key = BODY + "_" + P.id;
    const old = await F.getDoc(F.doc(fb.db, "bankMeta", key)), oldN = old.exists() ? old.data().chunks : 0;
    const chunks = []; for (let i = 0; i < items.length; i += CHUNK) chunks.push(items.slice(i, i + CHUNK));
    const batch = F.writeBatch(fb.db);
    chunks.forEach((c, i) => batch.set(F.doc(fb.db, "bank", key + "_" + (i + 1)), { body: BODY, paper: P.id, i: i + 1, items: c }));
    for (let i = chunks.length + 1; i <= oldN; i++) batch.delete(F.doc(fb.db, "bank", key + "_" + i));
    batch.set(F.doc(fb.db, "bankMeta", key), { body: BODY, paper: P.id, v: Date.now(), chunks: chunks.length, count: items.length });
    await batch.commit();
  }
  function admin() {
    view = { name: "admin" }; clear(root); root.appendChild(authBar());
    if (notice) { root.appendChild(msg(notice)); notice = ""; }
    root.appendChild(hd("h2", B.name + " question bank admin"));
    if (!fb || !user || user.isAnonymous) { root.appendChild(el("p", null, "Sign in with the administrator Google account to continue.")); return; }
    const sel = el("select"); sel.setAttribute("aria-label", "Paper"); allPapers().forEach((p) => { const o = el("option", null, p.name); o.value = p.id; sel.appendChild(o); }); root.appendChild(sel);
    const out = el("pre"); out.style.cssText = "white-space:pre-wrap;background:#F3F3F3;padding:12px;border-radius:10px;font-size:.88rem"; out.textContent = "Choose a paper, then load the starter set or a JSON file."; let items = null;
    const acts = el("div", "acts"); root.appendChild(acts); root.appendChild(out);
    function check() { const P = paperById(sel.value), errs = validate(items, P); out.textContent = errs.length ? "Problems found:\n- " + errs.join("\n- ") : "OK: " + items.length + " questions (" + mcqs(items).length + " MCQ, " + writs(items).length + " written) ready to publish to " + P.name + "."; pub.disabled = !!errs.length; }
    acts.appendChild(btn("Load starter set from GitHub", "b4", async () => { try { const r = await fetch(DATA_BASE + BODY + "-" + sel.value + ".json"); items = await r.json(); check(); } catch (e) { out.textContent = "Could not load: " + e.message; } }));
    const fi = el("input"); fi.type = "file"; fi.accept = ".json,application/json"; fi.setAttribute("aria-label", "Choose a JSON file");
    fi.onchange = () => { const f = fi.files[0]; if (!f) return; const rd = new FileReader(); rd.onload = () => { try { items = JSON.parse(rd.result); check(); } catch (e) { out.textContent = "That file is not valid JSON: " + e.message; } }; rd.readAsText(f); };
    acts.appendChild(fi);
    const pub = btn("Publish to Firestore", "b3", async () => { pub.disabled = true; out.textContent = "Publishing..."; try { await publish(paperById(sel.value), items); bankCache = {}; lsDel("wz_bank_" + BODY + "_" + sel.value); out.textContent = "Published " + items.length + " questions."; } catch (e) { out.textContent = "Publishing failed: " + (e.code || e.message) + ". Check that this account is allowed in the Firestore rules."; } });
    pub.disabled = true; acts.appendChild(pub);
    sel.onchange = () => { items = null; pub.disabled = true; fi.value = ""; out.textContent = "Paper changed. Load the starter set or choose a JSON file for this paper."; };
  }

  /* ---------- go ---------- */
  function render() {
    stop();
    if (MODE === "admin") { admin(); return; }
    if (view.name === "paper") paperScreen(view.pid); else if (view.name === "errlog") errlog(); else home();
  }
  render();
  initFb().then(startAuth);
}

if (mount) boot();
