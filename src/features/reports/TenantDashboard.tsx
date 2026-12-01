import { useEffect, useState, type ReactNode } from "react";
import { Link, useLocation } from "react-router-dom";
import {
  Activity,
  ArrowDownCircle,
  ArrowRight,
  ArrowUpCircle,
  Banknote,
  Building2,
  CalendarDays,
  ChartNoAxesCombined,
  CircleDollarSign,
  ClipboardCheck,
  CreditCard,
  FileClock,
  HandCoins,
  Headphones,
  ReceiptText,
  ShieldCheck,
  ShoppingBag,
  Users,
  Wallet,
} from "lucide-react";
import {
  Area,
  AreaChart,
  CartesianGrid,
  Cell,
  Pie,
  PieChart,
  ResponsiveContainer,
  Tooltip,
  XAxis,
  YAxis,
} from "recharts";
import { useAuth } from "../../app/providers";
import { Badge, Empty, ErrorPanel, Loading } from "../../components/ui";
import { money, dateTime } from "../../lib/money";
import { useResource } from "../shared/data";
import { adminOverviewSchema } from "./admin-overview";
import "./tenant-dashboard.css";

const palette = ["#10a44b", "#e72383", "#7c3aed", "#0284c7"];
const roleName = (role: string) => role.replaceAll("_", " ");
function Panel({
  title,
  icon,
  extra,
  children,
  className = "",
  id,
}: {
  title: string;
  icon?: ReactNode;
  extra?: ReactNode;
  children: ReactNode;
  className?: string;
  id?: string;
}) {
  return (
    <section id={id} className={`td-panel ${className}`}>
      <header className="td-panel-heading">
        <h2>
          {icon}
          {title}
        </h2>
        {extra}
      </header>
      {children}
    </section>
  );
}
function Change({ current, previous }: { current: number; previous: number }) {
  if (!previous)
    return (
      <small className="td-muted">
        {current
          ? "No previous period activity"
          : "No change from previous period"}
      </small>
    );
  const change = ((current - previous) / previous) * 100;
  return (
    <small className={change >= 0 ? "td-positive" : "td-negative"}>
      {change >= 0 ? "↑" : "↓"} {Math.abs(change).toFixed(1)}% vs previous
      period
    </small>
  );
}
export default function TenantDashboard() {
  const { hash } = useLocation();
  const { user } = useAuth();
  const [days, setDays] = useState<1 | 7 | 30>(1);
  const result = useResource(
    `/reports/admin-overview?days=${days}`,
    adminOverviewSchema,
  );
  useEffect(() => {
    if (result.data && ["#user-wise-summary", "#sales-overview"].includes(hash))
      document
        .getElementById(hash.slice(1))
        ?.scrollIntoView({ block: "start" });
  }, [hash, result.data]);
  if (result.isPending) return <Loading />;
  if (result.isError)
    return (
      <ErrorPanel error={result.error} retry={() => void result.refetch()} />
    );
  const d = result.data;
  const now = new Date(d.generatedAt);
  const hour = Number(
    new Intl.DateTimeFormat("en-GB", {
      hour: "numeric",
      hourCycle: "h23",
      timeZone: d.timezone,
    }).format(now),
  );
  const greeting = hour < 12 ? "morning" : hour < 17 ? "afternoon" : "evening";
  const period = days === 1 ? "Today" : `Last ${days} days`;
  const month = new Intl.DateTimeFormat("en-IN", {
    month: "long",
    timeZone: d.timezone,
  }).format(now);
  const monthYear = new Intl.DateTimeFormat("en-IN", {
    month: "short",
    year: "numeric",
    timeZone: d.timezone,
  }).format(now);
  const totalUsers = d.users.reduce((sum, row) => sum + row.total, 0);
  const activeUsers = d.users.reduce((sum, row) => sum + row.active, 0);
  const balance = d.users.reduce((sum, row) => sum + row.balanceMinor, 0);
  const actionCount =
    d.actions.pending + d.actions.funding + d.actions.complaints;
  const margin = (earnings: number, sales: number) =>
    sales
      ? `${((earnings / sales) * 100).toFixed(2)}% of sales`
      : "No sales yet";
  const actions = [
    { label: "Approvals", count: null, icon: ShieldCheck, color: "purple" },
    {
      label: "Pending Txn",
      count: d.actions.pending,
      icon: Activity,
      to: "/admin/transactions",
      color: "blue",
    },
    {
      label: "Add-Fund",
      count: d.actions.funding,
      icon: Building2,
      to: "/admin/funding",
      color: "orange",
    },
    { label: "KYC", count: null, icon: ClipboardCheck, color: "purple" },
    {
      label: "Complaints",
      count: d.actions.complaints,
      icon: Headphones,
      to: "/admin/support",
      color: "pink",
    },
    { label: "Banks", count: null, icon: CreditCard, color: "teal" },
  ];
  const shortcuts = [
    {
      eyebrow: "Transaction",
      label: "History",
      icon: ReceiptText,
      to: "/admin/transactions",
      color: "teal",
    },
    {
      eyebrow: "Account",
      label: "Ledger",
      icon: ChartNoAxesCombined,
      to: "/admin/wallet",
      color: "red",
    },
    {
      eyebrow: "Commission",
      label: "History",
      icon: ShoppingBag,
      to: "/admin/commissions",
      color: "orange",
    },
    {
      eyebrow: "Sales",
      label: "Summary",
      icon: Activity,
      to: "#sales-overview",
      color: "slate",
    },
    {
      eyebrow: "Fund",
      label: "Request",
      icon: Banknote,
      to: "/admin/funding",
      color: "blue",
    },
    {
      eyebrow: "User",
      label: "Management",
      icon: Users,
      to: "/admin/users",
      color: "purple",
    },
  ];
  const metrics = [
    {
      label: `${period} sales`,
      value: d.sales.period.amountMinor,
      previous: d.sales.previous.amountMinor,
      icon: ArrowUpCircle,
      color: "pink",
    },
    {
      label: `${period} add fund`,
      value: d.collections.period.amountMinor,
      previous: d.collections.previous.amountMinor,
      icon: ArrowDownCircle,
      color: "red",
    },
    {
      label: `${period} user earning`,
      value: d.earnings.period.amountMinor,
      previous: d.earnings.previous.amountMinor,
      icon: CircleDollarSign,
      color: "green",
    },
    {
      label: `${period} house profit`,
      value: null,
      previous: 0,
      icon: Building2,
      color: "orange",
    },
  ];
  const profitCards = [
    {
      label: "Total sales",
      value: d.sales.all.amountMinor,
      tag: "All time",
      caption: "Successful orders only",
      color: "indigo",
    },
    {
      label: "Total user earnings",
      value: d.earnings.all.amountMinor,
      tag: margin(d.earnings.all.amountMinor, d.sales.all.amountMinor),
      caption: "Recorded paid commissions",
      color: "green",
    },
    {
      label: "Total house profit",
      value: null,
      tag: "Unavailable",
      caption: "House earnings are not tracked yet",
      color: "brown",
    },
    {
      label: "Month sales",
      value: d.sales.month.amountMinor,
      tag: monthYear,
      caption: `${month} successful orders`,
      color: "rust",
    },
    {
      label: "Month user earnings",
      value: d.earnings.month.amountMinor,
      tag: margin(d.earnings.month.amountMinor, d.sales.month.amountMinor),
      caption: `${month} paid commissions`,
      color: "ocean",
    },
    {
      label: "Month house profit",
      value: null,
      tag: "Unavailable",
      caption: "House earnings are not tracked yet",
      color: "forest",
    },
  ];
  return (
    <div className="tenant-dashboard">
      <section className="td-welcome">
        <div>
          <h1>
            <span className="td-welcome-icon">
              <HandCoins size={28} />
            </span>
            Good {greeting}, {user!.name.split(" ")[0]}{" "}
            <span aria-hidden="true">👋</span>
          </h1>
          <p>
            <CalendarDays size={16} />
            {new Intl.DateTimeFormat("en-IN", {
              dateStyle: "full",
              timeStyle: "short",
              timeZone: d.timezone,
            }).format(now)}{" "}
            · IST
          </p>
          <div className="td-period" aria-label="Dashboard period">
            {([1, 7, 30] as const).map((value) => (
              <button
                key={value}
                aria-pressed={days === value}
                onClick={() => setDays(value)}
              >
                {value === 1 ? "Today" : `${value} days`}
              </button>
            ))}
          </div>
        </div>
        <div className="td-hero-metrics">
          {[
            {
              label: `${period} sales`,
              value: money(d.sales.period.amountMinor),
              icon: ArrowUpCircle,
            },
            {
              label: "User earning",
              value: money(d.earnings.period.amountMinor),
              icon: CircleDollarSign,
            },
            { label: "House profit", value: "—", icon: Building2 },
            {
              label: "Successful txns",
              value: d.sales.period.count.toLocaleString("en-IN"),
              icon: Activity,
            },
          ].map((item) => (
            <div key={item.label}>
              <span>
                <item.icon size={16} />
                {item.label}
              </span>
              <strong>{item.value}</strong>
            </div>
          ))}
        </div>
      </section>
      <div className="td-metric-strip">
        {metrics.map((item) => (
          <div className={`td-strip-item td-${item.color}`} key={item.label}>
            <span className="td-icon-tile">
              <item.icon size={27} />
            </span>
            <div>
              <h2>{item.label}</h2>
              <strong>{item.value === null ? "—" : money(item.value)}</strong>
              {item.value === null ? (
                <small className="td-muted">Not tracked yet</small>
              ) : (
                <Change current={item.value} previous={item.previous} />
              )}
            </div>
          </div>
        ))}
      </div>
      <div className="td-body">
        <section className="td-panel">
          <h2 className="td-section-band">
            <ClipboardCheck size={18} />
            Action needed <span>{actionCount}</span>
          </h2>
          <div className="td-action-grid">
            {actions.map((item) => {
              const content = (
                <>
                  <span className={`td-icon-tile td-${item.color}`}>
                    <item.icon size={23} />
                  </span>
                  <div>
                    <strong>{item.count ?? "—"}</strong>
                    <span>{item.label}</span>
                    {item.count === null && <small>Not available</small>}
                  </div>
                  {item.to && <ArrowRight size={15} />}
                </>
              );
              return item.to ? (
                <Link
                  className={`td-action ${item.count ? "td-action-pending" : ""}`}
                  key={item.label}
                  to={item.to}
                >
                  {content}
                </Link>
              ) : (
                <div
                  className="td-action td-action-unavailable"
                  key={item.label}
                >
                  {content}
                </div>
              );
            })}
          </div>
          <p className="td-section-note">
            Pending transactions include processing payments. Funding requests
            require platform approval.
          </p>
        </section>
        <div className="td-shortcuts">
          {shortcuts.map((item) =>
            item.to.startsWith("#") ? (
              <a
                href={item.to}
                className={`td-shortcut td-gradient-${item.color}`}
                key={item.label + item.eyebrow}
              >
                <span>{item.eyebrow}</span>
                <strong>{item.label}</strong>
                <item.icon size={32} />
              </a>
            ) : (
              <Link
                to={item.to}
                className={`td-shortcut td-gradient-${item.color}`}
                key={item.label + item.eyebrow}
              >
                <span>{item.eyebrow}</span>
                <strong>{item.label}</strong>
                <item.icon size={32} />
              </Link>
            ),
          )}
        </div>
        <div className="td-profit-grid">
          {profitCards.map((item) => (
            <section
              className={`td-profit-card td-gradient-${item.color}`}
              key={item.label}
            >
              <header>
                <h2>{item.label}</h2>
                <span>{item.tag}</span>
              </header>
              <strong>{item.value === null ? "—" : money(item.value)}</strong>
              <p>{item.caption}</p>
            </section>
          ))}
        </div>
        <section className="td-panel" id="sales-overview">
          <h2 className="td-section-band">
            <ChartNoAxesCombined size={18} />
            Sales overview
          </h2>
          <div className="td-panel-heading">
            <h3>
              <ChartNoAxesCombined size={20} />
              Sales by role
            </h3>
            <span className="td-pill">{period}</span>
          </div>
          {!d.roleSales.length ? (
            <Empty
              title="No successful sales yet"
              description="Sales by user role will appear here for the selected period."
            />
          ) : (
            <div className="td-donut-row">
              <div className="td-donut">
                <ResponsiveContainer width="100%" height={280}>
                  <PieChart>
                    <Pie
                      isAnimationActive={false}
                      data={d.roleSales}
                      dataKey="salesMinor"
                      nameKey="_id"
                      innerRadius="63%"
                      outerRadius="90%"
                      stroke="#fff"
                      strokeWidth={3}
                    >
                      {d.roleSales.map((row, i) => (
                        <Cell
                          key={row._id}
                          fill={palette[i % palette.length]}
                        />
                      ))}
                    </Pie>
                    <Tooltip formatter={(value) => money(Number(value))} />
                  </PieChart>
                </ResponsiveContainer>
                <div className="td-donut-total">
                  <span>Total</span>
                  <strong>{money(d.sales.period.amountMinor)}</strong>
                </div>
              </div>
              <ul className="td-chart-legend">
                {d.roleSales.map((row, i) => (
                  <li key={row._id}>
                    <i style={{ background: palette[i % palette.length] }} />
                    <span>{roleName(row._id)}</span>
                    <strong>
                      {(
                        (row.salesMinor /
                          Math.max(d.sales.period.amountMinor, 1)) *
                        100
                      ).toFixed(1)}
                      %
                    </strong>
                  </li>
                ))}
              </ul>
            </div>
          )}
        </section>
        <div className="td-two-columns">
          <Panel
            title="User-wise sales"
            id="user-wise-summary"
            icon={<Users size={20} />}
            extra={<span className="td-pill">Top 10 · {period}</span>}
          >
            {!d.sellers.length ? (
              <Empty
                title="No sales in this period"
                description="Your highest selling accounts will appear here."
              />
            ) : (
              <div className="td-table-scroll">
                <table className="td-table">
                  <thead>
                    <tr>
                      <th>#</th>
                      <th>User</th>
                      <th>Role</th>
                      <th>Sales</th>
                      <th>Txns</th>
                    </tr>
                  </thead>
                  <tbody>
                    {d.sellers.map((row, i) => (
                      <tr key={row._id}>
                        <td>
                          <span className="td-rank">{i + 1}</span>
                        </td>
                        <td>
                          <Link to={`/admin/users/${row._id}`}>
                            <strong>{row.name}</strong>
                            <small>{row.email}</small>
                          </Link>
                        </td>
                        <td>
                          <span
                            className={`td-role td-role-${row.role.toLowerCase()}`}
                          >
                            {roleName(row.role)}
                          </span>
                        </td>
                        <td>
                          <strong>{money(row.salesMinor)}</strong>
                          <progress
                            max={d.sellers[0].salesMinor || 1}
                            value={row.salesMinor}
                            aria-label={`${row.name} sales relative to highest seller`}
                          />
                        </td>
                        <td>{row.count}</td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            )}
          </Panel>
          <Panel
            title="Service-wise sales"
            icon={<Activity size={20} />}
            extra={<span className="td-pill">{period}</span>}
          >
            <div className="td-service-list">
              {!d.serviceSales.length ? (
                <Empty
                  title="No service sales yet"
                  description="Successful sales are grouped by payment service."
                />
              ) : (
                d.serviceSales.map((row, i) => (
                  <div className="td-service-row" key={row._id}>
                    <span className="td-icon-tile">
                      <CreditCard size={23} />
                    </span>
                    <div>
                      <header>
                        <strong>{roleName(row._id)}</strong>
                        <strong>{money(row.salesMinor)}</strong>
                      </header>
                      <div className="td-service-progress">
                        <progress
                          max={d.sales.period.amountMinor || 1}
                          value={row.salesMinor}
                          style={{ accentColor: palette[i % palette.length] }}
                          aria-label={`${row._id} share of sales`}
                        />
                        <b>
                          {Math.round(
                            (row.salesMinor /
                              Math.max(d.sales.period.amountMinor, 1)) *
                              100,
                          )}
                          %
                        </b>
                        <small>{row.count} txns</small>
                      </div>
                    </div>
                  </div>
                ))
              )}
              <div className="td-list-total">
                <span>Total successful sales</span>
                <strong>{money(d.sales.period.amountMinor)}</strong>
              </div>
            </div>
          </Panel>
        </div>
        <div className="td-two-columns td-users-columns">
          <Panel
            title="Tenant users — all roles"
            icon={<Users size={20} />}
            extra={<Link to="/admin/users">Manage →</Link>}
          >
            <div className="td-table-scroll">
              <table className="td-table">
                <thead>
                  <tr>
                    <th>Role</th>
                    <th>Total</th>
                    <th>Active</th>
                    <th>Inactive</th>
                    <th>Balance</th>
                    <th>Share</th>
                  </tr>
                </thead>
                <tbody>
                  {d.users.map((row) => (
                    <tr key={row._id}>
                      <td>
                        <span
                          className={`td-role td-role-${row._id.toLowerCase()}`}
                        >
                          {roleName(row._id)}
                        </span>
                      </td>
                      <td>
                        <strong>{row.total}</strong>
                      </td>
                      <td className="td-positive">{row.active}</td>
                      <td className="td-muted">{row.total - row.active}</td>
                      <td className="td-teal">
                        <strong>{money(row.balanceMinor)}</strong>
                      </td>
                      <td>
                        <div className="td-share">
                          <progress
                            max={totalUsers || 1}
                            value={row.total}
                            aria-label={`${roleName(row._id)} share of users`}
                          />
                          {Math.round(
                            (row.total / Math.max(totalUsers, 1)) * 100,
                          )}
                          %
                        </div>
                      </td>
                    </tr>
                  ))}
                </tbody>
                <tfoot>
                  <tr>
                    <th>Total</th>
                    <td>{totalUsers}</td>
                    <td className="td-positive">{activeUsers}</td>
                    <td>{totalUsers - activeUsers}</td>
                    <td className="td-teal">{money(balance)}</td>
                    <td>{totalUsers ? "100%" : "0%"}</td>
                  </tr>
                </tfoot>
              </table>
            </div>
            <p className="td-section-note">
              Combined tenant wallet balances, including blocked wallets.
            </p>
          </Panel>
          <Panel
            title="Recent transactions"
            icon={<Activity size={20} />}
            extra={<Link to="/admin/transactions">View all →</Link>}
          >
            <div className="td-recent-list">
              {!d.recent.length ? (
                <Empty
                  title="No transactions yet"
                  description="The latest tenant payments will appear here."
                />
              ) : (
                d.recent.map((row) => (
                  <Link
                    to={`/admin/transactions/${row._id}`}
                    key={row._id}
                    className="td-recent-row"
                  >
                    <span
                      className={`td-icon-tile ${row.status === "SUCCESS" ? "td-green" : "td-pink"}`}
                    >
                      <ReceiptText size={22} />
                    </span>
                    <div>
                      <strong>{row.name}</strong>
                      <small>
                        {row.serviceType} · {row._id.slice(-10).toUpperCase()}
                      </small>
                      <small>{dateTime(row.createdAt)}</small>
                    </div>
                    <div>
                      <strong>{money(row.amountMinor)}</strong>
                      <Badge value={row.status} />
                    </div>
                  </Link>
                ))
              )}
            </div>
          </Panel>
        </div>
        <div className="td-two-columns td-trend-columns">
          <Panel
            title="7-Day transaction trend"
            icon={<ChartNoAxesCombined size={20} />}
            extra={<span className="td-pill">Last 7 days</span>}
          >
            <div className="td-trend-legend">
              <span>
                <i style={{ background: "#10a44b" }} />
                Collection
              </span>
              <span>
                <i style={{ background: "#ed218d" }} />
                Sales
              </span>
            </div>
            <div className="td-trend">
              <ResponsiveContainer width="100%" height={250}>
                <AreaChart
                  data={d.trend}
                  margin={{ top: 20, right: 16, bottom: 10, left: 10 }}
                >
                  <defs>
                    <linearGradient
                      id="tdSalesFill"
                      x1="0"
                      y1="0"
                      x2="0"
                      y2="1"
                    >
                      <stop
                        offset="0%"
                        stopColor="#ed218d"
                        stopOpacity={0.09}
                      />
                      <stop offset="100%" stopColor="#ed218d" stopOpacity={0} />
                    </linearGradient>
                  </defs>
                  <CartesianGrid
                    strokeDasharray="5 5"
                    vertical={false}
                    stroke="#e9edf5"
                  />
                  <XAxis
                    dataKey="date"
                    tickFormatter={(value) =>
                      new Intl.DateTimeFormat("en-IN", {
                        day: "numeric",
                        month: "short",
                        timeZone: "Asia/Kolkata",
                      }).format(new Date(`${value}T12:00:00+05:30`))
                    }
                    tick={{ fontSize: 12, fill: "#94a3b8" }}
                    axisLine={false}
                    tickLine={false}
                    minTickGap={20}
                  />
                  <YAxis
                    tickFormatter={(value) => `₹${Number(value) / 100}`}
                    tick={{ fontSize: 11, fill: "#94a3b8" }}
                    axisLine={false}
                    tickLine={false}
                    width={75}
                  />
                  <Tooltip formatter={(value) => money(Number(value))} />
                  <Area
                    isAnimationActive={false}
                    type="monotone"
                    name="Collection"
                    dataKey="collectionMinor"
                    stroke="#10a44b"
                    strokeWidth={3}
                    fill="#10a44b"
                    fillOpacity={0.03}
                  />
                  <Area
                    isAnimationActive={false}
                    type="monotone"
                    name="Sales"
                    dataKey="salesMinor"
                    stroke="#ed218d"
                    strokeWidth={3}
                    fill="url(#tdSalesFill)"
                  />
                </AreaChart>
              </ResponsiveContainer>
            </div>
            <p className="td-section-note">
              Collection is approved wallet funding; sales include successful
              payments only. Dates use IST.
            </p>
          </Panel>
          <Panel title={`${month} summary`} icon={<CalendarDays size={20} />}>
            <div className="td-month-summary">
              {[
                {
                  label: "Collection",
                  value: money(d.collections.month.amountMinor),
                  icon: ArrowDownCircle,
                  color: "green",
                },
                {
                  label: "Sales",
                  value: money(d.sales.month.amountMinor),
                  icon: ArrowUpCircle,
                  color: "red",
                },
                {
                  label: "User earnings",
                  value: money(d.earnings.month.amountMinor),
                  icon: CircleDollarSign,
                  color: "pink",
                },
                {
                  label: "Users",
                  value: totalUsers,
                  icon: Users,
                  color: "orange",
                },
                {
                  label: "Active",
                  value: activeUsers,
                  icon: ShieldCheck,
                  color: "green",
                },
                {
                  label: "Balance",
                  value: money(balance),
                  icon: Wallet,
                  color: "blue",
                },
              ].map((row) => (
                <div key={row.label}>
                  <span className={`td-icon-tile td-${row.color}`}>
                    <row.icon size={20} />
                  </span>
                  <span>{row.label}</span>
                  <strong>{row.value}</strong>
                </div>
              ))}
            </div>
            <p className="td-section-note">
              Users and balances are current totals.
            </p>
          </Panel>
        </div>
        <p className="td-updated">
          <FileClock size={14} />
          Updated {dateTime(d.generatedAt)} · Only this tenant’s records
        </p>
      </div>
    </div>
  );
}
