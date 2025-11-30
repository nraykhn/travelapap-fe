export interface Activity {
  id: string;
  userId: string; // ID Vendor pembuat
  activityName: string;
  activityItem: string;
  capacity: number;
  price: number;
  activityType: 'Flight' | 'Accommodation' | 'Vehicle Rental'; // Bisa diperluas
  startDate: string; // ISO Date String
  endDate: string;   // ISO Date String
  startLocation: string;
  endLocation: string;
  isDeleted: boolean;
}

// Interface untuk Payload Create/Update agar type-safe
export interface ActivityRequest {
  activityName: string;
  activityItem: string;
  capacity: number;
  price: number;
  activityType: string;
  startDate: string;
  endDate: string;
  startLocation: string;
  endLocation: string;
}