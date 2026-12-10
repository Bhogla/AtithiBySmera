export type SegmentFaq = { q: string; a: string; todo?: boolean };

export type Segment = {
  slug: string;
  title: string;
  line: string;
  intro: string;
  needs: string[];
  suggestedCategories: string[]; // category slugs
  image: string;
  faqs: SegmentFaq[];
};

export const SEGMENTS: Segment[] = [
  {
    slug: 'business-hotels',
    title: 'Business hotels',
    line: 'Durable, efficient rooms for high occupancy.',
    intro: 'Business hotels run on turnover. Rooms have to look right every day, not just on opening night. We pick materials that take daily wear, layouts that clean fast, and lighting that works for a laptop and a nightcap.',
    needs: ['Finishes that hold up to daily turnover', 'Efficient layouts and quick housekeeping flows', 'Quiet, well-lit workspaces at every desk', 'Simple room controls guests use without a card key'],
    suggestedCategories: ['flooring', 'furniture', 'bedding-linen', 'doors-safety'],
    image: '/images/segments/business-hotels.webp',
    faqs: [
      { q: 'Can finishes be chosen for easy housekeeping?', a: 'Yes. We pick floors, upholstery and wall finishes that clean fast and hold their colour after thousands of check-ins.' },
      { q: 'Do you plan the room for both laptop and leisure use?', a: 'Yes. The desk and lighting are set up for a working guest; the bed and lounge for the rest of the stay.' },
    ],
  },
  {
    slug: 'resorts-retreats',
    title: 'Resorts & retreats',
    line: 'Natural materials for leisure stays.',
    intro: 'Resorts are about stepping away. Rooms lean into warm wood, natural stone, soft textiles and layered, low light. Verandahs, bath and bedroom tie together as one calm space.',
    needs: ['Warm wood, natural stone and soft textiles', 'Indoor-outdoor comfort', 'Layered, warm lighting for evenings', 'Bath as a destination, not an afterthought'],
    suggestedCategories: ['walls', 'lighting-electricals', 'bedding-linen', 'bathroom'],
    image: '/images/segments/resorts-retreats.webp',
    faqs: [
      { q: 'Do you plan for rooms with balconies or verandahs?', a: 'Yes. We treat the balcony as part of the room so materials, lighting and furniture read as one space.' },
    ],
  },
  {
    slug: 'heritage-boutique',
    title: 'Heritage & boutique',
    line: 'Custom pieces with character.',
    intro: 'Heritage and boutique properties ask for their own voice. Each room type can carry its own story: bespoke furniture, panelled walls, signature lighting, and the odd detail that makes it photograph well.',
    needs: ['Bespoke furniture built to room drawings', 'Fluted, panelled and upholstered walls', 'Signature lighting and ceiling moments', 'Material choices with a strong point of view'],
    suggestedCategories: ['furniture', 'walls', 'lighting-electricals', 'ceilings'],
    image: '/images/segments/heritage-boutique.webp',
    faqs: [
      { q: 'Can each room type have a different look?', a: 'Yes. We plan room-type by room-type, so materials and furniture can shift between a suite, a standard and a heritage room.' },
    ],
  },
  {
    slug: 'serviced-apartments',
    title: 'Serviced apartments',
    line: 'Complete furnishing for long stays.',
    intro: 'Serviced apartments carry a guest for weeks. Storage is real storage, appliances are quiet, surfaces take cleaning, and nothing creaks after a month of use.',
    needs: ['Storage planned for a long stay', 'Quiet appliances and clean cable paths', 'Resilient floors and wall finishes', 'Linen and curtains built for repeat laundering'],
    suggestedCategories: ['furniture', 'appliances-amenities', 'flooring', 'bedding-linen'],
    image: '/images/segments/serviced-apartments.webp',
    faqs: [
      { q: 'Do you include kitchenette planning?', a: 'TODO(client): confirm kitchenette scope.', todo: true },
    ],
  },
  {
    slug: 'homestays-pilgrimage-lodges',
    title: 'Homestays & pilgrimage lodges',
    line: "Practical comfort for Uttarakhand's hill routes.",
    intro: "Homestays and pilgrimage lodges on Uttarakhand's hill routes carry a different brief. Warm bedding for cold nights, finishes that hold up through monsoon and winter, safe doors, clear signage, and a room that welcomes a tired traveller.",
    needs: ['Warm bedding for cold hill nights', 'Easy-upkeep floors and walls', 'Safe doors, smart locks and clear signage', 'Hot water, kettle and clean linen as first comforts'],
    suggestedCategories: ['bedding-linen', 'flooring', 'doors-safety', 'appliances-amenities'],
    image: '/images/segments/homestays-pilgrimage-lodges.webp',
    faqs: [
      { q: 'Can smaller properties work with Atithi?', a: 'TODO(client): confirm minimum room count for homestays.', todo: true },
    ],
  },
  {
    slug: 'hospitals',
    title: 'Hospitals',
    line: 'Patient-friendly interiors built to last.',
    intro: 'Hospitals need rooms that calm patients, clean easily and survive round-the-clock use. We pick anti-microbial surfaces, warm lighting that aids rest, and layouts that give staff quick access without crowding the bed.',
    needs: ['Anti-microbial, easy-clean surfaces', 'Warm, restful lighting for patient rooms', 'Durable flooring for heavy foot traffic', 'Clear wayfinding and safety signage'],
    suggestedCategories: ['flooring', 'lighting-electricals', 'walls', 'doors-safety'],
    image: '/images/segments/hospitals.webp',
    faqs: [
      { q: 'Do you use anti-microbial materials?', a: 'Yes. Wall panels, flooring and laminates are chosen for surfaces that resist bacterial growth and clean with standard hospital-grade disinfectants.' },
      { q: 'Can rooms be designed for both patient comfort and clinical access?', a: 'Yes. We plan the bed wall, storage and lighting so nursing staff can reach equipment quickly while the room still feels calm for the patient.' },
    ],
  },
];
