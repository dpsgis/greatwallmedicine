import { Product, Testimonial } from './types';

export const HERO_IMAGE_URL = 'https://images.unsplash.com/photo-1540555700478-4be289fbecef?auto=format&fit=crop&q=80&w=1600';

export const PRODUCTS: Product[] = [
  {
    id: 'gw-medicated-spray',
    name: 'Great Wall Medicated Spray',
    tagline: 'Instant Therapeutic Cooling & Dispersal',
    description: 'A powerful, fast-acting herbal aerosol spray. Rooted in traditional formulation, this spray penetrates deep to disperse blood bruises, soothe inflammation, and relieve local pain on contact.',
    benefits: [
      'Alleviates muscle soreness & aches instantly',
      'Hastens recovery from acute sprains & strains',
      'Promotes micro-circulation to reduce swelling',
      'Non-greasy, convenient fine mist application'
    ],
    ingredients: ['Peppermint oil (Mentha)', 'Camphor powder', 'Pseudoginseng root', 'Eucalyptus leaf extract', 'Safflower (Carthamus)'],
    price: 18500,
    originalPrice: 22000,
    category: 'external',
    imgUrl: '/src/assets/images/medicated_spray_1781853219636.jpg',
    volume: '100 ml',
    sku: 'GW-SP-100'
  },
  {
    id: 'gw-pain-killing-medicament',
    name: 'Pain Killing Medicament',
    tagline: 'Traditional Deep Healing Ointment',
    description: 'An advanced warming ointment crafted with meticulous concentration. It penetrates deeply to target stubborn arthritis, muscle fatigue, joint stiffness, and chronic lower back pain.',
    benefits: [
      'Relieves dull, deep aches and chronic pain',
      'Promotes warmth and eases joint stiffness',
      'Rich, slow-absorbing base for soothing massages',
      'Aromatic vapor helps restore vitality and focus'
    ],
    ingredients: ['Methyl salicylate', 'Cinnamon bark extract', 'Clove bud oil', 'Szechuan lovage root (Chuanxiong)', 'Frankincense resin'],
    price: 15000,
    category: 'external',
    imgUrl: '/src/assets/images/pain_killing_ointment_1781853232271.jpg',
    volume: '50 g',
    sku: 'GW-OINT-50'
  },
  {
    id: 'gw-muscle-strong-oil',
    name: 'Muscle Strong Medicament Oil',
    tagline: 'Vigorous Qi & Blood Circulation Elixir',
    description: 'A premium, essential herbal liniment for active muscles and sports therapy. Excellent for pre-activity warmups and post-activity recovery, preventing stagnation and strengthening muscle tendon networks.',
    benefits: [
      'Fortifies ligaments, tendons, and muscular tissues',
      'Prevents post-exercise stiffness and lactic building',
      'Counters dampness and local thermal congestion',
      'A favorite among traditional athletes and practitioners'
    ],
    ingredients: ['Red-rooted Salvia root', 'Myrrh extract', 'Turmeric root oil', 'Safflower oil', 'Angelica root extract'],
    price: 20000,
    originalPrice: 24500,
    category: 'external',
    imgUrl: '/src/assets/images/muscle_strong_oil_1781853247262.jpg',
    volume: '60 ml',
    sku: 'GW-MSTRONG-60'
  },
  {
    id: 'gw-nourishing-herbal-tonic',
    name: 'Great Wall Nourishing Tonic',
    tagline: 'Vital Qi & Immune Support Extract',
    description: 'A premium, oral tonic formulated to nurture internal energy reserves. It acts gently to replenish natural exhaustion, improve cognitive resilience, and secure the body’s defensive energy shield.',
    benefits: [
      'Restores baseline vigor, chronic tiredness, and mental exhaustion',
      'Supports robust immune function and cellular longevity',
      'Harmonizes spleen, stomach, and cellular metabolic energy',
      'Premium dual-extracted traditional formula'
    ],
    ingredients: ['Red panax ginseng', 'Astragalus membranaceus', 'Organic goji berry (Lycium)', 'Wild licorice root', 'Reishi mushroom'],
    price: 32000,
    category: 'wellness',
    imgUrl: '/src/assets/images/herbal_tonic_1781853260553.jpg',
    volume: '250 ml',
    sku: 'GW-TONIC-250'
  }
];

export const TESTIMONIALS: Testimonial[] = [
  {
    id: 't1',
    name: 'U Aung San Win',
    role: 'Traditional Medicine Practitioner',
    text: 'I have prescribed Great Wall Medicated Spray to over a hundred patients suffering from sprains and acute stiffness. Its blood dispersal and cooling mechanism are incredibly fast and superior to conventional alternatives.',
    rating: 5,
    avatar: 'https://images.unsplash.com/photo-1507003211169-0a1dd7228f2d?auto=format&fit=crop&q=80&w=150'
  },
  {
    id: 't2',
    name: 'Daw Khin Myo Nyunt',
    role: 'Retired School Principal (Chronic Arthritis Patient)',
    text: 'Living with painful, stiff knee arthritis made walking an ordeal. The Pain Killing Medicament has been a true blessing. I rub it on before sleep and wake up with comfortable joints and deep relaxation.',
    rating: 5,
    avatar: 'https://images.unsplash.com/photo-1544005313-94ddf0286df2?auto=format&fit=crop&q=80&w=150'
  },
  {
    id: 't3',
    name: 'Dr. Thura Maung',
    role: 'Sports Clinical Therapist',
    text: 'Our athletes frequently experience deep muscular fatigue. Applying Muscle Strong Medicament Oil during warm-ups optimizes local micro-circulation, heavily reducing down-time and fiber soreness.',
    rating: 5,
    avatar: 'https://images.unsplash.com/photo-1537368910025-700350fe46c7?auto=format&fit=crop&q=80&w=150'
  }
];

export const VALUES = [
  {
    title: 'Pristine Botanical Integrity',
    description: 'We source wild, sustainably grown medicinal roots and plants. By refusing cheap synthetic shortcuts, we preserve the original healing essence designed by nature.'
  },
  {
    title: 'Precise Chromatography',
    description: 'We test every herbal yield in modern labs to isolate clean active compounds, certifying zero trace toxic metals or pesticides in any ointment jar or spray canister.'
  },
  {
    title: 'Five Decades of Heritage',
    description: 'Blending pure, ancient Ayurvedic and herbal lineage with modern sanitary refining. Rooted in traditional pharmacy principles, loved of families across Myanmar.'
  }
];
