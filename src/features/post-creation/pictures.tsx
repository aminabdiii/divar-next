'use client';

import { Image as ImageIcon, PlusCircle, Trash2 } from 'lucide-react';
import { useEffect, useRef, useState } from 'react';

import {
  ACCEPTED_PICTURE_TYPES,
  MAX_POST_PICTURES,
  MAX_PICTURE_BYTES,
} from '@/config/site';
import { cn } from '@/lib/utils/cn';

export type PictureItem = {
  id: string;
  file: File;
  url: string;
};

export function validatePictureFile(file: File): string | null {
  if (!ACCEPTED_PICTURE_TYPES.includes(file.type as (typeof ACCEPTED_PICTURE_TYPES)[number])) {
    return 'فرمت فایل ناشناخته است. فقط عکس‌های JPG و PNG پذیرفته می‌شوند.';
  }
  if (file.size > MAX_PICTURE_BYTES) {
    return 'لطفا عکسی با حجم کمتر از یک مگابایت آپلود کنید.';
  }
  return null;
}

function makeId() {
  if (typeof crypto !== 'undefined' && 'randomUUID' in crypto) return crypto.randomUUID();
  return `${Date.now()}-${Math.random().toString(16).slice(2)}`;
}

export function usePictureSelection(max = MAX_POST_PICTURES) {
  const [items, setItems] = useState<PictureItem[]>([]);
  const [error, setError] = useState<string | null>(null);
  const itemsRef = useRef(items);

  useEffect(() => {
    itemsRef.current = items;
  }, [items]);

  useEffect(
    () => () => {
      itemsRef.current.forEach((item) => URL.revokeObjectURL(item.url));
    },
    [],
  );

  const addFiles = (files: FileList | File[]) => {
    const incoming = Array.from(files);
    if (!incoming.length) return;

    let nextError: string | null = null;
    const valid: File[] = [];
    for (const file of incoming) {
      const validation = validatePictureFile(file);
      if (validation) {
        nextError ??= validation;
        continue;
      }
      valid.push(file);
    }

    const remaining = Math.max(0, max - items.length);
    if (valid.length > remaining) {
      nextError = `تعداد عکس‌های انتخاب‌شده نباید بیشتر از ${max.toLocaleString('fa-IR')} باشد.`;
    }
    const accepted = valid.slice(0, remaining);
    if (accepted.length) {
      const nextItems = accepted.map((file) => ({
        id: makeId(),
        file,
        url: URL.createObjectURL(file),
      }));
      setItems((current) => [...current, ...nextItems]);
    }
    setError(nextError);
  };

  const removeItem = (id: string) => {
    setItems((current) => {
      const target = current.find((item) => item.id === id);
      if (target) URL.revokeObjectURL(target.url);
      return current.filter((item) => item.id !== id);
    });
    setError(null);
  };

  const clear = () => {
    items.forEach((item) => URL.revokeObjectURL(item.url));
    setItems([]);
    setError(null);
  };

  return { items, error, addFiles, removeItem, clear, setError };
}

export function PictureUploader({
  items,
  error,
  onAdd,
  onRemove,
  max = MAX_POST_PICTURES,
  disabled = false,
}: {
  items: PictureItem[];
  error: string | null;
  onAdd: (files: FileList | File[]) => void;
  onRemove: (id: string) => void;
  max?: number;
  disabled?: boolean;
}) {
  return (
    <div className="picture-uploader">
      <span className="picture-uploader__hint">عکس‌هایی مربوط به آگهی اضافه کنید.</span>
      <span className="picture-uploader__hint">در صورت نداشتن عکس، آگهی را بدون عکس ثبت کنید.</span>
      <div className="picture-uploader__row">
        <label className={cn('picture-uploader__box', disabled && 'picture-uploader__box--disabled')}>
          <ImageIcon size={22} aria-hidden="true" />
          <PlusCircle className="picture-uploader__plus" size={16} aria-hidden="true" />
          <input
            id="uploader"
            type="file"
            accept="image/jpeg,image/png"
            multiple
            disabled={disabled}
            aria-label="افزودن عکس آگهی"
            onChange={(event) => {
              if (event.target.files?.length) onAdd(event.target.files);
              event.target.value = '';
            }}
          />
        </label>

        {items.length ? (
          <ul className="picture-uploader__previews" aria-label="عکس‌های انتخاب‌شده">
            {items.map((item) => (
              <li key={item.id} className="picture-preview">
                <img src={item.url} alt={item.file.name} width={100} height={103} />
                <button
                  type="button"
                  className="picture-preview__remove"
                  onClick={() => onRemove(item.id)}
                  aria-label={`حذف ${item.file.name}`}
                  disabled={disabled}
                >
                  <Trash2 size={14} aria-hidden="true" />
                </button>
              </li>
            ))}
          </ul>
        ) : null}
      </div>
      {error ? (
        <p className="form-error" role="alert">
          {error}
        </p>
      ) : null}
      <span className="picture-uploader__limit">
        تعداد عکس‌های انتخاب‌شده نباید بیشتر از {max.toLocaleString('fa-IR')} باشد.
      </span>
    </div>
  );
}
