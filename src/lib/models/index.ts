import mongoose, { Schema } from 'mongoose';

const UserSchema = new Schema(
  {
    id: { type: String, required: true, unique: true },
    name: { type: String, required: true },
    email: { type: String, required: true, unique: true, lowercase: true },
    passwordHash: { type: String, required: true },
    role: { type: String, enum: ['user', 'admin'], default: 'user' },
    phone: String,
    city: String,
    avatar: String,
    bio: String,
  },
  { timestamps: true }
);

const DestinationSchema = new Schema(
  {
    id: { type: String, required: true, unique: true },
    slug: { type: String, required: true, unique: true },
    name: { type: String, required: true },
    state: { type: String, required: true },
    region: { type: String, required: true },
    tagline: String,
    description: String,
    image: String,
    gallery: [String],
    rating: Number,
    reviewCount: Number,
    bestTimeToVisit: String,
    idealDuration: String,
    startingBudget: Number,
    latitude: Number,
    longitude: Number,
    attractions: [{ name: String, description: String, duration: String }],
    tags: [String],
    isTrending: Boolean,
    isHiddenGem: Boolean,
    howToReach: String,
  },
  { timestamps: true }
);

const AdventureSchema = new Schema(
  {
    id: { type: String, required: true, unique: true },
    slug: { type: String, required: true, unique: true },
    title: { type: String, required: true },
    category: { type: String, required: true },
    destinationSlug: String,
    location: String,
    state: String,
    region: String,
    price: Number,
    duration: String,
    difficulty: String,
    rating: Number,
    reviewCount: Number,
    image: String,
    gallery: [String],
    description: String,
    highlights: [String],
    inclusions: [String],
    safetyNotes: [String],
    bestSeason: String,
    availableSlots: Number,
    available: Boolean,
    latitude: Number,
    longitude: Number,
  },
  { timestamps: true }
);

const PackageSchema = new Schema(
  {
    id: { type: String, required: true, unique: true },
    slug: { type: String, required: true, unique: true },
    title: { type: String, required: true },
    category: String,
    destinationSlug: String,
    destinationName: String,
    state: String,
    region: String,
    price: Number,
    originalPrice: Number,
    duration: String,
    days: Number,
    nights: Number,
    rating: Number,
    reviewCount: Number,
    image: String,
    gallery: [String],
    description: String,
    inclusions: [String],
    exclusions: [String],
    itinerary: [{ day: Number, title: String, description: String, meals: String }],
    groupSize: String,
    available: Boolean,
    featured: Boolean,
  },
  { timestamps: true }
);

const AccommodationSchema = new Schema(
  {
    id: { type: String, required: true, unique: true },
    slug: { type: String, required: true, unique: true },
    name: { type: String, required: true },
    category: String,
    destinationSlug: String,
    location: String,
    state: String,
    region: String,
    pricePerNight: Number,
    rating: Number,
    reviewCount: Number,
    image: String,
    gallery: [String],
    description: String,
    amenities: [String],
    roomTypes: [{ name: String, price: Number, capacity: Number }],
    checkIn: String,
    checkOut: String,
    availableRooms: Number,
    available: Boolean,
    latitude: Number,
    longitude: Number,
  },
  { timestamps: true }
);

const VehicleSchema = new Schema(
  {
    id: { type: String, required: true, unique: true },
    slug: { type: String, required: true, unique: true },
    name: { type: String, required: true },
    brand: String,
    category: String,
    destinationSlug: String,
    location: String,
    state: String,
    pricePerDay: Number,
    securityDeposit: Number,
    fuelType: String,
    transmission: String,
    seats: Number,
    rating: Number,
    reviewCount: Number,
    image: String,
    gallery: [String],
    description: String,
    features: [String],
    requirements: [String],
    availableUnits: Number,
    available: Boolean,
  },
  { timestamps: true }
);

const BookingSchema = new Schema(
  {
    id: { type: String, required: true, unique: true },
    bookingCode: { type: String, required: true, unique: true },
    userId: String,
    userName: String,
    userEmail: String,
    userPhone: String,
    itemType: String,
    itemId: String,
    itemSlug: String,
    itemTitle: String,
    itemImage: String,
    location: String,
    startDate: String,
    endDate: String,
    travellers: Number,
    units: Number,
    baseAmount: Number,
    addons: [{ type: { type: String }, itemId: String, title: String, price: Number, units: Number }],
    taxes: Number,
    totalAmount: Number,
    currency: { type: String, default: 'INR' },
    paymentMode: String,
    paymentOrderId: String,
    paymentId: String,
    paymentStatus: String,
    bookingStatus: String,
    specialRequests: String,
  },
  { timestamps: true }
);

const ReviewSchema = new Schema(
  {
    id: { type: String, required: true, unique: true },
    userId: String,
    userName: String,
    userCity: String,
    itemType: String,
    itemId: String,
    itemTitle: String,
    rating: Number,
    comment: String,
  },
  { timestamps: true }
);

const WishlistSchema = new Schema(
  {
    id: { type: String, required: true, unique: true },
    userId: String,
    itemType: String,
    itemId: String,
    itemSlug: String,
    title: String,
    location: String,
    image: String,
    price: Number,
    rating: Number,
  },
  { timestamps: true }
);

const ContactMessageSchema = new Schema(
  {
    id: { type: String, required: true, unique: true },
    name: String,
    email: String,
    phone: String,
    subject: String,
    message: String,
    status: { type: String, default: 'new' },
  },
  { timestamps: true }
);

const TripPlanSchema = new Schema(
  {
    id: { type: String, required: true, unique: true },
    userId: String,
    startingCity: String,
    destination: String,
    startDate: String,
    days: Number,
    travellers: Number,
    totalBudget: Number,
    preferences: [String],
    summary: String,
    source: String,
    itinerary: Array,
    placesToVisit: [String],
    recommendedAdventures: Array,
    suggestedStays: Array,
    transportRecommendation: Object,
    expenseBreakdown: Object,
  },
  { timestamps: true }
);

export const UserModel = mongoose.models.User || mongoose.model('User', UserSchema);
export const DestinationModel =
  mongoose.models.Destination || mongoose.model('Destination', DestinationSchema);
export const AdventureModel =
  mongoose.models.Adventure || mongoose.model('Adventure', AdventureSchema);
export const PackageModel = mongoose.models.Package || mongoose.model('Package', PackageSchema);
export const AccommodationModel =
  mongoose.models.Accommodation || mongoose.model('Accommodation', AccommodationSchema);
export const VehicleModel = mongoose.models.Vehicle || mongoose.model('Vehicle', VehicleSchema);
export const BookingModel = mongoose.models.Booking || mongoose.model('Booking', BookingSchema);
export const ReviewModel = mongoose.models.Review || mongoose.model('Review', ReviewSchema);
export const WishlistModel = mongoose.models.Wishlist || mongoose.model('Wishlist', WishlistSchema);
export const ContactMessageModel =
  mongoose.models.ContactMessage || mongoose.model('ContactMessage', ContactMessageSchema);
export const TripPlanModel = mongoose.models.TripPlan || mongoose.model('TripPlan', TripPlanSchema);
