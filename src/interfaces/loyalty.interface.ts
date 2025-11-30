// Sesuaikan dengan Entity Backend
export interface Coupon {
  id: string; // UUID String
  name: string;
  description: string;
  points: number;
  percentOff: number;
}

export interface PurchasedCoupon {
  id: string; // UUID String
  code: string;
  customerId: string; // UUID String
  coupon: Coupon;
  purchasedDate: string; // ISO Date String
  usedDate: string | null;
}

export interface LoyaltyPoints {
  id: string;
  customerId: string;
  points: number;
}

// DTO Requests
export interface CreateCouponRequest {
  name: string;
  description: string;
  points: number;
  percentOff: number;
}

export interface PurchaseCouponRequest {
  customerId: string; // UUID
  couponId: string;   // UUID
  customerName: string;
}