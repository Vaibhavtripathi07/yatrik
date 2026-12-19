export type Region = 'North India' | 'South India' | 'East India' | 'Central India' | 'West India';

export type UserRole = 'user' | 'admin';

export interface User {
  id: string;
  name: string;
  email: string;
  passwordHash: string;
  role: UserRole;
  phone?: string;
  city?: string;
  avatar?: string;
  bio?: string;
  createdAt: string;
}

export type PublicUser = Omit<User, 'passwordHash'>;

export interface Destination {
  id: string;
  slug: string;
  name: string;
  state: string;
  region: Region;
  tagline: string;
  description: string;
  image: string;
  gallery: string[];
  rating: number;
  reviewCount: number;
  bestTimeToVisit: string;
  idealDuration: string;
  startingBudget: number;
  latitude: number;
  longitude: number;
  attractions: { name: string; description: string; duration: string }[];
  tags: string[];
  isTrending: boolean;
  isHiddenGem: boolean;
  howToReach: string;
}

export type AdventureCategory =
  | 'Paragliding'
  | 'River Rafting'
  | 'Trekking'
  | 'Scuba Diving'
  | 'Bungee Jumping'
  | 'Camping'
  | 'Skiing'
  | 'Ziplining'
  | 'Wildlife Safari'
  | 'Boating';

export interface Adventure {
  id: string;
  slug: string;
  title: string;
  category: AdventureCategory;
  destinationSlug: string;
  location: string;
  state: string;
  region: Region;
  price: number;
  duration: string;
  difficulty: 'Easy' | 'Moderate' | 'Challenging';
  rating: number;
  reviewCount: number;
  image: string;
  gallery: string[];
  description: string;
  highlights: string[];
  inclusions: string[];
  safetyNotes: string[];
  bestSeason: string;
  availableSlots: number;
  available: boolean;
  latitude: number;
  longitude: number;
}

export type PackageCategory =
  | 'Weekend Getaways'
  | 'Couple Packages'
  | 'Family Trips'
  | 'Group Adventures'
  | 'Budget Trips'
  | 'Luxury Holidays';

export interface TravelPackage {
  id: string;
  slug: string;
  title: string;
  category: PackageCategory;
  destinationSlug: string;
  destinationName: string;
  state: string;
  region: Region;
  price: number;
  originalPrice: number;
  duration: string;
  days: number;
  nights: number;
  rating: number;
  reviewCount: number;
  image: string;
  gallery: string[];
  description: string;
  inclusions: string[];
  exclusions: string[];
  itinerary: { day: number; title: string; description: string; meals: string }[];
  groupSize: string;
  available: boolean;
  featured: boolean;
}

export type AccommodationCategory =
  | 'Hostels'
  | 'Hotels'
  | 'Homestays'
  | 'Resorts'
  | 'Camps'
  | 'Guest Houses';

export interface Accommodation {
  id: string;
  slug: string;
  name: string;
  category: AccommodationCategory;
  destinationSlug: string;
  location: string;
  state: string;
  region: Region;
  pricePerNight: number;
  rating: number;
  reviewCount: number;
  image: string;
  gallery: string[];
  description: string;
  amenities: string[];
  roomTypes: { name: string; price: number; capacity: number }[];
  checkIn: string;
  checkOut: string;
  availableRooms: number;
  available: boolean;
  latitude: number;
  longitude: number;
}

export type VehicleCategory =
  | 'Bikes'
  | 'Scooters'
  | 'Cars'
  | 'SUVs'
  | 'Royal Enfield'
  | 'Electric Scooters';

export interface Vehicle {
  id: string;
  slug: string;
  name: string;
  brand: string;
  category: VehicleCategory;
  destinationSlug: string;
  location: string;
  state: string;
  pricePerDay: number;
  securityDeposit: number;
  fuelType: 'Petrol' | 'Diesel' | 'Electric';
  transmission: 'Manual' | 'Automatic';
  seats: number;
  rating: number;
  reviewCount: number;
  image: string;
  gallery: string[];
  description: string;
  features: string[];
  requirements: string[];
  availableUnits: number;
  available: boolean;
}

export type BookingItemType = 'package' | 'adventure' | 'accommodation' | 'vehicle';

export interface BookingAddon {
  type: 'accommodation' | 'vehicle' | 'adventure';
  itemId: string;
  title: string;
  price: number;
  units: number;
}

export interface Booking {
  id: string;
  bookingCode: string;
  userId: string;
  userName: string;
  userEmail: string;
  userPhone: string;
  itemType: BookingItemType;
  itemId: string;
  itemSlug: string;
  itemTitle: string;
  itemImage: string;
  location: string;
  startDate: string;
  endDate: string;
  travellers: number;
  units: number;
  baseAmount: number;
  addons: BookingAddon[];
  taxes: number;
  totalAmount: number;
  currency: 'INR';
  paymentMode: 'razorpay_live_test' | 'simulated_test';
  paymentOrderId: string;
  paymentId?: string;
  paymentStatus: 'pending' | 'verified' | 'failed';
  bookingStatus: 'pending' | 'confirmed' | 'cancelled';
  specialRequests?: string;
  createdAt: string;
}

export interface Review {
  id: string;
  userId: string;
  userName: string;
  userCity?: string;
  itemType: 'destination' | 'adventure' | 'package' | 'accommodation' | 'vehicle';
  itemId: string;
  itemTitle: string;
  rating: number;
  comment: string;
  createdAt: string;
}

export interface WishlistItem {
  id: string;
  userId: string;
  itemType: 'destination' | 'adventure' | 'package' | 'accommodation' | 'vehicle';
  itemId: string;
  itemSlug: string;
  title: string;
  location: string;
  image: string;
  price?: number;
  rating: number;
  createdAt: string;
}

export interface ContactMessage {
  id: string;
  name: string;
  email: string;
  phone?: string;
  subject: string;
  message: string;
  status: 'new' | 'reviewed';
  createdAt: string;
}

export interface TripPlanDay {
  day: number;
  title: string;
  morning: string;
  afternoon: string;
  evening: string;
  stayTip: string;
  estimatedDayCost: number;
}

export interface TripPlan {
  id: string;
  userId?: string;
  startingCity: string;
  destination: string;
  startDate: string;
  days: number;
  travellers: number;
  totalBudget: number;
  preferences: string[];
  summary: string;
  source: 'ai' | 'smart-engine';
  itinerary: TripPlanDay[];
  placesToVisit: string[];
  recommendedAdventures: { title: string; price: number; duration: string; slug?: string }[];
  suggestedStays: { name: string; category: string; pricePerNight: number; slug?: string }[];
  transportRecommendation: {
    toDestination: string;
    localRental: string;
    estimatedCost: number;
  };
  expenseBreakdown: {
    stay: number;
    transport: number;
    food: number;
    activities: number;
    misc: number;
    total: number;
    withinBudget: boolean;
  };
  createdAt: string;
}

export interface YatrikDatabase {
  users: User[];
  destinations: Destination[];
  adventures: Adventure[];
  packages: TravelPackage[];
  accommodations: Accommodation[];
  vehicles: Vehicle[];
  bookings: Booking[];
  reviews: Review[];
  wishlist: WishlistItem[];
  messages: ContactMessage[];
  tripPlans: TripPlan[];
}
