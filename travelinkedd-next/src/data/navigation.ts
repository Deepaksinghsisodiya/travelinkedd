export interface NavItem {
  label: string;
  href: string;
  children?: {
    label: string;
    href: string;
    description?: string;
    image?: string;
  }[];
}

export const mainNav: NavItem[] = [
  { label: 'Home', href: '/' },
  { label: 'About Us', href: '/about' },
  {
    label: 'Destinations',
    href: '/expeditions',
    children: [
      { label: 'Tibet', href: '/expeditions/tibet-expedition', description: 'Bike & 4x4 • 14–16 Days', image: '/images/hero/banner-4.webp' },
      { label: 'Spiti Valley', href: '/expeditions/spiti-valley-expedition', description: 'Bike & 4x4 • 9 Days', image: '/images/expeditions/spiti-drone.jpg' },
      { label: 'Upper Mustang, Nepal', href: '/expeditions/upper-mustang-expedition', description: 'Bike & 4x4 • 9–12 Days', image: '/images/expeditions/mustang-real.jpg' },
      { label: 'Ladakh', href: '/expeditions/ladakh-expedition', description: 'Bike & 4x4 • 11–12 Days', image: '/images/expeditions/ladakh.jpg' },
      { label: 'Bhutan', href: '/expeditions/bhutan-motorcycle-expedition', description: 'Bike & 4x4 • 8–9 Days', image: '/images/expeditions/bhutan.jpg' },
      { label: 'Manang', href: '/expeditions/manang-expedition', description: 'Bike & 4x4 • 8 Days', image: '/images/expeditions/manang-real.jpg' },
      { label: 'Everest Base Camp', href: '/expeditions/everest-base-camp-expedition', description: 'Bike & 4x4 • 2,749 km', image: '/images/expeditions/ebc-real.jpg' },
      { label: 'Mongolia', href: '/expeditions/mongolia-expedition', description: 'Bike & 4x4 • 11 Days', image: '/images/expeditions/mongolia-real.jpg' },
      { label: 'Kyrgyzstan', href: '/expeditions/kyrgyzstan-winter-4x4-expedition', description: 'Winter 4x4 • 9 Days', image: '/images/expeditions/kyrgyzstan-clean.png' },
      { label: 'Zanskar & Sikkim', href: '/expeditions', description: '2027 Special Expeditions', image: '/images/expeditions/sikkim-full.jpg' },
    ],
  },
  { label: 'Travel Memories', href: '/travel-memories' },
  { label: 'Tour Glimpses', href: '/tour-glimpses' },
  { label: 'Contact', href: '/contact' },
];
