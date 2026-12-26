import type { ImageSourcePropType } from 'react-native';

export type ScreenRoute = 'home' | 'menu' | 'shop' | 'events' | 'login';
export type MenuCategory = 'all' | 'anime' | 'espresso' | 'pourover' | 'bakery';
export type ShopCategory = 'all' | 'beans' | 'merch';

export interface MenuItem {
  id: string;
  name: string;
  category: Exclude<MenuCategory, 'all'>;
  kicker: string;
  kickerTone: 'primary' | 'secondary';
  price: number;
  calories: string;
  readyMinutes?: number;
  description: string;
  origin: string;
  notes: string;
  image?: ImageSourcePropType;
}

export interface ShopProduct {
  id: string;
  name: string;
  kind: Exclude<ShopCategory, 'all'>;
  kicker: string;
  kickerTone: 'primary' | 'secondary';
  price: number;
  description: string;
  availability: string;
  image: ImageSourcePropType;
  optionsLabel: string;
  options: string[];
}

export interface CafeEvent {
  id: string;
  schedule: string;
  tone: 'primary' | 'secondary';
  title: string;
  description: string;
  initialSeatsLeft: number;
  presetTime: string;
  presetZone: string;
}

export const MEDIA = {
  cafe: require('../../assets/images/hero_anime_cafe_1798291419904.jpg') as ImageSourcePropType,
  screening: require('../../assets/images/event_anime_screening_1798291422259.jpg') as ImageSourcePropType,
  yuzuDrink: require('../../assets/images/drink_yuzu_espresso_1798291419127.jpg') as ImageSourcePropType,
  aquaMatcha: require('../../assets/images/drink_aqua_matcha_1798291421019.jpg') as ImageSourcePropType,
  shibuyaBeans: require('../../assets/images/beans_shibuya_bag_1798291420101.jpg') as ImageSourcePropType,
  aquaHoodie: require('../../assets/images/merch_anime_hoodie_1798291422195.jpg') as ImageSourcePropType,
};

export const MENU_ITEMS: MenuItem[] = [
  {
    id: 'yuzu-espresso-tonic',
    name: 'Yuzu Espresso Tonic',
    category: 'anime',
    kicker: 'ANIME SPECIAL • ICED 12OZ',
    kickerTone: 'primary',
    price: 6.5,
    calories: '190 kcal',
    readyMinutes: 6,
    description:
      'Double ristretto over sparkling Kochi yuzu tonic and charred blood-orange peel.',
    origin: 'Shibuya Roast #04 + Kochi Prefecture',
    notes: 'Sparkling yuzu peel · Dark cacao · Charred blood orange',
    image: MEDIA.yuzuDrink,
  },
  {
    id: 'sky-aqua-dirty-matcha',
    name: 'Sky-Aqua Dirty Matcha',
    category: 'anime',
    kicker: 'ANIME SPECIAL • ICED 14OZ',
    kickerTone: 'secondary',
    price: 7.25,
    calories: '210 kcal',
    readyMinutes: 8,
    description:
      'Blue spirulina oat milk, ceremonial Uji matcha, and a velvet single-origin espresso float.',
    origin: 'Uji Ceremonial Harvest + Ethiopia Guji',
    notes: 'Velvet oat milk · Blue spirulina · Jasmine espresso',
    image: MEDIA.aquaMatcha,
  },
  {
    id: 'black-sesame-cortado',
    name: 'Black Sesame Cortado',
    category: 'espresso',
    kicker: 'ESPRESSO BAR • HOT 6OZ',
    kickerTone: 'primary',
    price: 5.5,
    calories: '160 kcal',
    description:
      'Roasted black sesame paste whisked into steamed oat milk over a double Shibuya espresso.',
    origin: 'Shibuya Roast #04',
    notes: 'Toasted sesame · Dark cocoa · Oat sweetness',
  },
  {
    id: 'v60-ethiopia-guji',
    name: 'V60 Ethiopia Guji',
    category: 'pourover',
    kicker: 'POUR-OVER • HOT 10OZ',
    kickerTone: 'secondary',
    price: 6.0,
    calories: '5 kcal',
    description:
      'Hand-poured single-origin with bright mandarin, jasmine blossom, and clean bergamot finish.',
    origin: 'Guji Highlands, Ethiopia',
    notes: 'Mandarin · Jasmine · Clean bergamot',
  },
  {
    id: 'miso-kouign-amann',
    name: 'Miso Kouign-Amann',
    category: 'bakery',
    kicker: 'NIGHT BAKERY • WARMED',
    kickerTone: 'primary',
    price: 5.25,
    calories: '340 kcal',
    description:
      'Flaky laminated pastry caramelized with red miso butter and flaky sea salt.',
    origin: 'House Night Bakery',
    notes: 'Caramelized crust · Red miso butter · Sea salt',
  },
  {
    id: 'charcoal-cold-brew',
    name: 'Charcoal Cold Brew',
    category: 'espresso',
    kicker: 'ESPRESSO BAR • ICED 16OZ',
    kickerTone: 'secondary',
    price: 6.25,
    calories: '140 kcal',
    description:
      '18-hour cold-steeped Shibuya blend topped with activated-charcoal vanilla sweet cream.',
    origin: 'Shibuya Roast #04',
    notes: 'Silky sweet cream · Roasted cacao · Clean chill',
  },
];

export const SHOP_PRODUCTS: ShopProduct[] = [
  {
    id: 'shibuya-midnight-blend',
    name: 'Shibuya Midnight Blend',
    kind: 'beans',
    kicker: 'ESPRESSO • 250G',
    kickerTone: 'primary',
    price: 22.0,
    description:
      'Dark chocolate, blood orange zest, and syrupy crema. Roasted in small 12kg batches.',
    availability: 'Whole Bean',
    image: MEDIA.shibuyaBeans,
    optionsLabel: 'Grind',
    options: ['Whole Bean', 'Espresso', 'Pour-Over'],
  },
  {
    id: 'aqua-drip-heavy-hoodie',
    name: 'Aqua Drip Heavy Hoodie',
    kind: 'merch',
    kicker: '460GSM FLEECE • S–XL',
    kickerTone: 'secondary',
    price: 78.0,
    description:
      'Boxy obsidian-black hoodie with orange Japanese chest emblem and sky-aqua anime cup print.',
    availability: 'In Stock',
    image: MEDIA.aquaHoodie,
    optionsLabel: 'Size',
    options: ['S', 'M', 'L', 'XL'],
  },
  {
    id: 'akihabara-yuzu-natural',
    name: 'Akihabara Yuzu Natural',
    kind: 'beans',
    kicker: 'FILTER • 250G',
    kickerTone: 'secondary',
    price: 24.5,
    description:
      'Anaerobic Ethiopian lot with candied tangerine, white peach, and sparkling acidity.',
    availability: 'Whole Bean',
    image: MEDIA.shibuyaBeans,
    optionsLabel: 'Grind',
    options: ['Whole Bean', 'Pour-Over', 'Cold Brew'],
  },
];

export const CAFE_EVENTS: CafeEvent[] = [
  {
    id: 'cyberpunk-ova-marathon',
    schedule: 'FRI 20:00 JST',
    tone: 'secondary',
    title: 'Cyberpunk OVA Marathon',
    description: '35mm-style digital projection with complimentary cold brew flight.',
    initialSeatsLeft: 14,
    presetTime: '20:00 (Screening)',
    presetZone: 'Screening Lounge (Sky-Aqua Booth)',
  },
  {
    id: 'city-pop-vinyl-night',
    schedule: 'SAT 21:30 JST',
    tone: 'primary',
    title: 'City Pop & OST Vinyl Night',
    description: 'All-analog anime soundtrack set paired with late-night espresso tonics.',
    initialSeatsLeft: 6,
    presetTime: '22:00 (Late Night)',
    presetZone: 'Espresso Bar (Front Row)',
  },
];

export const PICKUP_WINDOWS = [
  'ASAP (Ready in 8 min)',
  'In 20 minutes',
  'Tonight at 20:00 (Before Screening)',
];

export const RESERVATION_GUESTS = ['2 Guests', '1 Guest (Counter)', '4 Guests (Booth)'];
export const RESERVATION_TIMES = ['19:30', '20:00 (Screening)', '22:00 (Late Night)'];
export const RESERVATION_ZONES = [
  'Screening Lounge (Sky-Aqua Booth)',
  'Window Counter (Power & Fiber)',
  'Espresso Bar (Front Row)',
];
