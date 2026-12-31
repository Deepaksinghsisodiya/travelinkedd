import {
  LayoutDashboard,
  MapPin,
  FolderTree,
  Compass,
  CalendarClock,
  TicketCheck,
  Users,
  MessageSquareMore,
  BadgeIndianRupee,
  Percent,
  CreditCard,
  RotateCcw,
  FileCheck2,
  FileText,
  Globe,
  Image as ImageIcon,
  UserCog,
  ClipboardList,
  BarChart3,
  ShieldCheck,
  History,
  Settings,
  SlidersHorizontal,
  type LucideIcon,
} from 'lucide-react';
import { PERMISSIONS } from '@/constants/permissions';

export type NavBadgeKey = 'pendingBookings' | 'newEnquiries' | 'pendingDocuments';

export interface NavItemConfig {
  label: string;
  path: string;
  icon: LucideIcon;
  permission?: string;
  description?: string;
  badgeKey?: NavBadgeKey;
}

export interface NavGroupConfig {
  title: string;
  defaultOpen?: boolean;
  items: NavItemConfig[];
}

export const adminNavGroups: NavGroupConfig[] = [
  {
    title: 'Home',
    defaultOpen: true,
    items: [
      { label: 'Dashboard', path: '/dashboard', icon: LayoutDashboard, permission: PERMISSIONS.DASHBOARD_VIEW, description: 'Live overview & today’s queues' },
      { label: 'Setup & Config', path: '/configuration', icon: SlidersHorizontal, permission: PERMISSIONS.SETTINGS_MANAGE, description: 'First setup, ON/OFF toggles, payments & email' },
    ],
  },
  {
    title: 'Daily Desk',
    defaultOpen: true,
    items: [
      { label: 'Bookings', path: '/bookings', icon: TicketCheck, permission: PERMISSIONS.BOOKINGS_VIEW, description: 'Reservations & confirmations', badgeKey: 'pendingBookings' },
      { label: 'Enquiries & CRM', path: '/enquiries', icon: MessageSquareMore, permission: PERMISSIONS.ENQUIRIES_MANAGE, description: 'Leads, follow-ups & conversion', badgeKey: 'newEnquiries' },
      { label: 'Customers', path: '/customers', icon: Users, permission: PERMISSIONS.CUSTOMERS_VIEW, description: 'Rider & traveller directory' },
      { label: 'Payments & Invoices', path: '/payments', icon: CreditCard, permission: PERMISSIONS.PAYMENTS_VIEW, description: 'Transfers, receipts & invoices' },
      { label: 'Refunds', path: '/refunds', icon: RotateCcw, permission: PERMISSIONS.REFUNDS_APPROVE, description: 'Approvals & refund tracking' },
    ],
  },
  {
    title: 'Trips & Pricing',
    defaultOpen: true,
    items: [
      { label: 'Expeditions', path: '/expeditions', icon: Compass, permission: PERMISSIONS.EXPEDITIONS_VIEW, description: 'Trips, itineraries & inclusions' },
      { label: 'Departures', path: '/departures', icon: CalendarClock, permission: PERMISSIONS.DEPARTURES_MANAGE, description: 'Batch dates & live seats' },
      { label: 'Destinations', path: '/destinations', icon: MapPin, permission: PERMISSIONS.DESTINATIONS_MANAGE, description: 'Countries, passes & regions' },
      { label: 'Categories', path: '/categories', icon: FolderTree, permission: PERMISSIONS.EXPEDITIONS_VIEW, description: 'Motorcycle, 4WD & private formats' },
      { label: 'Pricing Rules', path: '/pricing', icon: BadgeIndianRupee, permission: PERMISSIONS.PRICING_MANAGE, description: 'Dynamic & seasonal pricing' },
      { label: 'Coupons', path: '/coupons', icon: Percent, permission: PERMISSIONS.PRICING_MANAGE, description: 'Promo codes & discounts' },
    ],
  },
  {
    title: 'Website & Ops',
    defaultOpen: false,
    items: [
      { label: 'Website Studio', path: '/website-builder', icon: Globe, permission: PERMISSIONS.CMS_PUBLISH, description: 'Hero, mega-menu, gallery & legal' },
      { label: 'CMS & Content', path: '/cms', icon: FileText, permission: PERMISSIONS.CMS_PUBLISH, description: 'Blogs, FAQs & testimonials' },
      { label: 'Media Library', path: '/media', icon: ImageIcon, permission: PERMISSIONS.CMS_PUBLISH, description: 'Photos & hero videos' },
      { label: 'Operations', path: '/operations', icon: ClipboardList, permission: PERMISSIONS.OPERATIONS_MANAGE, description: 'Manifests & trip checklists' },
      { label: 'Documents', path: '/documents', icon: FileCheck2, permission: PERMISSIONS.DOCUMENTS_VERIFY, description: 'Passport, visa & waiver checks', badgeKey: 'pendingDocuments' },
      { label: 'Team & Associates', path: '/team', icon: UserCog, permission: PERMISSIONS.OPERATIONS_MANAGE, description: 'Leaders & global desks' },
    ],
  },
  {
    title: 'System',
    defaultOpen: false,
    items: [
      { label: 'Reports', path: '/reports', icon: BarChart3, permission: PERMISSIONS.REPORTS_EXPORT, description: 'CSV, Excel & PDF exports' },
      { label: 'Users & Roles', path: '/users', icon: ShieldCheck, permission: PERMISSIONS.USERS_MANAGE, description: 'Staff accounts & RBAC matrix' },
      { label: 'Audit Logs', path: '/audit-logs', icon: History, permission: PERMISSIONS.AUDIT_LOGS_VIEW, description: 'Security & change trail' },
      { label: 'Settings', path: '/settings', icon: Settings, permission: PERMISSIONS.SETTINGS_MANAGE, description: 'Advanced key-value settings' },
    ],
  },
];
