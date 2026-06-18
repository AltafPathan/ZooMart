import { createSlice, PayloadAction } from '@reduxjs/toolkit';

export interface Product {
  id: string;
  title: string; // Animal Name
  breed: string;
  weight: number; // in kg
  price: number;
  category: string; // 'Goats' | 'Sheep' | 'Cows' | 'Buffalo' | 'Camel'
  image: string;
  sellerId: string;
  sellerName: string;
  sellerPhone: string;
  sellerLocation: string;
  description: string;
  isFeatured?: boolean;
  distance?: number; // in km
  age: string;
  color: string;
  images?: string[];
  video?: string;
  createdAt: string;
}

interface ProductState {
  products: Product[];
  categories: string[];
  selectedCategory: string;
  preferredCategory: string | null;
  searchQuery: string;
  favorites: string[];
  isLoading: boolean;
  error: string | null;
}

// Animal Categories matching user requirement
const CATEGORIES = ['All', 'Goats', 'Sheep', 'Cows', 'Buffalo', 'Camel'];

// Premium Mock Data for ZooMart Livestock Marketplace
const MOCK_PRODUCTS: Product[] = [
  {
    id: '1',
    title: 'Healthy Boer Goat Buck',
    breed: 'Boer',
    weight: 78,
    price: 350,
    category: 'Goats',
    image: 'https://images.unsplash.com/photo-1524413840807-0c3cb6fa808d?auto=format&fit=crop&q=80&w=600',
    sellerId: 'user_1',
    sellerName: 'Green Valley Farms',
    sellerPhone: '+15550192831',
    sellerLocation: 'Austin, TX',
    isFeatured: true,
    distance: 4.2,
    age: '18 months',
    color: 'Brown & White',
    description: 'High-quality breeding Boer Goat buck. 18 months old, fully vaccinated, disease-free, and weighs around 78kg. Excellent for livestock farming expansion.',
    createdAt: new Date(Date.now() - 3600000 * 2).toISOString(), // 2 hours ago
  },
  {
    id: '2',
    title: 'Kamori Breeding Female Goat',
    breed: 'Kamori',
    weight: 45,
    price: 280,
    category: 'Goats',
    image: 'https://images.unsplash.com/photo-1533048347194-2b31a89c8941?auto=format&fit=crop&q=80&w=600',
    sellerId: 'user_2',
    sellerName: 'Sunset Agro Co.',
    sellerPhone: '+15550239485',
    sellerLocation: 'Austin, TX',
    isFeatured: false,
    distance: 6.5,
    age: '12 months',
    color: 'Brown',
    description: 'Beautiful Kamori breed female goat. 12 months old, healthy structure, and high milk yield potential.',
    createdAt: new Date(Date.now() - 3600000 * 5).toISOString(), // 5 hours ago
  },
  {
    id: '3',
    title: 'Merino Ram Premium',
    breed: 'Merino Wool Breed',
    weight: 85,
    price: 220,
    category: 'Sheep',
    image: 'https://images.unsplash.com/photo-1484557985045-edf25e08da73?auto=format&fit=crop&q=80&w=600',
    sellerId: 'user_1',
    sellerName: 'Green Valley Farms',
    sellerPhone: '+15550192831',
    sellerLocation: 'Austin, TX',
    isFeatured: true,
    distance: 8.1,
    age: '24 months',
    color: 'Cream White',
    description: 'Premium Merino Ram. Heavy wool production, active and healthy breeder. 24 months old, vaccinated.',
    createdAt: new Date(Date.now() - 3600000 * 1).toISOString(), // 1 hour ago
  },
  {
    id: '4',
    title: 'Dorper Cross Ewe',
    breed: 'Dorper Cross',
    weight: 62,
    price: 185,
    category: 'Sheep',
    image: 'https://images.unsplash.com/photo-1456534231849-7d5fcd82d77b?auto=format&fit=crop&q=80&w=600',
    sellerId: 'user_3',
    sellerName: 'Hill Country Sheep Co.',
    sellerPhone: '+15550148572',
    sellerLocation: 'San Antonio, TX',
    isFeatured: false,
    distance: 12.0,
    age: '14 months',
    color: 'Black & White',
    description: 'Dorper cross ewe, excellent meat quality breed. Low maintenance, highly adaptable to pasture grazing.',
    createdAt: new Date(Date.now() - 3600000 * 24).toISOString(), // 1 day ago
  },
  {
    id: '5',
    title: 'Holstein Dairy Cow',
    breed: 'Holstein Friesian',
    weight: 550,
    price: 1200,
    category: 'Cows',
    image: 'https://images.unsplash.com/photo-1570042225831-d98fa7577f1e?auto=format&fit=crop&q=80&w=600',
    sellerId: 'user_4',
    sellerName: 'Blue Ridge Dairy',
    sellerPhone: '+15550993848',
    sellerLocation: 'Madison, WI',
    isFeatured: true,
    distance: 25.4,
    age: '3 years',
    color: 'Black & White',
    description: 'Purebred Holstein dairy cow, 3 years old, currently in her second lactation. Confirmed pregnant by vet. Average daily milk yield is 28 liters.',
    createdAt: new Date(Date.now() - 3600000 * 3).toISOString(), // 3 hours ago
  },
  {
    id: '6',
    title: 'Jersey Heifer Milking',
    breed: 'Jersey Dairy',
    weight: 420,
    price: 950,
    category: 'Cows',
    image: 'https://images.unsplash.com/photo-1545464197-c81b22e1b12b?auto=format&fit=crop&q=80&w=600',
    sellerId: 'user_4',
    sellerName: 'Blue Ridge Dairy',
    sellerPhone: '+15550993848',
    sellerLocation: 'Austin, TX',
    isFeatured: false,
    distance: 3.1,
    age: '2 years',
    color: 'Fawn',
    description: 'Young Jersey heifer, starting first lactation. Rich butterfat content in milk. Gentle temperament, halter trained.',
    createdAt: new Date(Date.now() - 3600000 * 12).toISOString(), // 12 hours ago
  },
  {
    id: '7',
    title: 'Murrah Milking Buffalo',
    breed: 'Murrah Black Buffalo',
    weight: 620,
    price: 1450,
    category: 'Buffalo',
    image: 'https://images.unsplash.com/photo-1551884831-b590d509fa65?auto=format&fit=crop&q=80&w=600',
    sellerId: 'user_2',
    sellerName: 'Sunset Agro Co.',
    sellerPhone: '+15550239485',
    sellerLocation: 'Austin, TX',
    isFeatured: true,
    distance: 5.6,
    age: '4 years',
    color: 'Jet Black',
    description: 'Premium quality Murrah dairy buffalo. High butterfat yield, milk yield of 16 liters/day. Vaccinated and ready for transport.',
    createdAt: new Date(Date.now() - 3600000 * 8).toISOString(), // 8 hours ago
  },
  {
    id: '8',
    title: 'Nili Ravi Calf',
    breed: 'Nili Ravi',
    weight: 180,
    price: 600,
    category: 'Buffalo',
    image: 'https://images.unsplash.com/photo-1500382017468-9049fed747ef?auto=format&fit=crop&q=80&w=600',
    sellerId: 'user_2',
    sellerName: 'Sunset Agro Co.',
    sellerPhone: '+15550239485',
    sellerLocation: 'Lubbock, TX',
    isFeatured: false,
    distance: 45.2,
    age: '6 months',
    color: 'Black with White Markings',
    description: 'Healthy Nili Ravi breed buffalo calf. 6 months old, active, grass-fed, and dewormed.',
    createdAt: new Date(Date.now() - 3600000 * 30).toISOString(), // 30 hours ago
  },
  {
    id: '9',
    title: 'Marecha Breeding Camel',
    breed: 'Marecha (Desert Breed)',
    weight: 680,
    price: 2500,
    category: 'Camel',
    image: 'https://images.unsplash.com/photo-1553901753-215db344677a?auto=format&fit=crop&q=80&w=600',
    sellerId: 'user_5',
    sellerName: 'Desert Ridge Ranches',
    sellerPhone: '+15550184729',
    sellerLocation: 'Phoenix, AZ',
    isFeatured: true,
    distance: 65.0,
    age: '4 years',
    color: 'Light Brown',
    description: 'High-breed Marecha breeding camel. 4 years old, active, excellent pedigree. Perfect for desert farms or breeding centers.',
    createdAt: new Date(Date.now() - 3600000 * 4).toISOString(), // 4 hours ago
  },
  {
    id: '10',
    title: 'Dromedary Riding Camel',
    breed: 'Dromedary',
    weight: 520,
    price: 1800,
    category: 'Camel',
    image: 'https://images.unsplash.com/photo-1507608869274-d3177c8bb4c7?auto=format&fit=crop&q=80&w=600',
    sellerId: 'user_5',
    sellerName: 'Desert Ridge Ranches',
    sellerPhone: '+15550184729',
    sellerLocation: 'Austin, TX',
    isFeatured: false,
    distance: 9.8,
    age: '5 years',
    color: 'Sandy Brown',
    description: 'Beautiful Dromedary riding camel. Calm temperament, trained for saddles and passenger riding. Dewormed and healthy.',
    createdAt: new Date(Date.now() - 3600000 * 48).toISOString(), // 2 days ago
  },
];

const initialState: ProductState = {
  products: MOCK_PRODUCTS,
  categories: CATEGORIES,
  selectedCategory: 'All',
  preferredCategory: null,
  searchQuery: '',
  favorites: [],
  isLoading: false,
  error: null,
};

const productSlice = createSlice({
  name: 'products',
  initialState,
  reducers: {
    setLoading(state, action: PayloadAction<boolean>) {
      state.isLoading = action.payload;
    },
    setProducts(state, action: PayloadAction<Product[]>) {
      state.products = action.payload;
      state.isLoading = false;
      state.error = null;
    },
    addProduct(state, action: PayloadAction<Product>) {
      state.products.unshift(action.payload);
    },
    deleteProduct(state, action: PayloadAction<string>) {
      state.products = state.products.filter(p => p.id !== action.payload);
    },
    setSelectedCategory(state, action: PayloadAction<string>) {
      state.selectedCategory = action.payload;
    },
    setPreferredCategory(state, action: PayloadAction<string | null>) {
      state.preferredCategory = action.payload;
    },
    setSearchQuery(state, action: PayloadAction<string>) {
      state.searchQuery = action.payload;
    },
    setError(state, action: PayloadAction<string | null>) {
      state.error = action.payload;
      state.isLoading = false;
    },
    toggleFavorite(state, action: PayloadAction<string>) {
      const id = action.payload;
      if (state.favorites.includes(id)) {
        state.favorites = state.favorites.filter(favId => favId !== id);
      } else {
        state.favorites.push(id);
      }
    },
    setFavorites(state, action: PayloadAction<string[]>) {
      state.favorites = action.payload;
    },
  },
});

export const {
  setLoading,
  setProducts,
  addProduct,
  deleteProduct,
  setSelectedCategory,
  setPreferredCategory,
  setSearchQuery,
  setError,
  toggleFavorite,
  setFavorites,
} = productSlice.actions;

export default productSlice.reducer;
