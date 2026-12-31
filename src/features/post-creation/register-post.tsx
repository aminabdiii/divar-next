'use client';

import { zodResolver } from '@hookform/resolvers/zod';
import { ArrowRight } from 'lucide-react';
import Link from 'next/link';
import { useRouter } from 'next/navigation';
import { useEffect, useMemo, useState } from 'react';
import { useForm, useWatch, type FieldErrors, type Resolver } from 'react-hook-form';

import { LocationMap } from '@/components/map/location-map';
import { useDialog } from '@/components/ui/alert-dialog';
import { ErrorState, PageLoader, Spinner } from '@/components/ui/states';
import { Switch } from '@/components/ui/switch';
import { useAuthStore } from '@/features/auth/store';
import { useSubCategories } from '@/features/catalog/api';
import { useLocation } from '@/features/locations/api';
import { PictureUploader, usePictureSelection } from '@/features/post-creation/pictures';
import {
  buildRegisterPostSchema,
  type RegisterPostValues,
} from '@/features/post-creation/schemas';
import { useCreatePost } from '@/features/posts/api';
import { useUiStore } from '@/features/ui/store';
import { DEFAULT_MAP_POINT } from '@/config/site';
import { ApiError } from '@/lib/api/client';
import type { Category, LocationData, PostCoordinates, ProductField } from '@/types/api';

function fieldError(errors: FieldErrors<RegisterPostValues>, slug: string) {
  const fields = errors.fields as Record<string, { message?: string }> | undefined;
  return fields?.[slug]?.message;
}

function DynamicFieldInput({
  field,
  register,
  error,
}: {
  field: ProductField;
  register: ReturnType<typeof useForm<RegisterPostValues>>['register'];
  error?: string;
}) {
  const id = `dynamic-${field.slug}`;
  if (field.type === 'checkbox') {
    return (
      <label className="register-checkbox" htmlFor={id}>
        <input id={id} type="checkbox" {...register(`fields.${field.slug}`)} />
        <span>{field.name}</span>
      </label>
    );
  }

  return (
    <div className="register-group">
      <label className="register-label" htmlFor={id}>
        {field.name}
      </label>
      <select
        id={id}
        className="register-control"
        aria-invalid={Boolean(error)}
        aria-describedby={error ? `${id}-error` : undefined}
        {...register(`fields.${field.slug}`)}
      >
        <option value="">انتخاب</option>
        {field.options.map((option) => (
          <option key={option} value={option}>
            {option}
          </option>
        ))}
      </select>
      {error ? (
        <span id={`${id}-error`} className="form-error" role="alert">
          {error}
        </span>
      ) : null}
    </div>
  );
}

function RegisterPostForm({ category, location }: { category: Category; location: LocationData }) {
  const router = useRouter();
  const dialog = useDialog();
  const openLogin = useUiStore((state) => state.openLogin);
  const createPost = useCreatePost();
  const pictureSelection = usePictureSelection();
  const [mapPoint, setMapPoint] = useState<PostCoordinates>(DEFAULT_MAP_POINT);
  const [privacy, setPrivacy] = useState(false);

  const defaultCityId = useMemo(() => {
    const preferred = location.cities.find((city) => city.id === 301) ?? location.cities[0];
    return preferred ? String(preferred.id) : '';
  }, [location.cities]);

  const defaultFields = useMemo(() => {
    const fields: Record<string, string | boolean> = {};
    for (const field of category.productFields) {
      fields[field.slug] = field.type === 'checkbox' ? false : '';
    }
    return fields;
  }, [category.productFields]);

  const schema = useMemo(() => buildRegisterPostSchema(category.productFields), [category.productFields]);
  const {
    register,
    handleSubmit,
    control,
    setValue,
    formState: { errors },
  } = useForm<RegisterPostValues>({
    resolver: zodResolver(schema) as Resolver<RegisterPostValues>,
    defaultValues: {
      city: defaultCityId,
      neighborhood: '',
      title: '',
      description: '',
      price: '',
      exchange: false,
      showPhone: false,
      fields: defaultFields,
    },
  });

  const cityId = useWatch({ control, name: 'city' });
  const neighborhoods = useMemo(
    () => location.neighborhoods.filter((neighborhood) => String(neighborhood.city_id) === cityId),
    [location.neighborhoods, cityId],
  );

  const cityField = register('city');

  const onSubmit = handleSubmit(async (values) => {
    try {
      const categoryFields: Record<string, string | boolean> = {};
      for (const field of category.productFields) {
        const value = values.fields[field.slug];
        if (value !== undefined) categoryFields[field.slug] = value;
      }

      const result = await createPost.mutateAsync({
        categoryId: category._id,
        city: Number(values.city),
        neighborhood: Number(values.neighborhood),
        title: values.title,
        description: values.description,
        price: Number(values.price),
        exchange: values.exchange,
        showPhone: values.showPhone,
        map: mapPoint,
        categoryFields,
        pics: pictureSelection.items.map((item) => item.file),
      });

      await dialog.alert({
        title: 'آگهی مورد نظر ثبت و در صف انتشار است',
        tone: 'success',
        buttonLabel: 'خیلی هم عالی',
      });
      const createdId = result.post?._id;
      router.push(createdId ? `/account/posts/${createdId}` : '/account/posts');
    } catch (error) {
      if (error instanceof ApiError) {
        if (error.status === 401) {
          await dialog.alert({
            title: 'نشست شما منقضی شده است. دوباره وارد شوید.',
            tone: 'error',
          });
          openLogin();
          return;
        }
        const messages: Record<number, string> = {
          400: 'اطلاعات واردشده معتبر نیست. لطفاً فیلدها را بررسی کنید.',
          404: 'دسته‌بندی انتخاب‌شده معتبر نیست.',
          413: 'حجم یا تعداد عکس‌های ارسالی بیش از حد مجاز است.',
        };
        await dialog.alert({ title: messages[error.status] ?? error.message, tone: 'error' });
        return;
      }
      await dialog.alert({ title: 'ثبت آگهی انجام نشد. دوباره تلاش کنید.', tone: 'error' });
    }
  });

  return (
    <form className="register-form" onSubmit={onSubmit} noValidate>
      <h1 className="register-page-title">ثبت آگهی</h1>

      <div className="register-category-card">
        <p>{category.title}</p>
        <img src="/images/main/posts.png" alt="" width={120} height={120} />
        <Link href="/new">تغییر دسته‌بندی</Link>
      </div>

      <div className="register-row">
        <div className="register-group">
          <label className="register-label" htmlFor="city-select">
            شهر
          </label>
          <select
            id="city-select"
            className="register-control"
            aria-invalid={Boolean(errors.city)}
            aria-describedby={errors.city ? 'city-error' : undefined}
            {...cityField}
            onChange={(event) => {
              cityField.onChange(event);
              setValue('neighborhood', '', { shouldValidate: false });
            }}
          >
            {location.cities.map((city) => (
              <option key={city.id} value={String(city.id)}>
                {city.name}
              </option>
            ))}
          </select>
          {errors.city?.message ? (
            <span id="city-error" className="form-error" role="alert">
              {errors.city.message}
            </span>
          ) : null}
        </div>

        <div className="register-group">
          <label className="register-label" htmlFor="neighborhood-select">
            محله
          </label>
          <select
            id="neighborhood-select"
            className="register-control"
            aria-invalid={Boolean(errors.neighborhood)}
            aria-describedby={errors.neighborhood ? 'neighborhood-error' : undefined}
            {...register('neighborhood')}
          >
            <option value="">{neighborhoods.length ? 'انتخاب محله' : 'محله‌ای یافت نشد'}</option>
            {neighborhoods.map((neighborhood) => (
              <option key={neighborhood.id} value={String(neighborhood.id)}>
                {neighborhood.name}
              </option>
            ))}
          </select>
          {errors.neighborhood?.message ? (
            <span id="neighborhood-error" className="form-error" role="alert">
              {errors.neighborhood.message}
            </span>
          ) : null}
        </div>
      </div>

      <div className="register-section">
        <p className="register-section-title">موقعیت مکانی آگهی</p>
        <LocationMap
          center={DEFAULT_MAP_POINT}
          mode="picker"
          onChange={setMapPoint}
          privacy={privacy}
          className="register-map"
          ariaLabel="انتخاب موقعیت مکانی آگهی روی نقشه"
        />
        <div className="register-map-toggle">
          <span>موقعیت دقیق نمایش داده نشود</span>
          <Switch checked={privacy} onChange={setPrivacy} label="موقعیت دقیق نمایش داده نشود" />
        </div>
      </div>

      <div className="register-section register-uploader">
        <p className="register-section-title">عکس آگهی</p>
        <PictureUploader
          items={pictureSelection.items}
          error={pictureSelection.error}
          onAdd={pictureSelection.addFiles}
          onRemove={pictureSelection.removeItem}
          disabled={createPost.isPending}
        />
      </div>

      {category.productFields.length ? (
        <div className="register-fields">
          {category.productFields.map((field) => (
            <DynamicFieldInput
              key={field.slug}
              field={field}
              register={register}
              error={fieldError(errors, field.slug)}
            />
          ))}
        </div>
      ) : null}

      <div className="register-group">
        <label className="register-label" htmlFor="post-price-input">
          قیمت
        </label>
        <input
          id="post-price-input"
          className="register-control"
          type="number"
          inputMode="numeric"
          min={0}
          step={1}
          aria-invalid={Boolean(errors.price)}
          aria-describedby={errors.price ? 'price-error' : undefined}
          {...register('price')}
        />
        {errors.price?.message ? (
          <span id="price-error" className="form-error" role="alert">
            {errors.price.message}
          </span>
        ) : null}
      </div>

      <label className="register-checkbox" htmlFor="exchange-checkbox">
        <input id="exchange-checkbox" type="checkbox" {...register('exchange')} />
        <span>مایلم معاوضه کنم</span>
      </label>

      <label className="register-checkbox" htmlFor="share-phone-checkbox">
        <input id="share-phone-checkbox" type="checkbox" {...register('showPhone')} />
        <span>نمایش شماره موبایل من به کاربران واردشده پس از انتشار آگهی</span>
      </label>

      <div className="register-group">
        <label className="register-label" htmlFor="post-title-input">
          عنوان آگهی
        </label>
        <span className="register-help">در عنوان آگهی به موارد مهمی مانند نوع ملک و متراژ اشاره کنید.</span>
        <input
          id="post-title-input"
          className="register-control"
          type="text"
          maxLength={160}
          aria-invalid={Boolean(errors.title)}
          aria-describedby={errors.title ? 'title-error' : undefined}
          {...register('title')}
        />
        {errors.title?.message ? (
          <span id="title-error" className="form-error" role="alert">
            {errors.title.message}
          </span>
        ) : null}
      </div>

      <div className="register-group">
        <label className="register-label" htmlFor="post-description-textarea">
          توضیحات آگهی
        </label>
        <span className="register-help">
          در توضیحات آگهی به مواردی مانند شرایط فروش، جزئیات و ویژگی‌های قابل توجه، دسترسی‌های محلی و
          موقعیت قرارگیری ملک اشاره کنید.
        </span>
        <textarea
          id="post-description-textarea"
          className="register-control register-textarea"
          rows={8}
          maxLength={8000}
          aria-invalid={Boolean(errors.description)}
          aria-describedby={errors.description ? 'description-error' : undefined}
          {...register('description')}
        />
        {errors.description?.message ? (
          <span id="description-error" className="form-error" role="alert">
            {errors.description.message}
          </span>
        ) : null}
      </div>

      <div className="register-actions">
        <Link href="/listings" className="register-cancel">
          انصراف
        </Link>
        <button type="submit" className="register-submit" disabled={createPost.isPending}>
          {createPost.isPending ? <Spinner className="spinner--light" /> : 'ارسال آگهی'}
        </button>
      </div>
    </form>
  );
}

export function RegisterPost({ categoryId }: { categoryId: string }) {
  const hydrated = useAuthStore((state) => state.hydrated);
  const token = useAuthStore((state) => state.token);
  const router = useRouter();
  const {
    data: subCategories,
    isLoading: categoriesLoading,
    isError: categoriesError,
    refetch: refetchCategories,
  } = useSubCategories();
  const {
    data: location,
    isLoading: locationLoading,
    isError: locationError,
    refetch: refetchLocation,
  } = useLocation();

  useEffect(() => {
    if (hydrated && !token) router.replace('/listings');
  }, [hydrated, token, router]);

  let content: React.ReactNode;

  if (!hydrated || !token || categoriesLoading) {
    content = <PageLoader />;
  } else if (categoriesError) {
    content = <ErrorState message="دریافت اطلاعات دسته‌بندی انجام نشد." onRetry={() => void refetchCategories()} />;
  } else {
    const flat = subCategories ?? [];
    const category = flat.find((item) => item._id === categoryId) ?? null;
    const hasChildren = flat.some((item) => item.parent === categoryId);

    if (!category || hasChildren) {
      content = (
        <div className="status-card status-card--inline">
          <h1>دسته‌بندی انتخاب‌شده معتبر نیست</h1>
          <p>برای ثبت آگهی، یک زیردستهٔ نهایی را از فهرست دسته‌بندی‌ها انتخاب کنید.</p>
          <Link className="btn btn--primary" href="/new">
            <ArrowRight size={16} aria-hidden="true" />
            تغییر دسته‌بندی
          </Link>
        </div>
      );
    } else if (locationLoading) {
      content = <PageLoader />;
    } else if (locationError || !location) {
      content = <ErrorState message="دریافت اطلاعات شهرها انجام نشد." onRetry={() => void refetchLocation()} />;
    } else {
      content = <RegisterPostForm key={category._id} category={category} location={location} />;
    }
  }

  return (
    <main id="main-content" className="register-main">
      <div className="register-container">{content}</div>
    </main>
  );
}
