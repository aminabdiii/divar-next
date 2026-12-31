'use client';

import { ChevronLeft, MapPin, Search, X } from 'lucide-react';
import { useRouter } from 'next/navigation';
import { useMemo, useState } from 'react';

import { ErrorState, Skeleton } from '@/components/ui/states';
import { useCityStore } from '@/features/cities/store';
import { useLocation } from '@/features/locations/api';
import type { City } from '@/types/api';

function NoCityIllustration() {
  return (
    <svg
      className="home-search__empty-art"
      width="200"
      height="200"
      viewBox="0 0 200 200"
      fill="none"
      xmlns="http://www.w3.org/2000/svg"
      aria-hidden="true"
    >
      <path
        opacity="0.32"
        d="M133.655 143.594c-1.303-.872-2.605-1.733-3.917-2.605-2.742-1.811-5.494-3.633-8.235-5.444-2.429-1.606-4.857-3.212-7.276-4.818-.568-.372-1.126-.793-1.714-1.156-.196-.127-.391-.244-.597-.362-.813-.46-1.714-.284-2.536.147l-1.763-1.077c1.822-2.203 2.742-4.602 2.752-7.011l.059-6.16c0-.009 0-.029 0-.039v-.019c.019-4.25-2.762-8.52-8.363-11.81-11.241-6.6-29.68-6.786-40.961-.401-5.62 3.182-8.47 7.403-8.529 11.643l-.059 6.218c-.059 4.269 2.703 8.568 8.294 11.848 10.86 6.375 28.603 6.698 40.031.872.039.019.078.059.117.078l4.319 2.624c.098 1.058.617 1.988 1.439 2.654l22.689 12.75c.587.323 1.39.244 2.242-.304 1.694-1.087 3.006-3.643 2.918-5.66-.029-.979-.382-1.635-.91-1.968Z"
        fill="#CACFD2"
      />
      <path
        d="M63.993 104.112c9.577-5.415 25.234-5.259 34.782.342 3.76 2.214 6.002 4.946 6.776 7.775 1.273-4.318-.95-8.95-6.737-12.347-9.547-5.601-25.205-5.758-34.782-.343-5.807 3.28-8.098 7.873-6.923 12.211.832-2.82 3.114-5.504 6.884-7.638Z"
        fill="#D6DDE1"
      />
      <path
        d="M98.804 102.192c-9.548-5.601-25.206-5.757-34.782-.342-9.577 5.415-9.665 14.394-.196 19.956 9.469 5.562 25.127 5.709 34.782.343 9.655-5.366 9.743-14.346.196-19.957Z"
        fill="#AEE1E5"
        opacity="0.48"
      />
      <path
        fillRule="evenodd"
        clipRule="evenodd"
        d="M59.4 96.826c12.143-6.874 31.992-6.678 44.095.431 12.113 7.1 11.995 18.478-.245 25.293-12.24 6.816-32.079 6.61-44.094-.47-12.015-7.041-11.897-18.42.245-25.254Zm4.446 22.659c9.47 5.562 25.127 5.709 34.782.343 9.655-5.366 9.743-14.355.196-19.956-9.547-5.601-25.205-5.758-34.782-.343-9.577 5.415-9.665 14.395-.196 19.956Z"
        fill="#F1F4F5"
      />
      <path
        d="M114.736 125.606c-.215-.137-.421-.265-.636-.382-1.782-.999-3.907.773-5.023 2.046-1.244 1.43-2.262 3.369-2.116 5.317.089 1.166.656 2.194 1.557 2.928l24.422 13.719 4.563-8.529-14.082-8.761a85.02 85.02 0 0 0-8.685-6.338Z"
        fill="#DDE0E2"
      />
      <path
        d="M134.997 140.96c-1.822 1.165-3.232 3.917-3.134 6.1.098 2.184 1.665 3.016 3.496 1.841 1.831-1.175 3.241-3.917 3.134-6.1-.098-2.184-1.675-3.007-3.496-1.841Z"
        fill="#C3C8CA"
      />
    </svg>
  );
}

export function HomeCities() {
  const { data, isLoading, isError, refetch } = useLocation();
  const [query, setQuery] = useState('');
  const setCities = useCityStore((state) => state.setCities);
  const router = useRouter();

  const popularCities = useMemo(
    () => (data?.cities ?? []).filter((city) => city.popular),
    [data?.cities],
  );
  const results = useMemo(() => {
    const value = query.trim();
    if (!value) return [];
    return (data?.cities ?? []).filter((city) => city.name.startsWith(value));
  }, [data?.cities, query]);

  const selectCity = (city: Pick<City, 'id' | 'name'>) => {
    setCities([{ id: city.id, name: city.name }]);
    router.push('/listings');
  };

  const showResults = Boolean(query.trim()) && Boolean(data);

  return (
    <div className="home-discovery">
      <div className="home-search">
        <Search className="home-search__icon" size={20} aria-hidden="true" />
        <input
          id="home-city-search"
          className="home-search__input"
          type="text"
          placeholder="جستجوی شهر..."
          value={query}
          onChange={(event) => setQuery(event.target.value)}
          role="combobox"
          aria-expanded={showResults}
          aria-controls="home-city-results"
          aria-autocomplete="list"
          aria-label="جستجوی شهر"
          autoComplete="off"
        />
        {query ? (
          <button
            type="button"
            className="home-search__clear"
            onClick={() => setQuery('')}
            aria-label="پاک کردن جستجوی شهر"
          >
            <X size={17} aria-hidden="true" />
          </button>
        ) : null}
        {showResults ? (
          <ul className="home-search__results" id="home-city-results" role="listbox">
            {results.length ? (
              results.map((city) => (
                <li key={city.id} role="option" aria-selected="false">
                  <button type="button" onClick={() => selectCity(city)}>
                    <span>
                      <MapPin size={15} aria-hidden="true" />
                      {city.name}
                    </span>
                    <ChevronLeft size={16} aria-hidden="true" />
                  </button>
                </li>
              ))
            ) : (
              <li className="home-search__empty" role="presentation">
                <NoCityIllustration />
                <p>نتیجه‌ای برای جستجوی شما پیدا نشد.</p>
              </li>
            )}
          </ul>
        ) : null}
      </div>

      <div className="home-cities">
        <span className="home-cities__title">شهرهای پربازدید</span>
        {isLoading ? (
          <div className="home-cities__grid" aria-hidden="true">
            {Array.from({ length: 2 }, (_, index) => (
              <Skeleton key={index} className="skeleton--city" />
            ))}
          </div>
        ) : isError ? (
          <ErrorState compact message="دریافت فهرست شهرها انجام نشد." onRetry={() => void refetch()} />
        ) : popularCities.length ? (
          <ul className="home-cities__grid">
            {popularCities.map((city) => (
              <li key={city.id}>
                <button type="button" className="home-cities__link" onClick={() => selectCity(city)}>
                  <MapPin size={15} aria-hidden="true" />
                  {city.name}
                </button>
              </li>
            ))}
          </ul>
        ) : (
          <p className="home-cities__empty">در حال حاضر شهری برای نمایش وجود ندارد.</p>
        )}
      </div>
    </div>
  );
}
