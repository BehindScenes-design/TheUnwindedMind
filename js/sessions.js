/**
 * THE UNWINDED MIND — Session Library Data
 *
 * Supported formats:
 *   type: "youtube" -> Uses YouTube's privacy-enhanced embed (youtube-nocookie.com).
 *                      Set `youtubeId` to the 11-character video ID (e.g. "dQw4w9WgXcQ").
 *   type: "audio"   -> Streams directly from your Cloudflare R2 public bucket.
 *                      Set `audioUrl` to the full MP3/M4A URL (e.g. "https://media.theunwindedmind.com/quiet-shore.mp3").
 *
 * Optional fields:
 *   thumbnail: Custom image path (e.g. "assets/thumbs/shore.webp").
 *              Leave blank ("") to use the built-in zen art card (or YouTube's thumbnail once a real ID is added).
 *   artStyle:  "art-lavender" | "art-dusk" | "art-mist" | "art-sage-plum" (fallback visual style).
 *   featured:  true -> Appears in the "Begin Here" section on the Home page (keep 3 featured).
 *
 * Future Yoga Expansion:
 *   Simply add a session with category: "Movement & Yoga" — the filter tab will appear automatically.
 */

window.UNWINDED_SESSIONS = [
  {
    id: "evening-nervous-system-reset",
    title: "The Quiet Shore: Evening Reset",
    category: "Guided Imagery",
    type: "audio",
    duration: "14 min",
    featured: true,
    description: "A structured sensory visualization designed to down-regulate stress hormones and signal physical safety before sleep.",
    audioUrl: "", // Example: "https://media.theunwindedmind.com/quiet-shore.mp3"
    thumbnail: "",
    artStyle: "art-lavender"
  },
  {
    id: "five-minute-mental-clearing",
    title: "Five-Minute Midday Unwind",
    category: "Stress & Focus",
    type: "youtube",
    duration: "5 min",
    featured: true,
    description: "A concise breath and visual-anchoring reset for crowded workdays when your thoughts feel tangled.",
    youtubeId: "", // Paste 11-char YouTube ID here when uploaded
    thumbnail: "",
    artStyle: "art-mist"
  },
  {
    id: "body-scan-for-deep-rest",
    title: "Progressive Release for Deep Sleep",
    category: "Sleep",
    type: "audio",
    duration: "20 min",
    featured: true,
    description: "Gentle somatic awareness paired with warm imagery to release jaw, shoulder, and cognitive tension.",
    audioUrl: "",
    thumbnail: "",
    artStyle: "art-dusk"
  },
  {
    id: "safe-harbor-imagery",
    title: "Building Your Internal Safe Space",
    category: "Guided Imagery",
    type: "youtube",
    duration: "16 min",
    featured: false,
    description: "An evidence-based foundational guided imagery exercise you can return to whenever overwhelm spikes.",
    youtubeId: "",
    thumbnail: "",
    artStyle: "art-sage-plum"
  },
  {
    id: "morning-clarity-grounding",
    title: "Grounded Morning Clarity",
    category: "Stress & Focus",
    type: "audio",
    duration: "8 min",
    featured: false,
    description: "Start the morning with steady cadence breathing and clear mental framing before checking your phone.",
    audioUrl: "",
    thumbnail: "",
    artStyle: "art-lavender"
  },
  {
    id: "letting-go-of-rumination",
    title: "Setting Down Repetitive Thoughts",
    category: "Guided Imagery",
    type: "audio",
    duration: "12 min",
    featured: false,
    description: "A calming cognitive distancing visualization that helps observe anxious loops without getting pulled inside them.",
    audioUrl: "",
    thumbnail: "",
    artStyle: "art-dusk"
  }
];
