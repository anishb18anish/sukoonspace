// SukoonSpace Botanical Conservatory Streams & Storytelling Personas Data

export interface BotanicalStream {
  id: string;
  youtubeId: string;
  title: string;
  location: string;
  country: string;
  environment: string;
  seasonTag: "Spring" | "Summer" | "Autumn" | "Winter";
  description: string;
  thumbnail: string;
  accentColor: string;
}

export interface BotanicalPlant {
  id: string;
  name: string;
  scientificName: string;
  folkloreTitle: string;
  origin: string;
  element: string;
  color: string;
  glowColor: string;
  stageDescriptions: [string, string, string, string, string];
  narrativeStory: string;
  wisdomInsight: string;
}

export interface StorytellerPersona {
  id: string;
  name: string;
  role: string;
  avatar: string;
  avatarBadge: string;
  color: string;
  bio: string;
}

export interface StoryMessage {
  id: string;
  personaId: string;
  personaName: string;
  avatar: string;
  color: string;
  plantId?: string;
  seasonTag?: string;
  storyTitle?: string;
  narrativeText: string;
  timestamp: string;
  isAiStory: boolean;
  visualConcept?: "bloom" | "rain" | "autumn" | "spring" | "dormancy" | "growth";
}

// 5 Curated 4K Botanical Conservatory & Garden Streams
export const BOTANICAL_STREAMS: BotanicalStream[] = [
  {
    id: "stream-kyoto-moss",
    youtubeId: "581pBC83wxs",
    title: "Kyoto Moss Temple & Bamboo Mist",
    location: "Saiho-ji Zen Sanctuary",
    country: "Japan",
    environment: "Rain-Drenched Moss Garden",
    seasonTag: "Spring",
    description: "Centuries of soft velvet moss breathing quietly as gentle mountain mist and rain drift through towering green bamboo.",
    thumbnail: "https://images.unsplash.com/photo-1503899036084-c55cdd92da26?auto=format&fit=crop&w=600&q=80",
    accentColor: "emerald",
  },
  {
    id: "stream-kew-conservatory",
    youtubeId: "P-Y7hJ1AWY8",
    title: "Victorian Royal Palm Conservatory",
    location: "Kew Gardens, London",
    country: "United Kingdom",
    environment: "Sunlit Glasshouse Canopy",
    seasonTag: "Summer",
    description: "Soaring wrought-iron arches cradling ancient palms, giant water lilies, and warm filtered light under glass.",
    thumbnail: "https://images.unsplash.com/photo-1585320806297-9794b3e4eeae?auto=format&fit=crop&w=600&q=80",
    accentColor: "amber",
  },
  {
    id: "stream-cloud-forest",
    youtubeId: "xBPy6gyhSOk",
    title: "Cloud Forest Fern Haven",
    location: "Monteverde Canopy Preserve",
    country: "Costa Rica",
    environment: "High-Altitude Epiphyte Realm",
    seasonTag: "Autumn",
    description: "Ancient tree ferns and wild hanging bromeliads soaking in high-altitude clouds, echoing with tranquil water drips.",
    thumbnail: "https://images.unsplash.com/photo-1518531933037-91b2f5f229cc?auto=format&fit=crop&w=600&q=80",
    accentColor: "teal",
  },
  {
    id: "stream-alpine-flora",
    youtubeId: "Cda3XlEOotM",
    title: "Alpine Botanical Terrarium",
    location: "Valais Glacial Garden",
    country: "Switzerland",
    environment: "Subalpine Stone & Wild Succulents",
    seasonTag: "Winter",
    description: "Resilient alpine edelweiss and stone succulents thriving peacefully against crisp mountain air and limestone ledges.",
    thumbnail: "https://images.unsplash.com/photo-1464822759023-fed622ff2c3b?auto=format&fit=crop&w=600&q=80",
    accentColor: "cyan",
  },
  {
    id: "stream-bioluminescent",
    youtubeId: "xg-HnW_ouaI",
    title: "Nocturnal Bioluminescent Greenhouse",
    location: "Shikoku Night Arboretum",
    country: "Japan",
    environment: "Midnight Luminescent Flora",
    seasonTag: "Summer",
    description: "A dark glass sanctuary where rare night-blooming cereus and glowing phosphorescent moss glow softly in the dark.",
    thumbnail: "https://images.unsplash.com/photo-1513836279014-a89f7a76ae86?auto=format&fit=crop&w=600&q=80",
    accentColor: "purple",
  },
];

// Rich Plant Species with Lore, Scientific Names, and Storytelling Narratives
export const BOTANICAL_PLANTS: BotanicalPlant[] = [
  {
    id: "jasmine",
    name: "Emerald Jasmine",
    scientificName: "Jasminum officinale var. viriditas",
    folkloreTitle: "The Weaver of Twilight Stillness",
    origin: "High Himalayan Cloud Valleys",
    element: "Calm & Somatic Tranquility",
    color: "text-emerald-400",
    glowColor: "rgba(52, 211, 153, 0.4)",
    stageDescriptions: [
      "A quiet emerald seed resting in mineral-rich, warm soil.",
      "A tiny lime-green shoot breaks the surface, reaching for dawn sunbeams.",
      "Dainty leaves unfurl in pairs, whispering faint floral notes into the air.",
      "A resilient verdant vine wraps securely around bamboo trellis supports.",
      "Radiant white porcelain blossoms burst open, exhaling peaceful aromatherapy."
    ],
    narrativeStory: "Centuries ago in ancient Himalayan tea monasteries, Emerald Jasmine was sown near meditation stones. Monks observed that its delicate petals only opened when the evening air became completely still—teaching seekers that true clarity unfolds not through force, but when inner turbulence subsides.",
    wisdomInsight: "Growth occurs in the pauses. Stillness is not stagnation; it is root stabilization."
  },
  {
    id: "orchid",
    name: "Celestial Orchid",
    scientificName: "Orchis sideralis",
    folkloreTitle: "The Keeper of Cosmic Focus",
    origin: "Misty High Canopies of Oaxaca",
    element: "Clarity & Undivided Focus",
    color: "text-pink-400",
    glowColor: "rgba(244, 114, 182, 0.4)",
    stageDescriptions: [
      "A glossy violet seed cradled gently in moist volcanic bark.",
      "A deep purple node emerges, unyielding and focused toward the light.",
      "Two velvety spade leaves expand to balance its weight against the wind.",
      "An arching, graceful stem arches gracefully, carrying tight sleepy buds.",
      "Exquisite star-shaped magenta orchids bloom, capturing cosmic concentration."
    ],
    narrativeStory: "The Celestial Orchid never touches the forest floor; it makes its home high upon mossy tree limbs. It drinks moisture directly from passing clouds. Herbalists call it the architect of pure attention—reminding us that focus is about elevating ourselves above ground noise.",
    wisdomInsight: "Anchor yourself to higher perspectives; do not allow transient surface noise to drain your vitality."
  },
  {
    id: "bonsai",
    name: "Luminous Bonsai",
    scientificName: "Pinus parviflora aemula",
    folkloreTitle: "The Century of Patient Fortitude",
    origin: "Ancient Stone Cliffs of Mount Hiei",
    element: "Patience & Deep Fortitude",
    color: "text-amber-400",
    glowColor: "rgba(245, 158, 11, 0.4)",
    stageDescriptions: [
      "A golden pine seed nestled beneath soft aged cedar bark.",
      "A stocky miniature stalk breaks the earth, standing firmly upright.",
      "A weathered baby trunk splits into three balanced asymmetrical boughs.",
      "A hand-pruned miniature canopy emerges, trained by gentle winds.",
      "Glowing golden pine needles sprout in dense clusters, holding 100 years of patience in miniature."
    ],
    narrativeStory: "Carved by centuries of seasonal typhoons on exposed cliff faces, the Luminous Bonsai learned to curve rather than snap. In bonsai philosophy, every bend in the trunk honors a hardship weathered with grace. It grows slowly by intention, valuing endurance over speed.",
    wisdomInsight: "Flexibility in the storm is stronger than rigid resistance. Pace yourself for the century, not the hour."
  },
  {
    id: "fern",
    name: "Bioluminescent Fern",
    scientificName: "Adiantum phosphorea",
    folkloreTitle: "The Guardian of Midnight Quiet",
    origin: "Deep Shade Ravines of Shikoku",
    element: "Renewal & Restorative Sleep",
    color: "text-cyan-400",
    glowColor: "rgba(6, 182, 212, 0.4)",
    stageDescriptions: [
      "A glowing turquoise spore sleeping in cool mineral gravel.",
      "A delicate fiddlehead uncoils like a spiral galaxy under the moon.",
      "Fronds divide into intricate lace-like geometric green patterns.",
      "A broad, shimmering canopy spreads across the moist terrarium base.",
      "Bioluminescent veins light up softly at midnight, glowing in rhythmic pulses."
    ],
    narrativeStory: "In deep ancient ravines where sunlight never fully penetrates, this fern learned to create its own quiet luminescence. It gathers stray photons all day and softly releases them as a soft cyan glow when total darkness falls, guiding resting creatures toward gentle shelter.",
    wisdomInsight: "Even in moments of darkness, you carry the internal light necessary to illuminate your path."
  }
];

// Storyteller AI Personas
export const STORYTELLERS: StorytellerPersona[] = [
  {
    id: "flora",
    name: "Flora 🌿",
    role: "Master Herbalist & Botanical Storyteller",
    avatar: "🌿",
    avatarBadge: "Herbalist",
    color: "text-emerald-400 bg-emerald-500/10 border-emerald-500/20",
    bio: "Weaves poetic folklore, medicinal histories, and mindful parables of plant resilience."
  },
  {
    id: "jasper",
    name: "Jasper 🪴",
    role: "Terrarium & Soil Caretaker",
    avatar: "🪴",
    avatarBadge: "Caretaker",
    color: "text-amber-400 bg-amber-500/10 border-amber-500/20",
    bio: "Attuned to soil hydration, root dynamics, and the quiet science of photosynthesis."
  },
  {
    id: "hana",
    name: "Hana 🌸",
    role: "Zen Garden Architect",
    avatar: "🌸",
    avatarBadge: "Zen Botanist",
    color: "text-pink-400 bg-pink-500/10 border-pink-500/20",
    bio: "Reflects on seasonal wabi-sabi, transient beauty, and harmonious spacial stillness."
  }
];

// Seasonal Concept Visual Scenarios
export interface SeasonalConcept {
  id: "spring" | "summer" | "autumn" | "winter";
  name: string;
  subtitle: string;
  icon: string;
  weatherEffect: "rain" | "sun" | "autumn" | "frost";
  narrativePrompt: string;
}

export const SEASONAL_CONCEPTS: SeasonalConcept[] = [
  {
    id: "spring",
    name: "Spring Sprout",
    subtitle: "Vernal Awakening & Tender Shoots",
    icon: "🌱",
    weatherEffect: "rain",
    narrativePrompt: "The first soft rains loosen the winter soil. Tender lime shoots awaken with unhurried curiosity."
  },
  {
    id: "summer",
    name: "Summer Zenith",
    subtitle: "Golden Sunlight & Full Photosynthesis",
    icon: "☀️",
    weatherEffect: "sun",
    narrativePrompt: "Warm sunlight streams through greenhouse glass, fueling deep vibrant green growth and abundant flowering."
  },
  {
    id: "autumn",
    name: "Autumn Drift",
    subtitle: "Amber Foliage & Root Deepening",
    icon: "🍁",
    weatherEffect: "autumn",
    narrativePrompt: "Leaves shift into rich copper and amber. The plant slows its boughs, sending its vitality deep into anchored roots."
  },
  {
    id: "winter",
    name: "Winter Rest",
    subtitle: "Frost Stillness & Somatic Dormancy",
    icon: "❄️",
    weatherEffect: "frost",
    narrativePrompt: "Crisp frost crystals form on glass panes. In dormancy, the plant rests completely, gathering strength for future spring."
  }
];
