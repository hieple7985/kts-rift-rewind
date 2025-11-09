/**
 * Champion Icon Utilities
 * Uses Riot Data Dragon CDN for champion images
 */

// Data Dragon version (update periodically or fetch dynamically)
const DDRAGON_VERSION = '14.23.1'; // Current patch
const BASE_URL = `https://ddragon.leagueoflegends.com/cdn/${DDRAGON_VERSION}/img/champion`;

// Community Dragon (backup/alternative with more assets)
const CDRAGON_BASE = 'https://raw.communitydragon.org/latest/plugins/rcp-be-lol-game-data/global/default/v1';

/**
 * Get champion square icon (120x120)
 * Example: https://ddragon.leagueoflegends.com/cdn/14.23.1/img/champion/Ahri.png
 */
export const getChampionIcon = (championName: string): string => {
  if (!championName) return '';
  
  // Normalize champion name (Data Dragon uses specific naming)
  const normalized = normalizeChampionName(championName);
  return `${BASE_URL}/${normalized}.png`;
};

/**
 * Get champion loading screen (splashes)
 * Example: https://ddragon.leagueoflegends.com/cdn/img/champion/loading/Ahri_0.jpg
 */
export const getChampionSplash = (championName: string, skinNum: number = 0): string => {
  if (!championName) return '';
  
  const normalized = normalizeChampionName(championName);
  return `https://ddragon.leagueoflegends.com/cdn/img/champion/loading/${normalized}_${skinNum}.jpg`;
};

/**
 * Get champion centered splash art
 * Example: https://ddragon.leagueoflegends.com/cdn/img/champion/splash/Ahri_0.jpg
 */
export const getChampionSplashArt = (championName: string, skinNum: number = 0): string => {
  if (!championName) return '';
  
  const normalized = normalizeChampionName(championName);
  return `https://ddragon.leagueoflegends.com/cdn/img/champion/splash/${normalized}_${skinNum}.jpg`;
};

/**
 * Get champion tile (small square for grids)
 * Uses Community Dragon for better tiles
 */
export const getChampionTile = (championId: number): string => {
  if (!championId) return '';
  return `${CDRAGON_BASE}/champion-tiles/${championId}/${championId}000.jpg`;
};

/**
 * Normalize champion names for Data Dragon
 * Handles special cases and formatting
 */
const normalizeChampionName = (name: string): string => {
  // Remove spaces and special characters
  let normalized = name.replace(/['\s]/g, '');
  
  // Special cases for Data Dragon naming
  const specialCases: Record<string, string> = {
    'Wukong': 'MonkeyKing',
    'RenataGlasc': 'Renata',
    'Nunu&Willump': 'Nunu',
    'KaiSa': 'Kaisa',
    'KhaZix': 'Khazix',
    'ChoGath': 'Chogath',
    'VelKoz': 'Velkoz',
    'BelVeth': 'Belveth',
    'RekSai': 'Reksai',
    'LeBlanc': 'Leblanc'
  };
  
  // Check special cases
  if (specialCases[normalized]) {
    return specialCases[normalized];
  }
  
  // Check if already mapped
  const lowerCase = normalized.toLowerCase();
  for (const [key, value] of Object.entries(specialCases)) {
    if (key.toLowerCase() === lowerCase) {
      return value;
    }
  }
  
  return normalized;
};

/**
 * Fallback image for when champion icon fails to load
 */
export const FALLBACK_CHAMPION_ICON = 'data:image/svg+xml,%3Csvg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 100 100"%3E%3Crect fill="%23667eea" width="100" height="100"/%3E%3Ctext x="50" y="50" text-anchor="middle" dy=".3em" font-size="40" fill="white"%3E🎮%3C/text%3E%3C/svg%3E';

/**
 * Get profile icon URL
 * Example: https://ddragon.leagueoflegends.com/cdn/14.23.1/img/profileicon/4568.png
 */
export const getProfileIcon = (iconId: number): string => {
  if (!iconId) return FALLBACK_CHAMPION_ICON;
  return `https://ddragon.leagueoflegends.com/cdn/${DDRAGON_VERSION}/img/profileicon/${iconId}.png`;
};

/**
 * Preload champion icon to avoid flash
 */
export const preloadImage = (url: string): Promise<void> => {
  return new Promise((resolve, reject) => {
    const img = new Image();
    img.onload = () => resolve();
    img.onerror = reject;
    img.src = url;
  });
};

/**
 * Get item icon URL
 * Example: https://ddragon.leagueoflegends.com/cdn/14.23.1/img/item/1001.png
 */
export const getItemIcon = (itemId: number): string => {
  if (!itemId) return '';
  return `https://ddragon.leagueoflegends.com/cdn/${DDRAGON_VERSION}/img/item/${itemId}.png`;
};

/**
 * Get spell icon URL
 * Example: https://ddragon.leagueoflegends.com/cdn/14.23.1/img/spell/SummonerFlash.png
 */
export const getSpellIcon = (spellName: string): string => {
  if (!spellName) return '';
  return `https://ddragon.leagueoflegends.com/cdn/${DDRAGON_VERSION}/img/spell/${spellName}.png`;
};

/**
 * Get ranked emblem icon URL
 * Uses Community Dragon CDN for ranked emblems
 * @param tier - 'IRON', 'BRONZE', 'SILVER', 'GOLD', 'PLATINUM', 'EMERALD', 'DIAMOND', 'MASTER', 'GRANDMASTER', 'CHALLENGER'
 */
export const getRankedEmblem = (tier: string): string => {
  if (!tier) return '';

  const tierLower = tier.toLowerCase();
  const baseUrl = 'https://raw.communitydragon.org/latest/plugins/rcp-fe-lol-static-assets/global/default/images/ranked-emblem';

  // Valid tiers
  const validTiers = ['iron', 'bronze', 'silver', 'gold', 'platinum', 'emerald', 'diamond', 'master', 'grandmaster', 'challenger'];

  if (validTiers.includes(tierLower)) {
    return `${baseUrl}/emblem-${tierLower}.png`;
  }

  return '';
};
