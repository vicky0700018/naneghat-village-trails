export type Lang = "en" | "mr";
export type Bi = { en: string; mr: string };
export type ApprovalStatus = "pending" | "approved" | "rejected";
export type PayMethod = "cash" | "upi" | "online";
export type PayStatus = "pending" | "paid" | "refund-pending" | "refunded";
export type BookingStatus = "pending" | "confirmed" | "rejected" | "cancelled" | "completed";
export type OrderStatus =
  | "pending"
  | "accepted"
  | "preparing"
  | "ready"
  | "delivered"
  | "cancelled"
  | "rejected";
export type Role = "admin" | "hotel-owner" | "food-vendor";

export interface Person {
  name: string;
  mobile: string;
  email: string;
}
export interface Payment {
  payMethod: PayMethod;
  payStatus: PayStatus;
  txnId: string;
}
export interface Hotel {
  id: string;
  name: Bi;
  ownerName: string;
  mobile: string;
  email: string;
  location: Bi;
  description: Bi;
  amenities: string[];
  images: string[];
  rating: number;
  status: ApprovalStatus;
  available: boolean;
  createdAt: string;
}
export interface Room {
  id: string;
  hotelId: string;
  name: Bi;
  price: number;
  capacity: number;
  total: number;
  available: boolean;
  image: string;
}
export interface HotelBooking extends Payment {
  id: string;
  hotelId: string;
  roomId: string;
  customer: Person;
  checkIn: string;
  checkOut: string;
  guests: number;
  rooms: number;
  amount: number;
  status: BookingStatus;
  createdAt: string;
  note: string;
}
export interface Vendor {
  id: string;
  name: Bi;
  ownerName: string;
  mobile: string;
  email: string;
  address: Bi;
  categories: string[];
  description: Bi;
  image: string;
  rating: number;
  status: ApprovalStatus;
  active: boolean;
  createdAt: string;
}
export interface Food {
  id: string;
  vendorId: string;
  name: Bi;
  category: string;
  description: Bi;
  price: number;
  image: string;
  available: boolean;
  rating: number;
}
export interface OrderItem {
  foodId: string;
  name: string;
  qty: number;
  price: number;
}
export interface FoodOrder extends Payment {
  id: string;
  vendorId: string;
  items: OrderItem[];
  customer: Person;
  mode: "pickup" | "delivery";
  address: string;
  amount: number;
  status: OrderStatus;
  createdAt: string;
  note: string;
}
export interface TourPackage {
  id: string;
  name: Bi;
  description: Bi;
  images: string[];
  duration: Bi;
  difficulty: "easy" | "moderate" | "hard";
  price: number;
  maxGroup: number;
  activities: Bi;
  meetingPoint: Bi;
  dates: string[];
  active: boolean;
}
export interface TourBooking extends Payment {
  id: string;
  packageId: string;
  customer: Person;
  date: string;
  participants: number;
  amount: number;
  status: BookingStatus;
  createdAt: string;
  note: string;
}
export interface Customer extends Person {
  id: string;
  createdAt: string;
}
export interface Review {
  id: string;
  name: string;
  place: string;
  rating: number;
  text: Bi;
  status: ApprovalStatus;
  featured: boolean;
  createdAt: string;
}
export interface Member {
  id: string;
  name: string;
  designation: Bi;
  intro: Bi;
  mobile: string;
  email: string;
  photo: string;
  active: boolean;
  order: number;
}
export interface GalleryItem {
  id: string;
  title: Bi;
  category: string;
  image: string;
  featured: boolean;
}
export interface Destination {
  id: string;
  name: Bi;
  image: string;
  gallery: string[];
  description: Bi;
  location: Bi;
  bestTime: Bi;
  duration: Bi;
  travel: Bi;
  experiences: Bi;
  featured: boolean;
}
export interface Message extends Person {
  id: string;
  subject: string;
  message: string;
  createdAt: string;
}
export interface CartLine {
  id: string;
  qty: number;
}
export interface Settings {
  heroTitle: Bi;
  heroSubtitle: Bi;
  heroImage: string;
  bannerEnabled: boolean;
  banner: Bi;
  aboutTitle: Bi;
  aboutText: Bi;
  phone: string;
  email: string;
  whatsapp: string;
  instagram: string;
  facebook: string;
  mapUrl: string;
  address: Bi;
  footerText: Bi;
  sections: Record<string, boolean>;
}
export interface DB {
  hotels: Hotel[];
  rooms: Room[];
  hotelBookings: HotelBooking[];
  vendors: Vendor[];
  foods: Food[];
  foodOrders: FoodOrder[];
  packages: TourPackage[];
  tourBookings: TourBooking[];
  customers: Customer[];
  reviews: Review[];
  committee: Member[];
  gallery: GalleryItem[];
  destinations: Destination[];
  messages: Message[];
  cart: CartLine[];
  settings: Settings;
}
export interface Session {
  role: Role;
  email: string;
  name: string;
  entityId: string;
}
