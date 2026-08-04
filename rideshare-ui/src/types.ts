export type Role = "CUSTOMER" | "DRIVER";

export type RideStatus =
  | "REQUESTED"
  | "ACCEPTED"
  | "IN_PROGRESS"
  | "COMPLETED"
  | "CANCELLED";

export interface UserInfo {
  id: string;
  email: string;
  role: Role;
}

export interface RideItem {
  _id: string;
  customerId: string;
  driverId: string | null;
  pickupLocation: string;
  dropLocation: string;
  status: RideStatus;
  fare: number;
  createdAt: string;
  updatedAt: string;
}

export interface EarningsData {
  totalEarnings: number;
  completedRides: number;
}
