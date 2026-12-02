export type Segment = {
  slug: string;
  title: string;
  line: string;
  needs: string[];
  suggestedCategories: string[]; // category slugs
  image: string;
};

export const SEGMENTS: Segment[] = [
  {
    slug: 'business-hotels',
    title: 'Business hotels',
    line: 'Durable, efficient rooms for high occupancy.',
    needs: ['Finishes that hold up to daily turnover', 'Efficient layouts', 'Quiet, well-lit workspaces'],
    suggestedCategories: ['flooring', 'furniture', 'bedding-linen', 'doors-safety'],
    image: '/images/segments/business-hotels.webp',
  },
  {
    slug: 'resorts-retreats',
    title: 'Resorts & retreats',
    line: 'Natural materials for leisure stays.',
    needs: ['Warm wood and soft textiles', 'Indoor-outdoor comfort', 'Layered, warm lighting'],
    suggestedCategories: ['walls', 'lighting-electricals', 'bedding-linen', 'bathroom'],
    image: '/images/segments/resorts-retreats.webp',
  },
  {
    slug: 'heritage-boutique',
    title: 'Heritage & boutique',
    line: 'Custom pieces with character.',
    needs: ['Bespoke furniture', 'Fluted and panelled walls', 'Signature lighting'],
    suggestedCategories: ['furniture', 'walls', 'lighting-electricals', 'ceilings'],
    image: '/images/segments/heritage-boutique.webp',
  },
  {
    slug: 'serviced-apartments',
    title: 'Serviced apartments',
    line: 'Complete furnishing for long stays.',
    needs: ['Storage that works for weeks', 'Quiet appliances', 'Resilient finishes'],
    suggestedCategories: ['furniture', 'appliances-amenities', 'flooring', 'bedding-linen'],
    image: '/images/segments/serviced-apartments.webp',
  },
  {
    slug: 'homestays-pilgrimage-lodges',
    title: 'Homestays & pilgrimage lodges',
    line: "Practical comfort for Uttarakhand's hill routes.",
    needs: ['Warm bedding for cold nights', 'Easy-upkeep floors and walls', 'Safe doors and signage'],
    suggestedCategories: ['bedding-linen', 'flooring', 'doors-safety', 'appliances-amenities'],
    image: '/images/segments/homestays-pilgrimage-lodges.webp',
  },
];
