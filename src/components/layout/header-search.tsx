'use client';

import { Search, X } from 'lucide-react';
import { usePathname, useRouter } from 'next/navigation';
import { useEffect, useId, useRef, useState } from 'react';

import { MOST_SEARCHED } from '@/config/site';

export function HeaderSearch({
  initialValue = '',
  className,
  inputId,
}: {
  initialValue?: string;
  className?: string;
  inputId?: string;
}) {
  const [value, setValue] = useState(initialValue);
  const [open, setOpen] = useState(false);
  const wrapperRef = useRef<HTMLDivElement>(null);
  const formId = useId();
  const router = useRouter();
  const pathname = usePathname();

  useEffect(() => {
    if (!open) return;
    const onPointerDown = (event: MouseEvent | TouchEvent) => {
      if (!wrapperRef.current?.contains(event.target as Node)) setOpen(false);
    };
    const onKeyDown = (event: KeyboardEvent) => {
      if (event.key === 'Escape') setOpen(false);
    };
    document.addEventListener('mousedown', onPointerDown);
    document.addEventListener('touchstart', onPointerDown);
    document.addEventListener('keydown', onKeyDown);
    return () => {
      document.removeEventListener('mousedown', onPointerDown);
      document.removeEventListener('touchstart', onPointerDown);
      document.removeEventListener('keydown', onKeyDown);
    };
  }, [open]);

  const navigate = (term: string) => {
    const trimmed = term.trim();
    const params =
      pathname === '/listings'
        ? new URLSearchParams(window.location.search)
        : new URLSearchParams();
    if (trimmed) params.set('value', trimmed);
    else params.delete('value');
    params.delete('page');
    const search = params.toString();
    router.push(search ? `/listings?${search}` : '/listings');
    setOpen(false);
  };

  const clear = () => {
    setValue('');
    if (pathname === '/listings') navigate('');
  };

  return (
    <div className={`header-search ${className ?? ''}`} ref={wrapperRef}>
      <form
        id={formId}
        className="header-search__form"
        role="search"
        onSubmit={(event) => {
          event.preventDefault();
          navigate(value);
        }}
      >
        <input
          id={inputId}
          className="header-search__input"
          type="search"
          autoComplete="off"
          placeholder="جستجو در تمام آگهی ها..."
          aria-label="جستجو در تمام آگهی‌ها"
          value={value}
          onChange={(event) => {
            setValue(event.target.value);
            if (!open) setOpen(true);
          }}
          onFocus={() => setOpen(true)}
        />
        {value ? (
          <button type="button" className="header-search__clear" onClick={clear} aria-label="پاک کردن جستجو">
            <X size={16} aria-hidden="true" />
          </button>
        ) : null}
      </form>
      <button
        type="submit"
        form={formId}
        className="header-search__submit"
        aria-label="جستجوی آگهی‌ها"
      >
        <Search size={17} aria-hidden="true" />
      </button>

      {open ? (
        <>
          <div className="searchbar-overlay" onClick={() => setOpen(false)} aria-hidden="true" />
          <div className="header-search__dropdown">
            <section>
              <span className="header-search__dropdown-title">بیشترین جستجوهای دیوار</span>
              <ul className="header-search__suggestions">
                {MOST_SEARCHED.map((term) => (
                  <li key={term}>
                    <button type="button" onClick={() => navigate(term)}>
                      {term}
                    </button>
                  </li>
                ))}
              </ul>
            </section>
          </div>
        </>
      ) : null}
    </div>
  );
}
