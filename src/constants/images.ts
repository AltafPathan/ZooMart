export const CATEGORY_DUMMY_IMAGES: Record<string, any> = {
  Goats: require('../assets/images/goat.png'),
  Sheep: require('../assets/images/sheep.png'),
  Cows: require('../assets/images/cow.png'),
  Buffalo: require('../assets/images/buffalo.png'),
  Camel: require('../assets/images/camel.png'),
};

/**
 * Resolves the image source for a livestock listing.
 * If the image is a mock URL (contains unsplash) or is invalid/empty, it returns the local high-quality dummy category asset.
 * Otherwise, it returns the dynamic network URI.
 * 
 * @param uri Image URL
 * @param category Livestock category
 */
export const getImageSource = (uri?: string, category?: string) => {
  const normalizedCategory = category || 'Goats';
  const dummy = CATEGORY_DUMMY_IMAGES[normalizedCategory] || CATEGORY_DUMMY_IMAGES.Goats;

  if (!uri || typeof uri !== 'string' || uri.includes('unsplash.com') || !uri.startsWith('http')) {
    return dummy;
  }

  return { uri };
};
