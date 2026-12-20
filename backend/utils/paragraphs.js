/**
 * Curated paragraph bank organized by category and difficulty.
 * Used for both Solo Mode and Multiplayer Mode (server-authoritative).
 */
const PARAGRAPHS = {
  'General English': {
    easy: [
      'A quiet morning walk through the park helps clear the mind and brings fresh energy for the day ahead. Birds sing in the tall trees while sunlight warms the path.',
      'Reading a good book by the window on a rainy afternoon is one of the simplest joys in life. Every page opens a door to a new place and a different story.',
      'Cooking a warm meal at home with friends turns an ordinary evening into a special memory. Simple ingredients and shared laughter always make the food taste better.',
    ],
    medium: [
      'Effective communication relies not only on choosing the right words, but also on listening with genuine curiosity and patience during every conversation.',
      'Travelers often discover that the most memorable moments happen outside the planned itinerary, when a wrong turn leads to a hidden cafe or a lively neighborhood market.',
      'Building consistent daily habits requires less willpower than people imagine, because small actions repeated at the same time each day quickly become second nature.',
    ],
    hard: [
      'Although rapid urbanization has transformed quiet coastal villages into bustling commercial hubs, architectural preservationists continue advocating for the restoration of historic stone facades.',
      'Nuanced storytelling demands careful pacing, deliberate ambiguity, and vivid sensory detail so that readers experience emotional resonance rather than merely observing events from afar.',
      'Linguistic diversity reflects centuries of cultural exchange, migration, and adaptation, preserving intricate idioms that capture subtle perspectives on time, community, and nature.',
    ],
  },
  Technology: {
    easy: [
      'Modern laptops and phones help people learn new skills, talk to friends across the world, and finish work faster than ever before.',
      'Clean code is easy to read and simple to fix. When developers write clear names for functions, the whole team can build software with fewer bugs.',
      'Cloud storage keeps your photos and files safe online so you can open them from any device whenever you need them.',
    ],
    medium: [
      'Real-time web applications rely on persistent WebSocket connections to push live updates to every connected client without forcing the browser to reload.',
      'Automated testing pipelines catch regressions before new features reach production, giving engineering teams the confidence to ship improvements every single day.',
      'Responsive interfaces adapt smoothly across desktops, tablets, and mobile screens by combining flexible grid layouts with thoughtful typography and spacing.',
    ],
    hard: [
      'Distributed consensus algorithms ensure that independent servers agree on a single ordered log of transactions even when network partitions or hardware failures occur unexpectedly.',
      'Optimizing JavaScript runtime performance involves minimizing unnecessary DOM reflows, profiling memory allocations, and scheduling asynchronous callbacks efficiently across the event loop.',
      'Zero-trust security architectures verify every API request with cryptographic tokens and least-privilege policies rather than assuming internal network traffic is inherently safe.',
    ],
  },
  Education: {
    easy: [
      'Practice every day is the best way to learn typing. Start slowly, focus on hitting the right keys, and your speed will grow naturally over time.',
      'Students learn better when they ask questions and work together on projects. Sharing ideas in class makes difficult topics much easier to understand.',
      'A good notebook helps you organize key facts, review lessons before exams, and track how much you have learned each week.',
    ],
    medium: [
      'Active recall and spaced repetition outperform passive rereading because forcing the brain to retrieve information strengthens long-term memory pathways.',
      'Project-based learning bridges the gap between classroom theory and real-world problem solving, encouraging students to test hypotheses and refine their designs.',
      'Digital libraries have democratized access to peer-reviewed research, enabling curious learners anywhere in the world to study advanced subjects independently.',
    ],
    hard: [
      'Interdisciplinary curricula encourage scholars to synthesize quantitative analysis with ethical reasoning, preparing graduates to navigate complex societal challenges.',
      'Metacognitive reflection empowers learners to evaluate their own comprehension strategies, identify subtle misconceptions, and adapt study techniques systematically.',
      'Formative assessments provide timely diagnostic feedback during instruction, allowing educators to calibrate explanations before summative evaluations take place.',
    ],
  },
  Science: {
    easy: [
      'The Earth orbits around the Sun once every year while spinning on its axis, which gives us changing seasons and bright days followed by starry nights.',
      'Plants use sunlight, water, and carbon dioxide to make their own food and release fresh oxygen into the air we breathe.',
      'Ocean tides rise and fall twice each day because the gravity of the Moon pulls gently on the water around our planet.',
    ],
    medium: [
      'Astronomers use space telescopes to study light that traveled for billions of years, revealing how early galaxies formed in the young universe.',
      'Coral reefs support an astonishing variety of marine life by providing shelter, breeding grounds, and complex food webs in shallow tropical waters.',
      'Renewable energy systems convert wind and solar radiation into electricity while steadily reducing dependence on carbon-intensive fossil fuels.',
    ],
    hard: [
      'Quantum entanglement exhibits non-local correlations between subatomic particles whose measured states remain mathematically interdependent regardless of spatial separation.',
      'CRISPR-Cas9 gene-editing mechanisms utilize programmable guide RNA sequences to target specific genomic loci with remarkable precision and biochemical efficiency.',
      'Thermodynamic entropy quantifies the dispersion of energy within an isolated system, explaining why macroscopic physical processes proceed irreversibly in time.',
    ],
  },
  Motivation: {
    easy: [
      'Every expert was once a beginner who refused to give up. Keep showing up, stay patient with yourself, and celebrate every small step forward.',
      'Success is built from small daily choices. When you focus on improving just one percent each day, amazing results follow over time.',
      'Mistakes are not failures; they are lessons that show you where to grow stronger and smarter next time.',
    ],
    medium: [
      'Discipline means staying committed to your goals long after the initial burst of excitement has faded, trusting that steady effort compounds into mastery.',
      'Stepping outside your comfort zone feels uncomfortable at first, yet every challenge you face expands what you believe yourself capable of achieving.',
      'True confidence comes from preparation and resilience, knowing that even if a plan falls short, you have the determination to adapt and try again.',
    ],
    hard: [
      'Extraordinary achievement rarely stems from effortless brilliance; instead, it emerges from deliberate practice, relentless curiosity, and the courage to persist through ambiguity.',
      'Adversity serves as an unforgiving crucible that strips away complacency, revealing the character, adaptability, and quiet resolve required for enduring excellence.',
      'When long-term ambition is anchored by clear principles and measurable milestones, temporary setbacks become strategic checkpoints rather than permanent roadblocks.',
    ],
  },
};

const CATEGORIES = Object.keys(PARAGRAPHS);
const DIFFICULTIES = ['easy', 'medium', 'hard'];

/**
 * Selects a random paragraph matching the requested category and difficulty.
 */
function getRandomParagraph(category = 'Random', difficulty = 'medium') {
  const normalizedDiff = DIFFICULTIES.includes(String(difficulty).toLowerCase())
    ? String(difficulty).toLowerCase()
    : 'medium';

  let chosenCategory = category;
  if (!chosenCategory || chosenCategory === 'Random' || !PARAGRAPHS[chosenCategory]) {
    chosenCategory = CATEGORIES[Math.floor(Math.random() * CATEGORIES.length)];
  }

  const pool = PARAGRAPHS[chosenCategory][normalizedDiff] || PARAGRAPHS['General English'].medium;
  const text = pool[Math.floor(Math.random() * pool.length)];

  return {
    text,
    category: chosenCategory,
    difficulty: normalizedDiff,
  };
}

module.exports = {
  PARAGRAPHS,
  CATEGORIES,
  DIFFICULTIES,
  getRandomParagraph,
};
