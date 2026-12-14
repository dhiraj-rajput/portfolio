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
  },
];
