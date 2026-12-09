export type ProcessStep = {
  number: string;
  slug: string;
  title: string;
  line: string;
  detail: string;
};

export const PROCESS: ProcessStep[] = [
  {
    number: '01', slug: 'site-visit-brief', title: 'Site visit & brief',
    line: 'Room count, brand standards, budget and opening date.',
    detail: 'We visit the property, walk every room type and capture the brief: owner, brand standards, approvals already in place, budget band and target opening date.',
  },
  {
    number: '02', slug: 'room-layout-materials', title: 'Room layout & materials',
    line: 'Layouts, finishes and product selection for each room type.',
    detail: 'Per room type we draw the layout, pick materials from the Atithi catalogue and share options with sample images so owners can compare and decide.',
  },
  {
    number: '03', slug: 'mock-up-room', title: 'Mock-up room',
    line: 'One finished sample room for your approval.',
    detail: 'Before full production we furnish one complete sample room. Owners approve the finish, the feel and the details in the real space.',
  },
  {
    number: '04', slug: 'manufacture-sourcing', title: 'Manufacture & sourcing',
    line: 'Production and procurement with checks at every stage.',
    detail: 'Furniture is produced in the Atithi workshop. Bedding, bathroom and amenities are sourced from hospitality-grade suppliers. We check every batch before it ships.',
  },
  {
    number: '05', slug: 'room-wise-delivery', title: 'Room-wise delivery',
    line: 'Packed and labelled room by room, on your schedule.',
    detail: 'We pack and label by room number. Your team opens cartons at each door and finds the right pieces for that room, in the right order.',
  },
  {
    number: '06', slug: 'install-handover', title: 'Install & handover',
    line: 'On-site installation, snag list and handover.',
    detail: 'The Atithi crew installs, cleans, prepares a snag list with your team and walks every room before handover.',
  },
];
