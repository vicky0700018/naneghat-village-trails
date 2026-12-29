import { describe, expect, it } from "vitest";
import { checkLogin, DEMO } from "@/lib/auth";
import { MR } from "@/lib/mr";
import { translate } from "@/lib/i18n";
import {
  cartLines,
  cartTotal,
  DELIVERY_FEE,
  hotelAmount,
  initialPayStatus,
  isRevenue,
  nightsBetween,
  payStatusOnCancel,
  roomsFree,
  roomsNeeded,
  statusGroup,
} from "@/lib/logic";
import { buildSeed } from "@/lib/seed";

describe("Booking, cart, auth and translation rules", () => {
  it("calculates nights, room count, amount and free rooms accurately", () => {
    expect(nightsBetween("2026-12-30", "2027-01-02")).toBe(3);
    expect(nightsBetween("2026-12-30", "2026-12-30")).toBe(0);
    expect(nightsBetween("2026-12-30", "2026-12-29")).toBe(0);
    expect(hotelAmount(2200, 3, 2)).toBe(13200);
    expect(roomsNeeded(5, 2)).toBe(3);

    const db = buildSeed();
    const room = db.rooms[0]!;
    const freeBefore = roomsFree(room, [], "2027-05-01", "2027-05-03");
    expect(freeBefore).toBe(room.total);
    const freeAfter = roomsFree(
      room,
      [
        {
          id: "HB-TEST",
          hotelId: room.hotelId,
          roomId: room.id,
          customer: { name: "Test", mobile: "9000000001", email: "t@example.com" },
          checkIn: "2027-05-01",
          checkOut: "2027-05-03",
          guests: 2,
          rooms: 1,
          amount: 4400,
          status: "confirmed",
          payMethod: "upi",
          payStatus: "paid",
          txnId: "DEMO1",
          createdAt: new Date().toISOString(),
          note: "",
        },
      ],
      "2027-05-02",
      "2027-05-04",
    );
    expect(freeAfter).toBe(Math.max(0, room.total - 1));
  });

  it("calculates food cart lines and delivery totals", () => {
    const db = buildSeed();
    const f1 = db.foods[0]!;
    const f2 = db.foods[1]!;
    const cart = [
      { id: f1.id, qty: 2 },
      { id: f2.id, qty: 1 },
    ];
    const lines = cartLines(cart, db.foods);
    expect(lines).toHaveLength(2);
    const expectedSub = f1.price * 2 + f2.price;
    expect(cartTotal(cart, db.foods, false)).toBe(expectedSub);
    expect(cartTotal(cart, db.foods, true)).toBe(expectedSub + DELIVERY_FEE);
    expect(cartTotal([], db.foods, true)).toBe(0);
  });

  it("handles payment status transitions and status grouping", () => {
    expect(initialPayStatus("cash")).toBe("pending");
    expect(initialPayStatus("upi")).toBe("paid");
    expect(initialPayStatus("online")).toBe("paid");
    expect(payStatusOnCancel("paid")).toBe("refund-pending");
    expect(payStatusOnCancel("pending")).toBe("pending");
    expect(isRevenue({ payStatus: "paid" })).toBe(true);
    expect(isRevenue({ payStatus: "refund-pending" })).toBe(false);
    expect(statusGroup("confirmed")).toBe("confirmed");
    expect(statusGroup("pending")).toBe("pending");
    expect(statusGroup("rejected")).toBe("cancelled");
  });

  it("authenticates all three demo roles and rejects invalid passwords", () => {
    expect(checkLogin("admin", DEMO.admin.email, DEMO.admin.password)?.role).toBe("admin");
    expect(checkLogin("hotel-owner", DEMO["hotel-owner"].email, DEMO["hotel-owner"].password)?.entityId).toBe("h1");
    expect(checkLogin("food-vendor", DEMO["food-vendor"].email, DEMO["food-vendor"].password)?.entityId).toBe("v1");
    expect(checkLogin("admin", DEMO.admin.email, "wrong")).toBeNull();
  });

  it("translates core public and dashboard strings into Marathi", () => {
    expect(Object.keys(MR).length).toBeGreaterThan(500);
    expect(translate("mr", "Dashboard Overview")).not.toBe("Dashboard Overview");
    expect(translate("mr", "Hotels & Homestays")).not.toBe("Hotels & Homestays");
    expect(translate("en", "Dashboard Overview")).toBe("Dashboard Overview");
  });
});
