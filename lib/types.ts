export type Product = {
  id: string;
  name: string;
  category: string;
  price: number;
  promo: number; // pourcentage de remise, 0 = aucune
  image?: string; // nom de fichier dans data/uploads
  createdAt: string;
};

export type OrderItem = { productId: string; name: string; qty: number; unit: number };
export type OrderStatus = 'pending' | 'confirmed' | 'cancelled';

export type Order = {
  id: string;
  ref: string;
  createdAt: string;
  name: string;
  phone: string;
  city: string;
  district: string;
  deliveryAccepted: boolean; // le client prend la livraison à sa charge
  items: OrderItem[];
  total: number;
  status: OrderStatus;
};

export type DB = {
  products: Product[];
  orders: Order[];
  visits: Record<string, number>; // "2026-11" -> nombre de visites
};
