/** Each card: pick A or B. Chosen value updates profile; the other option is recorded as rejected for that dimension. */
export const researchCards = [
  {
    id: 'comm-style',
    category: 'Responsiveness',
    dimension: 'responsiveness',
    prompt: 'Which feels more like you?',
    optionA: {
      letter: 'A',
      label: 'Reply quickly throughout the day',
      value: 'fast-replies',
    },
    optionB: {
      letter: 'B',
      label: 'Take time but send thoughtful replies',
      value: 'consistent-texter',
    },
  },
  {
    id: 'effort-dating',
    category: 'Effort',
    dimension: 'lifestyle',
    prompt: 'On a date, what matters more?',
    optionA: {
      letter: 'A',
      label: 'Someone plans it out',
      value: 'planner',
    },
    optionB: {
      letter: 'B',
      label: 'Go with the flow and be spontaneous',
      value: 'spontaneous',
    },
  },
  {
    id: 'social-energy',
    category: 'Social',
    dimension: 'socialEnergy',
    prompt: 'Ideal weekend?',
    optionA: {
      letter: 'A',
      label: 'Chill 1:1 or alone',
      value: 'low-social',
    },
    optionB: {
      letter: 'B',
      label: 'Out with friends or social plans',
      value: 'high-social',
    },
  },
  {
    id: 'dating-intent',
    category: 'Intent',
    dimension: 'communication',
    prompt: 'Early dating vibe?',
    optionA: {
      letter: 'A',
      label: 'Talk daily and build connection',
      value: 'consistent-texter',
    },
    optionB: {
      letter: 'B',
      label: 'Keep it casual and low pressure',
      value: 'direct',
    },
  },
]

export const vibeCards = [
  {
    id: 'texting-style',
    category: 'Responsiveness',
    dimension: 'responsiveness',
    prompt: 'You prefer someone who...',
    optionA: {
      letter: 'A',
      label: 'Replies fast',
      value: 'fast-replies',
    },
    optionB: {
      letter: 'B',
      label: 'Replies thoughtfully but slower',
      value: 'consistent-texter',
    },
  },
  {
    id: 'planning-style',
    category: 'Lifestyle',
    dimension: 'lifestyle',
    prompt: 'Dating style?',
    optionA: {
      letter: 'A',
      label: 'Plans cute dates',
      value: 'planner',
    },
    optionB: {
      letter: 'B',
      label: 'Spontaneous hangouts',
      value: 'spontaneous',
    },
  },
  {
    id: 'gift-style',
    category: 'Effort',
    dimension: 'lifestyle',
    prompt: 'What feels more meaningful?',
    optionA: {
      letter: 'A',
      label: 'Thoughtful small gifts',
      value: 'thoughtful-gifts',
    },
    optionB: {
      letter: 'B',
      label: 'Big impressive gestures',
      value: 'big-gestures',
    },
  },
  {
    id: 'music-vibe',
    category: 'Music',
    dimension: 'music',
    prompt: 'Pick your vibe',
    optionA: {
      letter: 'A',
      label: 'R&B / chill',
      value: 'r-and-b',
    },
    optionB: {
      letter: 'B',
      label: 'Hype / rap / upbeat',
      value: 'rap',
    },
  },
  {
    id: 'humor-style',
    category: 'Humor',
    dimension: 'humor',
    prompt: 'What humor do you vibe with?',
    optionA: {
      letter: 'A',
      label: 'Dry / subtle',
      value: 'dry-humor',
    },
    optionB: {
      letter: 'B',
      label: 'Loud / chaotic',
      value: 'sarcasm',
    },
  },
  {
    id: 'social-frequency',
    category: 'Social',
    dimension: 'socialEnergy',
    prompt: 'How often do you want to meet?',
    optionA: {
      letter: 'A',
      label: 'A few times a week',
      value: 'low-social',
    },
    optionB: {
      letter: 'B',
      label: 'Every day / very often',
      value: 'high-social',
    },
  },
]

export const dimensions = [
  'humor',
  'lifestyle',
  'music',
  'communication',
  'responsiveness',
  'socialEnergy',
]

export const mockMatches = [
  {
    id: 'm1',
    name: 'Ari',
    age: 20,
    image: 'https://i.pravatar.cc/120?img=11',
    bio: 'Pre-med, loves matcha and sunset walks.',
    traits: {
      humor: 'dry-humor',
      lifestyle: 'planner',
      music: 'r-and-b',
      communication: 'consistent-texter',
      responsiveness: 'fast-replies',
      socialEnergy: 'low-social',
    },
  },
  {
    id: 'm2',
    name: 'Jordan',
    age: 21,
    image: 'https://i.pravatar.cc/120?img=33',
    bio: 'CS major, gym mornings, meme sender.',
    traits: {
      humor: 'sarcasm',
      lifestyle: 'spontaneous',
      music: 'rap',
      communication: 'direct',
      responsiveness: 'fast-replies',
      socialEnergy: 'high-social',
    },
  },
]
