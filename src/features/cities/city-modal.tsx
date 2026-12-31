'use client';

import { Check, ChevronLeft, Search, X } from 'lucide-react';
import { useMemo, useState } from 'react';

import { ErrorState, Skeleton } from '@/components/ui/states';
import { Modal } from '@/components/ui/modal';
import { useCityStore } from '@/features/cities/store';
import { useLocation } from '@/features/locations/api';
import { useUiStore } from '@/features/ui/store';
import { cn } from '@/lib/utils/cn';
import type { City, SelectedCity } from '@/types/api';

function cityKey(city: SelectedCity) {
  return city.id;
}

function CityModalContent({ onClose }: { onClose: () => void }) {
  const storedCities = useCityStore((state) => state.cities);
  const setCities = useCityStore((state) => state.setCities);
  const { data, isLoading, isError, refetch } = useLocation();
  const [draft, setDraft] = useState<SelectedCity[]>(storedCities);
  const [provinceId, setProvinceId] = useState<number | null>(null);
  const [search, setSearch] = useState('');

  const selectedIds = useMemo(() => new Set(draft.map((city) => city.id)), [draft]);
  const query = search.trim();

  const cities = useMemo(() => data?.cities ?? [], [data?.cities]);
  const provinces = useMemo(() => data?.provinces ?? [], [data?.provinces]);
  const selectedProvince = provinces.find((province) => province.id === provinceId) ?? null;
  const provinceCities = useMemo(
    () => (provinceId === null ? [] : cities.filter((city) => city.province_id === provinceId)),
    [cities, provinceId],
  );
  const filteredCities = useMemo(
    () => (query ? cities.filter((city) => city.name.includes(query)) : []),
    [cities, query],
  );

  const toggleCity = (city: Pick<City, 'id' | 'name'>) => {
    setDraft((current) =>
      current.some((item) => item.id === city.id)
        ? current.filter((item) => item.id !== city.id)
        : [...current, { id: city.id, name: city.name }],
    );
  };

  const allProvinceSelected =
    provinceCities.length > 0 && provinceCities.every((city) => selectedIds.has(city.id));

  const toggleProvince = () => {
    if (provinceId === null) return;
    if (allProvinceSelected) {
      const provinceCityIds = new Set(provinceCities.map((city) => city.id));
      setDraft((current) => current.filter((city) => !provinceCityIds.has(city.id)));
    } else {
      setDraft((current) => {
        const existing = new Set(current.map((city) => city.id));
        const additions = provinceCities
          .filter((city) => !existing.has(city.id))
          .map((city) => ({ id: city.id, name: city.name }));
        return [...current, ...additions];
      });
    }
  };

  const accept = () => {
    if (!draft.length) return;
    setCities(draft);
    onClose();
    if (typeof window !== 'undefined') {
      const url = new URL(window.location.href);
      url.searchParams.set('cities', draft.map((city) => city.id).join('|'));
      window.history.replaceState(null, '', url.toString());
    }
  };

  const renderCityRow = (city: City) => {
    const checked = selectedIds.has(city.id);
    return (
      <li key={city.id}>
        <button
          type="button"
          role="checkbox"
          aria-checked={checked}
          className="city-row"
          onClick={() => toggleCity(city)}
        >
          <span>{city.name}</span>
          <span className={cn('city-check', checked && 'city-check--active')} aria-hidden="true">
            {checked ? <Check size={14} strokeWidth={3} /> : null}
          </span>
        </button>
      </li>
    );
  };

  return (
    <div className="city-modal-content">
      <div className="city-modal-header">
        <div className="city-modal-title-row">
          <h2 className="city-modal-title">انتخاب شهر</h2>
          {draft.length > 0 ? (
            <button type="button" className="city-modal-clear" onClick={() => setDraft([])}>
              حذف همه
            </button>
          ) : null}
        </div>
        {draft.length === 0 ? (
          <p className="city-modal-error" role="alert">
            حداقل یک شهر را انتخاب کنید.
          </p>
        ) : null}
        <div className="city-selected" aria-label="شهرهای انتخاب‌شده">
          {draft.map((city) => (
            <span key={cityKey(city)} className="city-chip">
              <span>{city.name}</span>
              <button
                type="button"
                aria-label={`حذف ${city.name}`}
                onClick={() => toggleCity(city)}
              >
                <X size={16} aria-hidden="true" />
              </button>
            </span>
          ))}
        </div>
        <div className="city-search">
          <Search size={18} aria-hidden="true" />
          <input
            type="search"
            value={search}
            onChange={(event) => setSearch(event.target.value)}
            placeholder="جستجو در شهرها"
            aria-label="جستجو در شهرها"
            autoComplete="off"
            data-autofocus
          />
        </div>
      </div>

      <div className="city-modal-list" role="region" aria-label="فهرست شهرها">
        {isLoading ? (
          <div className="city-modal-skeletons" aria-hidden="true">
            {Array.from({ length: 6 }, (_, index) => (
              <Skeleton key={index} className="skeleton--row" />
            ))}
          </div>
        ) : isError ? (
          <ErrorState message="دریافت فهرست شهرها انجام نشد." onRetry={() => void refetch()} />
        ) : query ? (
          filteredCities.length ? (
            <ul className="city-list">{filteredCities.map(renderCityRow)}</ul>
          ) : (
            <p className="city-empty">شهری با این نام پیدا نشد.</p>
          )
        ) : selectedProvince ? (
          <ul className="city-list">
            <li>
              <button type="button" className="city-back" onClick={() => setProvinceId(null)}>
                <span>بازگشت به تمام استان‌ها</span>
                <ChevronLeft size={18} aria-hidden="true" />
              </button>
            </li>
            <li>
              <button
                type="button"
                role="checkbox"
                aria-checked={allProvinceSelected}
                className="city-row city-row--all"
                onClick={toggleProvince}
              >
                <span>تمامی شهرهای {selectedProvince.name}</span>
                <span
                  className={cn('city-check', allProvinceSelected && 'city-check--active')}
                  aria-hidden="true"
                >
                  {allProvinceSelected ? <Check size={14} strokeWidth={3} /> : null}
                </span>
              </button>
            </li>
            {provinceCities.length ? (
              provinceCities.map(renderCityRow)
            ) : (
              <li className="city-empty">برای این استان شهری ثبت نشده است.</li>
            )}
          </ul>
        ) : (
          <ul className="city-list">
            {provinces.length ? (
              provinces.map((province) => (
                <li key={province.id}>
                  <button
                    type="button"
                    className="city-province"
                    onClick={() => setProvinceId(province.id)}
                  >
                    <span>{province.name}</span>
                    <ChevronLeft size={18} aria-hidden="true" />
                  </button>
                </li>
              ))
            ) : (
              <li className="city-empty">استانی ثبت نشده است.</li>
            )}
          </ul>
        )}
      </div>

      <div className="city-modal-footer">
        <button type="button" className="city-modal-btn city-modal-btn--cancel" onClick={onClose}>
          انصراف
        </button>
        <button
          type="button"
          className="city-modal-btn city-modal-btn--accept"
          onClick={accept}
          disabled={draft.length === 0 || isLoading}
        >
          تایید
        </button>
      </div>
    </div>
  );
}

export function CityModal() {
  const open = useUiStore((state) => state.cityModalOpen);
  const closeCityModal = useUiStore((state) => state.closeCityModal);

  return (
    <Modal
      open={open}
      onClose={closeCityModal}
      hideCloseButton
      panelClassName="city-modal-panel"
      overlayClassName="city-modal-overlay"
    >
      <CityModalContent onClose={closeCityModal} />
    </Modal>
  );
}
