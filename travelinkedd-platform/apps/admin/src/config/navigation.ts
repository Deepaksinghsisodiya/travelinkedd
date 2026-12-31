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
  type LucideIcon,
} from 'lucide-react';
import { PERMISSIONS } from '@/constants/permissions';

export interface NavItemConfig {
  label: string;
  path: string;
  icon: LucideIcon;
  permission?: string;
}

export interface NavGroupConfig {
  title: string;
  items: NavItemConfig[];
}

export const adminNavGroups: NavGroupConfig[] = [
  {
    title: 'Overview',
    items: [
      { label: 'Dashboard', path: '/dashboard', icon: LayoutDashboard, permission: PERMISSIONS.DASHBOARD_VIEW },
    ],
  },
  {
    title: 'Expeditions & Catalog',
    items: [
      { label: 'Destinations', path: '/destinations', icon: MapPin, permission: PERMISSIONS.DESTINATIONS_MANAGE },
      { label: 'Categories', path: '/categories', icon: FolderTree, permission: PERMISSIONS.EXPEDITIONS_VIEW },
      { label: 'Expeditions', path: '/expeditions', icon: Compass, permission: PERMISSIONS.EXPEDITIONS_VIEW },
      { label: 'Departures', path: '/departures', icon: CalendarClock, permission: PERMISSIONS.DEPARTURES_MANAGE },
    ],
  },
  {
    title: 'CRM & Bookings',
    items: [
      { label: 'Enquiries & CRM', path: '/enquiries', icon: MessageSquareMore, permission: PERMISSIONS.ENQUIRIES_MANAGE },
      { label: 'Bookings', path: '/bookings', icon: TicketCheck, permission: PERMISSIONS.BOOKINGS_VIEW },
      { label: 'Customers', path: '/customers', icon: Users, permission: PERMISSIONS.CUSTOMERS_VIEW },
      { label: 'Documents', path: '/documents', icon: FileCheck2, permission: PERMISSIONS.DOCUMENTS_VERIFY },
    ],
  },
  {
    title: 'Finance & Pricing',
    items: [
      { label: 'Pricing Rules', path: '/pricing', icon: BadgeIndianRupee, permission: PERMISSIONS.PRICING_MANAGE },
      { label: 'Coupons', path: '/coupons', icon: Percent, permission: PERMISSIONS.PRICING_MANAGE },
      { label: 'Payments & Invoices', path: '/payments', icon: CreditCard, permission: PERMISSIONS.PAYMENTS_VIEW },
      { label: 'Refunds', path: '/refunds', icon: RotateCcw, permission: PERMISSIONS.REFUNDS_APPROVE },
    ],
  },
  {
    title: 'Operations & Content',
    items: [
      { label: 'Operations', path: '/operations', icon: ClipboardList, permission: PERMISSIONS.OPERATIONS_MANAGE },
      { label: 'Team & Associates', path: '/team', icon: UserCog, permission: PERMISSIONS.OPERATIONS_MANAGE },
      { label: 'Website Studio', path: '/website-builder', icon: Globe, permission: PERMISSIONS.CMS_PUBLISH },
      { label: 'CMS & Content', path: '/cms', icon: FileText, permission: PERMISSIONS.CMS_PUBLISH },
      { label: 'Media Library', path: '/media', icon: ImageIcon, permission: PERMISSIONS.CMS_PUBLISH },
    ],
  },
  {
    title: 'Analytics & System',
    items: [
      { label: 'Reports', path: '/reports', icon: BarChart3, permission: PERMISSIONS.REPORTS_EXPORT },
      { label: 'Users & Roles', path: '/users', icon: ShieldCheck, permission: PERMISSIONS.USERS_MANAGE },
      { label: 'Audit Logs', path: '/audit-logs', icon: History, permission: PERMISSIONS.AUDIT_LOGS_VIEW },
      { label: 'Settings', path: '/settings', icon: Settings, permission: PERMISSIONS.SETTINGS_MANAGE },
    ],
  },
];
