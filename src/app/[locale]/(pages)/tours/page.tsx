import { Suspense } from 'react';

import Spinner from '@components/Spinner';
import TourList from '@components/TourList';

import { TOURS_PAGE_PATH } from '@utils/constants';

import ToursHeroSection from '@sections/tours/ToursHeroSection';

const ToursPage = () => {
  return (
    <main>
      <ToursHeroSection />
      <Suspense
        fallback={
          <div className="w-full h-[50vh] flex items-center justify-center">
            <Spinner />
          </div>
        }
      >
        <TourList basePath={TOURS_PAGE_PATH} />
      </Suspense>
    </main>
  );
};

export default ToursPage;
