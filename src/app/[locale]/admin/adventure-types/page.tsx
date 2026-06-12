import { getAdventureTypes } from '@server/actions/adventure-type';

import AdventureTypesManager from '../components/AdventureTypesManager';

const AdventureTypesPage = async () => {
  const adventureTypes = await getAdventureTypes();

  return <AdventureTypesManager adventureTypes={adventureTypes} />;
};

export default AdventureTypesPage;
