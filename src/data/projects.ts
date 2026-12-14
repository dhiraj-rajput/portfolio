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
    githubUrl: 'https://github.com/dhiraj-rajput/rift-agent',
  },
];
