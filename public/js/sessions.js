/**
 * THE UNWINDED MIND — Fallback / Starter Library Data
 * Once saved via admin.theunwindedmind.com on Cloudflare Workers, live data loads from /api/library (Cloudflare KV).
 */

window.UNWINDED_DATA = {
  categories: [
    "Meditation",
    "Calm & Focus",
    "Sleep",
    "Yoga"
  ],
  series: [
    {
      id: "12-days-of-christmas",
      title: "12 Days of Christmas",
      description: "Twelve calm, daily guided meditation sessions to bring quiet and presence to a busy holiday season.",
      artStyle: "art-dusk"
    }
  ],
  sessions: [
    {
      id: "five-minute-mental-clearing",
      title: "Five-Minute Midday Unwind",
      category: "Calm & Focus",
      duration: "5 min",
      featured: true,
      description: "A short breathing reset for busy days when your thoughts feel crowded or rushed.",
      youtubeId: "",
      seriesId: "",
      seriesOrder: null,
      artStyle: "art-mist"
    },
    {
      id: "quiet-retreat-meditation",
      title: "Finding Your Quiet Retreat",
      category: "Meditation",
      duration: "16 min",
      featured: true,
      description: "A peaceful guided meditation you can return to anytime you want a calm mental getaway.",
      youtubeId: "",
      seriesId: "",
      seriesOrder: null,
      artStyle: "art-sage-plum"
    },
    {
      id: "evening-unwind-sleep",
      title: "Unwinding for Deep Sleep",
      category: "Sleep",
      duration: "20 min",
      featured: true,
      description: "A slow, relaxing evening wind-down to help you let go of the day and drift off peacefully.",
      youtubeId: "",
      seriesId: "",
      seriesOrder: null,
      artStyle: "art-lavender"
    },
    {
      id: "xmas-day-1",
      title: "Day 1: Quiet Snowfall",
      category: "Meditation",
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
      category: "Meditation",
      duration: "12 min",
      featured: false,
      description: "A cozy, calming fireside meditation designed to help you relax and let go of end-of-year stress.",
      youtubeId: "",
      seriesId: "12-days-of-christmas",
      seriesOrder: 2,
      artStyle: "art-lavender"
    }
  ]
};
