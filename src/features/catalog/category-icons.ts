import {
  Armchair,
  Bike,
  BriefcaseBusiness,
  CarFront,
  Factory,
  Gamepad2,
  House,
  Laptop,
  Shirt,
  Smartphone,
  Sofa,
  Tag,
  Users,
  Wrench,
  type LucideIcon,
} from 'lucide-react';

import type { Category } from '@/types/api';

const CATEGORY_ICONS: Record<string, LucideIcon> = {
  // Imported Divar root categories.
  'real-estate': House,
  vehicles: CarFront,
  'electronic-devices': Smartphone,
  'home-kitchen': Sofa,
  services: Wrench,
  personal: Shirt,
  'leisure-hobbies': Gamepad2,
  community: Users,
  'tools-materials-equipment': Factory,
  jobs: BriefcaseBusiness,
  // Existing aliases and child-category slugs kept for local-only records.
  home: House,
  furniture: Armchair,
  'furniture-wood': Armchair,
  chairs: Sofa,
  'dining-table': Sofa,
  car: CarFront,
  cars: CarFront,
  motorcycle: Bike,
  electronics: Smartphone,
  digital: Smartphone,
  mobile: Smartphone,
  phones: Smartphone,
  'mobile-phones': Smartphone,
  computer: Laptop,
  laptops: Laptop,
  clothing: Shirt,
  fashion: Shirt,
  entertainment: Gamepad2,
};

/** Meaningful icon from stable category identifiers, with a neutral fallback. */
export function getCategoryIcon(category: Pick<Category, '_id' | 'slug'>): LucideIcon {
  return CATEGORY_ICONS[category.slug] ?? CATEGORY_ICONS[category._id] ?? Tag;
}
