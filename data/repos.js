// Curated repository catalog for Repo Shelf (managed via /nubiter).

export const ALL_PALETTE = {
  "id": "all",
  "name": "All repositories",
  "deep": "#1a1f2b",
  "stroke": "#6f7ea3",
  "pastel": "#a8b8dc",
  "ink": "#121318"
};

export const CATEGORIES = [
  {
    "id": "frontend",
    "name": "Frontend",
    "deep": "#232018",
    "stroke": "#b89c5a",
    "pastel": "#e6c87a",
    "ink": "#121318",
    "blurb": "Interfaces, components, and the pieces that make them feel fast.",
    "subcategories": [
      {
        "id": "ui",
        "name": "UI components",
        "repos": [
          {
            "name": "shadcn/ui",
            "slug": "shadcn-ui/ui",
            "note": "Copy-in components you own, built on Radix and Tailwind.",
            "stars": "92.4k",
            "use": "Shipping customizable React dashboards, dialogs, forms, and design systems without fighting a locked component library."
          },
          {
            "name": "Radix UI",
            "slug": "radix-ui/primitives",
            "note": "Accessible, unstyled primitives for complex UI behavior.",
            "stars": "17.8k",
            "use": "Building fully custom-styled dropdowns, popovers, tabs, and modals that already handle keyboard navigation and ARIA."
          },
          {
            "name": "TanStack Table",
            "slug": "TanStack/table",
            "note": "Headless table logic for data grids you style yourself.",
            "stars": "11.2k",
            "use": "Powering sortable, filterable, paginated admin tables and large data grids with your own markup and styles."
          }
        ]
      },
      {
        "id": "forms",
        "name": "Forms & validation",
        "repos": [
          {
            "name": "React Hook Form",
            "slug": "react-hook-form/react-hook-form",
            "note": "Form state and validation without unnecessary re-renders.",
            "stars": "42.1k",
            "use": "Handling multi-step signups, settings pages, and complex dynamic forms smoothly in React."
          },
          {
            "name": "Zod",
            "slug": "colinhacks/zod",
            "note": "Schema validation that doubles as TypeScript types.",
            "stars": "38.6k",
            "use": "Validating API payloads, environment variables, and form inputs with a single source of truth for types."
          }
        ]
      },
      {
        "id": "styles",
        "name": "Styles & motion",
        "repos": [
          {
            "name": "Tailwind CSS",
            "slug": "tailwindlabs/tailwindcss",
            "note": "Utility classes for building consistent interfaces quickly.",
            "stars": "86.3k",
            "use": "Rapidly prototyping and styling responsive web UIs directly in markup with a consistent spacing and color scale."
          },
          {
            "name": "Motion",
            "slug": "motiondivision/motion",
            "note": "Animation primitives that stay smooth across web and React.",
            "stars": "26.5k",
            "use": "Adding spring transitions, scroll-linked effects, shared layout animations, and interactive gestures to UI components."
          }
        ]
      }
    ]
  },
  {
    "id": "backend",
    "name": "Backend",
    "deep": "#17221c",
    "stroke": "#6da17e",
    "pastel": "#9fd0ad",
    "ink": "#121318",
    "blurb": "Auth, APIs, and data layers that hold up once real users arrive.",
    "subcategories": [
      {
        "id": "auth",
        "name": "Authentication",
        "repos": [
          {
            "name": "Better Auth",
            "slug": "better-auth/better-auth",
            "note": "Type-safe authentication with sessions and OAuth built in.",
            "stars": "12.4k",
            "use": "Adding email/password login, social OAuth, 2FA, and organization roles directly inside full-stack TypeScript apps."
          },
          {
            "name": "Lucia",
            "slug": "lucia-auth/lucia",
            "note": "Simple, explicit session utilities you can read end to end.",
            "stars": "9.1k",
            "use": "Implementing lightweight, transparent session-based authentication when you want full control over your auth flow."
          }
        ]
      },
      {
        "id": "apis",
        "name": "APIs & routing",
        "repos": [
          {
            "name": "tRPC",
            "slug": "trpc/trpc",
            "note": "End-to-end typed APIs without generating client code.",
            "stars": "38.2k",
            "use": "Sharing strict request and response types directly between a TypeScript backend and frontend in full-stack apps."
          },
          {
            "name": "Hono",
            "slug": "honojs/hono",
            "note": "Small, fast web framework that runs on any JavaScript runtime.",
            "stars": "23.7k",
            "use": "Building REST APIs and microservices that run seamlessly on Node.js, Bun, Deno, or Cloudflare Workers."
          }
        ]
      },
      {
        "id": "data",
        "name": "Databases & ORM",
        "repos": [
          {
            "name": "Drizzle ORM",
            "slug": "drizzle-team/drizzle-orm",
            "note": "Type-safe SQL with a schema you can inspect and migrate.",
            "stars": "32.9k",
            "use": "Writing fast, SQL-close queries with full TypeScript safety in Postgres, MySQL, or SQLite apps and serverless functions."
          },
          {
            "name": "Prisma",
            "slug": "prisma/prisma",
            "note": "Schema-first database toolkit with migrations and typed queries.",
            "stars": "41.5k",
            "use": "Modeling relational databases cleanly, managing migrations, and querying data with an approachable auto-generated client."
          }
        ]
      }
    ]
  },
  {
    "id": "devops",
    "name": "DevOps",
    "deep": "#241d17",
    "stroke": "#b8825e",
    "pastel": "#e6a982",
    "ink": "#121318",
    "blurb": "Shipping, containers, and repeatable infrastructure.",
    "subcategories": [
      {
        "id": "deploy",
        "name": "Deployment",
        "repos": [
          {
            "name": "Vercel CLI",
            "slug": "vercel/vercel",
            "note": "Deploy web apps and preview builds from your terminal.",
            "stars": "12.1k",
            "use": "Pushing preview deployments, managing environment variables, and running local serverless dev from the command line."
          },
          {
            "name": "Coolify",
            "slug": "coollabsio/coolify",
            "note": "Self-hosted deployment platform for apps and databases.",
            "stars": "31.8k",
            "use": "Hosting your own apps, APIs, static sites, and databases on a VPS with automatic SSL and git-push deploys."
          }
        ]
      },
      {
        "id": "containers",
        "name": "Containers",
        "repos": [
          {
            "name": "Docker Compose",
            "slug": "docker/compose",
            "note": "Define multi-container local environments in one file.",
            "stars": "34.6k",
            "use": "Spinning up your app alongside Postgres, Redis, and worker containers locally with a single command."
          },
          {
            "name": "Podman",
            "slug": "containers/podman",
            "note": "Daemonless container engine for rootless workflows.",
            "stars": "18.9k",
            "use": "Building and running OCI containers securely without requiring a root background daemon."
          }
        ]
      },
      {
        "id": "ci",
        "name": "CI & automation",
        "repos": [
          {
            "name": "GitHub Actions Runner",
            "slug": "actions/runner",
            "note": "Runner for workflows triggered directly from a repository.",
            "stars": "8.4k",
            "use": "Executing self-hosted CI/CD pipelines, tests, and build jobs on your own hardware for GitHub repositories."
          }
        ]
      }
    ]
  },
  {
    "id": "testing",
    "name": "Testing",
    "deep": "#24191e",
    "stroke": "#b07284",
    "pastel": "#e09bae",
    "ink": "#121318",
    "blurb": "Confidence before you merge, without slow suites.",
    "subcategories": [
      {
        "id": "unit",
        "name": "Unit & integration",
        "repos": [
          {
            "name": "Vitest",
            "slug": "vitest-dev/vitest",
            "note": "Fast unit testing that shares Vite's config and transforms.",
            "stars": "14.3k",
            "use": "Running fast unit, component, and snapshot tests in modern Vite, React, Vue, and TypeScript projects."
          },
          {
            "name": "Jest",
            "slug": "jestjs/jest",
            "note": "Battery-included JavaScript testing with wide ecosystem support.",
            "stars": "49.2k",
            "use": "Testing Node.js and React codebases with built-in mocking, coverage reports, and broad plugin compatibility."
          }
        ]
      },
      {
        "id": "e2e",
        "name": "End-to-end",
        "repos": [
          {
            "name": "Playwright",
            "slug": "microsoft/playwright",
            "note": "Browser automation for reliable end-to-end tests.",
            "stars": "72.8k",
            "use": "Automating critical user flows across Chromium, Firefox, and WebKit, plus web scraping and screenshot checks."
          },
          {
            "name": "Cypress",
            "slug": "cypress-io/cypress",
            "note": "Interactive browser testing with time-travel debugging.",
            "stars": "48.7k",
            "use": "Writing and visually debugging end-to-end and component tests directly inside a live browser runner."
          }
        ]
      }
    ]
  },
  {
    "id": "tooling",
    "name": "Tooling",
    "deep": "#241a18",
    "stroke": "#ae6f62",
    "pastel": "#dc9384",
    "ink": "#121318",
    "blurb": "Build, lint, and keep the repository sane as it grows.",
    "subcategories": [
      {
        "id": "build",
        "name": "Build & monorepos",
        "repos": [
          {
            "name": "Vite",
            "slug": "vitejs/vite",
            "note": "Instant dev server and lean production bundles.",
            "stars": "72.1k",
            "use": "Starting frontend dev servers in milliseconds with instant hot reload and optimized Rollup production builds."
          },
          {
            "name": "Turborepo",
            "slug": "vercel/turborepo",
            "note": "Task caching and pipelines for monorepos.",
            "stars": "28.4k",
            "use": "Speeding up builds, linting, and tests across multi-app JavaScript/TypeScript monorepos with smart caching."
          }
        ]
      },
      {
        "id": "quality",
        "name": "Lint & format",
        "repos": [
          {
            "name": "Biome",
            "slug": "biomejs/biome",
            "note": "Formatter and linter in one fast binary.",
            "stars": "18.2k",
            "use": "Replacing ESLint and Prettier together with a single zero-hassle, ultra-fast Rust formatter and linter."
          },
          {
            "name": "ESLint",
            "slug": "eslint/eslint",
            "note": "Pluggable linting for JavaScript and TypeScript.",
            "stars": "43.0k",
            "use": "Enforcing custom code rules, catching bugs early, and applying framework-specific lint plugins across teams."
          }
        ]
      }
    ]
  },
  {
    "id": "ai",
    "name": "AI & data",
    "deep": "#1e1b27",
    "stroke": "#8d79b5",
    "pastel": "#bba8e2",
    "ink": "#121318",
    "blurb": "SDKs and retrieval pieces for adding intelligence to an app.",
    "subcategories": [
      {
        "id": "sdk",
        "name": "Model SDKs",
        "repos": [
          {
            "name": "Vercel AI SDK",
            "slug": "vercel/ai",
            "note": "Unified streaming and tool calls across model providers.",
            "stars": "15.6k",
            "use": "Building streaming chat UIs, structured outputs, and tool-calling agents in TypeScript without provider lock-in."
          },
          {
            "name": "LangChain",
            "slug": "langchain-ai/langchain",
            "note": "Composable chains and agents for LLM workflows.",
            "stars": "112.3k",
            "use": "Connecting LLMs to external APIs, document loaders, memory, and retrieval pipelines for complex AI apps."
          }
        ]
      },
      {
        "id": "retrieval",
        "name": "Vector retrieval",
        "repos": [
          {
            "name": "pgvector",
            "slug": "pgvector/pgvector",
            "note": "Vector similarity search inside PostgreSQL.",
            "stars": "17.4k",
            "use": "Adding semantic search and RAG embeddings right into an existing Postgres database without extra infrastructure."
          },
          {
            "name": "LanceDB",
            "slug": "lancedb/lancedb",
            "note": "Embedded vector database for local and edge retrieval.",
            "stars": "6.8k",
            "use": "Storing and searching multimodal embeddings locally on disk or in serverless apps with minimal setup."
          }
        ]
      }
    ]
  },
  {
    "id": "gaming",
    "name": "Game dev",
    "deep": "#172222",
    "stroke": "#679693",
    "pastel": "#9bc8c4",
    "ink": "#121318",
    "blurb": "Engines, rendering libraries, and frameworks for building 2D and 3D games.",
    "subcategories": [
      {
        "id": "engines",
        "name": "Game engines",
        "repos": [
          {
            "name": "Godot Engine",
            "slug": "godotengine/godot",
            "note": "Open-source 2D and 3D game engine with its own scene system.",
            "stars": "98.5k",
            "use": "Building indie 2D/3D games for desktop, mobile, and web with zero royalties or licensing fees."
          },
          {
            "name": "Bevy",
            "slug": "bevyengine/bevy",
            "note": "Data-driven game engine written in Rust around ECS.",
            "stars": "39.4k",
            "use": "Crafting high-performance 2D/3D games and simulations in Rust with a clean plugin architecture."
          },
          {
            "name": "Phaser",
            "slug": "phaserjs/phaser",
            "note": "Fast HTML5 Canvas and WebGL framework for browser games.",
            "stars": "37.6k",
            "use": "Shipping interactive 2D arcade, puzzle, and multiplayer games that run straight inside a browser tab."
          }
        ]
      },
      {
        "id": "graphics",
        "name": "Graphics & libraries",
        "repos": [
          {
            "name": "Three.js",
            "slug": "mrdoob/three.js",
            "note": "Lightweight JavaScript 3D library for WebGL scenes.",
            "stars": "106.2k",
            "use": "Adding interactive 3D models, shaders, product viewers, and WebGL experiences to web apps."
          },
          {
            "name": "Raylib",
            "slug": "raysan5/raylib",
            "note": "Simple, zero-dependency C library for learning game dev.",
            "stars": "26.1k",
            "use": "Prototyping native 2D/3D games and graphics tools quickly without fighting complex engine editors."
          }
        ]
      }
    ]
  },
  {
    "id": "cyber",
    "name": "Cybersecurity",
    "deep": "#251a19",
    "stroke": "#a66d66",
    "pastel": "#d9a19a",
    "ink": "#121318",
    "blurb": "Auditing, scanning, and safe practice tools for securing networks and apps.",
    "subcategories": [
      {
        "id": "scanners",
        "name": "Scanners & auditing",
        "repos": [
          {
            "name": "Nmap",
            "slug": "nmap/nmap",
            "note": "Network discovery and security auditing scanner.",
            "stars": "10.9k",
            "use": "Mapping open ports, running services, and network hosts during authorized security audits."
          },
          {
            "name": "Nuclei",
            "slug": "projectdiscovery/nuclei",
            "note": "Fast template-based vulnerability scanner for web and APIs.",
            "stars": "23.4k",
            "use": "Automating repeatable security checks across staging endpoints, APIs, and infrastructure."
          },
          {
            "name": "Trivy",
            "slug": "aquasecurity/trivy",
            "note": "All-in-one scanner for containers, dependencies, and IaC.",
            "stars": "25.8k",
            "use": "Catching vulnerable packages, leaked secrets, and container misconfigurations inside CI pipelines."
          }
        ]
      },
      {
        "id": "practice",
        "name": "Practice & analysis",
        "repos": [
          {
            "name": "OWASP Juice Shop",
            "slug": "juice-shop/juice-shop",
            "note": "Intentionally vulnerable web app for security training.",
            "stars": "11.2k",
            "use": "Practicing OWASP Top 10 web vulnerabilities safely in a local lab or CTF workshop."
          },
          {
            "name": "Wireshark",
            "slug": "wireshark/wireshark",
            "note": "Network protocol analyzer for deep packet inspection.",
            "stars": "8.1k",
            "use": "Debugging network traffic, TLS handshakes, and suspicious packet flows in real time."
          }
        ]
      }
    ]
  },
  {
    "id": "iot",
    "name": "IoT & hardware",
    "deep": "#1e2218",
    "stroke": "#8c996b",
    "pastel": "#c2cfa0",
    "ink": "#121318",
    "blurb": "Home automation, microcontroller firmware, and messaging for connected devices.",
    "subcategories": [
      {
        "id": "automation",
        "name": "Home & automation",
        "repos": [
          {
            "name": "Home Assistant",
            "slug": "home-assistant/core",
            "note": "Local-first open-source home automation platform.",
            "stars": "78.4k",
            "use": "Connecting smart lights, sensors, energy monitors, and cameras under one private dashboard."
          },
          {
            "name": "ESPHome",
            "slug": "esphome/esphome",
            "note": "Configure ESP32 and ESP8266 boards with simple YAML files.",
            "stars": "9.4k",
            "use": "Turning cheap Wi-Fi microcontrollers into custom temperature, relay, and presence sensors."
          }
        ]
      },
      {
        "id": "blocking",
        "name": "Network",
        "repos": [
          {
            "name": "Pi-hole",
            "slug": "pi-hole/pi-hole",
            "note": "Network-wide DNS sinkhole for blocking ads and trackers.",
            "stars": "63.1k",
            "use": "Blocking ads, telemetry, and smart-TV tracking across every device on your home network from a Raspberry Pi or server."
          },
          {
            "name": "AdGuard Home",
            "slug": "AdguardTeam/AdGuardHome",
            "note": "Network-wide DNS server for blocking ads, trackers, and malware.",
            "stars": "39.6k",
            "use": "Running a private DNS dashboard with per-device rules, encrypted DNS, and parental controls for all IoT devices."
          },
          {
            "name": "DNS-Blocklists",
            "slug": "hagezi/dns-blocklists",
            "note": "Actively maintained blocklists for Pi-hole, AdGuard Home, and routers.",
            "stars": "30.2k",
            "use": "Dropping clean, low-false-positive ad, tracker, and phishing blocklists straight into your network blocker."
          }
        ]
      },
      {
        "id": "firmware",
        "name": "Firmware & messaging",
        "repos": [
          {
            "name": "MicroPython",
            "slug": "micropython/micropython",
            "note": "Lean Python 3 runtime designed for microcontrollers.",
            "stars": "20.3k",
            "use": "Writing readable embedded scripts directly on Raspberry Pi Pico, ESP32, and STM32 boards."
          },
          {
            "name": "Mosquitto",
            "slug": "eclipse-mosquitto/mosquitto",
            "note": "Lightweight MQTT message broker for IoT devices.",
            "stars": "9.6k",
            "use": "Relaying low-bandwidth pub/sub telemetry reliably between sensors, edge gateways, and dashboards."
          }
        ]
      }
    ]
  },
  {
    "id": "ai-skills",
    "name": "AI skills",
    "deep": "#211b24",
    "stroke": "#94729f",
    "pastel": "#c9a8d4",
    "ink": "#121318",
    "blurb": "Agent skills and MCP servers for UI design, video editing, Blender, CTF solving, and reverse engineering.",
    "subcategories": [
      {
        "id": "ui-skills",
        "name": "UI & design",
        "repos": [
          {
            "name": "UI UX Pro Max",
            "slug": "nextlevelbuilder/ui-ux-pro-max-skill",
            "note": "Design intelligence skill for building clean UI/UX across platforms.",
            "stars": "173.7k",
            "use": "Giving coding agents structured layout, typography, color, and accessibility guidance so generated UIs look cohesive."
          },
          {
            "name": "unslop",
            "slug": "heydamir/unslop",
            "note": "Claude skill that turns generic AI-looking UI into designed interfaces.",
            "stars": "34.3k",
            "use": "Refactoring bland vibecoded prototypes into sharper, intentional interfaces with real visual hierarchy."
          }
        ]
      },
      {
        "id": "video-skills",
        "name": "Video editing",
        "repos": [
          {
            "name": "ffmpeg-skill",
            "slug": "kajisho5/ffmpeg-skill",
            "note": "Local FFmpeg video editing skill for Claude Code, Cursor, and Codex.",
            "stars": "18.9k",
            "use": "Cutting pauses, adding captions, reframing vertical clips, and normalizing loudness via natural language — no cloud keys."
          },
          {
            "name": "OpenStoryline",
            "slug": "FireRedTeam/FireRed-OpenStoryline",
            "note": "AI video editing agent with reusable Style Skills.",
            "stars": "3.9k",
            "use": "Planning and directing multi-step video edits through natural language prompts with consistent editing styles."
          }
        ]
      },
      {
        "id": "blender-skills",
        "name": "Blender & 3D",
        "repos": [
          {
            "name": "MCP for Blender",
            "slug": "ahujasid/mcp-for-blender",
            "note": "Control Blender 3D directly with any LLM via MCP.",
            "stars": "41.9k",
            "use": "Letting an AI assistant build scenes, tweak materials, place lights, and script geometry inside live Blender."
          },
          {
            "name": "blender-skills",
            "slug": "arjun988/blender-skills",
            "note": "94 specialist Blender skills for Cursor, Claude Code, Kiro, and Codex.",
            "stars": "9.9k",
            "use": "Running end-to-end 3D pipelines from blockout and rigging to engine export using MCP-powered agent skills."
          },
          {
            "name": "sculta",
            "slug": "wrong-nebula/sculta",
            "note": "Pure-Rust 3D modeling engine with CLI and MCP server for agents.",
            "stars": "40.2k",
            "use": "Generating parametric B-rep 3D models headlessly with AI agents without needing a full Blender install."
          }
        ]
      },
      {
        "id": "ctf-skills",
        "name": "CTF solver",
        "repos": [
          {
            "name": "ctf-skills",
            "slug": "ljagiello/ctf-skills",
            "note": "Agent skills for web, pwn, crypto, rev, forensics, and OSINT CTFs.",
            "stars": "3.9k",
            "use": "Equipping coding agents with repeatable playbooks to analyze and solve Capture The Flag security challenges."
          },
          {
            "name": "ctf-agent",
            "slug": "verialabs/ctf-agent",
            "note": "Autonomous CTF solver that races multiple AI models in parallel.",
            "stars": "1k",
            "use": "Benchmarking or running multi-model autonomous agents against CTF challenges in authorized security labs."
          }
        ]
      },
      {
        "id": "rev-skills",
        "name": "Reverse engineering",
        "repos": [
          {
            "name": "REA",
            "slug": "morluto/rea",
            "note": "Reverse engineer anything, from app behavior down to native binaries.",
            "stars": "512.5k",
            "use": "Analyzing, understanding, and reimagining apps, protocols, and compiled binaries with agentic reverse-engineering workflows."
          },
          {
            "name": "awesome-reverse-engineered",
            "slug": "alexgaoth/awesome-reverse-engineered",
            "note": "17,000+ reverse-engineered tools with agent skill and MCP server.",
            "stars": "2k",
            "use": "Checking if an app, API, device, protocol, or game format has already been reverse-engineered before starting from scratch."
          },
          {
            "name": "GhidraMCP",
            "slug": "LaurieWired/GhidraMCP",
            "note": "MCP server that connects AI agents directly to Ghidra.",
            "stars": "12.4k",
            "use": "Letting an LLM inspect decompiled functions, rename symbols, and trace control flow inside Ghidra binaries."
          },
          {
            "name": "ghidra-mcp",
            "slug": "bethington/ghidra-mcp",
            "note": "200+ MCP tools for GUI and headless AI reverse engineering.",
            "stars": "6.6k",
            "use": "Automating large-scale binary analysis, convention enforcement, and batch reverse-engineering workflows via MCP."
          }
        ]
      }
    ]
  },
  {
    "id": "mobile",
    "name": "Mobile",
    "deep": "#171f27",
    "stroke": "#6486a6",
    "pastel": "#98b9d9",
    "ink": "#121318",
    "blurb": "Cross-platform frameworks and animation tools for iOS and Android.",
    "subcategories": [
      {
        "id": "frameworks",
        "name": "Cross-platform",
        "repos": [
          {
            "name": "Expo",
            "slug": "expo/expo",
            "note": "Universal React Native platform for iOS, Android, and web.",
            "stars": "39.1k",
            "use": "Building, previewing, and shipping React Native mobile apps without wrestling native Xcode/Gradle setups."
          },
          {
            "name": "Flutter",
            "slug": "flutter/flutter",
            "note": "UI toolkit for natively compiled mobile, web, and desktop apps.",
            "stars": "169.5k",
            "use": "Shipping smooth, custom-drawn cross-platform apps from a single Dart codebase."
          }
        ]
      },
      {
        "id": "native",
        "name": "Runtimes & motion",
        "repos": [
          {
            "name": "Tauri",
            "slug": "tauri-apps/tauri",
            "note": "Tiny, fast desktop and mobile apps powered by Rust.",
            "stars": "91.8k",
            "use": "Packaging web frontends into lightweight native apps for desktop, iOS, and Android."
          },
          {
            "name": "Reanimated",
            "slug": "software-mansion/react-native-reanimated",
            "note": "Native-thread gestures and animations for React Native.",
            "stars": "9.4k",
            "use": "Creating silky 60fps swipe cards, bottom sheets, and fluid transitions inside mobile apps."
          }
        ]
      }
    ]
  }
];

export const CATEGORY_COUNT = (cat) =>
  cat.subcategories.reduce((n, s) => n + s.repos.length, 0);

export const TOTAL_COUNT = CATEGORIES.reduce((n, cat) => n + CATEGORY_COUNT(cat), 0);

export const REPO_INDEX = new Map();
CATEGORIES.forEach((cat) => {
  cat.subcategories.forEach((sub) => {
    sub.repos.forEach((repo) => {
      REPO_INDEX.set(repo.slug, { ...repo, category: cat, subcategory: sub });
    });
  });
});
