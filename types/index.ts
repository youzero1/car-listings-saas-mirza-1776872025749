export type Listing = {
  id: string;
  user_id: string;
  make: string;
  model: string;
  year: number;
  price: number;
  photo_url: string | null;
  created_at: string;
};

export type ListingFormData = {
  make: string;
  model: string;
  year: string;
  price: string;
  photo_url: string;
};
