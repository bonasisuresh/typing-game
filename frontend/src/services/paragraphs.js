export const CATEGORIES = [
  'Random',
  'General English',
  'Technology',
  'Education',
  'Science',
  'Motivation',
];

export const DIFFICULTIES = [
  { id: 'easy', label: 'Easy', desc: 'Short, everyday sentences' },
  { id: 'medium', label: 'Medium', desc: 'Balanced pace & vocabulary' },
  { id: 'hard', label: 'Hard', desc: 'Complex syntax & technical terms' },
];

export const DURATIONS = [30, 60, 120];

const FALLBACK_PARAGRAPHS = {
  'General English': {
    easy: 'A quiet morning walk through the park helps clear the mind and brings fresh energy for the day ahead. Birds sing in the tall trees while sunlight warms the path.',
    medium:
      'Effective communication relies not only on choosing the right words, but also on listening with genuine curiosity and patience during every conversation.',
    hard: 'Although rapid urbanization has transformed quiet coastal villages into bustling commercial hubs, architectural preservationists continue advocating for historic stone facades.',
  },
  Technology: {
    easy: 'Clean code is easy to read and simple to fix. When developers write clear names for functions, the whole team can build software with fewer bugs.',
    medium:
      'Real-time web applications rely on persistent WebSocket connections to push live updates to every connected client without forcing the browser to reload.',
    hard: 'Distributed consensus algorithms ensure that independent servers agree on a single ordered log of transactions even when network partitions occur unexpectedly.',
  },
  Education: {
    easy: 'Practice every day is the best way to learn typing. Start slowly, focus on hitting the right keys, and your speed will grow naturally over time.',
    medium:
      'Active recall and spaced repetition outperform passive rereading because forcing the brain to retrieve information strengthens long-term memory pathways.',
    hard: 'Metacognitive reflection empowers learners to evaluate their own comprehension strategies, identify subtle misconceptions, and adapt study techniques systematically.',
  },
  Science: {
    easy: 'Plants use sunlight, water, and carbon dioxide to make their own food and release fresh oxygen into the air we breathe.',
    medium:
      'Astronomers use space telescopes to study light that traveled for billions of years, revealing how early galaxies formed in the young universe.',
    hard: 'Quantum entanglement exhibits non-local correlations between subatomic particles whose measured states remain mathematically interdependent regardless of spatial separation.',
  },
  Motivation: {
    easy: 'Every expert was once a beginner who refused to give up. Keep showing up, stay patient with yourself, and celebrate every small step forward.',
    medium:
      'Discipline means staying committed to your goals long after the initial burst of excitement has faded, trusting that steady effort compounds into mastery.',
    hard: 'Extraordinary achievement rarely stems from effortless brilliance; instead, it emerges from deliberate practice, relentless curiosity, and the courage to persist.',
  },
};

export function getFallbackParagraph(category = 'Random', difficulty = 'medium') {
  const keys = Object.keys(FALLBACK_PARAGRAPHS);
  const chosen =
    category === 'Random' || !FALLBACK_PARAGRAPHS[category]
      ? keys[Math.floor(Math.random() * keys.length)]
      : category;
  return {
    text: FALLBACK_PARAGRAPHS[chosen][difficulty] || FALLBACK_PARAGRAPHS[chosen].medium,
    category: chosen,
    difficulty,
  };
}
