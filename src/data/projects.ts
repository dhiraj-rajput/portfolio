import type { Project } from '../types';

export const projects: Project[] = [
  {
    id: 'neo-analytics',
    title: 'Neo-Analytics',
    year: '2023',
    description:
      'Dockerized streaming pipeline ingesting NASA NeoWs close-approach data via Kafka and Spark into TimescaleDB, served through FastAPI, Next.js 3D, and Grafana.',
    category: 'Data Engineering',
    tags: ['Python', 'Kafka', 'Spark', 'TimescaleDB', 'FastAPI', 'Next.js 3D', 'Grafana', 'Docker'],
    toolsUsed: ['Python', 'Kafka', 'Spark', 'TimescaleDB', 'FastAPI', 'Next.js 3D', 'Grafana', 'Docker'],
    highlights: [
      'Ingests NASA NeoWs close-approach data through Kafka and processes records via Spark consumers into TimescaleDB.',
      'Enriches records from JPL and ESA APIs using concurrent producers, identifier fallbacks, and 404 hold-caching to tolerate partial data.',
      'Serves analytics via FastAPI, a Next.js 3D interface, and Grafana dashboards backed by history tables for traceability.',
    ],
    overview:
      "Neo-Analytics is a containerized streaming analytics platform built to ingest, enrich, and visualize Near-Earth Object (NEO) close-approach telemetry from NASA's NeoWs API in real time. Rather than relying on brittle batch scripts, the system decouples ingestion, enrichment, and storage behind a fault-tolerant Kafka and Spark backbone. Analysts can inspect orbital trajectories in a 3D Next.js interface alongside historical risk metrics in Grafana.",
    architecture: [
      'Concurrent Python producers poll NASA NeoWs endpoints and enrich orbital records from JPL and ESA APIs using identifier fallbacks and 404 hold-caching to tolerate upstream gaps.',
      'Apache Kafka buffers raw and enriched event streams, feeding Apache Spark structured streaming consumers that normalize orbital parameters and compute miss-distance trends.',
      'TimescaleDB hypertables store time-series telemetry alongside immutable history tables so every enrichment update and close-approach revision remains auditable.',
      'A FastAPI service layer exposes typed REST endpoints to a Next.js 3D orbital visualization frontend and pre-provisioned Grafana dashboards, all orchestrated via Docker Compose.',
    ],
    impact:
      'Delivers resilient end-to-end streaming ingestion across multiple space agency data sources without dropping records during upstream API outages, while maintaining full historical traceability for close-approach analytics.',
    githubUrl: 'https://github.com/dhiraj-rajput/neo-project',
  },
  {
    id: 'bidforge',
    title: 'BidForge',
    year: '2026',
    description:
      'Five-agent LLM pipeline with LangChain and Gemma4 that parses RFPs, matches items via RAG on MongoDB Atlas Vector Search, and drafts proposals to AWS S3.',
    category: 'SaaS & Automation',
    tags: ['TypeScript', 'LangChain', 'Gemma4', 'RAG', 'MongoDB Atlas Vector Search', 'AWS S3'],
    toolsUsed: ['TypeScript', 'LangChain', 'Gemma4', 'RAG', 'MongoDB Atlas Vector Search', 'AWS S3'],
    highlights: [
      'Orchestrates a five-agent LLM pipeline with LangChain and Gemma4 to parse RFPs and match line items to a catalogue using RAG on MongoDB Atlas Vector Search.',
      'Benchmarks competitor pricing and drafts structured proposals with an integrated human approval step.',
      'Stores approved proposal PDFs on AWS S3 for reliable archival and delivery.',
    ],
    overview:
      'BidForge automates the Request for Proposal (RFP) response lifecycle by coordinating five specialized LLM agents built with TypeScript, LangChain, and Gemma4. The pipeline ingests unstructured tender documents, retrieves matching product specifications from an internal catalogue, evaluates competitive pricing, and produces review-ready proposals. A mandatory human-in-the-loop approval gate ensures commercial teams retain final sign-off before archival.',
    architecture: [
      'Five-agent LangChain orchestration powered by Gemma4 separates document parsing, line-item extraction, catalogue matching, pricing analysis, and proposal drafting into isolated, testable stages.',
      'Retrieval-Augmented Generation (RAG) backed by MongoDB Atlas Vector Search maps extracted RFP requirements to internal SKUs and technical specifications using semantic embeddings.',
      'A dedicated pricing agent benchmarks candidate line items against historical bid data and competitor ranges before assembling structured cost tables.',
      'An explicit human approval workflow pauses finalization for reviewer edits, after which approved proposal PDFs are rendered and persisted to AWS S3 with versioned object keys.',
    ],
    impact:
      'Compresses multi-day manual RFP analysis and proposal drafting into an auditable, semi-automated workflow with consistent catalogue grounding and traceable AWS S3 document delivery.',
    githubUrl: 'https://github.com/dhiraj-rajput/BidForge',
  },
  {
    id: 'blind-navigation-cv',
    title: 'VACARS - Real-Time Blind Navigation (CV & LLMs)',
    year: '2026',
    description:
      'Voice-Assisted Context-Aware Response System integrating OpenCV object detection, audio processing, and Generative AI on Raspberry Pi for blind navigation.',
    category: 'Computer Vision & LLMs',
    tags: ['Raspberry Pi', 'OpenCV', 'LLMs', 'IoT', 'Python', 'Springer Nature'],
    toolsUsed: ['Raspberry Pi', 'OpenCV', 'LLMs', 'IoT', 'Python'],
    highlights: [
      'Integrates object detection, audio processing, and Generative AI on Raspberry Pi for real-time blind navigation.',
      'Achieved 0.6s wake-word latency, 93% speech accuracy, and 88% obstacle detection in user trials.',
      'Published in Cureus Journal of Computer Science (Springer Nature, 2026, DOI: 10.7759/s44389-026-00265-x).',
    ],
    overview:
      'VACARS (Voice-Assisted Context-Aware Response System) is an assistive IoT navigation system designed to help visually impaired users perceive and navigate real-world environments independently. Running on a portable Raspberry Pi platform, it fuses real-time OpenCV computer vision with wake-word audio processing and Large Language Models to convert visual scenes into concise, context-aware spoken guidance. The system balances edge responsiveness with natural conversational interaction so users can ask follow-up questions about their surroundings.',
    architecture: [
      'Raspberry Pi edge runtime captures continuous camera frames and executes lightweight OpenCV object detection pipelines tuned for common indoor and outdoor obstacles.',
      'Low-latency local wake-word detection and speech recognition trigger hands-free queries without requiring manual device interaction.',
      'A Generative AI context fusion layer combines detected object classes, spatial cues, and user intent into concise natural-language audio responses.',
      'Modular Python services decouple vision inference, audio I/O, and LLM prompting so individual models can be upgraded without re-architecting the hardware loop.',
    ],
    impact:
      'Validated in user trials with 0.6s wake-word latency, 93% speech recognition accuracy, and 88% obstacle detection accuracy. Published as a peer-reviewed paper in Cureus Journal of Computer Science (Springer Nature, 2026, DOI: 10.7759/s44389-026-00265-x).',
    githubUrl: 'https://github.com/dhiraj-rajput',
    liveUrl: 'https://doi.org/10.7759/s44389-026-00265-x',
  },
  {
    id: 'raksha-netra',
    title: 'RakshaNetra - Proactive Data Leakage Prevention for LLMs',
    year: '2026',
    description:
      'Client-edge privacy layer: Manifest V3 Chrome extension using local ONNX NER, regex, and OCR to redact PII before reaching LLM sites, paired with a Next.js dashboard.',
    category: 'Edge AI & Privacy',
    tags: ['TypeScript', 'Next.js', 'ONNX', 'Chrome Extension (Manifest V3)', 'OCR'],
    toolsUsed: ['TypeScript', 'Next.js', 'ONNX', 'Chrome Extension (Manifest V3)', 'OCR'],
    highlights: [
      'Manifest V3 Chrome extension intercepting paste, typing, and file drops to redact PII locally before data reaches LLM sites.',
      'Combines local ONNX NER models with regex rules for API keys and PAN to prevent sensitive data leakage.',
      'Supports OCR-based image blurring, PDF redaction, and centralized visibility through an enterprise Next.js dashboard.',
    ],
    overview:
      'RakshaNetra is a client-edge Data Leakage Prevention (DLP) system that stops Personal Identifiable Information (PII), credentials, and proprietary documents from leaving the browser when users interact with public LLM web apps. Instead of routing prompts through an invasive cloud proxy, a Manifest V3 Chrome extension inspects and redacts text, images, and PDFs directly on the device before submission. Security teams gain centralized visibility and policy governance through a companion Next.js enterprise dashboard.',
    architecture: [
      'Manifest V3 Chrome extension hooks DOM paste, typing, and file-drop events across major LLM interfaces to intercept payloads before network transmission.',
      'Hybrid local detection engine pairs quantized ONNX Named Entity Recognition (NER) models with deterministic regex rules for API keys, PAN numbers, emails, and secrets.',
      'Client-side OCR and document processors automatically blur sensitive text regions in uploaded images and sanitize PDF attachments directly in the browser.',
      'Companion Next.js dashboard aggregates anonymized redaction telemetry and lets administrators configure entity rules and compliance policies without storing raw user prompts.',
    ],
    impact:
      'Eliminates accidental PII and secret exposure to third-party LLM providers with zero server-side prompt inspection, enabling safer enterprise AI adoption at the browser edge.',
    githubUrl: 'https://github.com/dhiraj-rajput/rakshak-pii',
  },
  {
    id: 'omniscient',
    title: 'Omniscient',
    year: '2023 - Present',
    description:
      'Collaborative task platform with local LLaMA triage, role-based access, and WebSocket sync.',
    category: 'Full-Stack & AI',
    tags: ['Django', 'React.js', 'LLaMA', 'WebSockets', 'MongoDB'],
    toolsUsed: ['Django', 'React.js', 'LLaMA', 'Python', 'Node.js', 'MongoDB', 'REST APIs', 'WebSockets'],
    highlights: [
      'Enforces role-based access control across team workspaces with JWT-authenticated WebSockets.',
      'Automates ticket triage and thread summaries using locally hosted LLaMA models.',
      'Cut API query latency by 40% through compound MongoDB indexing.',
    ],
    overview:
      'Omniscient is a real-time collaborative task management platform engineered for software teams that want AI-assisted ticket triage without sending internal issue data to external cloud APIs. Combining a Django backend, React frontend, and MongoDB data store, it supports multi-tenant workspaces with strict role-based access control and live WebSocket synchronization. Locally hosted LLaMA models handle automated issue categorization and thread summarization within the deployment boundary.',
    architecture: [
      'Django REST API and WebSocket layer enforce workspace-scoped Role-Based Access Control (RBAC) authenticated via signed JWT tokens.',
      'Locally hosted LLaMA inference workers consume new ticket events to classify priority, suggest assignees, and generate concise summaries of long discussion threads.',
      'MongoDB document schemas paired with targeted compound indexes optimize multi-filter board queries and high-frequency activity feed reads.',
      'React client maintains optimistic UI updates reconciled over WebSocket channels so concurrent status changes propagate across connected team members with minimal latency.',
    ],
    impact:
      'Reduced API query latency by 40% through compound MongoDB indexing while automating routine ticket triage and keeping all workspace content strictly self-hosted.',
    githubUrl: 'https://github.com/dhiraj-rajput/Omniscient',
  },
  {
    id: 'rift',
    title: 'RIFT - Remote Intrusion Framework',
    year: '2023 - Present',
    description:
      'Security testing and intrusion simulation platform built with Go agents, Django REST, and Redis.',
    category: 'Cybersecurity',
    tags: ['Go', 'MySQL', 'React', 'Django', 'Celery', 'Redis', 'RESTful'],
    toolsUsed: ['Go', 'MySQL', 'React', 'Django REST', 'Celery', 'Redis'],
    highlights: [
      'Coordinates simulated intrusion exercises using lightweight Go agents and a React dashboard.',
      'Dispatches asynchronous scan tasks through Celery workers and Redis queues.',
      'Logs auditable telemetry with idempotent REST endpoints and automatic retry circuits.',
    ],
    overview:
      'RIFT (Remote Intrusion Framework) is a modular security testing and intrusion simulation platform built to help defenders validate detection coverage and incident response readiness in controlled environments. Lightweight Go agents execute authorized simulation tasks across target hosts while a Django REST backend and React control plane coordinate campaigns and collect structured telemetry. Asynchronous task orchestration ensures long-running assessments remain reliable and auditable.',
    architecture: [
      'Cross-compiled Go agents communicate over authenticated REST channels to execute scoped security checks with minimal host footprint.',
      'Django REST Framework control plane manages exercise definitions, agent registration, and idempotent telemetry ingestion backed by MySQL.',
      'Celery distributed workers and Redis message queues dispatch asynchronous scan jobs with automatic retry circuits and failure isolation.',
      'React operations dashboard visualizes live agent heartbeats, task execution states, and chronological audit logs for post-exercise review.',
    ],
    impact:
      'Enables repeatable, auditable adversary simulation exercises with reliable asynchronous execution and idempotent telemetry capture across distributed test targets.',
    githubUrl: 'https://github.com/dhiraj-rajput/rift-agent',
  },
];
