import type { SelectedCity } from '@/types/api';

export const SITE_NAME = 'دیوار';
export const SITE_DESCRIPTION =
  'دیوار، پایگاه خرید و فروش بی‌واسطه؛ جستجو در آگهی‌های خرید، فروش نو و دست دوم، استخدام و خدمات.';

export const DEFAULT_CITY: SelectedCity = { id: 301, name: 'تهران' };

export const MOST_SEARCHED = ['bmw', 'گوشی', 'مودم', 'لباس', 'لپ تاپ'];

export const PRICE_OPTIONS: Array<{ value: string; label: string }> = [
  { value: '10000', label: '10 هزار' },
  { value: '50000', label: '50 هزار' },
  { value: '200000', label: '200 هزار' },
  { value: '500000', label: '500 هزار' },
  { value: '1000000', label: '1 میلیون' },
  { value: '5000000', label: '5 میلیون' },
  { value: '10000000', label: '10 میلیون' },
  { value: '20000000', label: '20 میلیون' },
  { value: '50000000', label: '50 میلیون' },
  { value: '100000000', label: '100 میلیون' },
  { value: '150000000', label: '150 میلیون' },
  { value: '200000000', label: '200 میلیون' },
];

export const FOOTER_LINKS = [
  { href: '/about', label: 'درباره دیوار' },
  { href: '/support', label: 'پشتیبانی و قوانین' },
  { href: '/support', label: 'بلاگ دیوار' },
] as const;

export const HOME_NAV_LINKS = [
  { href: '/new', label: 'ثبت آگهی' },
  { href: '/about', label: 'درباره دیوار' },
  { href: '/download', label: 'دریافت برنامه' },
  { href: '/contact', label: 'ارتباط با ما' },
  { href: '/support', label: 'پشتیبانی' },
] as const;

export const SUPPORT_CATEGORY_POPULAR = 'popular_articles';
export const SUPPORT_CATEGORY_CREATE_POST = 'create_post';

export const MAX_POST_PICTURES = 8;
export const MAX_PICTURE_BYTES = 1_048_576;
export const ACCEPTED_PICTURE_TYPES = ['image/jpeg', 'image/jpg', 'image/png'] as const;

export const DEFAULT_MAP_POINT = { x: 35.715298, y: 51.404343 };
export const ABOUT_MAP_POINT = { x: 35.7865, y: 51.3715 };
