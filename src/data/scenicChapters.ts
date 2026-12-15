export interface ScenicChapter {
  id: string;
  timestamp: number; // in seconds
  title: string;
  focusPart: string;
  thumbnailUrl: string;
  companionComment?: {
    botIndex: number; // 0: Yuki 🌸, 1: Kai ☕, 2: Claire 🍃, 3: Finn 🚀
    text: string;
  };
}

/**
 * Returns a high-precision video frame still extracted directly from the video stream.
 * Frame 1: Opening / early sequence
 * Frame 2: Mid-progression sequence
 * Frame 3: Late-progression sequence
 * Master: Master scene still (maxresdefault or hqdefault)
 */
export function getVideoFrameStill(videoId: string, frameType: 1 | 2 | 3 | "master" | number): string {
  if (frameType === "master") {
    return `https://img.youtube.com/vi/${videoId}/maxresdefault.jpg`;
  }
  if (typeof frameType === "number") {
    if (frameType === 1 || frameType === 2 || frameType === 3) {
      return `https://img.youtube.com/vi/${videoId}/${frameType}.jpg`;
    }
    // Timestamp-based mapping across 60 minute standard loop
    if (frameType < 900) return `https://img.youtube.com/vi/${videoId}/1.jpg`;
    if (frameType < 2100) return `https://img.youtube.com/vi/${videoId}/2.jpg`;
    if (frameType < 3300) return `https://img.youtube.com/vi/${videoId}/3.jpg`;
    return `https://img.youtube.com/vi/${videoId}/maxresdefault.jpg`;
  }
  return `https://img.youtube.com/vi/${videoId}/hqdefault.jpg`;
}

export const SCENIC_CHAPTERS_MAP: Record<string, ScenicChapter[]> = {
  // 1. Lauterbrunnen Valley, Switzerland (Summer Valley Wanderer)
  "xBPy6gyhSOk": [
    {
      id: "lauter-1",
      timestamp: 0,
      title: "Valley Entrance & Pine Meadows",
      focusPart: "Sun-drenched alpine meadows lined with rustic timber barns",
      thumbnailUrl: "https://img.youtube.com/vi/xBPy6gyhSOk/1.jpg",
      companionComment: {
        botIndex: 0,
        text: "The morning light over Lauterbrunnen Valley is unreal today. Look at how clear the alpine air is!"
      }
    },
    {
      id: "lauter-2",
      timestamp: 360,
      title: "Staubbach Glacial Falls",
      focusPart: "A 300-meter sheer cliff waterfall cascading into misty valley spray",
      thumbnailUrl: "https://img.youtube.com/vi/xBPy6gyhSOk/2.jpg",
      companionComment: {
        botIndex: 2,
        text: "That waterfall mist drifting across the cliffs... it genuinely slows my heart rate down."
      }
    },
    {
      id: "lauter-3",
      timestamp: 840,
      title: "Chalet Lanes & Stream Crossing",
      focusPart: "Traditional Swiss chalets beside glacial mountain runoff streams",
      thumbnailUrl: "https://img.youtube.com/vi/xBPy6gyhSOk/3.jpg",
      companionComment: {
        botIndex: 1,
        text: "Imagine waking up in one of those timber chalets with hot tea, listening to the rushing stream."
      }
    },
    {
      id: "lauter-4",
      timestamp: 1500,
      title: "Upper Valley Glacial Wall",
      focusPart: "Towering limestone peaks crowned by ancient snowcaps and cedar groves",
      thumbnailUrl: "https://img.youtube.com/vi/xBPy6gyhSOk/maxresdefault.jpg",
      companionComment: {
        botIndex: 3,
        text: "The scale of these cliff faces makes all our everyday worries feel so wonderfully small."
      }
    }
  ],

  // 2. Cozy Kyoto Night Alleyways, Japan (Rainy Night)
  "xg-HnW_ouaI": [
    {
      id: "kyoto-1",
      timestamp: 0,
      title: "Gion Lantern Gateway",
      focusPart: "Traditional wooden machiya facades under gentle evening drizzle",
      thumbnailUrl: "https://img.youtube.com/vi/xg-HnW_ouaI/1.jpg",
      companionComment: {
        botIndex: 1,
        text: "That amber glow from the paper lanterns reflecting on wet stone... pure evening peace."
      }
    },
    {
      id: "kyoto-2",
      timestamp: 420,
      title: "Shirakawa Canal Walk",
      focusPart: "Willow trees weeping over tranquil canal waters lit by warm veranda lamps",
      thumbnailUrl: "https://img.youtube.com/vi/xg-HnW_ouaI/2.jpg",
      companionComment: {
        botIndex: 0,
        text: "Listen closely to the gentle raindrops striking the canal water. It sounds like nature's lofi."
      }
    },
    {
      id: "kyoto-3",
      timestamp: 960,
      title: "Pontocho Historic Lane",
      focusPart: "Narrow pedestrian corridor lined with sliding paper doors and bamboo blinds",
      thumbnailUrl: "https://img.youtube.com/vi/xg-HnW_ouaI/3.jpg",
      companionComment: {
        botIndex: 2,
        text: "There is something so safe and sheltered about walking through these narrow alleys at night."
      }
    },
    {
      id: "kyoto-4",
      timestamp: 1680,
      title: "Quiet Tea House Courtyard",
      focusPart: "Stone water basins, wet moss gardens, and glowing wooden lattice windows",
      thumbnailUrl: "https://img.youtube.com/vi/xg-HnW_ouaI/maxresdefault.jpg",
      companionComment: {
        botIndex: 3,
        text: "The blend of rain and stillness in Kyoto feels almost out of time. So grateful we can share this view."
      }
    }
  ],

  // 3. Alpine Vista Train Journey, Switzerland (Relaxing Travel)
  "a0lJTTHN5Z8": [
    {
      id: "train-1",
      timestamp: 0,
      title: "Valley Basin Departure",
      focusPart: "Red alpine carriage winding out of the cedar valley into the foothills",
      thumbnailUrl: "https://img.youtube.com/vi/a0lJTTHN5Z8/1.jpg",
      companionComment: {
        botIndex: 3,
        text: "All aboard! The rhythmic clatter of alpine rail tracks is the most hypnotic sound ever."
      }
    },
    {
      id: "train-2",
      timestamp: 390,
      title: "Landwasser Curved Viaduct",
      focusPart: "Historic stone arch bridge suspended 65 meters above deep pine canyons",
      thumbnailUrl: "https://img.youtube.com/vi/a0lJTTHN5Z8/2.jpg",
      companionComment: {
        botIndex: 0,
        text: "Crossing the Landwasser Viaduct! Look down into the pine ravine below us—it takes your breath away."
      }
    },
    {
      id: "train-3",
      timestamp: 900,
      title: "Albula High Mountain Pass",
      focusPart: "Snow-covered ridges and emerald glacier reservoirs stretching to the horizon",
      thumbnailUrl: "https://img.youtube.com/vi/a0lJTTHN5Z8/3.jpg",
      companionComment: {
        botIndex: 1,
        text: "The snow-covered peaks are completely untouched up here. Pure silence outside the window."
      }
    },
    {
      id: "train-4",
      timestamp: 1620,
      title: "Alpine Timber Station",
      focusPart: "Cozy timber platform tucked between frozen fir trees and mountain crags",
      thumbnailUrl: "https://img.youtube.com/vi/a0lJTTHN5Z8/maxresdefault.jpg",
      companionComment: {
        botIndex: 2,
        text: "A peaceful little mountain station in the snow. Could stay in this passenger car forever."
      }
    }
  ],

  // 4. Midnight Shuto Expressway Drive, Japan (Relaxing Travel)
  "CiJAore4DTE": [
    {
      id: "shuto-1",
      timestamp: 0,
      title: "Roppongi Tunnel Entry",
      focusPart: "Curving illuminated highway lanes surrounded by neon skyscraper silhouettes",
      thumbnailUrl: "https://img.youtube.com/vi/CiJAore4DTE/1.jpg",
      companionComment: {
        botIndex: 3,
        text: "Late-night Tokyo drive vibes! The smooth flow of tail-lights looks like a cyberpunk circuit board."
      }
    },
    {
      id: "shuto-2",
      timestamp: 450,
      title: "Rainbow Bridge Arc",
      focusPart: "Elevated expressway spanning Tokyo Bay with reflections on dark harbor waters",
      thumbnailUrl: "https://img.youtube.com/vi/CiJAore4DTE/2.jpg",
      companionComment: {
        botIndex: 0,
        text: "Crossing Rainbow Bridge! Tokyo tower's warm amber spire in the distance is so nostalgic."
      }
    },
    {
      id: "shuto-3",
      timestamp: 1020,
      title: "Ginza Overhead Skyline",
      focusPart: "Gliding between glowing architectural glass towers and quiet city streets",
      thumbnailUrl: "https://img.youtube.com/vi/CiJAore4DTE/3.jpg",
      companionComment: {
        botIndex: 1,
        text: "Cruising at midnight when the city sleeps is the ultimate way to decompress and let the mind wander."
      }
    },
    {
      id: "shuto-4",
      timestamp: 1740,
      title: "Bayshore Harbor Straight",
      focusPart: "Long illuminated stretch past crane silhouettes and ocean mist",
      thumbnailUrl: "https://img.youtube.com/vi/CiJAore4DTE/maxresdefault.jpg",
      companionComment: {
        botIndex: 2,
        text: "The rhythmic overhead streetlights passing by are so calming. Peaceful nocturnal motion."
      }
    }
  ],

  // 5. Yasaka Pagoda Evening Walk, Japan (Aesthetic Walk)
  "F399teRPBaY": [
    {
      id: "yasaka-1",
      timestamp: 0,
      title: "Ninenzaka Stone Steps",
      focusPart: "Smooth cobblestone stairs winding past sloping clay-tile merchant eaves",
      thumbnailUrl: "https://img.youtube.com/vi/F399teRPBaY/1.jpg",
      companionComment: {
        botIndex: 0,
        text: "Ninenzaka stairs at dusk... the lanterns are just starting to flicker on along the verandas."
      }
    },
    {
      id: "yasaka-2",
      timestamp: 380,
      title: "Five-Story Pagoda Silhouette",
      focusPart: "Towering wooden pagoda spire framed against violet twilight skies",
      thumbnailUrl: "https://img.youtube.com/vi/F399teRPBaY/2.jpg",
      companionComment: {
        botIndex: 2,
        text: "That silhouette of Yasaka Pagoda against the evening sky is breathtaking. Pure historical stillness."
      }
    },
    {
      id: "yasaka-3",
      timestamp: 920,
      title: "Incense Courtyard Sanctuary",
      focusPart: "Weathered cedar shrines glowing under hanging copper lanterns",
      thumbnailUrl: "https://img.youtube.com/vi/F399teRPBaY/3.jpg",
      companionComment: {
        botIndex: 1,
        text: "You can almost smell the sandalwood incense drifting from the temple eaves. A sacred calm."
      }
    },
    {
      id: "yasaka-4",
      timestamp: 1560,
      title: "Quiet Sannenzaka Descent",
      focusPart: "Tranquil evening pathway heading down towards Kyoto's historic heart",
      thumbnailUrl: "https://img.youtube.com/vi/F399teRPBaY/maxresdefault.jpg",
      companionComment: {
        botIndex: 3,
        text: "Walking through here feels like stepping straight into a classic Studio Ghibli watercolor painting."
      }
    }
  ],

  // 6. Grindelwald Chalet Lanes, Switzerland (Aesthetic Walk)
  "lD1SMp-3qps": [
    {
      id: "grindel-1",
      timestamp: 0,
      title: "Eiger Alpine Village Foothills",
      focusPart: "Timber balconies adorned with geraniums beneath colossal sheer mountain walls",
      thumbnailUrl: "https://img.youtube.com/vi/lD1SMp-3qps/1.jpg",
      companionComment: {
        botIndex: 2,
        text: "Grindelwald village in the morning! The colossal Eiger wall right behind the chalets is magnificent."
      }
    },
    {
      id: "grindel-2",
      timestamp: 410,
      title: "Glacier Stream Footbridge",
      focusPart: "Crystal-clear turquoise meltwater flowing over smooth river pebbles",
      thumbnailUrl: "https://img.youtube.com/vi/lD1SMp-3qps/2.jpg",
      companionComment: {
        botIndex: 1,
        text: "That glacier stream is so clear you can see every stone on the bottom. Pure freshness."
      }
    },
    {
      id: "grindel-3",
      timestamp: 950,
      title: "Wildflower Meadow Track",
      focusPart: "Lush green slopes dotted with yellow mountain daisies and cedar fences",
      thumbnailUrl: "https://img.youtube.com/vi/lD1SMp-3qps/3.jpg",
      companionComment: {
        botIndex: 0,
        text: "The mountain breeze blowing across these wildflowers feels like a gentle reset for the mind."
      }
    },
    {
      id: "grindel-4",
      timestamp: 1650,
      title: "Alpine Ridge Overlook",
      focusPart: "Panoramic vista across the Bernese Oberland peaks under crisp blue skies",
      thumbnailUrl: "https://img.youtube.com/vi/lD1SMp-3qps/maxresdefault.jpg",
      companionComment: {
        botIndex: 3,
        text: "Look at that horizon! Infinite peaks stretching as far as the eye can see. Pure awe."
      }
    }
  ],

  // 7. Zermatt Glacial Trails, Switzerland (Nature)
  "Cda3XlEOotM": [
    {
      id: "zermatt-1",
      timestamp: 0,
      title: "Riffelberg Trailhead",
      focusPart: "High altitude alpine tundra with the iconic Matterhorn pyramid in clear view",
      thumbnailUrl: "https://img.youtube.com/vi/Cda3XlEOotM/1.jpg",
      companionComment: {
        botIndex: 3,
        text: "The Matterhorn's sharp pyramid silhouette... there is no other mountain quite like it in the world."
      }
    },
    {
      id: "zermatt-2",
      timestamp: 430,
      title: "Riffelsee Mirror Lake",
      focusPart: "Glassy alpine tarn creating a flawless upside-down reflection of the peak",
      thumbnailUrl: "https://img.youtube.com/vi/Cda3XlEOotM/2.jpg",
      companionComment: {
        botIndex: 0,
        text: "The reflection in Riffelsee is completely still. Like liquid glass holding the sky."
      }
    },
    {
      id: "zermatt-3",
      timestamp: 1050,
      title: "Gorner Glacier Moraine",
      focusPart: "Ancient blue ice crevasses and glacial torrents carving through stone canyons",
      thumbnailUrl: "https://img.youtube.com/vi/Cda3XlEOotM/3.jpg",
      companionComment: {
        botIndex: 2,
        text: "The deep turquoise hue inside that glacier ice has taken thousands of years to form."
      }
    },
    {
      id: "zermatt-4",
      timestamp: 1710,
      title: "Sunnegga Sunset Ledges",
      focusPart: "Golden evening light bathing the Matterhorn in warm alpine glow",
      thumbnailUrl: "https://img.youtube.com/vi/Cda3XlEOotM/maxresdefault.jpg",
      companionComment: {
        botIndex: 1,
        text: "Alpenglow! When the last rays of sunlight turn the summit gold and rose. Simply magical."
      }
    }
  ],

  // 8. Gotthard Pass Road, Switzerland (Relaxing Travel)
  "UV6Q6V_u2Pc": [
    {
      id: "gotthard-1",
      timestamp: 0,
      title: "Tremola Valley Switchbacks",
      focusPart: "Historic cobblestone curves ascending through thick green pine slopes",
      thumbnailUrl: "https://img.youtube.com/vi/UV6Q6V_u2Pc/1.jpg",
      companionComment: {
        botIndex: 1,
        text: "Winding down the historic Tremola pass... each curve reveals another layer of deep mountain green."
      }
    },
    {
      id: "gotthard-2",
      timestamp: 400,
      title: "Glacial Gorge Waterfalls",
      focusPart: "Foaming mountain cascades cutting through mossy granite boulders",
      thumbnailUrl: "https://img.youtube.com/vi/UV6Q6V_u2Pc/2.jpg",
      companionComment: {
        botIndex: 2,
        text: "Listen to that raw glacial power rushing past the roadside. Cool alpine mist in every breath."
      }
    },
    {
      id: "gotthard-3",
      timestamp: 980,
      title: "High Mountain Plateau Lakes",
      focusPart: "Pristine dark blue alpine lakes reflecting passing white cloud drifts",
      thumbnailUrl: "https://img.youtube.com/vi/UV6Q6V_u2Pc/3.jpg",
      companionComment: {
        botIndex: 0,
        text: "A mirror lake perched thousands of feet above the clouds. True isolation and tranquility."
      }
    },
    {
      id: "gotthard-4",
      timestamp: 1680,
      title: "Ticino Valley Descent",
      focusPart: "Transition into sunny chestnut valleys and quaint southern Swiss stone bridges",
      thumbnailUrl: "https://img.youtube.com/vi/UV6Q6V_u2Pc/maxresdefault.jpg",
      companionComment: {
        botIndex: 3,
        text: "Dropping into the sunlit valley of Ticino. The warmth after the cold high pass feels so cozy."
      }
    }
  ],

  // 9. Traditional Tea Streets, Kyoto, Japan (Urban)
  "d4FCAfFctQ0": [
    {
      id: "tea-1",
      timestamp: 0,
      title: "Miyagawacho Twilight Stroll",
      focusPart: "Wooden machiya storefronts with softly glowing paper noren curtains",
      thumbnailUrl: "https://img.youtube.com/vi/d4FCAfFctQ0/1.jpg",
      companionComment: {
        botIndex: 0,
        text: "Dusk is falling over Kyoto's tea quarters. The warm lantern lamps are creating such a soft aura."
      }
    },
    {
      id: "tea-2",
      timestamp: 390,
      title: "Kamogawa Riverbank Breeze",
      focusPart: "Evening river shores where locals sit listening to the steady ripple of water",
      thumbnailUrl: "https://img.youtube.com/vi/d4FCAfFctQ0/2.jpg",
      companionComment: {
        botIndex: 1,
        text: "Sitting along Kamogawa river at sunset with hot hojicha tea is one of life's greatest simple pleasures."
      }
    },
    {
      id: "tea-3",
      timestamp: 930,
      title: "Bamboo Garden Path",
      focusPart: "Illuminated green bamboo stalks rustling softly in the nighttime wind",
      thumbnailUrl: "https://img.youtube.com/vi/d4FCAfFctQ0/3.jpg",
      companionComment: {
        botIndex: 2,
        text: "The rustle of bamboo stalks in the wind is one of the most naturally meditative sounds in existence."
      }
    },
    {
      id: "tea-4",
      timestamp: 1600,
      title: "Quiet Merchant Alleyway",
      focusPart: "Warm cedar doorways, soft shadows, and peaceful nighttime solitude",
      thumbnailUrl: "https://img.youtube.com/vi/d4FCAfFctQ0/maxresdefault.jpg",
      companionComment: {
        botIndex: 3,
        text: "Everything has slowed down to a gentle whisper. The perfect moment to just breathe and be present."
      }
    }
  ]
};

// Fallback chapters generator for any custom or new videos using actual video source frame stills
export function getChaptersForVideo(videoId: string, durationSec: number = 3600): ScenicChapter[] {
  if (SCENIC_CHAPTERS_MAP[videoId]) {
    return SCENIC_CHAPTERS_MAP[videoId];
  }

  // Exact video frame still fallback
  return [
    {
      id: `${videoId}-1`,
      timestamp: 0,
      title: "Scenic Arrival & Ambiance",
      focusPart: "Immersive atmosphere and tranquil scenery opening",
      thumbnailUrl: `https://img.youtube.com/vi/${videoId}/1.jpg`,
      companionComment: {
        botIndex: 0,
        text: "Loving the opening view here! Setting the perfect peaceful tone."
      }
    },
    {
      id: `${videoId}-2`,
      timestamp: Math.round(durationSec * 0.25),
      title: "Nature Clearing & Pathway",
      focusPart: "Gentle natural vistas and calm horizon lines",
      thumbnailUrl: `https://img.youtube.com/vi/${videoId}/2.jpg`,
      companionComment: {
        botIndex: 1,
        text: "The perspective here is so grounding. Taking a slow, deep breath."
      }
    },
    {
      id: `${videoId}-3`,
      timestamp: Math.round(durationSec * 0.55),
      title: "Deep Sanctuary Flow",
      focusPart: "Uninterrupted peaceful environment and soothing sounds",
      thumbnailUrl: `https://img.youtube.com/vi/${videoId}/3.jpg`,
      companionComment: {
        botIndex: 2,
        text: "This part of the video is so captivating. Mind feels completely calm."
      }
    },
    {
      id: `${videoId}-4`,
      timestamp: Math.round(durationSec * 0.8),
      title: "Twilight Horizon Stillness",
      focusPart: "Gentle evening light and restful quietude",
      thumbnailUrl: `https://img.youtube.com/vi/${videoId}/maxresdefault.jpg`,
      companionComment: {
        botIndex: 3,
        text: "The golden hour colors here are mesmerizing. Pure gratitude for this space."
      }
    }
  ];
}
