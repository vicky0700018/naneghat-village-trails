import type {
  BookingStatus,
  CartLine,
  Food,
  HotelBooking,
  OrderStatus,
  PayMethod,
  PayStatus,
  Room,
} from "./types";

export const DELIVERY_FEE = 40;
const DAY = 86_400_000;

/** Number of nights between two yyyy-mm-dd dates (0 when invalid or not after check-in). */
export function nightsBetween(checkIn: string, checkOut: string): number {
  const a = Date.parse(checkIn + "T00:00:00Z");
  const b = Date.parse(checkOut + "T00:00:00Z");
  if (Number.isNaN(a) || Number.isNaN(b) || b <= a) return 0;
  return Math.round((b - a) / DAY);
}

export function hotelAmount(price: number, nights: number, rooms: number): number {
  return Math.max(0, price) * Math.max(0, nights) * Math.max(1, rooms);
}

/** Rooms needed so that every guest has a place. */
export function roomsNeeded(guests: number, capacity: number): number {
  return Math.max(1, Math.ceil(Math.max(1, guests) / Math.max(1, capacity)));
}

/** Units of a room type still free for the whole stay. */
export function roomsFree(
  room: Room,
  bookings: HotelBooking[],
  checkIn: string,
  checkOut: string,
): number {
  if (!room.available) return 0;
  const taken = bookings
    .filter(
      (b) =>
        b.roomId === room.id &&
        (b.status === "pending" || b.status === "confirmed") &&
        b.checkIn < checkOut &&
        b.checkOut > checkIn,
    )
    .reduce((n, b) => n + b.rooms, 0);
  return Math.max(0, room.total - taken);
}

export function cartLines(cart: CartLine[], foods: Food[]) {
  return cart.flatMap((l) => {
    const food = foods.find((f) => f.id === l.id);
    return food ? [{ food, qty: l.qty, total: food.price * l.qty }] : [];
  });
}

export function cartTotal(cart: CartLine[], foods: Food[], delivery: boolean): number {
  const sub = cartLines(cart, foods).reduce((n, l) => n + l.total, 0);
  return sub === 0 ? 0 : sub + (delivery ? DELIVERY_FEE : 0);
}

export type StatusGroup = "confirmed" | "pending" | "cancelled";
export function statusGroup(s: BookingStatus | OrderStatus): StatusGroup {
  if (s === "pending") return "pending";
  if (s === "cancelled" || s === "rejected") return "cancelled";
  return "confirmed";
}

/** Money counts as revenue only when it was paid and not handed back. */
export function isRevenue(p: { payStatus: PayStatus }): boolean {
  return p.payStatus === "paid";
}

/** Cash is collected on arrival; UPI and online are marked paid straight away (simulated). */
export function initialPayStatus(method: PayMethod): PayStatus {
  return method === "cash" ? "pending" : "paid";
}

/** What happens to the payment when a booking is cancelled or rejected. */
export function payStatusOnCancel(current: PayStatus): PayStatus {
  return current === "paid" ? "refund-pending" : current;
}
