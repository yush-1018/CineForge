export interface OfflineDirectorContext {
  prompt: string;
  projectTitle: string;
  genre: string;
  globalNarrative: string;
  shots: Array<{
    shot_id: string;
    duration_seconds: number;
    camera_movement: string;
    visual_description: string;
    speaker: string;
    dialogue: string;
  }>;
  characters: Array<{
    character_id: string;
    name: string;
    role: string;
    gender: 'male' | 'female';
    visual_description: string;
    image_url: string;
  }>;
  voiceovers: Array<{
    shot_id: string;
    speaker: string;
    dialogue: string;
    audio_url: string;
    duration_seconds: number;
    gender: 'male' | 'female';
  }>;
  videoShots: Array<{
    shot_id: string;
    speaker: string;
    dialogue: string;
    video_url: string;
    thumbnail_url: string;
    prompt: string;
    duration_seconds: number;
    status: 'completed';
  }>;
}

const STOP_WORDS = new Set([
  'A', 'An', 'The', 'In', 'On', 'At', 'To', 'For', 'Of', 'With', 'And', 'Or', 'But',
  'During', 'While', 'When', 'Where', 'Amidst', 'Through', 'Beneath', 'Across', 'Beyond',
  'Inside', 'Outside', 'Underneath', 'Meanwhile', 'Later', 'Suddenly', 'After', 'Before',
  'Into', 'From', 'Under', 'Over', 'Against', 'Between', 'Without', 'Within',
  'Create', 'Make', 'Generate', 'Write', 'Build', 'Film', 'Movie', 'Trailer', 'Video',
  'Story', 'Scene', 'About', 'Act', 'Shot', 'Part', 'Chapter', 'CineForge', 'Director', 'Please',
  'Named', 'Called', 'Mysterious', 'Relentless', 'Missing', 'Encrypted',
  'Mumbai', 'Delhi', 'Tokyo', 'Kyoto', 'Neo', 'Mars', 'Earth', 'London', 'Paris', 'Himalayan', 'City'
]);

function extractCustomNames(prompt: string): string[] {
  const unique: string[] = [];

  // 1. Prefer explicit role/naming cues like "detective Arjun", "named Meera", "guardian Aarav"
  const cueRegex = /\b(?:[Nn]amed|[Cc]alled|[Dd]etective|[Ii]nspector|[Aa]gent|[Aa]stronaut|[Gg]uardian|[Mm]age|[Hh]acker|[Pp]ilot|[Cc]aptain|[Hh]ero|[Oo]perative|[Ii]nformant)\s+([A-Z][a-z]{2,15})\b/g;
  let match: RegExpExecArray | null;
  while ((match = cueRegex.exec(prompt)) !== null) {
    const candidate = match[1];
    if (!STOP_WORDS.has(candidate) && !unique.includes(candidate)) {
      unique.push(candidate);
    }
  }

  // 2. Fallback to remaining capitalized proper nouns excluding stop/location words
  const matches = prompt.match(/\b[A-Z][a-z]{2,15}\b/g) || [];
  for (const m of matches) {
    if (!STOP_WORDS.has(m) && !unique.includes(m)) {
      unique.push(m);
    }
  }
  return unique.slice(0, 2);
}

function detectGenreProfile(promptLower: string) {
  if (/(detective|noir|crime|murder|police|monsoon|mumbai|delhi|heist|mafia|spy|informant|encrypted)/.test(promptLower)) {
    return {
      genre: 'Neo-Noir Crime Thriller',
      lighting: 'moody rain-slicked reflections, warm sodium streetlamps, deep shadows',
      leadDefault: 'Arjun',
      leadRole: 'Lead Investigator',
      leadDesc: 'Sharp-eyed detective in a weathered trench coat under monsoon rain',
      leadImg: '/malakor.jpg',
      antagDefault: 'Meera',
      antagRole: 'Key Informant',
      antagDesc: 'Composed insider with guarded motives and sharp gaze',
      antagImg: '/titaness.jpg',
    };
  }
  if (/(cyber|space|mars|galaxy|sci-fi|scifi|robot|ai|android|future|orbit|colony|monolith|astronaut)/.test(promptLower)) {
    return {
      genre: 'Sci-Fi Thriller',
      lighting: 'neon rim-lighting, volumetric haze, anamorphic lens flare',
      leadDefault: 'Kaelen',
      leadRole: 'Lead Protagonist',
      leadDesc: 'Tactical pilot in sleek carbon-weave flight gear',
      leadImg: '/solaris.jpg',
      antagDefault: 'Vesper',
      antagRole: 'Rival Operative',
      antagDesc: 'Enigmatic strategist with holographic visor and dark trench coat',
      antagImg: '/shadow_weaver.jpg',
    };
  }
  if (/(temple|magic|dragon|king|queen|sword|ancient|myth|forest|castle|fantasy|god|warrior|blade)/.test(promptLower)) {
    return {
      genre: 'Epic Mythic Fantasy',
      lighting: 'golden-hour sunbeams piercing mist, dramatic chiaroscuro',
      leadDefault: 'Aarav',
      leadRole: 'Chosen Guardian',
      leadDesc: 'Battle-worn protector bearing ancient engraved armor',
      leadImg: '/aero.jpg',
      antagDefault: 'Lyra',
      antagRole: 'Oracle / Shadow Mage',
      antagDesc: 'Mystic weaver cloaked in obsidian silk with glowing runes',
      antagImg: '/shadow_weaver.jpg',
    };
  }
  if (/(horror|ghost|haunted|curse|nightmare|monster|zombie|fear)/.test(promptLower)) {
    return {
      genre: 'Atmospheric Horror',
      lighting: 'cold moonlight, flickering tungsten shadows, eerie fog',
      leadDefault: 'Elena',
      leadRole: 'Survivor',
      leadDesc: 'Resourceful protagonist navigating shadowy corridors with a lantern',
      leadImg: '/titaness.jpg',
      antagDefault: 'Draven',
      antagRole: 'The Entity / Hunter',
      antagDesc: 'Silhouette shrouded in mist with piercing gaze',
      antagImg: '/malakor.jpg',
    };
  }
  return {
    genre: 'Cinematic Drama',
    lighting: 'naturalistic golden-hour cinematography, shallow depth of field',
    leadDefault: 'Rohan',
    leadRole: 'Lead Protagonist',
    leadDesc: 'Determined central figure shaped by the stakes of the story',
    leadImg: '/solaris.jpg',
    antagDefault: 'Tara',
    antagRole: 'Counterpart',
    antagDesc: 'Charismatic foil whose choices drive the turning point',
    antagImg: '/aero.jpg',
  };
}

export function buildOfflineContext(
  rawPrompt: string,
  projectTitle: string,
  targetDurationSeconds: number
): OfflineDirectorContext {
  const cleanPrompt = rawPrompt.trim();
  const title = (projectTitle && projectTitle !== 'CineForge Studio Project')
    ? projectTitle
    : cleanPrompt.slice(0, 48);

  const profile = detectGenreProfile(cleanPrompt.toLowerCase());
  const customNames = extractCustomNames(cleanPrompt);
  const leadName = customNames[0] || profile.leadDefault;
  const secondName = customNames[1] || profile.antagDefault;

  const targetTotal = Math.max(15, targetDurationSeconds || 60);
  const shotDuration = 6;
  const shotCount = Math.max(3, Math.round(targetTotal / shotDuration));

  const globalNarrative = `${title} — ${profile.genre}. Set around "${cleanPrompt}", the story follows ${leadName} and ${secondName} through an escalating ${shotCount}-shot sequence bathed in ${profile.lighting}.`;

  const templates = [
    {
      camera: 'Wide aerial push-in establishing shot',
      visual: `EXT. OPENING ESTABLISHING SHOT — ${cleanPrompt}. Sweeping 24fps camera glides into the scene with ${profile.lighting}, 8K cinematography.`,
      speaker: 'Narrator',
      dialogue: `It began with ${cleanPrompt.charAt(0).toLowerCase() + cleanPrompt.slice(1).replace(/\.$/, '')}.`,
    },
    {
      camera: 'Close-up tracking shot',
      visual: `EXT. STREET / ENTRY — ${leadName} steps into frame, scanning the surroundings under ${profile.lighting}.`,
      speaker: leadName,
      dialogue: `Every lead points here. If we lose the trail tonight, we won't get a second chance.`,
    },
    {
      camera: 'Over-the-shoulder reveal',
      visual: `INT./EXT. RENDEZVOUS — ${secondName} emerges from the shadows with critical intel as tension rises.`,
      speaker: secondName,
      dialogue: `You're being watched, ${leadName}. Look closer at what they tried to hide.`,
    },
    {
      camera: 'Steadicam pursuit shot',
      visual: `DYNAMIC TRACKING — ${leadName} and ${secondName} move swiftly through the heart of the setting amidst ${profile.lighting}.`,
      speaker: leadName,
      dialogue: `Stay behind me. The signal is getting stronger—just ahead.`,
    },
    {
      camera: 'Low-angle dramatic push-in',
      visual: `TURNING POINT — Close-up on ${secondName} as hidden stakes come to light, bathed in ${profile.lighting}.`,
      speaker: secondName,
      dialogue: `There's more inside that drive than either of us realized.`,
    },
    {
      camera: 'Dutch-angle confrontation',
      visual: `CONFRONTATION — Shadows close in around ${leadName} as the central threat closes the distance.`,
      speaker: 'Narrator',
      dialogue: `Time was running out, and every shadow hid another trap.`,
    },
    {
      camera: 'High-contrast silhouette wide',
      visual: `ESCALATION — ${leadName} makes a decisive move under ${profile.lighting}.`,
      speaker: leadName,
      dialogue: `I didn't come this far to walk away empty-handed.`,
    },
    {
      camera: '360-degree orbital shot',
      visual: `CLIMAX BUILDUP — ${leadName} and ${secondName} stand back-to-back as the final sequence ignites.`,
      speaker: secondName,
      dialogue: `It's now or never. Make the upload count.`,
    },
    {
      camera: 'Slow-motion hero close-up',
      visual: `CLIMAX PEAK — Dramatic 24fps slow-motion frame capturing the decisive breakthrough of "${cleanPrompt}".`,
      speaker: leadName,
      dialogue: `Signal locked. It's over.`,
    },
    {
      camera: 'Wide crane pull-back finale',
      visual: `FINAL RESOLVE — Camera pulls back high above ${leadName} and ${secondName} as ${profile.lighting} fades to black.`,
      speaker: 'Narrator',
      dialogue: `Some secrets change everything once they surface.`,
    },
  ];

  const shots = Array.from({ length: shotCount }, (_, idx) => {
    const tpl = templates[idx % templates.length];
    return {
      shot_id: `shot_${idx + 1}`,
      duration_seconds: shotDuration,
      camera_movement: tpl.camera,
      visual_description: tpl.visual,
      speaker: tpl.speaker,
      dialogue: tpl.dialogue,
    };
  });

  const characters = [
    {
      character_id: 'char_1',
      name: leadName,
      role: profile.leadRole,
      gender: 'male' as const,
      visual_description: `${profile.leadDesc}, tailored for "${cleanPrompt}". Consistent facial geometry and ${profile.lighting}.`,
      image_url: profile.leadImg,
    },
    {
      character_id: 'char_2',
      name: secondName,
      role: profile.antagRole,
      gender: 'female' as const,
      visual_description: `${profile.antagDesc}, tailored for "${cleanPrompt}". Consistent wardrobe and ${profile.lighting}.`,
      image_url: profile.antagImg,
    },
  ];

  const voiceovers = shots.map((s) => ({
    shot_id: s.shot_id,
    speaker: s.speaker,
    dialogue: s.dialogue,
    audio_url: '',
    duration_seconds: s.duration_seconds,
    gender: s.speaker === secondName ? ('female' as const) : ('male' as const),
  }));

  const videoClips = ['/Card_1_Video.mp4', '/Card_2_Video.mp4'];
  const videoShots = shots.map((s, idx) => ({
    shot_id: s.shot_id,
    speaker: s.speaker,
    dialogue: s.dialogue,
    video_url: videoClips[idx % videoClips.length],
    thumbnail_url: s.speaker === secondName ? profile.antagImg : profile.leadImg,
    prompt: s.visual_description,
    duration_seconds: s.duration_seconds,
    status: 'completed' as const,
  }));

  return {
    prompt: cleanPrompt,
    projectTitle: title,
    genre: profile.genre,
    globalNarrative,
    shots,
    characters,
    voiceovers,
    videoShots,
  };
}
