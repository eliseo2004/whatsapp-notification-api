export interface OrderDetailData {
  orderId: string;
  orderDate: Date;
  items: { name: string; amount: number }[];
  subtotal: number;
  deliveryFee: number;
  total: number;
}