'use client';

import { useState } from 'react';

import Container from '@components/Container';
import TourCard from '@components/TourCard';

import { useTranslations } from 'next-intl';

type AdventureTypeOption = {
  id: number;
  slug: string;
  nameENG: string;
  nameCRO: string;
};

type TourCategory = {
  id: number;
  slug: string;
  nameENG: string;
  nameCRO: string;
};

type TourListItem = {
  id: number;
  nameENG: string;
  nameCRO: string;
  descriptionENG: string;
  descriptionCRO: string;
  address: string;
  pricePerPersonInEuro: number;
  durationInMinutes: number;
  maxGuests: number;
  startTime: string;
  imageUrl: string;
  createdAt: string;
  categories: TourCategory[];
};

type TourListClientProps = {
  adventureTypes: AdventureTypeOption[];
  basePath: string;
  initialLocale: string;
  tours: TourListItem[];
};

const TourListClient = ({
  adventureTypes,
  basePath,
  initialLocale,
  tours,
}: TourListClientProps) => {
  const t = useTranslations('Tours');
  const [search, setSearch] = useState('');
  const [minPrice, setMinPrice] = useState('');
  const [maxPrice, setMaxPrice] = useState('');
  const [duration, setDuration] = useState('');
  const [sortBy, setSortBy] = useState('newest');
  const [sortOrder, setSortOrder] = useState<'asc' | 'desc'>('desc');
  const [selectedCategories, setSelectedCategories] = useState<string[]>([]);

  const normalizedSearch = search.trim().toLowerCase();
  const parsedMinPrice = minPrice ? Number(minPrice) : undefined;
  const parsedMaxPrice = maxPrice ? Number(maxPrice) : undefined;

  const filteredTours = tours
    .filter(tour => {
      if (normalizedSearch) {
        const searchableText = [
          tour.nameENG,
          tour.nameCRO,
          tour.descriptionENG,
          tour.descriptionCRO,
          tour.address,
        ]
          .join(' ')
          .toLowerCase();

        if (!searchableText.includes(normalizedSearch)) {
          return false;
        }
      }

      if (
        typeof parsedMinPrice === 'number' &&
        Number.isFinite(parsedMinPrice) &&
        tour.pricePerPersonInEuro < parsedMinPrice
      ) {
        return false;
      }

      if (
        typeof parsedMaxPrice === 'number' &&
        Number.isFinite(parsedMaxPrice) &&
        tour.pricePerPersonInEuro > parsedMaxPrice
      ) {
        return false;
      }

      if (duration && !matchesDuration(tour.durationInMinutes, duration)) {
        return false;
      }

      if (
        selectedCategories.length &&
        !tour.categories.some(category =>
          selectedCategories.includes(category.slug)
        )
      ) {
        return false;
      }

      return true;
    })
    .sort((firstTour, secondTour) => {
      const direction = sortOrder === 'asc' ? 1 : -1;

      switch (sortBy) {
        case 'name':
          return (
            firstTour.nameENG.localeCompare(secondTour.nameENG) * direction
          );
        case 'price':
          return (
            (firstTour.pricePerPersonInEuro - secondTour.pricePerPersonInEuro) *
            direction
          );
        case 'duration':
          return (
            (firstTour.durationInMinutes - secondTour.durationInMinutes) *
            direction
          );
        case 'newest':
        default:
          return (
            (new Date(firstTour.createdAt).getTime() -
              new Date(secondTour.createdAt).getTime()) *
            direction
          );
      }
    });

  const resetFilters = () => {
    setSearch('');
    setMinPrice('');
    setMaxPrice('');
    setDuration('');
    setSortBy('newest');
    setSortOrder('desc');
    setSelectedCategories([]);
  };

  const toggleCategory = (slug: string) => {
    setSelectedCategories(currentCategories =>
      currentCategories.includes(slug)
        ? currentCategories.filter(category => category !== slug)
        : [...currentCategories, slug]
    );
  };

  return (
    <Container as="section" className="mb-[64px] md:mb-[72px]">
      <h2 className="text-center mb-[32px] md:text-[56px] md:leading-[70px] tracking-[-0.04em] uppercase text-[28px] leading-[35px]">
        {t('titleTextOne')}{' '}
        <span className="font-flood md:text-[68px] md:leading-[81px] text-[34px] leading-[40px] text-blue-100">
          {t('titleTextTwo')}
        </span>
      </h2>

      <div className="bg-white-100 p-4 md:p-6 mb-8 md:mb-12 space-y-6">
        <div className="flex flex-col gap-2">
          <h3 className="text-xl font-semibold uppercase tracking-[-0.04em]">
            {t('filtersTitle')}
          </h3>
          <p className="text-sm text-[#454553]">{t('filtersDescription')}</p>
        </div>

        <div className="grid gap-4 md:grid-cols-2 xl:grid-cols-5">
          <div className="xl:col-span-2">
            <label className="block text-sm font-medium text-[#454553] mb-2">
              {t('searchLabel')}
            </label>
            <input
              type="text"
              value={search}
              onChange={event => setSearch(event.target.value)}
              placeholder={t('searchPlaceholder')}
              className="w-full border border-[#D8D8DC] px-4 py-3"
            />
          </div>
          <div>
            <label className="block text-sm font-medium text-[#454553] mb-2">
              {t('minPriceLabel')}
            </label>
            <input
              type="number"
              min="0"
              value={minPrice}
              onChange={event => setMinPrice(event.target.value)}
              className="w-full border border-[#D8D8DC] px-4 py-3"
            />
          </div>
          <div>
            <label className="block text-sm font-medium text-[#454553] mb-2">
              {t('maxPriceLabel')}
            </label>
            <input
              type="number"
              min="0"
              value={maxPrice}
              onChange={event => setMaxPrice(event.target.value)}
              className="w-full border border-[#D8D8DC] px-4 py-3"
            />
          </div>
          <div>
            <label className="block text-sm font-medium text-[#454553] mb-2">
              {t('durationLabel')}
            </label>
            <select
              value={duration}
              onChange={event => setDuration(event.target.value)}
              className="w-full border border-[#D8D8DC] px-4 py-3 bg-white-100"
            >
              <option value="">{t('allDurations')}</option>
              <option value="short">{t('durationShort')}</option>
              <option value="medium">{t('durationMedium')}</option>
              <option value="long">{t('durationLong')}</option>
              <option value="full-day">{t('durationFullDay')}</option>
            </select>
          </div>
        </div>

        <div className="grid gap-4 md:grid-cols-2 xl:grid-cols-3">
          <div className="xl:col-span-2">
            <p className="block text-sm font-medium text-[#454553] mb-2">
              {t('categoriesLabel')}
            </p>
            <div className="flex flex-wrap gap-3">
              {adventureTypes.map(adventureType => (
                <label
                  key={adventureType.id}
                  className="flex items-center gap-2 border border-[#D8D8DC] px-3 py-2 text-sm"
                >
                  <input
                    type="checkbox"
                    checked={selectedCategories.includes(adventureType.slug)}
                    onChange={() => toggleCategory(adventureType.slug)}
                  />
                  <span>
                    {initialLocale === 'en'
                      ? adventureType.nameENG
                      : adventureType.nameCRO}
                  </span>
                </label>
              ))}
            </div>
          </div>
          <div className="grid gap-4 md:grid-cols-2 xl:grid-cols-1">
            <div>
              <label className="block text-sm font-medium text-[#454553] mb-2">
                {t('sortByLabel')}
              </label>
              <select
                value={sortBy}
                onChange={event => setSortBy(event.target.value)}
                className="w-full border border-[#D8D8DC] px-4 py-3 bg-white-100"
              >
                <option value="newest">{t('sortNewest')}</option>
                <option value="name">{t('sortName')}</option>
                <option value="price">{t('sortPrice')}</option>
                <option value="duration">{t('sortDuration')}</option>
              </select>
            </div>
            <div>
              <label className="block text-sm font-medium text-[#454553] mb-2">
                {t('sortOrderLabel')}
              </label>
              <select
                value={sortOrder}
                onChange={event =>
                  setSortOrder(event.target.value as 'asc' | 'desc')
                }
                className="w-full border border-[#D8D8DC] px-4 py-3 bg-white-100"
              >
                <option value="desc">{t('sortDescending')}</option>
                <option value="asc">{t('sortAscending')}</option>
              </select>
            </div>
          </div>
        </div>

        <div className="flex flex-wrap gap-3">
          <button
            type="button"
            onClick={resetFilters}
            className="px-5 py-3 border border-[#454553] uppercase text-sm tracking-[0.08em]"
          >
            {t('resetFilters')}
          </button>
        </div>
      </div>

      {filteredTours.length ? (
        <ul className="grid gap-8 md:gap-12 sm:grid-cols-1 md:grid-cols-2 lg:grid-cols-3">
          {filteredTours.map(tour => (
            <TourCard
              key={tour.id}
              categories={tour.categories.map(category =>
                initialLocale === 'en' ? category.nameENG : category.nameCRO
              )}
              durationInMinutes={tour.durationInMinutes}
              href={`${basePath === '/' ? '/tours' : basePath}/${tour.id}`}
              image={tour.imageUrl}
              maxGuests={tour.maxGuests}
              name={initialLocale === 'en' ? tour.nameENG : tour.nameCRO}
              pricePerPersonInEuro={tour.pricePerPersonInEuro}
              startTime={tour.startTime}
            />
          ))}
        </ul>
      ) : (
        <p className="text-center text-[#454553]">{t('noResults')}</p>
      )}
    </Container>
  );
};

function matchesDuration(durationInMinutes: number, durationFilter: string) {
  switch (durationFilter) {
    case 'short':
      return durationInMinutes <= 120;
    case 'medium':
      return durationInMinutes > 120 && durationInMinutes <= 240;
    case 'long':
      return durationInMinutes > 240 && durationInMinutes <= 360;
    case 'full-day':
      return durationInMinutes > 360;
    default:
      return true;
  }
}

export default TourListClient;
