import type { Project, ProjectSlug } from "@/types/content";

/*
 * Source of truth for every project on the site, the case study pages, and the
 * terminal's simulated filesystem.
 *
 * Content rules (PRD §1.4, §5):
 * - Drone, Capital 01 Health, Smart Plant: Amer_Samman_Resume.pdf.
 * - OneTap: the Knight Hacks IX repository README, docs/hardware.md, and
 *   Amer's description of his role (NFC reader, card enrollment, database).
 * - No invented metrics, links, or results. Concepts are labeled as concepts.
 */

export const projects: Project[] = [
  {
    slug: "autonomous-drone",
    name: "Autonomous Drone Project",
    shortName: "Autonomous Drone",
    category: "Autonomous Systems / Computer Vision",
    role: "Lead Developer",
    context: "Led a team of 10+",
    status: { kind: "implemented", label: "Implemented · team project" },
    summary:
      "A drone that follows recognized objects in its camera feed and takes direction from hand gestures.",
    description:
      "An autonomous drone system focused on two capabilities: real-time object tracking so the drone can follow what its camera recognizes, and hand gesture recognition from an external camera so a person can direct it without a controller.",
    highlights: [
      "Autonomous object tracking",
      "Gesture-based control",
      "Computer vision",
      "Led a team of 10+",
    ],
    technologies: ["Python", "TensorFlow", "OpenCV", "NumPy", "Pandas"],
    contributions: {
      individual: [
        "Led a team of more than ten developers, coordinating work toward project milestones.",
        "Implemented real-time object tracking so the drone autonomously follows recognized objects in its camera feed.",
        "Integrated hand gesture recognition from an external camera to control the drone's movement and behavior remotely.",
        "Managed version control and team collaboration through GitHub, keeping code quality and documentation consistent.",
      ],
    },
    breakdown: {
      implemented: [
        "Real-time object tracking that lets the drone follow a recognized object.",
        "Hand gesture recognition from an external camera, mapped to drone movement and behavior.",
      ],
    },
    sections: [
      {
        id: "overview",
        title: "Overview",
        paragraphs: [
          "The Autonomous Drone Project set out to make a drone respond to what it sees. Two capabilities define it: following a recognized object using the drone's own camera, and taking commands from hand gestures captured by a separate camera.",
        ],
      },
      {
        id: "problem",
        title: "Problem and intended functionality",
        paragraphs: [
          "Flying a drone by hand takes constant attention. The goal was to hand two kinds of control to software: keeping a recognized target in view and following it as it moves, and letting a person direct the drone with gestures instead of a handheld controller.",
        ],
      },
      {
        id: "architecture",
        title: "System architecture",
        paragraphs: [
          "Both capabilities have the same shape. Camera frames come in, a vision stage interprets them, and control logic turns that interpretation into movement commands for the drone.",
        ],
        visual: "drone-pipeline",
        note: "Conceptual diagram of the documented functionality. It does not describe specific models, thresholds, or the exact module boundaries of the codebase.",
      },
      {
        id: "tracking",
        title: "Object tracking pipeline",
        paragraphs: [
          "The drone's camera feed is processed frame by frame. When a recognized object is found, its position in the frame becomes the signal the control logic acts on: keep the target in view as it moves, so the drone follows it without a pilot.",
          "The vision work was written in Python using OpenCV and TensorFlow, with NumPy and Pandas for numerical and data handling.",
          "The toy below acts out that loop from above: a detection box identifies you, and the drone takes off, turns to face you, and keeps a following distance as you move.",
        ],
        visual: "drone-tracker",
      },
      {
        id: "gestures",
        title: "Gesture recognition workflow",
        paragraphs: [
          "A second, external camera watches the operator rather than the scene. Hand gestures recognized in that feed are mapped to drone commands, so a person can direct the drone's movement and behavior remotely.",
        ],
      },
      {
        id: "team",
        title: "Team coordination and development process",
        paragraphs: [
          "As lead developer I coordinated a team of more than ten people and kept the work moving toward project milestones. Version control and collaboration ran through GitHub, where I managed the workflow and kept code quality and documentation consistent while many people worked in the same codebase.",
        ],
      },
    ],
    readme: `Autonomous Drone Project
Role: Lead Developer · Team of 10+
Stack: Python, TensorFlow, OpenCV, NumPy, Pandas
Status: Implemented (team project)

A drone that follows recognized objects in its camera
feed and responds to hand gestures from an external camera.

- Real-time object tracking for autonomous following
- Hand gesture recognition for remote control
- Led the team; managed GitHub workflow and documentation`,
    seoDescription:
      "Case study: an autonomous drone with real-time object tracking and hand gesture control, built in Python with OpenCV and TensorFlow. Amer Samman, lead developer of a 10+ person team.",
  },
  {
    slug: "capital-01-health",
    name: "Capital 01 Health",
    shortName: "Capital 01 Health",
    category: "AI / Machine Learning / Financial Analysis",
    role: "Lead Developer",
    context: "ShellHacks hackathon",
    status: { kind: "hackathon", label: "Hackathon project · ShellHacks" },
    summary:
      "A GAN-based approach to predicting net savings from five years of financial data, plus an income-versus-inflation analysis tool.",
    description:
      "Capital 01 Health used a Generative Adversarial Network trained on five years of financial data to predict net savings, alongside a tool that compares income growth with inflation so people can assess their financial health.",
    highlights: [
      "Generative Adversarial Network",
      "Five years of financial data",
      "Income vs. inflation analysis",
      "Built at ShellHacks",
    ],
    technologies: ["Python", "TensorFlow", "NumPy", "Pandas", "Matplotlib", "GAN techniques"],
    contributions: {
      individual: [
        "Led development of a Generative Adversarial Network that uses five years of financial data to predict net savings.",
        "Trained the model with TensorFlow, using adversarial techniques to improve prediction accuracy.",
        "Used NumPy and Pandas to analyze and prepare large datasets for training and evaluation.",
        "Created a tool that compares income growth with inflation rates to help users assess their financial health.",
      ],
    },
    breakdown: {
      implemented: [
        "GAN model trained with TensorFlow on five years of financial data to predict net savings.",
        "Data analysis and preparation with NumPy and Pandas.",
        "Income growth versus inflation analysis tool.",
      ],
      simulated: [
        "The calculator on this page is an illustrative re-creation of the income-versus-inflation idea. It does not use the trained model.",
      ],
    },
    sections: [
      {
        id: "problem",
        title: "The financial problem",
        paragraphs: [
          "Net savings is the result of many moving parts: what you earn, what you spend, and the purchasing power that inflation quietly erodes. Capital 01 Health set out to help people understand their financial health by forecasting net savings and by putting income growth in the context of inflation.",
        ],
      },
      {
        id: "data",
        title: "Data and preprocessing",
        paragraphs: [
          "The model was built on five years of financial data. NumPy and Pandas handled analysis and preparation of these large datasets so they could be used for training and evaluation, with Matplotlib for visualization.",
        ],
      },
      {
        id: "model",
        title: "Model architecture and GAN approach",
        paragraphs: [
          "A GAN pairs two networks. A generator produces candidate outputs, and a discriminator learns to tell them apart from real data. Training the two against each other is the adversarial technique we used, in TensorFlow, to improve the model's net-savings predictions.",
        ],
        visual: "gan-diagram",
        note: "Shows the general GAN training structure, not the exact architecture or hyperparameters used at the hackathon.",
      },
      {
        id: "inflation",
        title: "Income growth versus inflation",
        paragraphs: [
          "Alongside the model, I built a tool that compares income growth with inflation rates, so users can see whether their earnings are actually gaining ground. The calculator below demonstrates the idea with numbers you choose.",
        ],
        visual: "inflation-chart",
        note: "Illustrative calculator built for this portfolio. It is not the original hackathon tool and does not use the trained model.",
      },
      {
        id: "limitations",
        title: "Limitations",
        paragraphs: [
          "This page intentionally reports no accuracy figures or savings outcomes. No verified evaluation numbers from the hackathon build are available to publish, and I'd rather show the approach than a number I can't stand behind.",
        ],
      },
    ],
    readme: `Capital 01 Health — ShellHacks Hackathon
Role: Lead Developer
Stack: Python, TensorFlow, NumPy, Pandas, Matplotlib
Status: Hackathon project

A Generative Adversarial Network trained on five years
of financial data to predict net savings, plus a tool
comparing income growth with inflation rates.

No accuracy figures are published: no verified
evaluation numbers are available.`,
    seoDescription:
      "Case study: Capital 01 Health, a ShellHacks project using a Generative Adversarial Network in TensorFlow to predict net savings from five years of financial data.",
  },
  {
    slug: "smart-plant",
    name: "Smart Plant Monitoring System",
    shortName: "Smart Plant",
    category: "IoT / Embedded Systems / Full-Stack",
    role: "Developer",
    status: { kind: "in-development", label: "In development · hardware prototype" },
    summary:
      "An ESP32-based plant monitor that samples environmental sensors and sends readings to a cloud backend over REST.",
    description:
      "An IoT plant monitoring system built around an ESP32 microcontroller and integrated sensors. Firmware periodically samples the sensors and transmits readings to a backend through REST APIs, and a mobile/web interface is being built to visualize plant health and flag readings that cross configured thresholds.",
    highlights: [
      "ESP32 firmware in C++",
      "Breadboard prototype with 3.3V power distribution",
      "REST pipeline to a cloud backend",
      "Threshold-based alerts (in development)",
    ],
    technologies: ["ESP32", "C++", "Node.js", "Supabase", "REST APIs"],
    contributions: {
      individual: [
        "Engineered the hardware prototype on a breadboard with proper 3.3V power distribution and sensor integration.",
        "Developing ESP32 firmware that periodically samples sensor data and transmits readings to a cloud backend via REST APIs.",
        "Building the mobile/web interface to visualize plant health metrics and trigger alerts based on environmental thresholds.",
      ],
    },
    breakdown: {
      implemented: [
        "Breadboard hardware prototype with 3.3V power distribution and integrated sensors.",
      ],
      inProgress: [
        "ESP32 firmware for periodic sampling and REST transmission.",
        "Node.js backend and Supabase storage for readings.",
        "Mobile/web monitoring interface and threshold alerts.",
      ],
      simulated: [
        "Every reading in the explorer on this site is sample data. No device is connected to this website.",
      ],
    },
    sections: [
      {
        id: "problem",
        title: "The plant-monitoring problem",
        paragraphs: [
          "Plants signal trouble late. By the time leaves droop, the soil has been dry or the light poor for a while. The Smart Plant system watches the conditions that matter (soil moisture, light, temperature, humidity) continuously, so a problem can be flagged as soon as a reading crosses a threshold.",
        ],
      },
      {
        id: "hardware",
        title: "Hardware overview",
        paragraphs: [
          "The prototype is built on a breadboard around an ESP32 microcontroller. Select any component in the explorer to see what it does, how it connects, and where its data goes.",
        ],
        visual: "plant-explorer",
        note: "Schematic of logical connections, not a reproduction of the physical wiring. All readings are demo data.",
      },
      {
        id: "sensors",
        title: "Sensor responsibilities",
        bullets: [
          "BME280: ambient temperature and relative humidity.",
          "BH1750: ambient light intensity, in lux.",
          "Capacitive soil-moisture sensor: soil moisture, estimated from the probe's electrical response.",
          "ESP32: reads each sensor and packages the values into one structured payload.",
        ],
      },
      {
        id: "firmware",
        title: "Firmware and sampling workflow",
        paragraphs: [
          "The ESP32 firmware, written in C++, samples the sensors periodically and transmits the readings to the backend through REST API calls. This firmware is in active development.",
        ],
      },
      {
        id: "backend",
        title: "API, storage, and monitoring interface",
        paragraphs: [
          "Readings travel over REST to a Node.js backend and are stored in Supabase. A mobile/web interface for visualizing plant health is being built on top of that data. No production dashboard is live, and none is shown on this site.",
        ],
      },
      {
        id: "thresholds",
        title: "Threshold and alert behavior",
        paragraphs: [
          "The monitoring interface is designed to raise an alert when a reading crosses a configured threshold, for example when soil moisture drops below a minimum. In the explorer, you can set that threshold yourself and watch the logic respond to sample readings. No alert is ever sent.",
        ],
      },
      {
        id: "integration",
        title: "Hardware integration",
        paragraphs: [
          "The ESP32 runs at 3.3V logic, so every sensor on the board had to be powered and wired for that level. Distributing a clean 3.3V rail across the breadboard and integrating each sensor on it was the core of the hardware prototype.",
        ],
      },
    ],
    readme: `Smart Plant Monitoring System
Role: Developer
Stack: ESP32, C++, Node.js, Supabase, REST APIs
Status: In development (breadboard prototype)

An ESP32 samples environmental sensors and sends
readings to a cloud backend over REST.

Hardware:
  ESP32       controller, packages readings
  BME280      temperature + humidity
  BH1750      light (lux)
  Soil probe  capacitive soil moisture
  3.3V rail   shared power for all sensors

Data flow:
  sensors -> ESP32 -> REST API -> Supabase -> dashboard

The explorer on the website uses demo data only.
No device is connected to the site.`,
    seoDescription:
      "Case study and interactive hardware explorer for an ESP32 plant monitoring system with BME280, BH1750, and soil-moisture sensors. Demo data only.",
  },
  {
    slug: "onetap",
    name: "OneTap",
    shortName: "OneTap",
    category: "Fintech / Payments Infrastructure / Product Engineering",
    role: "Hardware & integration engineer",
    context: "Knight Hacks IX · team of 4 · October 2026",
    status: { kind: "prototype", label: "Hackathon prototype · test mode only" },
    summary:
      "One card that routes each purchase to whichever of your existing credit cards earns the most rewards.",
    description:
      "OneTap is a card-routing concept: tap one card, and the purchase is charged to whichever of your existing credit cards earns the most for that kind of purchase. At Knight Hacks IX, our team built a working prototype with real NFC taps, sandboxed bank connections, and test-mode charges. No real money moves.",
    highlights: [
      "Real NFC taps on a USB reader",
      "Rewards-based card routing",
      "Plaid sandbox + Stripe test mode",
      "Built in a weekend by a team of 4",
    ],
    technologies: [
      "TypeScript",
      "Node.js",
      "NFC (PC/SC)",
      "Express",
      "Supabase",
      "React Native",
      "Plaid sandbox",
      "Stripe test mode",
    ],
    contributions: {
      individual: [
        "Owned the hardware layer: built the Node.js/TypeScript reader program for the ACS ACR1252U NFC reader that detects card taps, reads each card's UID, and identifies the card type from its ATR. It only ever reads; it never writes to cards.",
        "Made the reader resilient for a live demo: it recovers when the reader is unplugged and replugged, and a one-command launcher checks the reader and backend health before starting and restarts the reader process if it crashes.",
        "Connected the hardware to the backend, streaming each tap to both the store checkout page (WebSocket) and the API (HTTP).",
        "Built card enrollment: assigning physical NFC cards to user accounts and persisting those card records in the database.",
        "Defined the shared TapEvent, CheckoutRequest, and CheckoutResponse types that the reader, backend, and apps all used to talk to each other.",
      ],
      team: [
        "The rest of the team built the mobile app, the backend and its routing logic, the bank and payment integrations, and the store checkout page.",
      ],
    },
    breakdown: {
      implemented: [
        "Physical NFC card taps read by a USB reader and delivered to the backend.",
        "Backend that authorizes taps and picks a card based on purchase category.",
        "Account connection through Plaid in sandbox mode.",
        "Charging the routed card through Stripe in test mode.",
        "Mobile app (Expo/React Native) showing which card was used.",
        "Store checkout screen (React + Vite).",
      ],
      simulated: [
        "All money movement: Plaid sandbox and Stripe test mode only.",
        "NFC card UIDs are development identities, not payment credentials.",
        "The rewards simulator on this site runs on fictional cards in your browser.",
      ],
      proposed: [
        "A production credential or token-routing layer that selects a real card before authorization.",
        "Issuer- or program-manager-backed card issuing.",
      ],
      unresolved: [
        "Access to transaction context (merchant category) before authorization.",
        "Issuer, network, and program-manager partnerships.",
        "Meeting network authorization deadlines with a routing decision in the loop.",
      ],
    },
    sections: [
      {
        id: "problem",
        title: "The problem",
        paragraphs: [
          "People with more than one credit card are supposed to remember which one earns the most at restaurants, at the grocery store, or at the gas station. Most don't. They use one card for everything and leave rewards behind on every purchase.",
        ],
      },
      {
        id: "experience",
        title: "The proposed experience",
        paragraphs: [
          "Connect the cards you already own, then tap a single OneTap card at checkout. OneTap looks at what you're buying, charges the card that earns the most for it, and shows you on your phone which card was used and what you earned. If you'd rather choose, Manual mode lets you pick the card yourself.",
        ],
      },
      {
        id: "prototype",
        title: "What we built at Knight Hacks IX",
        paragraphs: [
          "Over one weekend, a team of four built the loop end to end. A physical NFC card is tapped on a USB reader at a store laptop, the tap reaches our backend, the backend decides which connected card should take the charge, and the result appears in the mobile app.",
          "Everything ran in sandbox or test mode. Bank connections used Plaid's sandbox, and the routed card was charged through Stripe in test mode. No real money moved and no real card was charged.",
        ],
        visual: "onetap-flow",
        note: "Prototype architecture, simplified. Sandbox and test-mode services only.",
      },
      {
        id: "engine",
        title: "Rewards decision engine",
        paragraphs: [
          "At its core, OneTap is a decision function. Given a purchase and a set of cards, estimate what each card would earn, rule out the ones that can't be used, and pick the best of the rest. The simulator below implements that idea against fictional cards and rules you can edit.",
        ],
        visual: "onetap-simulator",
        note: "Simulation only. Fictional cards and rules, calculated in your browser.",
      },
      {
        id: "token-routing",
        title: "Credential and token-routing concept",
        paragraphs: [
          "In a production version, OneTap would not hold customer money or act as a payment processor. It would be a routing layer: the OneTap card presents one credential at the terminal, and OneTap selects which of the user's existing card credentials, or network tokens, actually backs the authorization.",
          "This is a design goal, not a working capability. Proving it requires partners and network access the prototype didn't have.",
        ],
      },
      {
        id: "context",
        title: "Merchant and transaction context",
        paragraphs: [
          "Routing on rewards only works if OneTap knows what kind of purchase it is before the authorization completes. Card networks classify merchants with category codes, but those codes don't always match how an issuer defines a bonus category. A real implementation would need to obtain that context in time and reconcile it with each issuer's terms.",
        ],
      },
      {
        id: "latency",
        title: "Latency and authorization",
        paragraphs: [
          "A card authorization has a strict time budget. Any routing decision has to fit inside it, alongside the network round trips it already involves. In the prototype, our design target was to show the result on the phone within about two seconds of the tap. A production system would need much tighter and verified limits.",
        ],
      },
      {
        id: "security",
        title: "Security and privacy",
        bullets: [
          "Generic NFC card UIDs are static and can be cloned. In the prototype they were development identities only, never payment credentials.",
          "The reader program only reads card UIDs. It never writes to cards and does not read, clone, or emulate EMV payment credentials.",
          "A production system would hold tokens rather than card numbers and would need to meet payment-industry security requirements.",
        ],
      },
      {
        id: "dependencies",
        title: "Issuer, network, and infrastructure dependencies",
        paragraphs: [
          "Issuing a real OneTap card means working with a card issuer or program manager and operating within card-network rules. Selecting among a user's other cards would also depend on those issuers and networks supporting it. None of these relationships exist today.",
        ],
      },
      {
        id: "risks",
        title: "Technical feasibility risks",
        bullets: [
          "Transaction context may not be available, or reliable enough, before authorization.",
          "Real reward programs have caps, exclusions, rotating categories, and redemption values that a single percentage can't capture.",
          "Network and issuer rules may restrict this kind of routing.",
          "Declines and refunds have to be handled cleanly across the routed card.",
        ],
      },
      {
        id: "roadmap",
        title: "Potential roadmap",
        note: "Proposed next steps. None of these are in progress.",
        bullets: [
          "Publish the app on the App Store.",
          "Support more credit card products and richer reward rules.",
          "Validate transaction-context and authorization timing with a real issuing partner.",
        ],
      },
    ],
    readme: `OneTap — Knight Hacks IX (October 2026)
Role: Hardware & integration engineer · team of 4
Stack: TypeScript, Node.js, NFC, Express, Supabase
Sandbox: Plaid sandbox, Stripe test mode
Status: Hackathon prototype · test mode only

A concept for selecting the eligible credit card
that offers the best rewards for a purchase.

My part:
- NFC reader program (ACS ACR1252U): taps, UIDs, card type
- Hardware -> backend connection (WebSocket + HTTP)
- Card enrollment: NFC cards assigned to users, stored in DB
- Shared TapEvent / Checkout types

No real money moves. Real payment routing is a design
goal, not a working capability.`,
    seoDescription:
      "Case study: OneTap, a Knight Hacks IX prototype that routes each tap to the best-earning credit card. Includes an interactive rewards simulator with fictional cards.",
  },
];

export const projectSlugs = projects.map((p) => p.slug);

export function getProject(slug: string): Project | undefined {
  return projects.find((p) => p.slug === slug);
}

export function getAdjacentProjects(slug: ProjectSlug): { prev: Project; next: Project } {
  const index = projects.findIndex((p) => p.slug === slug);
  const prev = projects[(index - 1 + projects.length) % projects.length];
  const next = projects[(index + 1) % projects.length];
  return { prev, next };
}
