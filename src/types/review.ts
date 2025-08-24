export type Review = {
  id: string;
  productId: string;
  userId?: string;
  userName: string;
  userEmail: string;
  rating: number;
  comment: string;
  createdAt: Date | string;
};
