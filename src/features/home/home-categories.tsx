'use client';

import {
  ArrowLeft,
  Armchair,
  Bike,
  BriefcaseBusiness,
  CarFront,
  Gamepad2,
  House,
  Laptop,
  Shirt,
  Smartphone,
  Sofa,
  Tag,
  Wrench,
  type LucideIcon,
} from 'lucide-react';
import Link from 'next/link';

import { ErrorState, Skeleton } from '@/components/ui/states';
import { useCategories } from '@/features/catalog/api';
import type { Category } from '@/types/api';

const CATEGORY_ICONS: Record<string, LucideIcon> = {
  home: House,
  furniture: Armchair,
  chairs: Sofa,
  vehicles: CarFront,
  car: CarFront,
  motorcycle: Bike,
  electronics: Smartphone,
  mobile: Smartphone,
  computer: Laptop,
  laptops: Laptop,
  services: Wrench,
  jobs: BriefcaseBusiness,
  clothing: Shirt,
  fashion: Shirt,
  entertainment: Gamepad2,
};

const FALLBACK_ICONS: LucideIcon[] = [House, Armchair, Smartphone, CarFront, Wrench, Tag];

function categoryIcon(category: Category, index: number) {
  return CATEGORY_ICONS[category.slug] ?? CATEGORY_ICONS[category._id] ?? FALLBACK_ICONS[index % FALLBACK_ICONS.length];
}

function categoryPreview(category: Category) {
  const children = (category.subCategories ?? []).map((child) => child.title).slice(0, 3);
  return children.length ? children.join('، ') : category.description || 'آگهی‌های این دسته را ببین';
}

export function HomeCategories() {
  const { data: categories, isLoading, isError, refetch } = useCategories();
  const roots = (categories ?? []).filter((category) => !category.parent);

  return (
    <section className="home-categories" aria-labelledby="home-categories-title">
      <div className="container">
        <div className="section-head">
          <div>
            <span className="eyebrow">دسته‌بندی‌ها</span>
            <h2 id="home-categories-title" className="section-head__title">
              از کجا شروع می‌کنی؟
            </h2>
            <p className="section-head__lead">
              میان دسته‌های مختلف بگرد و دقیق‌تر به چیزی که می‌خواهی برس.
            </p>
          </div>
          <Link className="section-head__link" href="/listings">
            دیدن همهٔ آگهی‌ها
            <ArrowLeft size={16} aria-hidden="true" />
          </Link>
        </div>

        {isLoading ? (
          <div className="home-categories__grid" aria-hidden="true">
            {Array.from({ length: 4 }, (_, index) => (
              <div key={index} className="home-category-card home-category-card--skeleton">
                <Skeleton className="home-category-card__icon-skeleton" />
                <div>
                  <Skeleton className="skeleton--line" />
                  <Skeleton className="skeleton--line skeleton--short" />
                </div>
              </div>
            ))}
          </div>
        ) : isError ? (
          <ErrorState compact message="دریافت دسته‌بندی‌ها انجام نشد." onRetry={() => void refetch()} />
        ) : (
          <div className="home-categories__grid">
            {roots.map((category, index) => {
              const Icon = categoryIcon(category, index);
              return (
                <Link
                  key={category._id}
                  href={`/listings?categoryID=${encodeURIComponent(category._id)}`}
                  className="home-category-card"
                >
                  <span className="icon-tile">
                    <Icon size={21} aria-hidden="true" />
                  </span>
                  <span className="home-category-card__body">
                    <strong>{category.title}</strong>
                    <span>{categoryPreview(category)}</span>
                  </span>
                  <ArrowLeft className="home-category-card__arrow" size={17} aria-hidden="true" />
                </Link>
              );
            })}
            <Link href="/listings" className="home-category-card home-category-card--all">
              <span className="icon-tile icon-tile--forest">
                <Tag size={21} aria-hidden="true" />
              </span>
              <span className="home-category-card__body">
                <strong>همهٔ آگهی‌ها</strong>
                <span>یک نگاه به تمام بازار دیوار</span>
              </span>
              <ArrowLeft className="home-category-card__arrow" size={17} aria-hidden="true" />
            </Link>
          </div>
        )}
      </div>
    </section>
  );
}
