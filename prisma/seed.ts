import { PrismaClient } from '@prisma/client';

const prisma = new PrismaClient();

const adventureTypes = [
  {
    slug: 'planinarenje',
    nameENG: 'Hiking',
    nameCRO: 'Planinarenje',
  },
  {
    slug: 'trekking',
    nameENG: 'Trekking',
    nameCRO: 'Trekking',
  },
  {
    slug: 'penjanje',
    nameENG: 'Climbing',
    nameCRO: 'Penjanje',
  },
  {
    slug: 'via-ferrata',
    nameENG: 'Via Ferrata',
    nameCRO: 'Via ferrata',
  },
  {
    slug: 'alpinizam',
    nameENG: 'Mountaineering',
    nameCRO: 'Alpinizam',
  },
  {
    slug: 'biciklizam',
    nameENG: 'Cycling',
    nameCRO: 'Biciklizam',
  },
  {
    slug: 'kajak',
    nameENG: 'Kayaking',
    nameCRO: 'Kajak',
  },
];

const tours = [
  {
    nameENG: 'Mosor Sunrise Hike',
    nameCRO: 'Mosorski izlazak u zoru',
    address: 'Mosor, Split, Hrvatska',
    descriptionENG:
      'Start the morning above Split with a guided sunrise hike across Mosor trails, panoramic sea views, and a relaxed summit breakfast.',
    descriptionCRO:
      'Dočekajte jutro iznad Splita uz vođeno planinarenje po mosorskim stazama, panoramske poglede na more i opušteni doručak na vrhu.',
    pricePerPersonInEuro: 35,
    maxGuests: 12,
    durationInMinutes: 210,
    latitude: 43.5135,
    longitude: 16.6322,
    startTime: '05:30',
    imageUrl:
      'https://unsplash.com/photos/6Fo0wEkFDuY/download?force=true&w=1600',
    categorySlugs: ['planinarenje'],
  },
  {
    nameENG: 'Kozjak Ridge Trek',
    nameCRO: 'Grebenski trekking Kozjaka',
    address: 'Kozjak, Kaštela, Hrvatska',
    descriptionENG:
      'A full ridge trekking route above Kastela with rocky passages, sea-facing viewpoints, and enough elevation for a rewarding half-day challenge.',
    descriptionCRO:
      'Cjelodnevni grebenski trekking iznad Kaštela s kamenitim dionicama, vidikovcima prema moru i dovoljno uspona za pravi poludnevni izazov.',
    pricePerPersonInEuro: 48,
    maxGuests: 10,
    durationInMinutes: 300,
    latitude: 43.5732,
    longitude: 16.394,
    startTime: '07:00',
    imageUrl:
      'https://unsplash.com/photos/MlOfRf86J2s/download?force=true&w=1600',
    categorySlugs: ['trekking', 'planinarenje'],
  },
  {
    nameENG: 'Marjan Cliff Climbing Session',
    nameCRO: 'Penjačka sesija na Marjanu',
    address: 'Marjan, Split, Hrvatska',
    descriptionENG:
      'Learn movement, belaying, and technique on a guided outdoor climbing session tailored to beginners and intermediate climbers on Marjan rock.',
    descriptionCRO:
      'Naučite kretanje, osiguravanje i tehniku na vođenoj outdoor penjačkoj sesiji prilagođenoj početnicima i rekreativcima na marjanskoj stijeni.',
    pricePerPersonInEuro: 55,
    maxGuests: 8,
    durationInMinutes: 180,
    latitude: 43.5071,
    longitude: 16.4188,
    startTime: '09:00',
    imageUrl:
      'https://unsplash.com/photos/4KhBmnviiwE/download?force=true&w=1600',
    categorySlugs: ['penjanje'],
  },
  {
    nameENG: 'Omis Via Ferrata Traverse',
    nameCRO: 'Via ferrata prijelaz Omiš',
    address: 'Omiš, Hrvatska',
    descriptionENG:
      'Clip in and cross exposed limestone sections above Omis with a certified guide, full via ferrata equipment, and dramatic canyon views.',
    descriptionCRO:
      'Osigurajte se i prijeđite izložene vapnenačke dionice iznad Omiša uz licenciranog vodiča, kompletnu via ferrata opremu i impresivne poglede na kanjon.',
    pricePerPersonInEuro: 65,
    maxGuests: 6,
    durationInMinutes: 240,
    latitude: 43.4442,
    longitude: 16.6929,
    startTime: '08:30',
    imageUrl:
      'https://unsplash.com/photos/PX3mTMPgP8M/download?force=true&w=1600',
    categorySlugs: ['via-ferrata', 'penjanje'],
  },
  {
    nameENG: 'Biokovo Alpine Traverse',
    nameCRO: 'Biokovski alpinistički prijelaz',
    address: 'Biokovo, Hrvatska',
    descriptionENG:
      'A high-mountain route for experienced adventurers combining demanding ascent, exposed terrain, and a long alpine traverse across Biokovo.',
    descriptionCRO:
      'Visokogorska tura za iskusnije avanturiste koja spaja zahtjevan uspon, izložen teren i dugi alpinistički prijelaz preko Biokova.',
    pricePerPersonInEuro: 90,
    maxGuests: 5,
    durationInMinutes: 420,
    latitude: 43.3402,
    longitude: 17.0538,
    startTime: '06:00',
    imageUrl:
      'https://unsplash.com/photos/6b1NST5YEXY/download?force=true&w=1600',
    categorySlugs: ['alpinizam', 'trekking'],
  },
  {
    nameENG: 'Brac Coastal MTB Ride',
    nameCRO: 'Bračka obalna MTB vožnja',
    address: 'Brač, Hrvatska',
    descriptionENG:
      'Ride coastal gravel and singletrack above the Adriatic on a guided mountain biking route with photo stops, support, and local trail knowledge.',
    descriptionCRO:
      'Vozite obalni makadam i singletrack iznad Jadrana na vođenoj MTB turi uz foto pauze, podršku i lokalno poznavanje staza.',
    pricePerPersonInEuro: 58,
    maxGuests: 10,
    durationInMinutes: 210,
    latitude: 43.287,
    longitude: 16.65,
    startTime: '10:00',
    imageUrl:
      'https://unsplash.com/photos/S9v_EPJfGys/download?force=true&w=1600',
    categorySlugs: ['biciklizam'],
  },
  {
    nameENG: 'Hvar Sea Kayak Explorer',
    nameCRO: 'Hvarski morski kajak explorer',
    address: 'Hvar, Hrvatska',
    descriptionENG:
      'Paddle across turquoise coves, hidden beaches, and calm island channels on a sea kayak tour designed for beginners and active travelers.',
    descriptionCRO:
      'Veslajte kroz tirkizne uvale, skrivene plaže i mirne otočne prolaze na morskoj kajak turi osmišljenoj za početnike i aktivne putnike.',
    pricePerPersonInEuro: 52,
    maxGuests: 12,
    durationInMinutes: 180,
    latitude: 43.1729,
    longitude: 16.441,
    startTime: '16:00',
    imageUrl:
      'https://unsplash.com/photos/NgngdOH3wt4/download?force=true&w=1600',
    categorySlugs: ['kajak'],
  },
];

async function main() {
  try {
    const categoriesBySlug = new Map<string, number>();

    for (const adventureType of adventureTypes) {
      const category = await prisma.adventureType.upsert({
        where: { slug: adventureType.slug },
        update: {
          nameCRO: adventureType.nameCRO,
          nameENG: adventureType.nameENG,
        },
        create: adventureType,
      });

      categoriesBySlug.set(category.slug, category.id);
    }

    for (const tour of tours) {
      const categoryIds = tour.categorySlugs.map(slug => {
        const categoryId = categoriesBySlug.get(slug);

        if (!categoryId) {
          throw new Error(`Adventure type "${slug}" is missing from seed map.`);
        }

        return categoryId;
      });

      const existingTour = await prisma.tour.findFirst({
        where: {
          nameENG: tour.nameENG,
        },
      });

      const baseData = {
        nameENG: tour.nameENG,
        nameCRO: tour.nameCRO,
        address: tour.address,
        descriptionENG: tour.descriptionENG,
        descriptionCRO: tour.descriptionCRO,
        pricePerPersonInEuro: tour.pricePerPersonInEuro,
        maxGuests: tour.maxGuests,
        durationInMinutes: tour.durationInMinutes,
        latitude: tour.latitude,
        longitude: tour.longitude,
        startTime: tour.startTime,
        imageUrl: tour.imageUrl,
      };

      const createData = {
        ...baseData,
        adventureTypes: {
          create: categoryIds.map(adventureTypeId => ({
            adventureType: {
              connect: {
                id: adventureTypeId,
              },
            },
          })),
        },
      };

      const updateData = {
        ...baseData,
        adventureTypes: {
          deleteMany: {},
          create: categoryIds.map(adventureTypeId => ({
            adventureType: {
              connect: {
                id: adventureTypeId,
              },
            },
          })),
        },
      };

      if (existingTour) {
        await prisma.tour.update({
          where: {
            id: existingTour.id,
          },
          data: updateData,
        });
      } else {
        await prisma.tour.create({
          data: createData,
        });
      }
    }

    console.log('Adventure types seeded:', adventureTypes.length);
    console.log('Tours seeded:', tours.length);
    console.log('Database has been seeded. 🌱');
  } catch (error) {
    console.error('Error while seeding data:\n', error);
    throw error;
  } finally {
    await prisma.$disconnect();
  }
}

main().catch(err => {
  console.warn('Error while generating seed:\n', err);
  process.exitCode = 1;
});
