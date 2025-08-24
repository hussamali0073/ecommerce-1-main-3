import { Review } from "./review";

interface Category {
  id: string;
  name: string;
  description?: string;
  slug: string;
}

export interface Product {
  id: string;
  title: string;
  description?: string;
  price: number;
  discountedPrice?: number;
  categories?: Category[];
  stock?: number;
  status?: "available" | "out_of_stock";
  averageRating: number;
  reviews: number;
  productReviews: Array<{
    id: string;
    userName: string;
    rating: number;
    comment: string;
    createdAt: string;
  }>;
  imgs?: {
    previews: string[];
    thumbnails: string[];
  };
  bestSeller: boolean;
  hidden: boolean;
  weight?: number;
  weightUnit?: string;
}
