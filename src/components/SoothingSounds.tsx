import { useState, useRef, useEffect } from "react";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Slider } from "@/components/ui/slider";
import { Badge } from "@/components/ui/badge";
import {
  Volume2,
  VolumeX,
  Play,
  Pause,
  CloudRain,
  Waves,
  Wind,
  Zap,
  Bird,
  Flame,
  Coffee,
  Music,
  TreePine,
  Mountain,
  Moon,
  Sun,
  Heart
} from "lucide-react";

interface Sound {
  id: string;
  name: string;
  description: string;
  icon: any;
  color: string;
  category: 'nature' | 'ambient' | 'white-noise';
  audioUrl?: string; // Optional for MP3 files
}

interface SoothingSoundsProps {
  onNavigate?: (tab: string) => void;
}

const SoothingSounds = ({ onNavigate }: SoothingSoundsProps) => {
  const [playingSounds, setPlayingSounds] = useState<Set<string>>(new Set());
  const [volumes, setVolumes] = useState<Record<string, number>>({});
  const [masterVolume, setMasterVolume] = useState([70]);
  const [isMuted, setIsMuted] = useState(false);
  const [favoriteSounds, setFavoriteSounds] = useState<Set<string>>(new Set());
  const audioRefs = useRef<Record<string, HTMLAudioElement>>({});

  const sounds: Sound[] = [
    // Real MP3 Sounds (Top Priority)
    { id: 'forest-rain', name: 'Forest Rain', description: 'Rain falling in the forest', icon: CloudRain, color: 'bg-green-600', category: 'nature', audioUrl: 'forest-rain-409787' },
    { id: 'morning-rain', name: 'Morning Rain', description: 'Gentle morning rainfall', icon: CloudRain, color: 'bg-blue-400', category: 'nature', audioUrl: 'morning-rain-346863' },
    { id: 'indoor-hard-rain', name: 'Indoor Hard Rain', description: 'Heavy rain from inside', icon: CloudRain, color: 'bg-blue-600', category: 'nature', audioUrl: 'indoor-hard-rain-sound-190883' },
    { id: 'ocean-waves-crashing', name: 'Ocean Waves Crashing', description: 'Waves crashing on shoreline', icon: Waves, color: 'bg-cyan-600', category: 'nature', audioUrl: 'ocean-waves-crashing-the-shoreline-423649' },
    { id: 'relaxing-ocean-waves', name: 'Relaxing Ocean Waves', description: 'High quality ocean waves', icon: Waves, color: 'bg-cyan-500', category: 'nature', audioUrl: 'relaxing-ocean-waves-high-quality-recorded-177004' },
    { id: 'soft-ocean-waves', name: 'Soft Ocean Waves', description: 'Gentle waves on rock beach', icon: Waves, color: 'bg-cyan-400', category: 'nature', audioUrl: 'soft-ocean-waves-on-a-rock-beach-sound-190882' },
    { id: 'gentle-ocean-birdsong', name: 'Gentle Ocean & Birdsong', description: 'Ocean waves with birds', icon: Waves, color: 'bg-cyan-300', category: 'nature', audioUrl: 'gentle-ocean-and-birdsong-24068' },
    { id: 'water-relaxing', name: 'Water Relaxing', description: 'Peaceful water sounds', icon: Waves, color: 'bg-blue-300', category: 'nature', audioUrl: 'water-relaxing-sound-121599' },
    { id: 'forest-bird-harmonies', name: 'Forest Bird Harmonies', description: 'Beautiful bird harmonies', icon: Bird, color: 'bg-green-500', category: 'nature', audioUrl: 'forest-bird-harmonies-258412' },
    { id: 'bird-chipping', name: 'Bird Chipping', description: 'Birds chirping sounds', icon: Bird, color: 'bg-yellow-500', category: 'nature', audioUrl: 'bird-chipping-426107' },
    { id: 'humming-bird', name: 'Humming Bird', description: 'Hummingbird sounds', icon: Bird, color: 'bg-yellow-400', category: 'nature', audioUrl: 'humming-bird-333662' },
    { id: 'inhambu-whistle-bird', name: 'Inhambu Whistle Bird', description: 'Tatiri bird whistle', icon: Bird, color: 'bg-orange-500', category: 'nature', audioUrl: 'inhambu-whistle-bird-190067' },
    { id: 'lapwing-bird', name: 'Lapwing Bird', description: 'Tatiri bird sound', icon: Bird, color: 'bg-yellow-600', category: 'nature', audioUrl: 'lapwing-bird-sound-tatiri-bird-sound-133498' },
    { id: 'bamboo-flute', name: 'Bamboo Flute', description: 'Peaceful bamboo flute', icon: Music, color: 'bg-green-400', category: 'ambient', audioUrl: 'bamboo-flute-90224' },
    { id: 'willow-flute', name: 'Willow Flute', description: 'Soothing willow flute', icon: Music, color: 'bg-green-300', category: 'ambient', audioUrl: 'willow-flute-88332' },
    { id: 'relaxing-guitar', name: 'Relaxing Guitar', description: 'Peaceful guitar loop', icon: Music, color: 'bg-orange-400', category: 'ambient', audioUrl: 'relaxing-guitar-loop-v7-250408' },
    { id: 'mantra-om', name: 'Mantra Om', description: 'Spiritual Om frequency', icon: Sun, color: 'bg-purple-500', category: 'ambient', audioUrl: 'mantra-om-voice-sound-spiritual-frequency-10-12235' },

    // Additional MP3 Sounds
    { id: 'thunderstorm-real', name: 'Thunderstorm', description: 'Real thunderstorm recording', icon: Zap, color: 'bg-purple-700', category: 'nature', audioUrl: 'thunderstorm-14708' },
    { id: 'wind-real', name: 'Wind', description: 'Natural wind sounds', icon: Wind, color: 'bg-gray-500', category: 'nature', audioUrl: 'wind-363672' },
    { id: 'crickets-short', name: 'Crickets', description: 'Cricket chirping sounds', icon: Moon, color: 'bg-green-800', category: 'nature', audioUrl: 'crickets-short-version-453029' },
    { id: 'insect-chirping', name: 'Insect Chirping', description: 'Various insect sounds', icon: Sun, color: 'bg-green-600', category: 'nature', audioUrl: 'insect-chirping-393129' },
    { id: 'baby-laugh', name: 'Baby Laugh', description: 'Happy baby sounds', icon: Heart, color: 'bg-pink-400', category: 'ambient', audioUrl: 'baby-laugh-and-babbel-20073' },
    { id: 'concrete-footsteps', name: 'Concrete Footsteps', description: 'Walking on concrete', icon: Volume2, color: 'bg-gray-600', category: 'ambient', audioUrl: 'concrete-footsteps-6752' },
    { id: 'fly-buzz', name: 'Fly Buzz', description: 'Buzzing fly sounds', icon: Sun, color: 'bg-yellow-700', category: 'nature', audioUrl: 'fly-buzz-zzz-noise-362906' },
    { id: 'fly-insect', name: 'Fly Insect', description: 'Flying insect sounds', icon: Sun, color: 'bg-yellow-800', category: 'nature', audioUrl: 'fly-insect-381879' },
    { id: 'haunting', name: 'Haunting', description: 'Mysterious haunting sounds', icon: Moon, color: 'bg-purple-900', category: 'ambient', audioUrl: 'haunting-50467' },
    { id: 'haunting-horror', name: 'Haunting Horror', description: 'Spooky horror effects', icon: Moon, color: 'bg-red-900', category: 'ambient', audioUrl: 'haunting-horror-effect-229142' },
    { id: 'something-strange', name: 'Something Strange', description: 'Mysterious strange sounds', icon: Moon, color: 'bg-indigo-900', category: 'ambient', audioUrl: 'something-strange-160387' },
    { id: 'whistle-haunted', name: 'Whistle of Haunted Realm', description: 'Eerie whistle sounds', icon: Wind, color: 'bg-purple-800', category: 'ambient', audioUrl: 'whistle-of-the-haunted-realm-287347' },
    { id: 'whistle-slide', name: 'Whistle Slide Down', description: 'Sliding whistle effect', icon: Wind, color: 'bg-blue-700', category: 'ambient', audioUrl: 'whistle-slide-down-04-352454' },
    { id: 'wolf-whistle', name: 'Wolf Whistle', description: 'Wolf whistle sound', icon: Wind, color: 'bg-gray-700', category: 'ambient', audioUrl: 'wolf-whistle-6777' },
    { id: 'woman-birth-moan', name: 'Woman Birth Moan', description: 'Light birthing sounds', icon: Heart, color: 'bg-pink-600', category: 'ambient', audioUrl: 'woman-giving-birth-light-moan-188996' },
    { id: 'zombie-moans', name: 'Zombie Moans', description: 'Spooky zombie sounds', icon: Moon, color: 'bg-red-800', category: 'ambient', audioUrl: 'zombie-moans-29924' },

    // Synthetic Sounds (Lower Priority)
    { id: 'light-rain', name: 'Light Rain', description: 'Gentle drizzle on leaves', icon: CloudRain, color: 'bg-blue-400', category: 'nature' },
    { id: 'heavy-rain', name: 'Heavy Rain', description: 'Intense rainfall', icon: CloudRain, color: 'bg-blue-600', category: 'nature' },
    { id: 'rain-on-roof', name: 'Rain on Roof', description: 'Raindrops on metal roof', icon: CloudRain, color: 'bg-blue-500', category: 'nature' },
    { id: 'rain-on-window', name: 'Rain on Window', description: 'Gentle rain against glass', icon: CloudRain, color: 'bg-blue-400', category: 'nature' },
    { id: 'rain-in-forest', name: 'Rain in Forest', description: 'Rainfall through tree canopy', icon: CloudRain, color: 'bg-green-600', category: 'nature' },
    { id: 'thunderstorm', name: 'Thunderstorm', description: 'Rain with distant thunder', icon: Zap, color: 'bg-purple-600', category: 'nature' },
    { id: 'summer-rain', name: 'Summer Rain', description: 'Warm summer shower', icon: CloudRain, color: 'bg-blue-300', category: 'nature' },

    // Ocean & Water Sounds
    { id: 'ocean-waves', name: 'Ocean Waves', description: 'Rhythmic ocean waves', icon: Waves, color: 'bg-cyan-500', category: 'nature' },
    { id: 'gentle-waves', name: 'Gentle Waves', description: 'Soft lapping waves', icon: Waves, color: 'bg-cyan-400', category: 'nature' },
    { id: 'crashing-waves', name: 'Crashing Waves', description: 'Powerful ocean waves', icon: Waves, color: 'bg-cyan-700', category: 'nature' },
    { id: 'beach-waves', name: 'Beach Waves', description: 'Waves on sandy shore', icon: Waves, color: 'bg-cyan-300', category: 'nature' },
    { id: 'underwater', name: 'Underwater', description: 'Submerged ocean sounds', icon: Waves, color: 'bg-blue-800', category: 'nature' },
    { id: 'river-flow', name: 'River Flow', description: 'Flowing river water', icon: Waves, color: 'bg-blue-400', category: 'nature' },
    { id: 'waterfall', name: 'Waterfall', description: 'Cascading waterfall', icon: Waves, color: 'bg-blue-600', category: 'nature' },
    { id: 'stream', name: 'Mountain Stream', description: 'Babbling brook', icon: Waves, color: 'bg-blue-300', category: 'nature' },
    { id: 'lake-waves', name: 'Lake Waves', description: 'Gentle lake water', icon: Waves, color: 'bg-blue-400', category: 'nature' },

    // Wind Sounds
    { id: 'gentle-wind', name: 'Gentle Wind', description: 'Soft breeze through trees', icon: Wind, color: 'bg-gray-400', category: 'nature' },
    { id: 'strong-wind', name: 'Strong Wind', description: 'Powerful wind gusts', icon: Wind, color: 'bg-gray-600', category: 'nature' },
    { id: 'desert-wind', name: 'Desert Wind', description: 'Dry desert breeze', icon: Wind, color: 'bg-yellow-600', category: 'nature' },
    { id: 'mountain-wind', name: 'Mountain Wind', description: 'High altitude wind', icon: Mountain, color: 'bg-gray-500', category: 'nature' },
    { id: 'winter-wind', name: 'Winter Wind', description: 'Cold winter breeze', icon: Wind, color: 'bg-blue-200', category: 'nature' },

    // Forest & Nature Sounds
    { id: 'forest-ambience', name: 'Forest Ambience', description: 'Deep forest atmosphere', icon: TreePine, color: 'bg-green-600', category: 'nature' },
    { id: 'jungle-sounds', name: 'Jungle Sounds', description: 'Tropical rainforest', icon: TreePine, color: 'bg-green-700', category: 'nature' },
    { id: 'autumn-forest', name: 'Autumn Forest', description: 'Fall leaves rustling', icon: TreePine, color: 'bg-orange-600', category: 'nature' },
    { id: 'pine-forest', name: 'Pine Forest', description: 'Coniferous forest sounds', icon: TreePine, color: 'bg-green-800', category: 'nature' },
    { id: 'bamboo-forest', name: 'Bamboo Forest', description: 'Bamboo creaking in wind', icon: TreePine, color: 'bg-green-400', category: 'nature' },

    // Bird Sounds
    { id: 'morning-birds', name: 'Morning Birds', description: 'Dawn chorus', icon: Bird, color: 'bg-yellow-500', category: 'nature' },
    { id: 'forest-birds', name: 'Forest Birds', description: 'Woodland bird songs', icon: Bird, color: 'bg-green-500', category: 'nature' },
    { id: 'tropical-birds', name: 'Tropical Birds', description: 'Exotic bird calls', icon: Bird, color: 'bg-orange-500', category: 'nature' },
    { id: 'seagulls', name: 'Seagulls', description: 'Coastal seagull cries', icon: Bird, color: 'bg-gray-300', category: 'nature' },
    { id: 'owls', name: 'Owls', description: 'Night owl hoots', icon: Moon, color: 'bg-purple-800', category: 'nature' },
    { id: 'crows', name: 'Crows', description: 'Crow cawing', icon: Bird, color: 'bg-gray-800', category: 'nature' },
    { id: 'songbirds', name: 'Songbirds', description: 'Melodic bird songs', icon: Bird, color: 'bg-yellow-400', category: 'nature' },

    // Fire Sounds
    { id: 'campfire', name: 'Campfire', description: 'Crackling campfire', icon: Flame, color: 'bg-orange-500', category: 'ambient' },
    { id: 'fireplace', name: 'Fireplace', description: 'Cozy fireplace', icon: Flame, color: 'bg-red-600', category: 'ambient' },
    { id: 'bonfire', name: 'Bonfire', description: 'Large outdoor fire', icon: Flame, color: 'bg-orange-600', category: 'ambient' },

    // Night Sounds
    { id: 'night-forest', name: 'Night Forest', description: 'Nocturnal forest sounds', icon: Moon, color: 'bg-indigo-800', category: 'nature' },
    { id: 'crickets', name: 'Crickets', description: 'Cricket chirping', icon: Moon, color: 'bg-green-800', category: 'nature' },
    { id: 'frogs', name: 'Frogs', description: 'Frog croaking by pond', icon: Moon, color: 'bg-green-600', category: 'nature' },
    { id: 'night-wind', name: 'Night Wind', description: 'Gentle evening breeze', icon: Moon, color: 'bg-blue-900', category: 'nature' },

    // Mountain & Desert
    { id: 'mountain-ambience', name: 'Mountain Ambience', description: 'High altitude atmosphere', icon: Mountain, color: 'bg-gray-600', category: 'nature' },
    { id: 'desert-night', name: 'Desert Night', description: 'Quiet desert evening', icon: Sun, color: 'bg-yellow-800', category: 'nature' },
    { id: 'canyon-wind', name: 'Canyon Wind', description: 'Wind through canyon', icon: Mountain, color: 'bg-red-700', category: 'nature' },

    // Weather Sounds
    { id: 'snow-falling', name: 'Snow Falling', description: 'Gentle snowfall', icon: CloudRain, color: 'bg-blue-100', category: 'nature' },
    { id: 'blizzard', name: 'Blizzard', description: 'Heavy snowstorm', icon: Wind, color: 'bg-blue-200', category: 'nature' },
    { id: 'hail', name: 'Hail', description: 'Hailstorm sounds', icon: CloudRain, color: 'bg-gray-400', category: 'nature' },

    // Ambient Nature
    { id: 'meadow', name: 'Meadow', description: 'Peaceful grassland', icon: Sun, color: 'bg-green-300', category: 'nature' },
    { id: 'prairie-wind', name: 'Prairie Wind', description: 'Wind across grassland', icon: Wind, color: 'bg-yellow-500', category: 'nature' },
    { id: 'swamp', name: 'Swamp', description: 'Wetland ambience', icon: TreePine, color: 'bg-green-700', category: 'nature' },

    // Cave & Underground
    { id: 'cave-drips', name: 'Cave Drips', description: 'Water dripping in cave', icon: Mountain, color: 'bg-gray-800', category: 'nature' },
    { id: 'underground-river', name: 'Underground River', description: 'Subterranean water flow', icon: Waves, color: 'bg-blue-900', category: 'nature' },

    // Seasonal Sounds
    { id: 'spring-forest', name: 'Spring Forest', description: 'Forest awakening in spring', icon: TreePine, color: 'bg-green-400', category: 'nature' },
    { id: 'summer-meadow', name: 'Summer Meadow', description: 'Warm summer field', icon: Sun, color: 'bg-yellow-300', category: 'nature' },
    { id: 'autumn-wind', name: 'Autumn Wind', description: 'Fall breeze through leaves', icon: Wind, color: 'bg-orange-500', category: 'nature' },
    { id: 'winter-silence', name: 'Winter Silence', description: 'Quiet snowy landscape', icon: CloudRain, color: 'bg-blue-50', category: 'nature' },

    // Insect Sounds
    { id: 'bees-buzzing', name: 'Bees Buzzing', description: 'Busy bee hive', icon: Sun, color: 'bg-yellow-600', category: 'nature' },
    { id: 'cicadas', name: 'Cicadas', description: 'Summer cicada chorus', icon: Sun, color: 'bg-green-500', category: 'nature' },
    { id: 'mosquitoes', name: 'Mosquitoes', description: 'Mosquito buzzing', icon: Moon, color: 'bg-gray-600', category: 'nature' },

    // Coastal Sounds
    { id: 'lighthouse', name: 'Lighthouse', description: 'Coastal lighthouse ambience', icon: Waves, color: 'bg-blue-500', category: 'nature' },
    { id: 'pier-waves', name: 'Pier Waves', description: 'Waves against wooden pier', icon: Waves, color: 'bg-cyan-600', category: 'nature' },
    { id: 'rocky-shore', name: 'Rocky Shore', description: 'Waves on rocky coastline', icon: Waves, color: 'bg-gray-500', category: 'nature' },

    // Arctic & Ice
    { id: 'arctic-wind', name: 'Arctic Wind', description: 'Polar wind sounds', icon: Wind, color: 'bg-blue-100', category: 'nature' },
    { id: 'ice-cracking', name: 'Ice Cracking', description: 'Glacier ice movements', icon: Mountain, color: 'bg-blue-200', category: 'nature' },

    // Volcanic & Geothermal
    { id: 'volcano', name: 'Volcano', description: 'Distant volcanic activity', icon: Mountain, color: 'bg-red-800', category: 'nature' },
    { id: 'geysers', name: 'Geysers', description: 'Hot spring geysers', icon: Waves, color: 'bg-orange-400', category: 'nature' },

    // Farm & Rural
    { id: 'farm-ambience', name: 'Farm Ambience', description: 'Peaceful countryside', icon: Sun, color: 'bg-green-200', category: 'nature' },
    { id: 'roosters', name: 'Roosters', description: 'Morning rooster calls', icon: Bird, color: 'bg-red-500', category: 'nature' },
    { id: 'cows', name: 'Cows', description: 'Cattle in pasture', icon: Sun, color: 'bg-green-300', category: 'nature' },

    // Meditation & Spiritual
    { id: 'tibetan-bowls', name: 'Tibetan Bowls', description: 'Singing bowl meditation', icon: Sun, color: 'bg-orange-300', category: 'ambient' },
    { id: 'temple-bells', name: 'Temple Bells', description: 'Peaceful temple chimes', icon: Sun, color: 'bg-yellow-700', category: 'ambient' },
    { id: 'om-chanting', name: 'Om Chanting', description: 'Meditative om sounds', icon: Sun, color: 'bg-purple-400', category: 'ambient' },

    // Urban Nature
    { id: 'park-ambience', name: 'Park Ambience', description: 'City park sounds', icon: TreePine, color: 'bg-green-400', category: 'nature' },
    { id: 'fountain', name: 'Fountain', description: 'Water fountain sounds', icon: Waves, color: 'bg-blue-300', category: 'ambient' },

    // White Noise Variants
    { id: 'white-noise', name: 'White Noise', description: 'Pure white noise', icon: Volume2, color: 'bg-gray-500', category: 'white-noise' },
    { id: 'pink-noise', name: 'Pink Noise', description: 'Balanced pink noise', icon: Volume2, color: 'bg-pink-500', category: 'white-noise' },
    { id: 'brown-noise', name: 'Brown Noise', description: 'Deep brown noise', icon: Volume2, color: 'bg-amber-700', category: 'white-noise' },

    // Musical Ambient
    { id: 'piano-rain', name: 'Piano & Rain', description: 'Soft piano with rain', icon: Music, color: 'bg-indigo-500', category: 'ambient' },
    { id: 'flute-wind', name: 'Flute & Wind', description: 'Flute melodies with breeze', icon: Music, color: 'bg-blue-400', category: 'ambient' },
    { id: 'guitar-fire', name: 'Guitar & Fire', description: 'Acoustic guitar by fireplace', icon: Music, color: 'bg-orange-400', category: 'ambient' }
  ];

  const categories = {
    nature: { name: 'Nature', description: 'Natural environmental sounds' },
    ambient: { name: 'Ambient', description: 'Atmospheric and musical sounds' },
    'white-noise': { name: 'White Noise', description: 'Consistent background sounds' }
  };

  // Initialize volumes for all sounds
  useEffect(() => {
    const initialVolumes: Record<string, number> = {};
    sounds.forEach(sound => {
      initialVolumes[sound.id] = 50;
    });
    setVolumes(initialVolumes);
    console.log('Initialized volumes for', sounds.length, 'sounds');
  }, []);

  // Create synthetic audio using Web Audio API
  const createSyntheticAudio = (soundId: string) => {
    const audioContext = new (window.AudioContext || (window as any).webkitAudioContext)();
    let oscillator: OscillatorNode | null = null;
    let gainNode: GainNode | null = null;
    let noiseBuffer: AudioBuffer | null = null;

    const createNoise = () => {
      const bufferSize = audioContext.sampleRate * 2;
      const buffer = audioContext.createBuffer(1, bufferSize, audioContext.sampleRate);
      const output = buffer.getChannelData(0);

      for (let i = 0; i < bufferSize; i++) {
        output[i] = Math.random() * 2 - 1;
      }
      return buffer;
    };

    const soundGenerators = {
      'light-rain': () => {
        // Light rain - soft pink noise with gentle filtering
        noiseBuffer = createNoise();
        const source = audioContext.createBufferSource();
        source.buffer = noiseBuffer;
        source.loop = true;

        const filter = audioContext.createBiquadFilter();
        filter.type = 'lowpass';
        filter.frequency.value = 800;
        filter.Q.value = 0.5;

        gainNode = audioContext.createGain();
        gainNode.gain.value = 0.15;

        source.connect(filter);
        filter.connect(gainNode);
        gainNode.connect(audioContext.destination);

        return { source, gainNode };
      },
      'heavy-rain': () => {
        // Heavy rain - more intense noise with lower frequency
        noiseBuffer = createNoise();
        const source = audioContext.createBufferSource();
        source.buffer = noiseBuffer;
        source.loop = true;

        const filter = audioContext.createBiquadFilter();
        filter.type = 'lowpass';
        filter.frequency.value = 1200;
        filter.Q.value = 1.0;

        gainNode = audioContext.createGain();
        gainNode.gain.value = 0.35;

        source.connect(filter);
        filter.connect(gainNode);
        gainNode.connect(audioContext.destination);

        return { source, gainNode };
      },
      'ocean-waves': () => {
        // Ocean waves - low frequency oscillation with noise
        const waveOsc = audioContext.createOscillator();
        waveOsc.type = 'sine';
        waveOsc.frequency.value = 0.3;

        const lfo = audioContext.createOscillator();
        lfo.type = 'sine';
        lfo.frequency.value = 0.1;

        const lfoGain = audioContext.createGain();
        lfoGain.gain.value = 0.2;

        // Add some noise for texture
        noiseBuffer = createNoise();
        const noiseSource = audioContext.createBufferSource();
        noiseSource.buffer = noiseBuffer;
        noiseSource.loop = true;

        const noiseFilter = audioContext.createBiquadFilter();
        noiseFilter.type = 'lowpass';
        noiseFilter.frequency.value = 400;

        const noiseGain = audioContext.createGain();
        noiseGain.gain.value = 0.1;

        gainNode = audioContext.createGain();
        gainNode.gain.value = 0.25;

        lfo.connect(lfoGain);
        lfoGain.connect(waveOsc.frequency);

        waveOsc.connect(gainNode);
        noiseSource.connect(noiseFilter);
        noiseFilter.connect(noiseGain);
        noiseGain.connect(gainNode);
        gainNode.connect(audioContext.destination);

        lfo.start();
        noiseSource.start();
        return { source: waveOsc, gainNode };
      },
      'gentle-wind': () => {
        // Gentle wind - filtered white noise with modulation
        noiseBuffer = createNoise();
        const source = audioContext.createBufferSource();
        source.buffer = noiseBuffer;
        source.loop = true;

        const filter = audioContext.createBiquadFilter();
        filter.type = 'highpass';
        filter.frequency.value = 300;

        const lfo = audioContext.createOscillator();
        lfo.type = 'sine';
        lfo.frequency.value = 0.2;

        const lfoGain = audioContext.createGain();
        lfoGain.gain.value = 100;

        gainNode = audioContext.createGain();
        gainNode.gain.value = 0.12;

        lfo.connect(lfoGain);
        lfoGain.connect(filter.frequency);

        source.connect(filter);
        filter.connect(gainNode);
        gainNode.connect(audioContext.destination);

        lfo.start();
        return { source, gainNode };
      },
      'forest-ambience': () => {
        // Forest - mix of filtered noise and subtle tones
        noiseBuffer = createNoise();
        const source = audioContext.createBufferSource();
        source.buffer = noiseBuffer;
        source.loop = true;

        const filter = audioContext.createBiquadFilter();
        filter.type = 'bandpass';
        filter.frequency.value = 600;
        filter.Q.value = 2.0;

        // Add subtle bird-like tones
        const birdOsc = audioContext.createOscillator();
        birdOsc.type = 'sine';
        birdOsc.frequency.value = 800;

        const birdGain = audioContext.createGain();
        birdGain.gain.value = 0.05;

        gainNode = audioContext.createGain();
        gainNode.gain.value = 0.18;

        source.connect(filter);
        filter.connect(gainNode);
        birdOsc.connect(birdGain);
        birdGain.connect(gainNode);
        gainNode.connect(audioContext.destination);

        return { source, gainNode };
      },
      'campfire': () => {
        // Campfire - crackling noise with random pops
        noiseBuffer = createNoise();
        const source = audioContext.createBufferSource();
        source.buffer = noiseBuffer;
        source.loop = true;

        const filter = audioContext.createBiquadFilter();
        filter.type = 'highpass';
        filter.frequency.value = 100;

        const filter2 = audioContext.createBiquadFilter();
        filter2.type = 'lowpass';
        filter2.frequency.value = 2000;

        gainNode = audioContext.createGain();
        gainNode.gain.value = 0.2;

        source.connect(filter);
        filter.connect(filter2);
        filter2.connect(gainNode);
        gainNode.connect(audioContext.destination);

        return { source, gainNode };
      },
      'thunderstorm': () => {
        // Thunderstorm - heavy rain with low rumble
        noiseBuffer = createNoise();
        const source = audioContext.createBufferSource();
        source.buffer = noiseBuffer;
        source.loop = true;

        const rainFilter = audioContext.createBiquadFilter();
        rainFilter.type = 'lowpass';
        rainFilter.frequency.value = 1000;

        // Add thunder rumble
        const thunderOsc = audioContext.createOscillator();
        thunderOsc.type = 'sawtooth';
        thunderOsc.frequency.value = 60;

        const thunderGain = audioContext.createGain();
        thunderGain.gain.value = 0.1;

        gainNode = audioContext.createGain();
        gainNode.gain.value = 0.3;

        source.connect(rainFilter);
        rainFilter.connect(gainNode);
        thunderOsc.connect(thunderGain);
        thunderGain.connect(gainNode);
        gainNode.connect(audioContext.destination);

        return { source, gainNode };
      },
      default: () => {
        // Default ambient tone with variation
        oscillator = audioContext.createOscillator();
        oscillator.type = 'sine';

        // Create different frequencies based on sound ID
        const frequencies = {
          'morning-birds': 1200,
          'tropical-birds': 800,
          'piano': 440,
          'meditation': 528,
          'night-sounds': 200
        };

        oscillator.frequency.value = frequencies[soundId as keyof typeof frequencies] || (220 + Math.random() * 300);

        gainNode = audioContext.createGain();
        gainNode.gain.value = 0.08;

        oscillator.connect(gainNode);
        gainNode.connect(audioContext.destination);

        return { source: oscillator, gainNode };
      }
    };

    return soundGenerators[soundId as keyof typeof soundGenerators] || soundGenerators.default;
  };

  // Initialize audio contexts
  useEffect(() => {
    sounds.forEach(sound => {
      if (!audioRefs.current[sound.id]) {
        if (sound.audioUrl) {
          // Use real MP3 file - construct proper path for public folder
          const audioPath = `/sounds/${sound.audioUrl}.mp3`;
          const audio = new Audio(audioPath);
          audio.loop = true;
          audio.volume = 0.5;
          audio.preload = 'metadata';

          // Handle audio loading errors gracefully
          audio.addEventListener('error', (e) => {
            console.warn(`Failed to load audio for ${sound.name} at ${audioPath}:`, e);
          });

          // Add load event listener for debugging
          audio.addEventListener('loadeddata', () => {
            console.log(`Successfully loaded audio for ${sound.name}`);
          });

          audioRefs.current[sound.id] = audio;
        } else {
          // Create synthetic audio using Web Audio API
          const mockAudio = {
            play: async () => {
              try {
                const generator = createSyntheticAudio(sound.id);
                const { source, gainNode } = generator();

                // Store references for later control
                (mockAudio as any)._source = source;
                (mockAudio as any)._gainNode = gainNode;

                source.start();
                return Promise.resolve();
              } catch (error) {
                console.warn(`Failed to start audio for ${sound.name}:`, error);
                return Promise.reject(error);
              }
            },
            pause: () => {
              if ((mockAudio as any)._source) {
                (mockAudio as any)._source.stop();
                (mockAudio as any)._source = null;
              }
            },
            set volume(value: number) {
              if ((mockAudio as any)._gainNode) {
                (mockAudio as any)._gainNode.gain.value = value * 0.3; // Scale down for comfort
              }
            },
            get volume() {
              return (mockAudio as any)._gainNode ? (mockAudio as any)._gainNode.gain.value / 0.3 : 0.5;
            },
            set muted(value: boolean) {
              if ((mockAudio as any)._gainNode) {
                (mockAudio as any)._gainNode.gain.value = value ? 0 : 0.3;
              }
            },
            currentTime: 0,
            loop: true
          };

          audioRefs.current[sound.id] = mockAudio as any;
        }
      }
    });
  }, []);

  const toggleSound = async (soundId: string) => {
    console.log(`Toggling sound: ${soundId}`);
    const newPlayingSounds = new Set(playingSounds);
    const audio = audioRefs.current[soundId];
    const sound = sounds.find(s => s.id === soundId);

    if (!audio) {
      console.error(`No audio found for sound: ${soundId}`);
      return;
    }

    if (playingSounds.has(soundId)) {
      console.log(`Stopping sound: ${soundId}`);
      newPlayingSounds.delete(soundId);
      if (audio) {
        audio.pause();
        audio.currentTime = 0;
      }
    } else {
      console.log(`Starting sound: ${soundId}`);
      newPlayingSounds.add(soundId);
      if (audio) {
        try {
          // Set volume based on current settings
          const currentVolume = volumes[soundId] || 50;
          audio.volume = (currentVolume / 100) * (masterVolume[0] / 100);
          audio.muted = isMuted;

          console.log(`Playing audio for ${soundId} with volume ${audio.volume}`);
          await audio.play();
          console.log(`Successfully started playing ${soundId}`);
        } catch (error) {
          console.error(`Failed to play audio for ${soundId}:`, error);
          // Remove from playing sounds if playback failed
          newPlayingSounds.delete(soundId);
        }
      }
    }

    setPlayingSounds(newPlayingSounds);
  };

  const updateVolume = (soundId: string, volume: number) => {
    setVolumes(prev => ({
      ...prev,
      [soundId]: volume
    }));

    const audio = audioRefs.current[soundId];
    if (audio) {
      audio.volume = (volume / 100) * (masterVolume[0] / 100);
    }
  };

  const updateMasterVolume = (volume: number[]) => {
    setMasterVolume(volume);

    // Update all playing sounds
    Object.keys(audioRefs.current).forEach(soundId => {
      const audio = audioRefs.current[soundId];
      if (audio) {
        audio.volume = (volumes[soundId] / 100) * (volume[0] / 100);
      }
    });
  };

  const toggleMute = () => {
    setIsMuted(!isMuted);

    Object.keys(audioRefs.current).forEach(soundId => {
      const audio = audioRefs.current[soundId];
      if (audio) {
        audio.muted = !isMuted;
      }
    });
  };

  const stopAllSounds = () => {
    setPlayingSounds(new Set());
    Object.values(audioRefs.current).forEach(audio => {
      audio.pause();
      audio.currentTime = 0;
    });
  };

  const toggleFavorite = (soundId: string) => {
    const newFavorites = new Set(favoriteSounds);
    if (favoriteSounds.has(soundId)) {
      newFavorites.delete(soundId);
    } else {
      newFavorites.add(soundId);
    }
    setFavoriteSounds(newFavorites);
  };

  const renderSoundItem = (sound: Sound) => {
    const Icon = sound.icon;
    const isPlaying = playingSounds.has(sound.id);
    const volume = volumes[sound.id] || 50;

    return (
      <div key={sound.id} className="group hover:bg-muted/50 transition-all duration-200 rounded-lg p-3 border border-transparent hover:border-border">
        <div className="flex items-center justify-between">
          {/* Left side - Sound info */}
          <div className="flex items-center space-x-3 flex-1">
            <div className={`p-2 rounded-md ${sound.color} opacity-80`}>
              <Icon className="h-4 w-4 text-white" />
            </div>
            <div className="flex-1 min-w-0">
              <h3 className="font-medium text-sm truncate">{sound.name}</h3>
              <p className="text-xs text-muted-foreground truncate">{sound.description}</p>
            </div>
          </div>

          {/* Right side - Controls */}
          <div className="flex items-center space-x-2">
            {/* Volume slider for playing sounds */}
            {isPlaying && (
              <div className="flex items-center space-x-2 w-24">
                <Slider
                  value={[volume]}
                  onValueChange={(value) => updateVolume(sound.id, value[0])}
                  max={100}
                  step={1}
                  className="w-full"
                />
                <span className="text-xs text-muted-foreground w-8">{volume}%</span>
              </div>
            )}

            {/* Play/Pause button */}
            <Button
              size="sm"
              variant={isPlaying ? "default" : "ghost"}
              onClick={() => toggleSound(sound.id)}
              className={`w-8 h-8 p-0 ${isPlaying ? "bg-green-500 hover:bg-green-600" : "hover:bg-muted"}`}
            >
              {isPlaying ? (
                <Pause className="h-3 w-3" />
              ) : (
                <Play className="h-3 w-3" />
              )}
            </Button>

            {/* Heart/Favorite button */}
            <Button
              size="sm"
              variant="ghost"
              onClick={() => toggleFavorite(sound.id)}
              className={`w-8 h-8 p-0 ${favoriteSounds.has(sound.id) ? "text-red-500 hover:text-red-600" : "text-gray-400 hover:text-red-400"}`}
            >
              <Heart className={`h-3 w-3 ${favoriteSounds.has(sound.id) ? "fill-current" : ""}`} />
            </Button>
          </div>
        </div>
      </div>
    );
  };

  return (
    <div className="min-h-screen bg-gradient-calm p-4 bg-gradient-to-br from-purple-50 via-white to-blue-50">
      <div className="container mx-auto max-w-full px-6">
        <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
          {/* Sound List - Takes up 2/3 of the width */}
          <div className="lg:col-span-2">
            <Card className="border-0 shadow-gentle">
              <CardHeader>
                <div className="flex items-center justify-between">
                  <div>
                    <CardTitle className="flex items-center space-x-2">
                      <Volume2 className="h-5 w-5" />
                      <span>Nature Sounds Library</span>
                    </CardTitle>
                    <CardDescription>
                      Choose  different nature sounds and ambient tracks
                    </CardDescription>
                  </div>
                  <Button
                    variant="outline"
                    onClick={() => onNavigate?.('calming')}
                    className="flex items-center space-x-2 bg-gradient-to-r from-blue-500 to-purple-500 text-white border-0 hover:from-blue-600 hover:to-purple-600"
                  >
                    <Wind className="h-4 w-4" />
                    <span>Try Breathing Exercises</span>
                  </Button>
                </div>
              </CardHeader>
              <CardContent className="p-0">
                <div className="max-h-[600px] overflow-y-auto">
                  <div className="space-y-1 p-4">
                    {sounds.map(renderSoundItem)}
                  </div>
                </div>
              </CardContent>
            </Card>
          </div>

          {/* Favorites Playlist - Takes up 1/3 of the width */}
          <div className="lg:col-span-1">
            <Card className="border-0 shadow-gentle">
              <CardHeader>
                <CardTitle className="flex items-center space-x-2">
                  <Heart className="h-5 w-5 text-red-500" />
                  <span>My Favorites</span>
                </CardTitle>
                <CardDescription>
                  Your hearted sounds playlist
                </CardDescription>
              </CardHeader>
              <CardContent className="p-0">
                <div className="max-h-[600px] overflow-y-auto [&::-webkit-scrollbar]:hidden [-ms-overflow-style:none] [scrollbar-width:none]">
                  <div className="space-y-1 p-4">
                    {favoriteSounds.size === 0 ? (
                      <div className="text-center py-8 text-muted-foreground">
                        <Heart className="h-12 w-12 mx-auto mb-4 opacity-50" />
                        <p className="text-sm">No favorite sounds yet</p>
                        <p className="text-xs">Heart sounds to add them here</p>
                      </div>
                    ) : (
                      Array.from(favoriteSounds).map(soundId => {
                        const sound = sounds.find(s => s.id === soundId);
                        return sound ? renderSoundItem(sound) : null;
                      })
                    )}
                  </div>
                </div>
              </CardContent>
            </Card>
          </div>
        </div>
      </div>
    </div>
  );
};

export default SoothingSounds;