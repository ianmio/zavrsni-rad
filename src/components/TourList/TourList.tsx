import { getLocale } from 'next-intl/server';

import { getAdventureTypes } from '@server/actions/adventure-type';
import { getTours } from '@server/actions/tour';

import TourListClient from './TourListClient';

type TourListProps = {
  basePath: string;
};

const TourList = async ({ basePath }: TourListProps) => {
  const [tours, adventureTypes, locale] = await Promise.all([
    getTours(),
    getAdventureTypes(),
    getLocale(),
  ]);

  const normalizedTours = tours.map(tour => ({
    id: tour.id,
    nameENG: tour.nameENG,
    nameCRO: tour.nameCRO,
    descriptionENG: tour.descriptionENG,
    descriptionCRO: tour.descriptionCRO,
    address: tour.address,
    pricePerPersonInEuro: tour.pricePerPersonInEuro,
    durationInMinutes: tour.durationInMinutes,
    maxGuests: tour.maxGuests,
    startTime: tour.startTime,
    imageUrl: tour.imageUrl,
    createdAt: tour.createdAt.toISOString(),
    categories: tour.categories,
  }));

  return (
    <TourListClient
      adventureTypes={adventureTypes}
      basePath={basePath}
      initialLocale={locale}
      tours={normalizedTours}
    />
  );
};

export default TourList;
