import {
  Fragment,
  Suspense,
  useEffect,
  useCallback,
  useRef,
  useState,
} from "react";
import {
  Link,
  NavLink,
  Outlet,
  useLocation,
  useNavigate,
} from "react-router-dom";
import {
  Bell,
  Building2,
  ChevronDown,
  CreditCard,
  Headphones,
  House,
  GitBranch,
  LogOut,
  Menu,
  Percent,
  Search,
  Settings,
  ShieldCheck,
  Users,
  ChartNoAxesCombined,
  CirclePlus,
  Landmark,
  Wallet,
  ListChecks,
  Zap,
  NotebookText,
  Send,
  SquareTerminal,
  Code2,
  Undo2,
  BookOpen,
  UserRoundSearch,
  Activity,
  CircleDollarSign,
  RadioTower,
  Plug,
  ChartColumnIncreasing,
  Shield,
  Mail,
  Image as ImageIcon,
  Newspaper,
  Ban,
  LayoutGrid,
  MapPin,
  Server,
  MessageSquare,
  MessageCircle,
  Palette,
  FileText,
  OctagonAlert,
  KeyRound,
  type LucideIcon,
} from "lucide-react";
import { useAuth, useBrand } from "../../app/providers";
import { api } from "../../lib/api/client";
import { Confirm, Loading, Modal, OnlineState } from "../ui";
import "../../features/reports/tenant-dashboard.css";

const groups = [
  {
    label: "Payment",
    icon: CreditCard,
    links: [
      ["Fund Request", "funding"],
      ["Add Fund Report", "funding-report"],
      ["MD / D Downline Fund", "transfers"],
      ["Wallet Ledger", "wallet"],
    ],
  },
  {
    label: "User Reports",
    icon: ChartNoAxesCombined,
    links: [
      ["All Order Report", "transactions"],
      ["Recharge Report", "recharge-report"],
      ["BBPS Report", "bbps-report"],
      ["Daybook Report", "wallet"],
      ["User-wise Summary", "dashboard#user-wise-summary"],
    ],
  },
  {
    label: "Admin Reports",
    icon: ChartColumnIncreasing,
    links: [
      ["Recharge Live Reports", "recharge-report"],
      ["User Sale Report", "dashboard#user-wise-summary"],
      ["Sales Summary", "dashboard#sales-overview"],
    ],
  },
  {
    label: "Users",
    icon: Users,
    links: [
      ["Admin & Staff", "users?role=SUPER_ADMIN"],
      ["Manage Agents", "users"],
    ],
  },
  {
    label: "Comi/Fees",
    icon: Percent,
    links: [
      ["Plan", "rules"],
      ["Commission Report", "commissions"],
    ],
  },
  {
    label: "System",
    icon: Server,
    links: [
      ["Services", "api-switch"],
      ["Operators", "api-switch#operator-routes"],
      ["Apis", "api-switch#operator-routes"],
    ],
  },
  {
    label: "API Switch",
    icon: GitBranch,
    links: [
      ["BBPS BillPay Switch", "api-switch#billpay-switches"],
      ["Provider Wise Switch", "api-switch#operator-routes"],
    ],
  },
  {
    label: "Company",
    icon: Building2,
    links: [
      ["Manage Company", "settings"],
      ["Site Settings", "website"],
      ["Branding & Logo", "settings#branding"],
      ["Notifications", "notifications"],
    ],
  },
  {
    label: "Support & Security",
    icon: Headphones,
    links: [["Complaints", "support"]],
  },
];
type DropdownItem = {
  label: string;
  path?: string;
  icon: LucideIcon;
  color: string;
  unavailable?: string;
  section?: string;
  detail?: string;
};
const paymentItems: DropdownItem[] = [
  { label: "Fund Request", path: "funding", icon: Landmark, color: "#818cf8" },
  {
    label: "Whitelist Bank",
    icon: ShieldCheck,
    color: "#21c997",
    unavailable:
      "Bank whitelisting is not supported by the current backend. Contact the platform owner to configure bank verification before using this feature.",
  },
  {
    label: "Add Fund Report",
    path: "funding-report",
    icon: CirclePlus,
    color: "#fb923c",
  },
  {
    label: "MD / D Downline Fund",
    path: "transfers",
    icon: GitBranch,
    color: "#a78bfa",
  },
  {
    label: "PG / UPI Payments",
    icon: CreditCard,
    color: "#22d3ee",
    unavailable:
      "Payment gateway and UPI collection are not integrated in this installation. Use Fund Request for externally verified deposits. The platform owner must integrate a payment provider to enable online collection.",
  },
  { label: "Wallet Ledger", path: "wallet", icon: Wallet, color: "#38bdf8" },
];
const userReportItems: DropdownItem[] = [
  {
    label: "All Order Report",
    path: "transactions",
    icon: ListChecks,
    color: "#818cf8",
  },
  {
    label: "Recharge Report",
    path: "recharge-report",
    icon: Zap,
    color: "#21c997",
  },
  {
    label: "BBPS Report",
    path: "bbps-report",
    icon: NotebookText,
    color: "#fb923c",
  },
  {
    label: "Payout Report",
    icon: Send,
    color: "#38bdf8",
    unavailable:
      "Bank payout services are not integrated in this installation, so a payout report is not available. Wallet transfers remain available under Payment.",
  },
  {
    label: "API Logs",
    icon: SquareTerminal,
    color: "#a855f7",
    unavailable:
      "The backend does not expose a tenant API request log endpoint. Your transaction details contain the payment status and provider reference currently available to your account.",
  },
  {
    label: "User REST API Logs",
    icon: Code2,
    color: "#f472b6",
    unavailable:
      "Tenant REST API access and request logging are not implemented. No REST API activity report is available for this tenant.",
  },
  {
    label: "Provider Callback Logs",
    icon: Undo2,
    color: "#22d3ee",
    unavailable:
      "Provider callback logs are not exposed to tenant accounts. Contact the platform owner with the transaction reference when a callback needs investigation.",
  },
  { label: "Daybook Report", path: "wallet", icon: BookOpen, color: "#21c997" },
  {
    label: "User-wise Summary",
    path: "dashboard#user-wise-summary",
    icon: UserRoundSearch,
    color: "#818cf8",
  },
];
const adminReportItems: DropdownItem[] = [
  {
    label: "Recharge Live Reports",
    path: "recharge-report",
    icon: Activity,
    color: "#21c997",
  },
  {
    label: "Admin Profit Report",
    icon: CircleDollarSign,
    color: "#fbbf24",
    unavailable:
      "Admin or house profit is not tracked by the current backend. Paid user commissions are recorded separately and are not an admin-profit calculation.",
  },
  {
    label: "User Sale Report",
    path: "dashboard#user-wise-summary",
    icon: UserRoundSearch,
    color: "#818cf8",
  },
  {
    label: "Operator Sale Report",
    icon: RadioTower,
    color: "#fb923c",
    unavailable:
      "Operator-level sales aggregates are not exposed by the current backend. Recharge Report contains the available transaction records; the dashboard shows sales by payment service.",
  },
  {
    label: "Api Sale Report",
    icon: Plug,
    color: "#0ea5e9",
    unavailable:
      "Provider API sales aggregates are not exposed to tenant accounts. API Switch shows configured operator routes and provider availability, rather than sales figures.",
  },
  {
    label: "Sales Summary",
    path: "dashboard#sales-overview",
    icon: ChartNoAxesCombined,
    color: "#818cf8",
    section: "Financial",
  },
];
const usersItems: DropdownItem[] = [
  {
    label: "Admin & Staff",
    path: "users?role=SUPER_ADMIN",
    icon: Shield,
    color: "#818cf8",
    detail: "Tenant admins only",
  },
  {
    label: "GST User List",
    icon: NotebookText,
    color: "#21c997",
    unavailable:
      "GST registration details are not stored by the current backend, so a GST-specific user list is not available.",
  },
  {
    label: "Send Message",
    icon: Mail,
    color: "#fb923c",
    unavailable:
      "Tenant-wide user messaging is not implemented. This option does not send messages or create notifications.",
  },
  {
    label: "Manage Agents",
    path: "users",
    icon: UserRoundSearch,
    color: "#a855f7",
    section: "Agents",
  },
  {
    label: "KYC Management",
    icon: ShieldCheck,
    color: "#38bdf8",
    unavailable:
      "KYC document collection, verification and approval are not implemented in the current backend.",
  },
];
const feesItems: DropdownItem[] = [
  { label: "Plan", path: "rules", icon: Settings, color: "#818cf8" },
  {
    label: "Payout Fees",
    icon: Send,
    color: "#21c997",
    unavailable:
      "Bank payout services and payout fee configuration are not implemented in the current backend. No payout charges can be configured here yet.",
  },
  {
    label: "Verification Fees",
    icon: ShieldCheck,
    color: "#fb923c",
    unavailable:
      "Verification workflows and their fee configuration are not implemented in the current backend.",
  },
  {
    label: "Commission Report",
    path: "commissions",
    icon: ChartColumnIncreasing,
    color: "#fbbf24",
    section: "More",
  },
];
const systemItems: DropdownItem[] = [
  {
    label: "App Banners",
    icon: ImageIcon,
    color: "#ec4899",
    unavailable:
      "App banner management is not implemented. Public website images are managed separately through Company → Site Settings.",
  },
  {
    label: "Flash News",
    icon: Newspaper,
    color: "#94a3b8",
    unavailable:
      "Tenant-wide flash news and announcement publishing are not implemented. Account notifications are a separate feature.",
  },
  {
    label: "Banks",
    icon: Landmark,
    color: "#3b82f6",
    unavailable:
      "Tenant bank configuration and bank verification workflows are not implemented in the current backend.",
  },
  {
    label: "Amount Block",
    icon: Ban,
    color: "#ef4444",
    unavailable:
      "Manual amount blocking and release are not implemented. Existing payment reservations are managed automatically by the transaction workflow.",
  },
  {
    label: "Staff Access",
    icon: Shield,
    color: "#a855f7",
    unavailable:
      "Staff roles and configurable staff permissions are not implemented. The current backend uses fixed business-owner, distributor and retailer roles.",
  },
  { label: "Services", path: "api-switch", icon: LayoutGrid, color: "#f59e0b" },
  {
    label: "Operators",
    path: "api-switch#operator-routes",
    icon: RadioTower,
    color: "#8b5cf6",
  },
  {
    label: "Apis",
    path: "api-switch#operator-routes",
    icon: Plug,
    color: "#0ea5e9",
  },
  {
    label: "Circles",
    icon: MapPin,
    color: "#10b981",
    section: "More",
    unavailable:
      "Telecom circle configuration and circle-based routing are not implemented in the current backend.",
  },
];
const apiSwitchItems: DropdownItem[] = [
  {
    label: "API Routing Priority",
    icon: ListChecks,
    color: "#f43f5e",
    unavailable:
      "Routing priority and automatic provider failover are not implemented. Current provider assignments are managed by the platform owner.",
  },
  {
    label: "BBPS BillPay Switch",
    path: "api-switch#billpay-switches",
    icon: NotebookText,
    color: "#818cf8",
    detail: "Service controls",
  },
  {
    label: "Provider Wise Switch",
    path: "api-switch#operator-routes",
    icon: RadioTower,
    color: "#21c997",
    detail: "Platform-managed routes",
  },
  {
    label: "Amount Wize Switch",
    icon: CircleDollarSign,
    color: "#f59e0b",
    unavailable:
      "Amount-based provider routing is not implemented. Operator amount limits remain configured separately by the platform owner.",
  },
  {
    label: "State Wize Switch",
    icon: MapPin,
    color: "#38bdf8",
    unavailable:
      "State-based provider routing and telecom circle configuration are not implemented in the current backend.",
  },
  {
    label: "User Wize Switch",
    icon: UserRoundSearch,
    color: "#a855f7",
    unavailable:
      "Per-user provider routing is not implemented. Transactions currently use the provider assigned to their operator by the platform owner.",
  },
];
const companyItems: DropdownItem[] = [
  {
    label: "Manage Company",
    path: "settings",
    icon: Building2,
    color: "#818cf8",
  },
  {
    label: "Email Template",
    icon: Mail,
    color: "#21c997",
    unavailable:
      "Tenant email template editing and email delivery configuration are not implemented in the current backend.",
  },
  {
    label: "SMS Template",
    icon: MessageSquare,
    color: "#fb923c",
    unavailable:
      "Tenant SMS template editing and SMS delivery integration are not implemented in the current backend.",
  },
  {
    label: "WhatsApp Template",
    icon: MessageCircle,
    color: "#22c55e",
    unavailable:
      "WhatsApp template management and messaging integration are not implemented in the current backend.",
  },
  {
    label: "API Setting",
    icon: Settings,
    color: "#16a34a",
    unavailable:
      "Tenant API credentials and integration settings are not exposed by the current backend. Provider configuration is managed by the platform owner; service controls are available under API Switch.",
  },
  { label: "Site Settings", path: "website", icon: Settings, color: "#38bdf8" },
  {
    label: "Branding & Logo",
    path: "settings#branding",
    icon: Palette,
    color: "#a78bfa",
    section: "Branding",
  },
  {
    label: "Notifications",
    path: "notifications",
    icon: Bell,
    color: "#21c997",
  },
];
const supportItems: DropdownItem[] = [
  { label: "Complaints", path: "support", icon: Headphones, color: "#818cf8" },
  {
    label: "Audit Log",
    icon: FileText,
    color: "#818cf8",
    section: "Security",
    unavailable:
      "Tenant audit logs are not exposed by the current backend. The platform audit trail is restricted to the platform owner.",
  },
  {
    label: "Blocked IP",
    icon: OctagonAlert,
    color: "#ef4444",
    unavailable:
      "Tenant IP blocking and blocked-IP management are not implemented in the current backend.",
  },
  {
    label: "Login PIN",
    icon: KeyRound,
    color: "#fb923c",
    section: "Account",
    unavailable:
      "Login PIN authentication is not implemented. Your account currently uses email and password; password and session controls are available in My account.",
  },
];
function ReferenceDropdown({
  onNavigate,
  items,
  heading,
  variant = "payment",
}: {
  onNavigate: () => void;
  items: DropdownItem[];
  heading?: string;
  variant?:
    | "payment"
    | "user-reports"
    | "admin-reports"
    | "users"
    | "fees"
    | "system"
    | "api-switch"
    | "company"
    | "support";
}) {
  const [unavailable, setUnavailable] = useState<DropdownItem | null>(null);
  return (
    <>
      <div
        className={`ta-dropdown ta-reference-dropdown ta-${variant}-dropdown`}
      >
        {heading && <div className="ta-dropdown-heading">{heading}</div>}
        {items.map((item) => {
          const content = (
            <>
              <item.icon
                size={21}
                style={{ color: item.color }}
                aria-hidden="true"
              />
              <span>
                {item.label}
                {(item.unavailable || item.detail) && (
                  <small>
                    {item.unavailable ? "Not available" : item.detail}
                  </small>
                )}
              </span>
            </>
          );
          const action = item.path ? (
            <Link
              key={item.label}
              to={`/admin/${item.path}`}
              onClick={onNavigate}
            >
              {content}
            </Link>
          ) : (
            <button
              type="button"
              key={item.label}
              aria-haspopup="dialog"
              onClick={() => setUnavailable(item)}
            >
              {content}
            </button>
          );
          return (
            <Fragment key={item.label}>
              {item.section && (
                <div className="ta-dropdown-heading ta-dropdown-section">
                  {item.section}
                </div>
              )}
              {action}
            </Fragment>
          );
        })}
      </div>
      <Modal
        open={unavailable !== null}
        onOpenChange={(open) => {
          if (!open) setUnavailable(null);
        }}
        title={unavailable?.label ?? "Service availability"}
        description={unavailable?.unavailable}
      >
        <p>
          This option requires backend support before it can{" "}
          {variant === "support"
            ? "use this security feature"
            : variant === "company"
              ? "use this company feature"
              : variant === "api-switch"
                ? "use this routing feature"
                : variant === "system"
                  ? "use this system feature"
                  : variant === "fees"
                    ? "configure these fees"
                    : variant === "users"
                      ? "manage this user feature"
                      : variant !== "payment"
                        ? "display report data"
                        : "process or approve payments"}
          .
        </p>
      </Modal>
    </>
  );
}
export default function TenantAdminShell() {
  const { user } = useAuth();
  const brand = useBrand();
  const [mobileOpen, setMobileOpen] = useState(false);
  const [search, setSearch] = useState("");
  const location = useLocation();
  const navigate = useNavigate();
  const navRef = useRef<HTMLElement>(null);
  const topbarRef = useRef<HTMLDivElement>(null);
  const menuButtonRef = useRef<HTMLButtonElement>(null);
  useEffect(() => {
    const topbar = topbarRef.current;
    if (!topbar) return;
    const measure = () =>
      navRef.current?.style.setProperty(
        "--ta-topbar-height",
        `${topbar.getBoundingClientRect().height}px`,
      );
    const observer = new ResizeObserver(measure);
    observer.observe(topbar);
    measure();
    return () => observer.disconnect();
  }, []);
  const closeNavigation = useCallback(() => {
    setMobileOpen(false);
    navRef.current
      ?.querySelectorAll("details[open]")
      .forEach((el) => el.removeAttribute("open"));
  }, []);
  useEffect(() => {
    const close = (event: PointerEvent) => {
      if (!navRef.current?.contains(event.target as Node))
        navRef.current
          ?.querySelectorAll("details[open]")
          .forEach((el) => el.removeAttribute("open"));
    };
    const escape = (event: KeyboardEvent) => {
      if (event.key === "Escape") {
        navRef.current
          ?.querySelectorAll("details[open]")
          .forEach((el) => el.removeAttribute("open"));
        setMobileOpen(false);
        if (menuButtonRef.current?.getAttribute("aria-expanded") === "true")
          menuButtonRef.current.focus();
      }
    };
    document.addEventListener("pointerdown", close);
    document.addEventListener("keydown", escape);
    return () => {
      document.removeEventListener("pointerdown", close);
      document.removeEventListener("keydown", escape);
    };
  }, []);
  if (!user) return null;
  return (
    <div className="tenant-admin-shell">
      <header className="ta-header">
        <div className="ta-topbar" ref={topbarRef}>
          <Link to="/admin/dashboard" className="ta-brand">
            {brand.logo ? (
              <img src={brand.logo} alt="" />
            ) : (
              <span className="ta-brand-symbol">
                <CreditCard size={25} />
              </span>
            )}
            <strong>{brand.name}</strong>
          </Link>
          <form
            className="ta-search"
            role="search"
            onSubmit={(event) => {
              event.preventDefault();
              navigate(`/admin/users?q=${encodeURIComponent(search.trim())}`);
              closeNavigation();
            }}
          >
            <label htmlFor="tenant-user-search">
              User <ChevronDown size={15} />
            </label>
            <input
              id="tenant-user-search"
              type="search"
              aria-label="Search tenant users"
              placeholder="Mobile number, name or email..."
              maxLength={100}
              value={search}
              onChange={(event) => setSearch(event.target.value)}
            />
            <button type="submit" aria-label="Search users">
              <Search size={22} />
            </button>
          </form>
          <div className="ta-account">
            <Link
              to="/admin/notifications"
              aria-label="Notifications"
              className="ta-icon-button"
            >
              <Bell size={21} />
            </Link>
            <Link
              to="/admin/profile"
              className="ta-avatar"
              aria-label="My account"
            >
              {user.name
                .split(" ")
                .map((part) => part[0])
                .slice(0, 2)
                .join("")}
            </Link>
            <Confirm
              title="Sign out?"
              description="Your local access will be cleared and your server session revoked."
              onConfirm={async () => {
                let failed = false;
                try {
                  await api.logout();
                } catch {
                  failed = true;
                }
                navigate(`/login${failed ? "?logout=unconfirmed" : ""}`, {
                  replace: true,
                  flushSync: true,
                });
              }}
            >
              <LogOut size={18} />
              <span className="sr-only">Sign out</span>
            </Confirm>
            <button
              ref={menuButtonRef}
              className="ta-menu-toggle ta-icon-button"
              aria-label="Toggle navigation"
              aria-controls="tenant-workspace-navigation"
              aria-expanded={mobileOpen}
              onClick={() => setMobileOpen(!mobileOpen)}
            >
              <Menu size={23} />
            </button>
          </div>
        </div>
        <nav
          id="tenant-workspace-navigation"
          className={`ta-navigation ${mobileOpen ? "ta-navigation-open" : ""}`}
          aria-label="Workspace"
          ref={navRef}
        >
          <NavLink
            to="/admin/dashboard"
            className="ta-dashboard-link"
            onClick={closeNavigation}
          >
            <House size={20} />
            Dashboard
          </NavLink>
          {groups.map((group) => (
            <details
              className={
                group.links.some(
                  ([, path]) =>
                    location.pathname === `/admin/${path.split(/[?#]/)[0]}` &&
                    (!path.includes("#") ||
                      location.hash === `#${path.split("#")[1]}`),
                )
                  ? "ta-nav-active"
                  : ""
              }
              key={group.label}
              name="tenant-admin-navigation"
            >
              <summary>
                <group.icon size={20} />
                {group.label}
                <ChevronDown size={15} />
              </summary>
              {group.label === "Payment" ? (
                <ReferenceDropdown
                  items={paymentItems}
                  heading="Fund Management"
                  onNavigate={closeNavigation}
                />
              ) : group.label === "User Reports" ? (
                <ReferenceDropdown
                  items={userReportItems}
                  variant="user-reports"
                  onNavigate={closeNavigation}
                />
              ) : group.label === "Admin Reports" ? (
                <ReferenceDropdown
                  items={adminReportItems}
                  variant="admin-reports"
                  onNavigate={closeNavigation}
                />
              ) : group.label === "Users" ? (
                <ReferenceDropdown
                  items={usersItems}
                  variant="users"
                  onNavigate={closeNavigation}
                />
              ) : group.label === "Comi/Fees" ? (
                <ReferenceDropdown
                  items={feesItems}
                  variant="fees"
                  onNavigate={closeNavigation}
                />
              ) : group.label === "System" ? (
                <ReferenceDropdown
                  items={systemItems}
                  variant="system"
                  onNavigate={closeNavigation}
                />
              ) : group.label === "API Switch" ? (
                <ReferenceDropdown
                  items={apiSwitchItems}
                  variant="api-switch"
                  onNavigate={closeNavigation}
                />
              ) : group.label === "Company" ? (
                <ReferenceDropdown
                  items={companyItems}
                  variant="company"
                  onNavigate={closeNavigation}
                />
              ) : group.label === "Support & Security" ? (
                <ReferenceDropdown
                  items={supportItems}
                  variant="support"
                  onNavigate={closeNavigation}
                />
              ) : (
                <div className="ta-dropdown">
                  {group.links.map(([label, path]) => (
                    <Link
                      to={`/admin/${path}`}
                      key={label}
                      onClick={closeNavigation}
                    >
                      {label}
                    </Link>
                  ))}
                </div>
              )}
            </details>
          ))}
        </nav>
      </header>
      <main
        id="main-content"
        className={
          location.pathname === "/admin/dashboard"
            ? "ta-dashboard-main"
            : "ta-content-main"
        }
      >
        <OnlineState />
        {import.meta.env.VITE_DEMO_MODE === "true" && (
          <div className="demo-banner">
            Demonstration deployment · Provider outcomes are simulated.
          </div>
        )}
        <Suspense fallback={<Loading />}>
          <Outlet />
        </Suspense>
      </main>
      <footer className="ta-footer">
        <strong>{brand.name}</strong>
        <span>© {new Date().getFullYear()} All rights reserved.</span>
        <div>
          <Link to="/admin/website">Branding</Link>
          <Link to="/admin/settings">Settings</Link>
          <Link to="/admin/users">Users</Link>
          <span>
            <ShieldCheck size={15} />
            Tenant admin workspace
          </span>
        </div>
      </footer>
    </div>
  );
}
