import {
  Alert,
  Button,
  Center,
  Group,
  Loader,
  Paper,
  RingProgress,
  SimpleGrid,
  Stack,
  Table,
  Text,
  Title,
} from "@mantine/core";
import {
  IconActivity,
  IconCalendarStats,
  IconInfoCircle,
  IconRefresh,
  IconUsers,
  IconUsersGroup,
} from "@tabler/icons-react";
import { useEffect, useState } from "react";
import {
  Bar,
  BarChart,
  CartesianGrid,
  ComposedChart,
  Line,
  LineChart,
  ResponsiveContainer,
  Tooltip,
  XAxis,
  YAxis,
} from "recharts";
import { PageHeader } from "@/components/common/PageHeader";
import { StatsCard } from "@/components/common/StatsCard";
import classes from "./Dashboard.module.css";
import { IEngagementMetrics } from "../core/entities/IEngagementMetrics";
import { IMetricsPresenter } from "../core/presentation/IMetricsPresenter";
import { IMetricsView } from "../core/views/IMetricsView";
import { metricsPresenterProvider } from "../infrastructure/presentation/metricsPresenterProvider";

const NO_DATA = "—";
const fmtPct = (v: number | null | undefined) => (v == null ? NO_DATA : `${v.toLocaleString("es-AR")}%`);
const fmtNum = (v: number | null | undefined) => (v == null ? NO_DATA : v.toLocaleString("es-AR"));
const MONTHS_ES = ["ene", "feb", "mar", "abr", "may", "jun", "jul", "ago", "sep", "oct", "nov", "dic"];
const fmtMonth = (ym: string) => {
  const [y, m] = ym.split("-").map(Number);
  return `${MONTHS_ES[m - 1] ?? ym} ${String(y).slice(2)}`;
};
const fmtDay = (d: string) => `${d.slice(8, 10)}/${d.slice(5, 7)}`;
const fmtDate = (d: string) => `${d.slice(8, 10)}/${d.slice(5, 7)}/${d.slice(0, 4)}`;

const axisProps = { stroke: "var(--mantine-color-dark-2)", fontSize: 12, tickLine: false };
const tooltipStyle = {
  contentStyle: {
    backgroundColor: "var(--mantine-color-dark-7)",
    border: "1px solid var(--mantine-color-dark-4)",
    borderRadius: 8,
    color: "white",
  },
  labelStyle: { color: "var(--mantine-color-dark-1)" },
};

/** Anillo de porcentaje en el mismo estilo que "Estado de Suscripciones" del Dashboard. */
const PctRing = ({
  title,
  value,
  color,
  detail,
  activeDetail,
}: {
  title: string;
  value: number | null;
  color: string;
  detail: string;
  activeDetail: string;
}) => (
  <Paper p="lg" radius="md" className={classes.card}>
    <Title order={5} c="white" mb="md">
      {title}
    </Title>
    <Group justify="center" gap="lg" wrap="nowrap">
      <RingProgress
        size={120}
        thickness={12}
        roundCaps
        sections={[{ value: value ?? 0, color }]}
        label={
          <Center>
            <Text fw={700} c="white">
              {fmtPct(value)}
            </Text>
          </Center>
        }
      />
      <Stack gap={4}>
        <Text size="sm" c="dimmed">
          {detail}
        </Text>
        <Text size="sm" c="dimmed">
          {activeDetail}
        </Text>
      </Stack>
    </Group>
  </Paper>
);

const Metrics = () => {
  const presenterProvider = metricsPresenterProvider();
  const [presenter, setPresenter] = useState<IMetricsPresenter | null>(null);
  const [metrics, setMetrics] = useState<IEngagementMetrics | null>(null);
  const [error, setError] = useState<string | null>(null);
  const [loading, setLoading] = useState(true);

  const viewHandlers: IMetricsView = {
    getMetrics: (m) => {
      setMetrics(m);
      setError(null);
      setLoading(false);
    },
    getMetricsError: (e) => {
      console.error(e);
      setError(e.message || "No se pudieron cargar las métricas");
      setLoading(false);
    },
  };

  useEffect(() => {
    setPresenter(presenterProvider.getPresenter(viewHandlers));
  }, []);

  useEffect(() => {
    presenter?.getMetrics();
  }, [presenter]);

  const refresh = () => {
    setLoading(true);
    presenter?.getMetrics({ fresh: true });
  };

  const header = (
    <Group justify="space-between" align="flex-start">
      <PageHeader
        title="Métricas"
        description="Uso de la app: usuarios activos, retención, perfil, push, PRO y sorteos"
      />
      <Button
        variant="default"
        leftSection={<IconRefresh size={16} />}
        onClick={refresh}
        loading={loading && !!metrics}
      >
        Actualizar
      </Button>
    </Group>
  );

  if (!metrics) {
    return (
      <>
        {header}
        {error ? (
          <Alert color="red" icon={<IconInfoCircle size={18} />}>
            {error}
          </Alert>
        ) : (
          <Center py="xl">
            <Loader color="gray" />
          </Center>
        )}
      </>
    );
  }

  const { active, retention, profile, push, pro, raffles } = metrics;
  const cohorts = [...retention.cohorts].reverse();
  const raffleChart = raffles.byMonth.map((m) => ({
    month: fmtMonth(m.month),
    participants: m.participants,
    rate: m.rate,
  }));

  return (
    <>
      {header}

      {error && (
        <Alert color="red" icon={<IconInfoCircle size={18} />} mb="md">
          {error}
        </Alert>
      )}

      <Alert color="gray" variant="light" icon={<IconInfoCircle size={18} />} mb="xl">
        {metrics.trackingStart
          ? `La actividad diaria se registra desde el ${fmtDate(metrics.trackingStart)} (cuando se desplegó la medición). Lo anterior no tiene historial: los valores sin datos suficientes se muestran como "${NO_DATA}".`
          : `Todavía no hay actividad registrada: los datos empiezan a acumularse cuando se despliega la migración de actividad diaria en el backend. Mientras tanto, los indicadores de uso se muestran como "${NO_DATA}".`}{" "}
        Actualizado: {new Date(metrics.generatedAt).toLocaleString("es-AR")} · Día de referencia {fmtDate(metrics.today)} (hora Argentina).
      </Alert>

      <SimpleGrid cols={{ base: 1, sm: 2, lg: 4 }} mb="xl">
        <StatsCard
          title="DAU (ayer)"
          value={fmtNum(active.dauYesterday)}
          icon={<IconActivity size={24} />}
          description={`Hoy (en curso): ${fmtNum(active.dauToday)} · Prom. 7 días: ${fmtNum(active.dauAvg7)}`}
        />
        <StatsCard
          title="WAU"
          value={fmtNum(active.wau)}
          icon={<IconCalendarStats size={24} />}
          description="Usuarios activos en los últimos 7 días"
        />
        <StatsCard
          title="MAU"
          value={fmtNum(active.mau)}
          icon={<IconUsers size={24} />}
          description={`Últimos 30 días · ${fmtPct(profile.total ? Math.round((active.mau / profile.total) * 1000) / 10 : null)} del total`}
        />
        <StatsCard
          title="Stickiness (DAU/MAU)"
          value={fmtPct(active.stickiness)}
          icon={<IconUsersGroup size={24} />}
          description="Qué parte de los activos del mes usa la app a diario"
        />
      </SimpleGrid>

      <SimpleGrid cols={{ base: 1, lg: 2 }} mb="xl">
        <Paper p="lg" radius="md" className={classes.card}>
          <Title order={4} c="white" mb="lg">
            Usuarios activos por día (30 días)
          </Title>
          <ResponsiveContainer width="100%" height={240}>
            <LineChart data={active.daily.map((d) => ({ ...d, label: fmtDay(d.date) }))}>
              <CartesianGrid stroke="var(--mantine-color-dark-5)" vertical={false} />
              <XAxis dataKey="label" {...axisProps} interval={4} />
              <YAxis {...axisProps} allowDecimals={false} width={40} />
              <Tooltip {...tooltipStyle} formatter={(v: number) => [v, "Usuarios"]} />
              <Line type="monotone" dataKey="users" stroke="var(--mantine-color-green-6)" strokeWidth={2} dot={false} />
            </LineChart>
          </ResponsiveContainer>
        </Paper>
        <Paper p="lg" radius="md" className={classes.card}>
          <Title order={4} c="white" mb="lg">
            Usuarios activos por mes
          </Title>
          <ResponsiveContainer width="100%" height={240}>
            <BarChart data={active.monthly.map((m) => ({ ...m, label: fmtMonth(m.month) }))}>
              <CartesianGrid stroke="var(--mantine-color-dark-5)" vertical={false} />
              <XAxis dataKey="label" {...axisProps} />
              <YAxis {...axisProps} allowDecimals={false} width={40} />
              <Tooltip {...tooltipStyle} formatter={(v: number) => [v, "Usuarios"]} />
              <Bar dataKey="users" fill="var(--mantine-color-gray-5)" radius={[4, 4, 0, 0]} />
            </BarChart>
          </ResponsiveContainer>
        </Paper>
      </SimpleGrid>

      <SimpleGrid cols={{ base: 1, sm: 2, lg: 4 }} mb="xl">
        <PctRing
          title="Perfil completo"
          value={profile.completePct}
          color="green"
          detail={`${fmtNum(profile.complete)} de ${fmtNum(profile.total)} usuarios`}
          activeDetail={`Entre activos (MAU): ${fmtPct(profile.activeCompletePct)}`}
        />
        <PctRing
          title="Push activo"
          value={push.withTokenPct}
          color="blue"
          detail={`${fmtNum(push.withToken)} con token`}
          activeDetail={`Entre activos (MAU): ${fmtPct(push.activeWithTokenPct)}`}
        />
        <PctRing
          title="Conversión a PRO"
          value={pro.conversionPct}
          color="yellow"
          detail={`${fmtNum(pro.total)} PRO`}
          activeDetail={`Entre activos (MAU): ${fmtPct(pro.activeConversionPct)} (${fmtNum(pro.active)})`}
        />
        <PctRing
          title="Participación en sorteos (mes)"
          value={raffles.currentMonth?.rate ?? null}
          color="grape"
          detail={`${fmtNum(raffles.currentMonth?.participants ?? 0)} participantes únicos`}
          activeDetail={`Sobre MAU del mes: ${fmtNum(raffles.currentMonth?.mau)}`}
        />
      </SimpleGrid>

      <SimpleGrid cols={{ base: 1, lg: 2 }} mb="xl">
        <Paper p="lg" radius="md" className={classes.card}>
          <Group justify="space-between" mb="xs">
            <Title order={4} c="white">
              Retención por cohorte semanal de alta
            </Title>
            <Group gap="lg">
              <Text size="sm" c="dimmed">
                D7: <Text span fw={700} c="white">{fmtPct(retention.d7)}</Text>
              </Text>
              <Text size="sm" c="dimmed">
                D30: <Text span fw={700} c="white">{fmtPct(retention.d30)}</Text>
              </Text>
            </Group>
          </Group>
          <Text size="xs" c="dimmed" mb="md">
            D7 = volvió entre los días {retention.windows.d7.from} y {retention.windows.d7.to} desde el alta; D30 = entre los
            días {retention.windows.d30.from} y {retention.windows.d30.to}. "{NO_DATA}" = la cohorte todavía no cumplió el plazo
            o es anterior al inicio de la medición. Los promedios están ponderados por tamaño de cohorte.
          </Text>
          {cohorts.length === 0 ? (
            <Text size="sm" c="dimmed">
              Sin cohortes medibles todavía.
            </Text>
          ) : (
            <Table.ScrollContainer minWidth={360} mah={320}>
              <Table verticalSpacing="xs" striped highlightOnHover withRowBorders={false}>
                <Table.Thead>
                  <Table.Tr>
                    <Table.Th c="dimmed">Semana de alta</Table.Th>
                    <Table.Th c="dimmed" ta="right">Altas</Table.Th>
                    <Table.Th c="dimmed" ta="right">D7</Table.Th>
                    <Table.Th c="dimmed" ta="right">D30</Table.Th>
                  </Table.Tr>
                </Table.Thead>
                <Table.Tbody>
                  {cohorts.map((c) => (
                    <Table.Tr key={c.cohort}>
                      <Table.Td c="white">{fmtDate(c.cohort)}</Table.Td>
                      <Table.Td c="white" ta="right">{fmtNum(c.size)}</Table.Td>
                      <Table.Td c="white" ta="right">
                        {fmtPct(c.d7Pct)}
                        {c.d7 != null && <Text span size="xs" c="dimmed"> ({c.d7})</Text>}
                      </Table.Td>
                      <Table.Td c="white" ta="right">
                        {fmtPct(c.d30Pct)}
                        {c.d30 != null && <Text span size="xs" c="dimmed"> ({c.d30})</Text>}
                      </Table.Td>
                    </Table.Tr>
                  ))}
                </Table.Tbody>
              </Table>
            </Table.ScrollContainer>
          )}
        </Paper>

        <Paper p="lg" radius="md" className={classes.card}>
          <Title order={4} c="white" mb="xs">
            Participación en sorteos por mes
          </Title>
          <Text size="xs" c="dimmed" mb="md">
            Barras: usuarios únicos que participaron. Línea: % sobre los usuarios activos del mes (sin dato antes de
            la medición).
          </Text>
          <ResponsiveContainer width="100%" height={240}>
            <ComposedChart data={raffleChart}>
              <CartesianGrid stroke="var(--mantine-color-dark-5)" vertical={false} />
              <XAxis dataKey="month" {...axisProps} />
              <YAxis yAxisId="left" {...axisProps} allowDecimals={false} width={40} />
              <YAxis yAxisId="right" orientation="right" {...axisProps} unit="%" width={44} />
              <Tooltip
                {...tooltipStyle}
                formatter={(v: number | null, name: string) =>
                  name === "rate" ? [fmtPct(v), "% sobre MAU"] : [fmtNum(v), "Participantes"]
                }
              />
              <Bar yAxisId="left" dataKey="participants" fill="var(--mantine-color-grape-6)" radius={[4, 4, 0, 0]} />
              <Line yAxisId="right" type="monotone" dataKey="rate" stroke="var(--mantine-color-yellow-5)" strokeWidth={2} connectNulls={false} />
            </ComposedChart>
          </ResponsiveContainer>
        </Paper>
      </SimpleGrid>
    </>
  );
};

export default Metrics;
