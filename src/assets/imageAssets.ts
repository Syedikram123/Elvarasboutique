import emeraldDress from './images/elvara_dress_emerald_1793725998351.jpg';
import ethnicSaree from './images/elvara_ethnic_saree_1793725999167.jpg';
import velvetLehenga from './images/elvara_velvet_lehenga_1793725999858.jpg';
import pearlJewelry from './images/elvara_pearl_jewelry_1793725999199.jpg';
import boutiqueHero from './images/elvara_hero_boutique_1793725997776.jpg';

export const IMAGE_ASSETS = {
  emeraldDress,
  ethnicSaree,
  velvetLehenga,
  pearlJewelry,
  boutiqueHero,
} as const;

const legacyAssetMap: Record<string, string> = {
  '/src/assets/images/elvara_dress_emerald_1793725998351.jpg': emeraldDress,
  '/src/assets/images/elvara_ethnic_saree_1793725999167.jpg': ethnicSaree,
  '/src/assets/images/elvara_velvet_lehenga_1793725999858.jpg': velvetLehenga,
  '/src/assets/images/elvara_pearl_jewelry_1793725999199.jpg': pearlJewelry,
  '/src/assets/images/elvara_hero_boutique_1793725997776.jpg': boutiqueHero,
};

const distinctProductPhotoMap: Record<string, string> = {
  'aurelia emerald zari maxi gown': 'https://images.unsplash.com/photo-1595777457583-95e059d581b8?auto=format&fit=crop&w=900&q=85',
  'varanasi dusty rose brocade saree': 'https://images.unsplash.com/photo-1610030469983-98e550d6193c?auto=format&fit=crop&w=900&q=85',
  'noor midnight velvet lehenga set': 'https://images.unsplash.com/photo-1581044777550-4cfa60707c03?auto=format&fit=crop&w=900&q=85',
  'baroque pearl & 18k gold drop pendant': 'https://images.unsplash.com/photo-1599643478518-a784e5dc4c8f?auto=format&fit=crop&w=900&q=85',
  'chandramukhi organza fluted midi dress': 'https://images.unsplash.com/photo-1566174053879-31528523f8ae?auto=format&fit=crop&w=900&q=85',
  'kashmir tilla embroidered pashmina kurta': 'https://images.unsplash.com/photo-1583391733981-2d2d2e0e8b6f?auto=format&fit=crop&w=900&q=85',
  'gulabi raw silk festive sharara suit': 'https://images.unsplash.com/photo-1594633312681-425c7b97ccd1?auto=format&fit=crop&w=900&q=85',
  'kundan & green tourmaline meenakari jhumkas': 'https://images.unsplash.com/photo-153563330?auto=format&fit=crop&w=900&q=85',
  'saffron sunset draped silk gown': 'https://images.unsplash.com/photo-1572804013309-59a88b7e92f1?auto=format&fit=crop&w=900&q=85',
  'indigo zari tie-dye anarkali': 'https://images.unsplash.com/photo-1581044777550-4cfa60707c03?auto=format&fit=crop&w=900&q=85',
  'celeste ivory feather-trim midi': 'https://images.unsplash.com/photo-1568252549825-7b3a6d4c7?auto=format&fit=crop&w=900&q=85',
  'meher ruby phulkari dupatta set': 'https://images.unsplash.com/photo-1617627143750-d86bc21e42bb?auto=format&fit=crop&w=900&q=85',
  'jodhpur ivory mirror-work sharara': 'https://images.unsplash.com/photo-1598551474204-9e6b7b2b7ec9?auto=format&fit=crop&w=900&q=85',
  'kamala lotus pink tissue saree': 'https://images.unsplash.com/photo-1583391733975-5a2c6d2c0b7d?auto=format&fit=crop&w=900&q=85',
  'rani eucalyptus embroidered lehenga': 'https://images.unsplash.com/photo-1515886657613-9f3515b0c78f?auto=format&fit=crop&w=900&q=85',
  'zoya champagne sequined lehenga': 'https://images.unsplash.com/photo-1529139574466-a303027c1d8b?auto=format&fit=crop&w=900&q=85',
  'hazarat plum velvet garara set': 'https://images.unsplash.com/photo-1551488831-00ddcb6c6bd3?auto=format&fit=crop&w=900&q=85',
  'mira sapphire chandbali earrings': 'https://images.unsplash.com/photo-1515562141207-7a88fb7ce338?auto=format&fit=crop&w=900&q=85',
  'aaradhya polki statement collar': 'https://images.unsplash.com/photo-1605100804763-247f67b3557e?auto=format&fit=crop&w=900&q=85',
  'tara rose quartz bracelet stack': 'https://images.unsplash.com/photo-1611652022419-a9419f74343d?auto=format&fit=crop&w=900&q=85',
};

export const resolveProductImage = (
  image?: string | null,
  name = '',
  category = ''
): string => {
  const normalizedName = name.trim().toLowerCase();

  if (distinctProductPhotoMap[normalizedName]) {
    return distinctProductPhotoMap[normalizedName];
  }

  if (normalizedName.includes('jhumka') || normalizedName.includes('earring') ||
      normalizedName.includes('pendant') || normalizedName.includes('necklace') ||
      normalizedName.includes('collar') || normalizedName.includes('bracelet') ||
      category === 'Fine Jewelry & Accessories') {
    return pearlJewelry;
  }

  if (normalizedName.includes('lehenga') || normalizedName.includes('garara') ||
      normalizedName.includes('velvet') || category === 'Lehengas & Sets') {
    return velvetLehenga;
  }

  if (normalizedName.includes('saree') || normalizedName.includes('kurta') ||
      normalizedName.includes('pashmina') || normalizedName.includes('phulkari') ||
      normalizedName.includes('tissue') || normalizedName.includes('dupatt') ||
      normalizedName.includes('sharara') || category === 'Ethnic Wear') {
    return ethnicSaree;
  }

  if (normalizedName.includes('gown') || normalizedName.includes('dress') ||
      normalizedName.includes('anarkali') || normalizedName.includes('midi') ||
      category === 'Dresses') {
    if (normalizedName.includes('emerald') || normalizedName.includes('zari') ||
        normalizedName.includes('sunset') || normalizedName.includes('saffron')) {
      return emeraldDress;
    }
    return boutiqueHero;
  }

  if (!image) return emeraldDress;
  if (legacyAssetMap[image]) return legacyAssetMap[image];
  if (image.includes('/src/assets/images/elvara_dress_emerald')) return emeraldDress;
  if (image.includes('/src/assets/images/elvara_ethnic_saree')) return ethnicSaree;
  if (image.includes('/src/assets/images/elvara_velvet_lehenga')) return velvetLehenga;
  if (image.includes('/src/assets/images/elvara_pearl_jewelry')) return pearlJewelry;
  if (image.includes('/src/assets/images/elvara_hero_boutique')) return boutiqueHero;
  return image;
};
