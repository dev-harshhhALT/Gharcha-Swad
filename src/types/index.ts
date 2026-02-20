export interface MenuItem {
  _id: string; // MongoDB ID often comes as _id
  id?: string; // Frontend often uses id
  nameEnglish: string;
  nameMarathi: string;
  description?: string;
  price: number;
  category: string;
  imageUrl?: string;
  imageBase64?: string;
  isAvailable: boolean; // DB field
  available?: boolean;  // Cache field (legacy/frontend)
  isCombo?: boolean;
  comboItems?: string[];
  createdAt?: string | Date;
  updatedAt?: string | Date;
  addedAt?: Date;      // Cache field
  expiresAt?: Date;    // Cache field
}


export interface OrderItem {
  menuItem: string;
  nameMarathi: string;
  price: number;
  quantity: number;
}

export interface Order {
  _id: string;
  user?: string;
  items: OrderItem[];
  totalAmount: number;
  status: 'pending' | 'confirmed' | 'preparing' | 'ready' | 'delivered' | 'cancelled';
  deliveryAddress?: string;
  phoneNumber: string;
  notes?: string;
  estimatedPickupTime?: string | Date;
  createdAt: string | Date;
  updatedAt?: string | Date;
}

export type Category = 'Special Thali' | 'Daily Tiffin' | 'Breakfast' | 'Curries' | 'Rice' | 'Bhakri/Roti' | 'Sides' | 'Sweets' | 'Combos';
