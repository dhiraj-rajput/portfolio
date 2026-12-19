import type { ResearchEntry } from '../types';

/**
 * Research & Innovation Entries
 *
 * Peer-reviewed publications and novel research frameworks.
 */
export const researchEntries: ResearchEntry[] = [
  {
    id: 'blind-navigation-paper',
    year: '2026',
    category: 'Computer Vision & LLMs',
    title: 'VACARS - Integrating Computer Vision and Large Language Models for Real-Time Blind Navigation',
    venue: 'Cureus Journal of Computer Science - Springer Nature',
    description:
      'Voice-Assisted Context-Aware Response System integrating OpenCV object detection, audio processing, and Generative AI on Raspberry Pi for blind navigation: 0.6s wake-word latency, 93% speech accuracy, and 88% obstacle detection.',
    tags: ['Raspberry Pi', 'OpenCV', 'LLMs', 'IoT', 'Python', 'Springer Nature'],
    link: 'https://doi.org/10.7759/s44389-026-00265-x',
    actionLabel: 'Read Paper ↗',
    videoUrl: '/vacars.mp4',
    videoCaption: 'Live Demonstration Video: Assistive Blind Navigation',
    overview:
      'This peer-reviewed publication presents VACARS (Voice-Assisted Context-Aware Response System), an edge-first assistive navigation architecture that unites real-time computer vision and Large Language Models on affordable Raspberry Pi hardware. The work addresses a core gap in traditional obstacle-avoidance wearables: binary proximity alerts tell blind users that an object exists, but fail to explain what it is or how to navigate around it safely.',
    architecture: [
      'Edge vision pipeline running OpenCV object detection on Raspberry Pi extracts semantic labels and scene structure in real time.',
      'Voice-first interaction loop pairs a low-latency wake-word engine with speech-to-text processing for hands-free environmental queries.',
      'Context-aware LLM synthesis merges visual detections with spoken user intent to deliver brief, actionable navigation guidance.',
      'Empirical evaluation framework benchmarks end-to-end wake-word latency, speech recognition accuracy, and obstacle detection precision across real-world trials.',
    ],
    impact:
      'Published in Cureus Journal of Computer Science (Springer Nature, 2026, DOI: 10.7759/s44389-026-00265-x), demonstrating 0.6s wake-word latency, 93% speech accuracy, and 88% obstacle detection accuracy in user trials.',
  },
  {
    id: 'rakshanetra',
    year: '2026',
    category: 'Edge AI & Privacy',
    title: 'RakshaNetra - Proactive Data Leakage Prevention for LLMs',
    venue: 'Applied Research & Open Source',
    description:
      'Client-edge privacy layer: Manifest V3 Chrome extension intercepting paste, typing, and file drops to redact PII locally before reaching LLM sites, using ONNX NER models plus regex rules for API keys and PAN, with OCR-based image blurring, PDF redaction, and an enterprise Next.js dashboard.',
    tags: ['TypeScript', 'Next.js', 'ONNX', 'Chrome Extension (Manifest V3)', 'OCR'],
    link: 'https://github.com/dhiraj-rajput/rakshak-pii',
    actionLabel: 'View Project ↗',
    image: '/projects/rakshanetra.webp',
    imageWidth: 760,
    imageHeight: 1046,
    overview:
      'RakshaNetra investigates client-edge privacy enforcement for Generative AI workflows, addressing the growing risk of users pasting PII, source secrets, or sensitive documents into external LLM web interfaces. By shifting entity recognition, OCR, and redaction directly into a Manifest V3 browser extension, the framework prevents data leakage before a single byte leaves the endpoint.',
    architecture: [
      'DOM-level interception hooks in a Manifest V3 Chrome extension capture paste, keystroke, and file-drop events prior to LLM prompt submission.',
      'On-device ONNX Runtime executes quantized NER models alongside deterministic regex detectors for API keys, PAN identifiers, and structured PII.',
      'Local OCR and PDF redaction pipelines mask sensitive text inside uploaded images and documents without external cloud processing.',
      'Enterprise Next.js governance dashboard provides policy controls and privacy-preserving audit telemetry across managed browsers.',
    ],
    impact:
      'Demonstrates practical, low-latency browser-edge DLP for LLM adoption without requiring man-in-the-middle TLS proxies or exposing raw prompts to third-party servers.',
  },
  {
    id: 'bidforge',
    year: '2026',
    category: 'Multi-Agent Systems',
    title: 'BidForge - Automated RFP Multi-Agent Response Pipeline',
    venue: 'Applied Research',
    description:
      'Five-agent LLM pipeline with LangChain and Gemma4 that parses RFPs, matches line items to a catalogue with RAG on MongoDB Atlas Vector Search, benchmarks competitor pricing, and drafts proposals with a human approval step before storing the PDF on AWS S3.',
    tags: ['TypeScript', 'LangChain', 'Gemma4', 'RAG', 'MongoDB Atlas Vector Search', 'AWS S3'],
    link: 'https://github.com/dhiraj-rajput/BidForge',
    actionLabel: 'View Project ↗',
    image: '/projects/bidforge.webp',
    imageWidth: 2392,
    imageHeight: 1508,
    overview:
      'BidForge explores deterministic multi-agent orchestration for high-stakes enterprise document workflows, specifically automating Request for Proposal (RFP) parsing, catalogue alignment, and proposal generation. Built with TypeScript, LangChain, and Gemma4, the research investigates how decomposing complex tender responses into five bounded agent roles with semantic retrieval and human sign-off reduces hallucination risk.',
    architecture: [
      'Five specialized LangChain agents powered by Gemma4 isolate RFP ingestion, line-item parsing, catalogue matching, competitive pricing, and narrative drafting.',
      'MongoDB Atlas Vector Search grounds product and service recommendations via Retrieval-Augmented Generation (RAG) over curated catalogue embeddings.',
      'Structured pricing benchmarks compare proposed line items against reference market data prior to document assembly.',
      'Human-in-the-loop approval checkpoint validates generated drafts before exporting final PDFs to AWS S3 for immutable storage.',
    ],
    impact:
      'Validates a production-oriented multi-agent RAG architecture that balances LLM automation speed with human governance and auditable AWS S3 artifact storage.',
  },
];
