// src/app/models/part.model.ts

export type PartCategory = 'HELMETS' | 'TIRES' | 'ACCESSORIES';

export interface BasePart {
  id: number;
  name: string;
  price: number;
  category: PartCategory;
  stockCount: number;
  description: string;
  imageUrl: string; // 👈 This must be exactly right here so all types inherit it!
}

export interface HelmetPart extends BasePart {
  category: 'HELMETS';
  safetyRating: string;
  shellMaterial: string;
}

export interface TirePart extends BasePart {
  category: 'TIRES';
  rimSize: string;
  compoundType: string;
}

export interface AccessoryPart extends BasePart {
  category: 'ACCESSORIES';
  isUniversalFit: boolean;
  voltage: number | null;
}

export type Part = HelmetPart | TirePart | AccessoryPart;

export interface CartItem {
  part: Part;
  quantity: number;
}