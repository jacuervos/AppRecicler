export interface OrderTypeWaste {
  id: number;
  order_id?: number;
  type_waste_id: number;
  name?: string | null;
  type_waste_name?: string | null;
  type_waste?: string | null;
  weight: number;
  points: number;
}

export interface OrderState {
  id: number;
  name: string;
  color: string;
}

export interface OrderHistoryItem {
  id: number;
  latitude: number | string;
  longitude: number | string;
  address?: string | null;
  date: string;
  user: Record<string, any> | null;
  collector: Record<string, any> | null;
  type_waste: OrderTypeWaste[];
  items?: OrderTypeWaste[];
  state: OrderState;
  status?: string;
}
