/**
 * Champion Preloading Utilities
 * Fetches and caches all champion data for faster loading
 */

import { getChampionIcon, preloadImage } from './championIcons';

const DDRAGON_VERSION = '14.23.1';
const CHAMPION_DATA_URL = `https://ddragon.leagueoflegends.com/cdn/${DDRAGON_VERSION}/data/en_US/champion.json`;

interface ChampionData {
  data: {
    [key: string]: {
      id: string;
      key: string;
      name: string;
      title: string;
      image: {
        full: string;
      };
    };
  };
}

// Cache for champion list
let championListCache: string[] | null = null;

/**
 * Fetch list of all champion names
 * Results are cached after first fetch
 */
export const fetchAllChampions = async (): Promise<string[]> => {
  if (championListCache) {
    return championListCache;
  }

  try {
    const response = await fetch(CHAMPION_DATA_URL);
    if (!response.ok) {
      throw new Error(`Failed to fetch champions: ${response.status}`);
    }

    const data: ChampionData = await response.json();
    championListCache = Object.keys(data.data);
    
    console.log(`✅ Loaded ${championListCache.length} champions from Data Dragon`);
    return championListCache;
  } catch (error) {
    console.error('❌ Failed to fetch champion list:', error);
    return [];
  }
};

/**
 * Preload all champion icons in batches
 * @param batchSize - Number of icons to load at once (default: 20)
 * @param onProgress - Optional callback for progress updates
 */
export const preloadAllChampionIcons = async (
  batchSize: number = 20,
  onProgress?: (loaded: number, total: number) => void
): Promise<void> => {
  try {
    const champions = await fetchAllChampions();
    if (champions.length === 0) {
      console.warn('⚠️ No champions to preload');
      return;
    }

    console.log(`🎮 Preloading ${champions.length} champion icons...`);
    
    let loaded = 0;
    
    // Load in batches to avoid overwhelming the browser
    for (let i = 0; i < champions.length; i += batchSize) {
      const batch = champions.slice(i, i + batchSize);
      const promises = batch.map(champ => 
        preloadImage(getChampionIcon(champ))
          .catch(() => {
            // Silently ignore failed preloads (will use fallback)
            console.warn(`⚠️ Failed to preload: ${champ}`);
          })
      );
      
      await Promise.allSettled(promises);
      loaded += batch.length;
      
      if (onProgress) {
        onProgress(loaded, champions.length);
      }
    }

    console.log(`✅ Preloaded ${loaded}/${champions.length} champion icons`);
  } catch (error) {
    console.error('❌ Failed to preload champion icons:', error);
  }
};

/**
 * Preload specific champions only (for faster initial load)
 * @param championNames - Array of champion names to preload
 */
export const preloadChampions = async (championNames: string[]): Promise<void> => {
  try {
    const promises = championNames.map(champ => 
      preloadImage(getChampionIcon(champ))
        .catch(() => console.warn(`⚠️ Failed to preload: ${champ}`))
    );
    
    await Promise.allSettled(promises);
    console.log(`✅ Preloaded ${championNames.length} specific champions`);
  } catch (error) {
    console.error('❌ Failed to preload specific champions:', error);
  }
};

/**
 * Get champion suggestions (most popular champions to preload first)
 */
export const getPopularChampions = (): string[] => {
  return [
    'Yasuo',
    'LeeSin',
    'Lux',
    'Thresh',
    'Ezreal',
    'Jinx',
    'Zed',
    'Ahri',
    'Katarina',
    'Vayne',
    'Jhin',
    'Riven',
    'Darius',
    'Kai\'Sa',
    'Draven'
  ];
};

/**
 * Smart preloading strategy:
 * 1. Load popular champions first (instant)
 * 2. Load rest in background
 */
export const smartPreload = async (
  onProgress?: (loaded: number, total: number) => void
): Promise<void> => {
  // Phase 1: Load popular champions first (fast)
  const popular = getPopularChampions();
  await preloadChampions(popular);
  
  if (onProgress) {
    onProgress(popular.length, 169); // Approximate total
  }

  // Phase 2: Load remaining champions in background
  const allChampions = await fetchAllChampions();
  const remaining = allChampions.filter(c => !popular.includes(c));
  
  // Load remaining in smaller batches (don't block UI)
  for (let i = 0; i < remaining.length; i += 10) {
    const batch = remaining.slice(i, i + 10);
    await preloadChampions(batch);
    
    if (onProgress) {
      onProgress(popular.length + i + batch.length, allChampions.length);
    }
    
    // Small delay to not block UI
    await new Promise(resolve => setTimeout(resolve, 100));
  }

  console.log('✅ All champions preloaded!');
};
