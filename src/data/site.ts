// Everything you are likely to edit lives in this file.
// Leave a URL as '' to hide it. Never use '#'.

export const site = {
  name: 'Tatsat Pandey',
  url: 'https://tatsatpandey.com',
  email: 'tatsat3mutee@gmail.com',
  role: 'GenAI engineer',
  // Put your resume at public/resume.pdf. The Resume buttons appear
  // automatically when that file exists, and hide when it doesn't.
  resume: '/resume.pdf',
};

export const social = {
  github: 'https://github.com/tatsat3mutee',
  linkedin: 'https://www.linkedin.com/in/tatsat-pandey/',
  instagram: 'https://www.instagram.com/khwaab_e_surkhaab/',
  youtube: 'https://www.youtube.com/channel/UCDgjJb9UjkElHwt8Lv7sk-w',
};

export const podcast = {
  name: 'Khwaab-e-Surkhaab',
  hindi: 'ख़्वाब-ए-सुर्ख़ाब',
  tagline: 'Kuch khwaab abhi baaki hain…',
  taglineHindi: 'कुछ ख़्वाब अभी बाक़ी हैं…',
  // YouTube video for the newest episode (shown on /khwaab).
  latestVideoId: 'Xb4UdCB2xVU',
  platforms: [
    { id: 'spotify', label: 'Spotify', url: 'https://open.spotify.com/show/1OWpKmBSf7qpdkCjpzbmFj' },
    { id: 'youtube', label: 'YouTube', url: 'https://youtube.com/playlist?list=PLZZtHBm9HcLdBKqPOo_umAqZZsjBM7GHe' },
    { id: 'apple', label: 'Apple Podcasts', url: 'https://podcasts.apple.com/in/podcast/surkhaab/id1548229682' },
    { id: 'jiosaavn', label: 'JioSaavn', url: 'https://www.jiosaavn.com/shows/surkhaab/1/uDRhwF1FnQk_' },
    { id: 'amazon', label: 'Amazon Music', url: 'https://music.amazon.in/podcasts/dc80b6dc-e001-4e5b-9c6c-f50ab83ea90b/surkhaab' },
    { id: 'hubhopper', label: 'Hubhopper', url: 'https://hubhopper.com/podcast/surkhaab/318827' },
    { id: 'instagram', label: 'Instagram', url: 'https://www.instagram.com/khwaab_e_surkhaab/' },
  ],
};

export type Visual = 'digest' | 'pipeline' | 'ledger' | 'query' | 'portrait' | 'attention';

export type Project = {
  repo: string; // GitHub repo name: live stars/language/last-updated come from it
  name: string;
  tagline: string;
  short: string; // the one line shown on the home page
  points: string[];
  stack: string[];
  visual: Visual;
  live?: string;
  liveLabel?: string;
  code?: string; // where the Code button goes, when it isn't the repo's front page
  size: 'xl' | 'wide' | 'tall' | 'half' | 'sm';
  flip?: boolean; // wide cards: put the visual on the left
};

// Selected work, in display order. Facts come from each repo's README.
export const projects: Project[] = [
  {
    repo: 'devpulse',
    name: 'Diffbrief',
    short: 'The engineering stories worth reading, every day',
    tagline: 'The engineering stories worth your time, every day.',
    points: [
      'Collects a few hundred fresh stories each morning from Hacker News, Lobsters and rising GitHub repos',
      'An LLM scores and selects the best few for engineers building AI and large-scale systems',
      'Ships itself: a scheduled GitHub Actions digest, an hourly security watch, and automatic deploys',
    ],
    stack: ['TypeScript', 'Bun', 'OpenRouter', 'GitHub Actions', 'Vercel'],
    visual: 'digest',
    live: 'https://diffbrief.vercel.app',
    liveLabel: "Read today's brief",
    size: 'xl',
  },
  {
    repo: 'ledgerlm',
    name: 'LedgerLM',
    short: 'What your AI coding tools really cost',
    tagline: 'AI usage and cost tracking for Claude Code, Copilot, Codex and OpenCode.',
    points: [
      'A VS Code extension that reads the logs your AI tools already write',
      'Token-first dashboard: cache efficiency, sessions, subagents, tools and hooks',
      '100% local: no cloud, no telemetry',
    ],
    stack: ['TypeScript', 'VS Code API', 'SQLite'],
    visual: 'ledger',
    live: 'https://marketplace.visualstudio.com/items?itemName=TatsatP.ledgerlm',
    liveLabel: 'VS Code Marketplace',
    size: 'tall',
  },
  {
    repo: 'mtech-teleco-multiagent-project',
    name: 'Billing RCA agents',
    short: 'Agents that explain why a bill went wrong',
    tagline: 'M.Tech dissertation: agents that find why billing anomalies happen.',
    points: [
      'Detects anomalies, then a LangGraph team (Investigator → Reasoner → Critic → Reporter) explains the root cause',
      'Hybrid retrieval: BM25 + dense vectors + GraphRAG, fused with RRF',
      'LLM router with automatic failover, MLflow + Langfuse tracing, FastAPI and Streamlit',
    ],
    stack: ['Python', 'LangGraph', 'ChromaDB', 'GraphRAG', 'LiteLLM'],
    visual: 'pipeline',
    // the demo server (rca.tatsatpandey.com) is offline; add `live` back when it answers again
    size: 'wide',
  },
  {
    repo: 'portfolio',
    name: 'Living Portrait',
    short: 'Turn a photo into moving text',
    tagline: 'Your photos become thousands of moving text characters, with butterflies, stars or fireworks around them.',
    points: [
      'Every character is its own moving piece on the GPU, matched to the shape under it',
      'On-device models cut out the person and find the eyes and hair, so lids blink and strands sway',
      'Five styles, up to six photos, and a reel-size video to save; nothing is uploaded',
    ],
    stack: ['WebGL 2', 'GLSL', 'TensorFlow.js', 'WebCodecs'],
    visual: 'portrait',
    live: '/portrait/',
    liveLabel: 'Try it',
    code: 'https://github.com/tatsat3mutee/portfolio/tree/main/public/portrait',
    size: 'wide',
    flip: true,
  },
  {
    repo: 'ai-learning',
    name: 'AI Engineering Notebook',
    short: 'A free, hands-on AI course',
    tagline: 'A free, hands-on AI course: from "what is a model?" to agents you can trust in production.',
    points: [
      '37 chapters on one path: machine learning, transformers, agents, evals, safety and running models',
      '18 interactive labs, with Python that runs right in the browser',
      'Pick chapters and send your team one link to follow, with no sign-up',
    ],
    stack: ['JavaScript', 'Interactive labs', 'Python in the browser', 'GitHub Pages'],
    visual: 'attention',
    live: 'https://tatsat3mutee.github.io/ai-learning/',
    liveLabel: 'Start learning',
    size: 'wide',
  },
  {
    repo: 'IntelliQuery',
    name: 'IntelliQuery AI',
    short: 'Ask a dataset questions in plain English',
    tagline: 'Ask questions of any dataset: RAG, natural language → SQL, ML and agents in one platform.',
    points: [
      'Document Q&A over uploaded PDFs and text',
      'Turns plain-English questions into SQL, then charts the answer',
      'Dataset-agnostic ML predictions (churn, attrition) and goal-driven agents',
    ],
    stack: ['Python', 'RAG', 'NL→SQL', 'Databricks', 'Agents'],
    visual: 'query',
    size: 'wide',
    flip: true,
  },
];


export const recognitions = [
  { title: 'IBM Hall of Fame', when: 'Apr 2025' },
  { title: 'IBM Delivery Exemplar · Award of Excellence', when: '2026' },
  { title: 'Certificate of Appreciation · GenAI adoption mentoring', when: '' },
];

export const stack = [
  'LangGraph', 'RAG', 'GraphRAG', 'Multi-agent systems', 'Python', 'TypeScript', 'FastAPI', 'React',
  'LiteLLM', 'OpenRouter', 'ChromaDB', 'FAISS', 'GitHub Copilot', 'Claude Code', 'VS Code extensions',
  'GitHub Actions', 'Docker', 'Azure', 'AWS', 'Streamlit',
];
