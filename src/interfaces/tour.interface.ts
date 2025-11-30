export interface Activity {
  id: string;
  userId: string;
  activityName: string;
  activityItem: string;
  capacity: number;
  price: number;
  activityType: string;
  startDate: string; 
  endDate: string; 
  startLocation: string;
  endLocation: string;
  isDeleted: boolean;
}

export interface OrderedActivity {
  orderedQuantityId: string; 
  activityName: string;
  activityId: string; 
  startDate: string; 
  endDate: string; 
  price: number;
  quota: number; 
  orderedQuota: number; 
  total: number;
}

export interface PlanDetail {
  id: string;
  planName: string;
  planStatus: string;
  startDate: string;
  startLocation: string;
  activityType: string;
  totalPrice: number;
  endDate: string;
  endLocation: string;

  packageId: string;
  packageName: string;
  packageStatus: string; 

  activities: OrderedActivity[];
}

export interface Plan {
  id: string;
  name: string;
  activityType: string;
  price: number;
  startDate: string;
  endDate: string;
  startLocation: string;
  endLocation: string;
  status: string;
}

export interface Package {
  id: string;
  userId: string;
  packageName: string;
  quota: number;
  price: number;
  status: string;
  startDate: string;
  endDate: string;
  plans: Plan[]; 
}