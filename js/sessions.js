/**
 * THE UNWINDED MIND — Fallback / Starter Library Data
 * Once saved via /admin.html on Cloudflare Pages, live data loads from /api/library (Cloudflare KV).
 */

window.UNWINDED_DATA = {
  categories: [
    "Guided Imagery",
    "Stress & Focus",
    "Sleep",
    "Yoga"
  ],
  series: [
    {
      id: "12-days-of-christmas",
      title: "12 Days of Christmas",
      description: "Twelve calm, daily guided imagery sessions to bring quiet and presence to a busy holiday season.",
      artStyle: "art-dusk"
    }
  ],
  sessions: [
    {
      id: "five-minute-mental-clearing",
      title: "Five-Minute Midday Unwind",
      category: "Stress & Focus",
      duration: "5 min",
      featured: true,
      description: "A concise breath and visual-anchoring reset for crowded workdays when your thoughts feel tangled.",
      youtubeId: "",
      seriesId: "",
      seriesOrder: null,
      artStyle: "art-mist"
    },
    {
      id: "safe-harbor-imagery",
      title: "Building Your Internal Safe Space",
      category: "Guided Imagery",
      duration: "16 min",
      featured: true,
      description: "An evidence based foundational guided imagery exercise you can return to whenever overwhelm spikes.",
      youtubeId: "",
      seriesId: "",
      seriesOrder: null,
      artStyle: "art-sage-plum"
    },
    {
      id: "body-scan-for-deep-rest",
      title: "Progressive Release for Deep Sleep",
      category: "Sleep",
      duration: "20 min",
      featured: true,
      description: "Gentle somatic awareness paired with warm imagery to release jaw, shoulder, and cognitive tension.",
      youtubeId: "",
      seriesId: "",
      seriesOrder: null,
      artStyle: "art-lavender"
    },
    {
      id: "xmas-day-1",
      title: "Day 1: Quiet Snowfall",
      category: "Guided Imagery",
      duration: "10 min",
      featured: false,
      description: "Step away from holiday noise and settle into the hush of fresh winter snow.",
      youtubeId: "",
      seriesId: "12-days-of-christmas",
      seriesOrder: 1,
      artStyle: "art-dusk"
    },
    {
      id: "xmas-day-2",
      title: "Day 2: Warm Hearth & Soft Breath",
      category: "Guided Imagery",
      duration: "12 min",
      featured: false,
      description: "A grounding warmth visualization designed to release end-of-year tension.",
      youtubeId: "",
      seriesId: "12-days-of-christmas",
      seriesOrder: 2,
      artStyle: "art-lavender"
    }
  ]
};
