import { useEffect, useState } from "react";
import { Link, useLocation } from "react-router-dom";
import { z } from "zod";
import {
  Activity,
  Bell,
  GitBranch,
  Globe2,
  Settings,
  ShieldCheck,
} from "lucide-react";
import {
  Alert,
  Badge,
  Button,
  Card,
  Empty,
  ErrorPanel,
  Loading,
  PageTitle,
  Table,
} from "../../components/ui";
import { services, serviceSchema, type Service } from "../../types/contracts";
import { useCommand, useResource } from "../shared/data";
import "./system-pages.css";

const apiSwitchSchema = z.object({
  enabledServices: z.array(serviceSchema),
  platformServices: z.array(serviceSchema),
  operators: z.array(
    z.object({
      _id: z.string(),
      name: z.string(),
      code: z.string(),
      serviceType: serviceSchema,
      enabled: z.boolean(),
      provider: z
        .object({
          _id: z.string(),
          name: z.string(),
          code: z.string(),
          enabled: z.boolean(),
          implemented: z.boolean(),
        })
        .nullable(),
    }),
  ),
});
const serviceName: Record<Service, string> = {
  MOBILE: "Mobile recharge",
  DTH: "DTH recharge",
  POSTPAID: "Postpaid",
  ELECTRICITY: "Electricity",
  BBPS: "BBPS bills",
};
const destinations = [
  {
    title: "API Switch",
    description:
      "Control services and review the APIs connected to your operators.",
    path: "api-switch",
    icon: GitBranch,
  },
  {
    title: "Business settings",
    description: "Manage enabled services and public support contact details.",
    path: "settings",
    icon: Settings,
  },
  {
    title: "Notifications",
    description: "Read payment updates and account notifications.",
    path: "notifications",
    icon: Bell,
  },
  {
    title: "Website & domains",
    description: "Manage your public website and verified hostnames.",
    path: "website",
    icon: Globe2,
  },
  {
    title: "Account security",
    description: "Change your password or revoke your signed-in sessions.",
    path: "profile",
    icon: ShieldCheck,
  },
];
export function SystemPage() {
  const result = useResource("/tenant/api-switch", apiSwitchSchema);
  return (
    <div className="tenant-system-page">
      <PageTitle
        title="System"
        description="Service configuration and administration for your tenant."
      />
      {result.isPending ? (
        <Loading />
      ) : result.isError ? (
        <ErrorPanel error={result.error} retry={() => void result.refetch()} />
      ) : (
        <Card>
          <div className="system-summary">
            <Activity size={25} />
            <div>
              <h2>Service configuration</h2>
              <p>
                {result.data.enabledServices.length} of {services.length}{" "}
                services enabled · {result.data.operators.length} configured
                operators
              </p>
            </div>
            <Link className="btn btn-primary" to="/admin/api-switch">
              Open API Switch
            </Link>
          </div>
        </Card>
      )}
      <div className="system-destinations">
        {destinations.map((item) => (
          <Link to={`/admin/${item.path}`} key={item.path}>
            <span>
              <item.icon size={23} />
            </span>
            <h2>{item.title}</h2>
            <p>{item.description}</p>
            <strong>Open →</strong>
          </Link>
        ))}
      </div>
    </div>
  );
}

export function ApiSwitchPage() {
  const { hash, key: locationKey } = useLocation();
  const result = useResource("/tenant/api-switch", apiSwitchSchema);
  const command = useCommand();
  const [selected, setSelected] = useState<Service[] | null>(null);
  const [saving, setSaving] = useState(false);
  const [error, setError] = useState<unknown>();
  const [saved, setSaved] = useState(false);
  useEffect(() => {
    if (result.data && ["#operator-routes", "#billpay-switches"].includes(hash))
      document
        .getElementById(hash.slice(1))
        ?.scrollIntoView({ block: "start" });
  }, [hash, locationKey, result.data]);
  if (result.isPending) return <Loading />;
  if (result.isError)
    return (
      <ErrorPanel error={result.error} retry={() => void result.refetch()} />
    );
  const data = result.data;
  const enabled = selected ?? data.enabledServices;
  const dirty =
    [...enabled].sort().join(",") !==
    [...data.enabledServices].sort().join(",");
  const status = (operator: (typeof data.operators)[number]) => {
    if (!data.platformServices.includes(operator.serviceType))
      return "Platform disabled";
    if (!data.enabledServices.includes(operator.serviceType))
      return "Tenant disabled";
    if (!operator.enabled) return "Operator disabled";
    if (!operator.provider) return "Provider missing";
    if (!operator.provider.enabled) return "Provider disabled";
    if (!operator.provider.implemented) return "Integration unavailable";
    return "Available";
  };
  return (
    <div className="tenant-system-page">
      <PageTitle
        title="API Switch"
        description="Enable tenant services and review the provider route used by each operator."
      >
        <Link className="btn btn-secondary" to="/admin/system">
          System overview
        </Link>
      </PageTitle>
      <Alert>
        Service switches affect new recharge submissions and bill inquiries for
        this tenant. Existing transactions continue through their original
        provider.
      </Alert>
      <Card>
        <div className="system-card-heading">
          <div>
            <h2>Service switches</h2>
            <p>Platform service restrictions also apply.</p>
          </div>
          <GitBranch size={25} />
        </div>
        <div className="api-service-switches">
          {services.map((service) => {
            const platformEnabled = data.platformServices.includes(service);
            const operators = data.operators.filter(
              (operator) => operator.serviceType === service,
            );
            const available = operators.filter(
              (operator) =>
                operator.enabled &&
                operator.provider?.enabled &&
                operator.provider.implemented,
            ).length;
            return (
              <label
                id={service === "POSTPAID" ? "billpay-switches" : undefined}
                className="api-service-switch"
                key={service}
              >
                <div>
                  <strong>{serviceName[service]}</strong>
                  <small>
                    {!platformEnabled
                      ? "Disabled by platform"
                      : `${available} available operator${available === 1 ? "" : "s"}`}
                  </small>
                </div>
                <input
                  role="switch"
                  aria-label={`${serviceName[service]} service`}
                  type="checkbox"
                  checked={enabled.includes(service)}
                  disabled={
                    saving || (!platformEnabled && !enabled.includes(service))
                  }
                  onChange={(event) => {
                    setSelected(
                      event.target.checked
                        ? [...enabled, service]
                        : enabled.filter((item) => item !== service),
                    );
                    setSaved(false);
                  }}
                />
                <span aria-hidden="true" className="api-switch-track" />
              </label>
            );
          })}
        </div>
        {error !== undefined && <ErrorPanel error={error} />}
        {saved && (
          <p role="status" className="api-save-success">
            Service switches saved for your tenant.
          </p>
        )}
        <div className="system-save-actions">
          <Button
            disabled={saving || !dirty}
            onClick={async () => {
              setSaving(true);
              setError(undefined);
              setSaved(false);
              try {
                await command(
                  "/tenant/settings",
                  { enabledServices: enabled },
                  "PATCH",
                );
                setSelected(null);
                setSaved(true);
              } catch (failure) {
                setError(failure);
              } finally {
                setSaving(false);
              }
            }}
          >
            {saving ? "Saving…" : "Save service switches"}
          </Button>
          <Button
            variant="secondary"
            disabled={saving || !dirty}
            onClick={() => {
              setSelected(null);
              setError(undefined);
              setSaved(false);
            }}
          >
            Discard changes
          </Button>
        </div>
      </Card>
      <Card>
        <div id="operator-routes" className="system-card-heading">
          <div>
            <h2>Operator routes</h2>
            <p>
              Current provider assignments, as configured by the platform owner.
            </p>
          </div>
          <Badge value="MOCK only" />
        </div>
        <p>
          Provider selection is managed by the platform owner. This installation
          currently implements the MOCK API; live APIs require a platform
          integration.
        </p>
        {!data.operators.length ? (
          <Empty
            title="No operators configured"
            description="Ask the platform owner to configure an operator and its provider."
          />
        ) : (
          <Table
            rows={data.operators}
            rowKey={(operator) => operator._id}
            columns={[
              {
                title: "Operator",
                render: (operator) => (
                  <div>
                    <strong>{operator.name}</strong>
                    <small className="block">{operator.code}</small>
                  </div>
                ),
              },
              {
                title: "Service",
                render: (operator) => serviceName[operator.serviceType],
              },
              {
                title: "API / provider",
                render: (operator) =>
                  operator.provider ? (
                    <div>
                      {operator.provider.name}
                      <small className="block">{operator.provider.code}</small>
                    </div>
                  ) : (
                    "Not assigned"
                  ),
              },
              {
                title: "Saved status",
                render: (operator) => (
                  <span
                    className={
                      status(operator) === "Available"
                        ? "api-route-available"
                        : "api-route-unavailable"
                    }
                  >
                    {status(operator)}
                  </span>
                ),
              },
            ]}
          />
        )}
        {dirty && (
          <p className="api-route-note">
            Save your changes to update the operator statuses above.
          </p>
        )}
      </Card>
    </div>
  );
}
