import { HOME_PAGE_PATH } from '@utils/constants';

import Container from '@components/Container';
import TourList from '@components/TourList';

const Tours = () => {
  return (
    <Container as="main" className="mb-[120px] md:mb-[176px] p-0">
      <TourList basePath={HOME_PAGE_PATH} />
    </Container>
  );
};

export default Tours;
