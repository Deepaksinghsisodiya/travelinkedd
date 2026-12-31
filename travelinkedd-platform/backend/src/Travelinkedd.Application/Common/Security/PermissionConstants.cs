namespace Travelinkedd.Application.Common.Security;

public static class RoleNames
{
    public const string SuperAdmin = "Super Admin";
    public const string Admin = "Admin";
    public const string OperationsManager = "Operations Manager";
    public const string BookingManager = "Booking Manager";
    public const string SalesExecutive = "Sales Executive";
    public const string ContentManager = "Content Manager";
    public const string FinanceManager = "Finance Manager";
    public const string ExpeditionLeader = "Expedition Leader";
}

public static class PermissionCodes
{
    public const string DashboardView = "dashboard.view";
    public const string UsersManage = "users.manage";
    public const string RolesManage = "roles.manage";
    public const string DestinationsManage = "destinations.manage";
    public const string ExpeditionsView = "expeditions.view";
    public const string ExpeditionsCreate = "expeditions.create";
    public const string ExpeditionsUpdate = "expeditions.update";
    public const string ExpeditionsDelete = "expeditions.delete";
    public const string DeparturesManage = "departures.manage";
    public const string BookingsView = "bookings.view";
    public const string BookingsCreate = "bookings.create";
    public const string BookingsUpdate = "bookings.update";
    public const string BookingsCancel = "bookings.cancel";
    public const string CustomersView = "customers.view";
    public const string CustomersExport = "customers.export";
    public const string EnquiriesManage = "enquiries.manage";
    public const string PricingManage = "pricing.manage";
    public const string PaymentsView = "payments.view";
    public const string PaymentsRecord = "payments.record";
    public const string RefundsApprove = "refunds.approve";
    public const string DocumentsVerify = "documents.verify";
    public const string CmsPublish = "cms.publish";
    public const string OperationsManage = "operations.manage";
    public const string ReportsExport = "reports.export";
    public const string AuditLogsView = "audit-logs.view";
    public const string SettingsManage = "settings.manage";

    public static readonly (string Code, string Module, string Description)[] All =
    [
        (DashboardView, "Dashboard", "View operational and KPI dashboards"),
        (UsersManage, "Users", "Create, edit, lock, and deactivate staff users"),
        (RolesManage, "Roles", "Create, edit, delete roles and assign permission matrix"),
        (DestinationsManage, "Destinations", "Manage travel destinations and metadata"),
        (ExpeditionsView, "Expeditions", "View expedition catalog and itineraries"),
        (ExpeditionsCreate, "Expeditions", "Create new expeditions"),
        (ExpeditionsUpdate, "Expeditions", "Update expedition details and itineraries"),
        (ExpeditionsDelete, "Expeditions", "Archive or delete expeditions"),
        (DeparturesManage, "Departures", "Manage departure schedules and capacities"),
        (BookingsView, "Bookings", "View bookings and participant records"),
        (BookingsCreate, "Bookings", "Create manual bookings and convert enquiries"),
        (BookingsUpdate, "Bookings", "Update booking details and participants"),
        (BookingsCancel, "Bookings", "Process booking cancellations"),
        (CustomersView, "Customers", "View customer profiles"),
        (CustomersExport, "Customers", "Export customer data"),
        (EnquiriesManage, "CRM", "Manage enquiries, stages, and follow-ups"),
        (PricingManage, "Pricing", "Manage pricing rules and promotion coupons"),
        (PaymentsView, "Finance", "View payment transactions and invoices"),
        (PaymentsRecord, "Finance", "Record manual payments and reconcile gateways"),
        (RefundsApprove, "Finance", "Approve and initiate booking refunds"),
        (DocumentsVerify, "Documents", "Review and verify participant travel documents"),
        (CmsPublish, "CMS", "Edit and publish CMS pages, blogs, FAQs, and media"),
        (OperationsManage, "Operations", "Manage departure manifests, vehicles, and checklists"),
        (ReportsExport, "Reports", "Generate and export operational and financial reports"),
        (AuditLogsView, "System", "View centralized audit logs"),
        (SettingsManage, "System", "Manage platform configuration and policies")
    ];
}
