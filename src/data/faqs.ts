// Home-page FAQs. Timing / commercial answers are TODO(client).
export type Faq = { q: string; a: string; todo?: boolean };

export const HOME_FAQS: Faq[] = [
  {
    q: 'How many rooms do you take on at a time?',
    a: 'TODO(client): confirm minimum room count and comfort range (e.g. 20 to 200).',
    todo: true,
  },
  {
    q: 'What is a typical timeline from site visit to handover?',
    a: 'TODO(client): confirm typical timeline per room count band.',
    todo: true,
  },
  {
    q: 'Do you work on renovations, or only new builds?',
    a: 'Both. New builds start from site visit; renovations usually start from a drawing and a condition walk-through.',
  },
  {
    q: 'Can you match custom sizes and brand standards?',
    a: 'Yes. Furniture is made to your room drawings. Finishes and sizes are set per room type.',
  },
  {
    q: 'Do you install, or only supply?',
    a: 'We supply and install. Install is part of every room quotation.',
  },
  {
    q: 'What is your service area?',
    a: 'TODO(client): confirm service area (Uttarakhand only, North India, or pan-India).',
    todo: true,
  },
  {
    q: 'How do payment terms work?',
    a: 'TODO(client): confirm payment terms (advance percentage, milestones, final payment).',
    todo: true,
  },
];
