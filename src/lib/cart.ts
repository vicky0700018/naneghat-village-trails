import { mutate } from "./store";

export function addToCart(id: string, qty = 1) {
  mutate((db) => {
    const has = db.cart.some((l) => l.id === id);
    return {
      ...db,
      cart: has ? db.cart.map((l) => (l.id === id ? { ...l, qty: Math.min(20, l.qty + qty) } : l)) : [...db.cart, { id, qty }],
    };
  });
}
export function setCartQty(id: string, qty: number) {
  mutate((db) => ({
    ...db,
    cart: qty <= 0 ? db.cart.filter((l) => l.id !== id) : db.cart.map((l) => (l.id === id ? { ...l, qty: Math.min(20, qty) } : l)),
  }));
}
export const clearCart = () => mutate((db) => ({ ...db, cart: [] }));
