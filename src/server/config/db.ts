import mongoose from "mongoose";
import SongModel from "../models/Song";

// Seeding standard songs so that they exist on fresh Atlas collections
const INITIAL_SONGS = [
  {
    title: "Midnight City Synth",
    artist: "Neon Shallows",
    album: "Arcade Afterhours",
    duration: 372,
    audioUrl: "https://www.soundhelix.com/examples/mp3/SoundHelix-Song-1.mp3",
    coverUrl: "https://images.unsplash.com/photo-1614613535308-eb5fbd3d2c17?q=80&w=400&h=400&fit=crop",
    image: "https://images.unsplash.com/photo-1614613535308-eb5fbd3d2c17?q=80&w=400&h=400&fit=crop",
    genre: "Synthwave",
    lyrics: "[Verse 1]\nChrome and wire, neon glow\nRacing down the grid we go\nSparks flying in the velvet night\nChasing down the fading light...\n\n[Chorus]\nOh, midnight city synth!\nLet the rhythm lock you in\nWe are digital, we are free\nIn this electric fantasy.\n\n[Verse 2]\nMirrored glasses, distant stars\nCruising past the holo-bars\nBassline pulsing through my veins\nForgetting all our carbon pains...",
    likesCount: 142,
    reviews: [
      {
        id: "rev-1",
        userId: "system-user",
        username: "cyber_dancer",
        rating: 5,
        comment: "Absolute masterpiece! The arpeggiator in the chorus gives me goosebumps every single time.",
        createdAt: new Date(Date.now() - 5 * 86400000)
      },
      {
        id: "rev-2",
        userId: "system-user-2",
        username: "synth_junkie",
        rating: 4,
        comment: "Excellent drive-time track. Perfect for nighttime city strolls.",
        createdAt: new Date(Date.now() - 2 * 86400000)
      }
    ]
  },
  {
    title: "Summer Breeze Lo-Fi",
    artist: "Chilly G",
    album: "Bedroom Beats Vol. 3",
    duration: 423,
    audioUrl: "https://www.soundhelix.com/examples/mp3/SoundHelix-Song-2.mp3",
    coverUrl: "https://images.unsplash.com/photo-1487180142328-0c4e37023af5?q=80&w=400&h=400&fit=crop",
    image: "https://images.unsplash.com/photo-1487180142328-0c4e37023af5?q=80&w=400&h=400&fit=crop",
    genre: "Lo-Fi",
    lyrics: "(Instrumental - Chill lo-fi hip hop vinyl crackle and soothing rain background overlay)",
    likesCount: 95,
    reviews: [
      {
        id: "rev-3",
        userId: "system-user",
        username: "lofi_cozy",
        rating: 5,
        comment: "Got me through my entire coding session. The vinyl crackle is so soothing.",
        createdAt: new Date(Date.now() - 10 * 86400000)
      }
    ]
  },
  {
    title: "Acoustic Sunset",
    artist: "Clara & The Strings",
    album: "Woodland Chronicles",
    duration: 302,
    audioUrl: "https://www.soundhelix.com/examples/mp3/SoundHelix-Song-3.mp3",
    coverUrl: "https://images.unsplash.com/photo-1506157786151-b8491531f063?q=80&w=400&h=400&fit=crop",
    image: "https://images.unsplash.com/photo-1506157786151-b8491531f063?q=80&w=400&h=400&fit=crop",
    genre: "Acoustic",
    lyrics: "[Verse 1]\nGolden hour creeping down\nShedding skin of this concrete town\nWith an old guitar in my hand\nSinging songs to a quiet land...\n\n[Chorus]\nAnd the sun goes down, yes the sun goes down\nSpilling amber on this sleepy ground\nLet the silence speak, let the fire roar\nWe don't need the city anymore.",
    likesCount: 78,
    reviews: []
  },
  {
    title: "Electric Storm",
    artist: "Matrix Overdrive",
    album: "Cyber Resonance",
    duration: 302,
    audioUrl: "https://www.soundhelix.com/examples/mp3/SoundHelix-Song-4.mp3",
    coverUrl: "https://images.unsplash.com/photo-1514525253161-7a46d19cd819?q=80&w=400&h=400&fit=crop",
    image: "https://images.unsplash.com/photo-1514525253161-7a46d19cd819?q=80&w=400&h=400&fit=crop",
    genre: "Electronic",
    lyrics: "[Verse 1]\nVoltage spiking in the cloud\nThunder shaking, heavy crowd\nDigital storm is rolling in\nLet the bassline clash begin!\n\n[Chorus]\nIt's an electric storm!\nNothing stays in traditional form\nShockwaves in the code, thunder on the wire\nWe are set on digital fire!",
    likesCount: 110,
    reviews: [
      {
        id: "rev-4",
        userId: "system-user-3",
        username: "neon_ghost",
        rating: 5,
        comment: "This is high-octane cyber-industrial madness! Play it loud!",
        createdAt: new Date(Date.now() - 1 * 86400000)
      }
    ]
  },
  {
    title: "Ocean Whisper",
    artist: "Deep Tide",
    album: "Ethereal Waters",
    duration: 352,
    audioUrl: "https://www.soundhelix.com/examples/mp3/SoundHelix-Song-5.mp3",
    coverUrl: "https://images.unsplash.com/photo-1446776811953-b23d57bd21aa?q=80&w=400&h=400&fit=crop",
    image: "https://images.unsplash.com/photo-1446776811953-b23d57bd21aa?q=80&w=400&h=400&fit=crop",
    genre: "Ambient",
    lyrics: "(Instrumental - Ambient wave swell synth sounds, ideal for meditation and mindfulness)",
    likesCount: 64,
    reviews: []
  },
  {
    title: "Funky Beat Injection",
    artist: "The Groove Machine",
    album: "Nostalgia Funk",
    duration: 289,
    audioUrl: "https://www.soundhelix.com/examples/mp3/SoundHelix-Song-6.mp3",
    coverUrl: "https://images.unsplash.com/photo-1518609878373-06d740f60d8b?q=80&w=400&h=400&fit=crop",
    image: "https://images.unsplash.com/photo-1518609878373-06d740f60d8b?q=80&w=400&h=400&fit=crop",
    genre: "Funk",
    lyrics: "[Verse 1]\nSlap that bass, hit the snare\nFunky rhythm in the air\nGet up on your feet and move\nNothing's gonna break this groove!\n\n[Chorus]\nOh, funky beat injection\nCuring all of your dejection\nShake it left, spin it right\nWe are grooving through the night!",
    likesCount: 120,
    reviews: []
  },
  {
    title: "Urban Jazz Horizons",
    artist: "Miles Ahead Trio",
    album: "Late Night Coffee",
    duration: 312,
    audioUrl: "https://www.soundhelix.com/examples/mp3/SoundHelix-Song-7.mp3",
    coverUrl: "https://images.unsplash.com/photo-1511671782779-c97d3d27a1d4?q=80&w=400&h=400&fit=crop",
    image: "https://images.unsplash.com/photo-1511671782779-c97d3d27a1d4?q=80&w=400&h=400&fit=crop",
    genre: "Jazz",
    lyrics: "(Instrumental - Elegant lounge jazz featuring warm Rhodes, double bass, and a soulful saxophone lead)",
    likesCount: 88,
    reviews: [
      {
        id: "rev-5",
        userId: "system-user-4",
        username: "jazz_collector",
        rating: 5,
        comment: "Superb musicianship. The sax solo is extremely tasteful.",
        createdAt: new Date(Date.now() - 4 * 86400000)
      }
    ]
  },
  {
    title: "Morning Dew Indie",
    artist: "The Paper Cranes",
    album: "Sunlight Reflections",
    duration: 295,
    audioUrl: "https://www.soundhelix.com/examples/mp3/SoundHelix-Song-8.mp3",
    coverUrl: "https://images.unsplash.com/photo-1508700115892-45ecd05ae2ad?q=80&w=400&h=400&fit=crop",
    image: "https://images.unsplash.com/photo-1508700115892-45ecd05ae2ad?q=80&w=400&h=400&fit=crop",
    genre: "Rock",
    lyrics: "[Verse 1]\nDewdrops on the morning grass\nWatching all the shadows pass\nWake up now, the sky is clear\nEverything we want is here...\n\n[Chorus]\nOh, shine a light on my way\nWe have got another day\nSinging indie rock tunes loud\nFree from every heavy cloud.",
    likesCount: 81,
    reviews: []
  },
  {
    title: "Neon Nights Retro",
    artist: "Viper City",
    album: "Vaporwave Explorations",
    duration: 334,
    audioUrl: "https://www.soundhelix.com/examples/mp3/SoundHelix-Song-9.mp3",
    coverUrl: "https://images.unsplash.com/photo-1470225620780-dba8ba36b745?q=80&w=400&h=400&fit=crop",
    image: "https://images.unsplash.com/photo-1470225620780-dba8ba36b745?q=80&w=400&h=400&fit=crop",
    genre: "Pop",
    lyrics: "[Verse 1]\nSleek dashboards, purple suns\nWe were only young ones\nChasing retro pop ideals\nLiving inside of steering wheels...\n\n[Chorus]\nNeon nights are back again\nSwaying through the summer rain\nEverything is beautifully slow\nIn this nostalgic, warm retro glow.",
    likesCount: 135,
    reviews: []
  },
  {
    title: "Ethereal Dreamscape",
    artist: "Luna Sol",
    album: "Deep Beyond",
    duration: 388,
    audioUrl: "https://www.soundhelix.com/examples/mp3/SoundHelix-Song-10.mp3",
    coverUrl: "https://images.unsplash.com/photo-1459749411175-04bf5292ceea?q=80&w=400&h=400&fit=crop",
    image: "https://images.unsplash.com/photo-1459749411175-04bf5292ceea?q=80&w=400&h=400&fit=crop",
    genre: "Ambient",
    lyrics: "(Instrumental - Heavenly ethereal synthesizers and dreamy wordless background hums)",
    likesCount: 99,
    reviews: []
  }
];

export const connectDB = async () => {
  const uri = process.env.MONGODB_URI;
  if (!uri) {
    console.warn("⚠️ MONGODB_URI is not set. Using local mock database. Add MONGODB_URI to connect to MongoDB Atlas.");
    return false;
  }

  // Register background error handler so database disconnects don't cause unhandled process errors
  mongoose.connection.on("error", (err) => {
    console.warn("⚠️ MongoDB Atlas connection error in background. Melodia will continue running in mock database mode:", err.message || err);
  });

  try {
    // Prevent multiple connections
    if (mongoose.connection.readyState === 0) {
      // Set serverSelectionTimeoutMS to fail-fast if IP is not whitelisted or credentials are wrong
      await mongoose.connect(uri, {
        serverSelectionTimeoutMS: 5000
      });
      console.log("🚀 Connected to MongoDB Atlas successfully");
      
      // Auto-seed if database is empty
      const songCount = await SongModel.countDocuments();
      if (songCount === 0) {
        console.log("🌱 Database is empty. Seeding initial songs catalog...");
        await SongModel.insertMany(INITIAL_SONGS);
        console.log("✅ Successfully seeded 10 high-fidelity songs.");
      }
    }
    return true;
  } catch (error: any) {
    console.warn("❌ MongoDB Atlas connection error on startup. Melodia will fallback to local high-fidelity mock database storage:", error.message || error);
    return false;
  }
};
