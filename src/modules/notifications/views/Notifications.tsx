import { useEffect, useMemo, useRef, useState } from "react";
import {
  Badge,
  Button,
  Group,
  Modal,
  MultiSelect,
  Select,
  Stack,
  Text,
  TextInput,
  Textarea,
} from "@mantine/core";
import { useForm } from "@mantine/form";
import { useDisclosure } from "@mantine/hooks";
import { notifications } from "@mantine/notifications";
import { PageHeader } from "@/components/common/PageHeader";
import { DataTable, Column } from "@/components/common/DataTable";
import { ConfirmModal } from "@/components/common/ConfirmModal";
import { useAuth } from "@/context/AuthContext";
import { useDependency } from "@/hooks/useDependency";
import { IGetAppUsersAction } from "@/modules/appUsers/core/actions/getAppUsersAction";
import { IAppUser } from "@/modules/appUsers/core/entities/iAppUser";
import { IGetCommerceAction } from "@/modules/commerces/core/actions/getCommerceAction";
import { IRaffleGateway } from "@/modules/raffles/infrastructure/gateways/HttpRaffleGateway";
import { IEventGateway } from "@/modules/events/infrastructure/gateways/HttpEventGateway";
import { notificationPresenterProvider } from "../infrastructure/presentation/presenterProvider";
import { INotificationPresenter } from "../core/presentation/iNotificationPresenter";
import { INotificationViews } from "../core/views/iNotificationViews";
import {
  INotification,
  ISendNotificationInput,
  NotificationAudience,
  NotificationType,
} from "../core/entities/iNotification";

const PAGE_SIZE = 20;
const MAX_TITLE = 120;
const MAX_BODY = 500;

type AudienceOption = "all" | "pro" | "free" | "users";

const typeLabels: Record<NotificationType, string> = {
  generic: "General",
  raffle_new: "Sorteo nuevo",
  raffle_closing: "Sorteo por cerrar",
  raffle_result: "Resultado de sorteo",
  benefit_new: "Beneficio nuevo",
  event_reminder: "Recordatorio de evento",
  forum_reply: "Respuesta en el foro",
};

const audienceLabels: Record<string, string> = {
  all: "Todos",
  pro: "Usuarios PRO",
  free: "Usuarios sin PRO",
  users: "Usuarios específicos",
  todos: "Todos",
  usersPro: "Usuarios PRO",
  normalUsers: "Usuarios sin PRO",
  usuarioEspecifico: "Usuario específico",
};

const statusLabels: Record<string, { label: string; color: string }> = {
  sent: { label: "Enviada", color: "green" },
  partial: { label: "Parcial", color: "yellow" },
  failed: { label: "Falló", color: "red" },
  inbox_only: { label: "Solo bandeja", color: "blue" },
  no_recipients: { label: "Sin destinatarios", color: "gray" },
  sending: { label: "Enviando", color: "cyan" },
  draft: { label: "Borrador", color: "gray" },
};

const inputStyles = {
  label: { color: "var(--mantine-color-dark-1)" },
  input: { color: "var(--mantine-color-dark-1)" },
};

const columns: Column<INotification>[] = [
  { key: "createdAt", label: "Fecha" },
  {
    key: "title",
    label: "Notificación",
    render: (n) => (
      <Stack gap={2}>
        <Text size="sm" fw={500}>
          {n.title}
        </Text>
        <Text size="xs" c="dimmed">
          {n.body.length > 70 ? `${n.body.substring(0, 70)}…` : n.body}
        </Text>
      </Stack>
    ),
  },
  {
    key: "type",
    label: "Tipo",
    render: (n) => typeLabels[n.type] ?? n.type,
  },
  {
    key: "audience",
    label: "Audiencia",
    render: (n) =>
      n.audience === "users" && n.audienceUserIds
        ? `${n.audienceUserIds.length} usuario${n.audienceUserIds.length === 1 ? "" : "s"}`
        : audienceLabels[n.audience] ?? n.audience,
  },
  {
    key: "source",
    label: "Origen",
    render: (n) =>
      n.source === "auto" ? "Automática" : n.createdBy ? `Manual (${n.createdBy})` : "Manual",
  },
  {
    key: "status",
    label: "Estado",
    render: (n) => {
      const s = statusLabels[n.status] ?? { label: n.status, color: "gray" };
      return (
        <Badge color={s.color} variant="light">
          {s.label}
        </Badge>
      );
    },
  },
  {
    key: "recipientCount",
    label: "Destinatarios / push",
    render: (n) => (
      <Stack gap={0}>
        <Text size="sm">{n.recipientCount} en bandeja</Text>
        <Text size="xs" c="dimmed">
          {n.pushSentCount} enviados · {n.pushFailedCount} fallidos
          {n.invalidTokensRemoved > 0 ? ` · ${n.invalidTokensRemoved} tokens limpiados` : ""}
        </Text>
      </Stack>
    ),
  },
];

type FormValues = {
  title: string;
  body: string;
  type: NotificationType;
  targetId: string;
  audience: AudienceOption;
  userIds: string[];
};

type TargetOption = { value: string; label: string };

export default function Notifications() {
  const { hasPermission } = useAuth();
  const canSend = hasPermission("admin" as any);

  const [items, setItems] = useState<INotification[]>([]);
  const [total, setTotal] = useState(0);
  const [page, setPage] = useState(1);
  const [sending, setSending] = useState(false);
  const [users, setUsers] = useState<IAppUser[]>([]);
  const [targets, setTargets] = useState<Record<string, TargetOption[]>>({});
  const [modalOpened, { open: openModal, close: closeModal }] = useDisclosure(false);
  const [confirmOpened, { open: openConfirm, close: closeConfirm }] = useDisclosure(false);
  const [pending, setPending] = useState<ISendNotificationInput | null>(null);

  const presenterProvider = notificationPresenterProvider();
  const [presenter, setPresenter] = useState<INotificationPresenter | null>(null);
  const presenterRef = useRef<INotificationPresenter | null>(null);

  const getAppUsersAction = useDependency<IGetAppUsersAction>("getAppUsersAction");
  const getCommerceAction = useDependency<IGetCommerceAction>("getCommerceAction");
  const raffleGateway = useDependency<IRaffleGateway>("raffleGateway");
  const eventGateway = useDependency<IEventGateway>("eventGateway");

  const form = useForm<FormValues>({
    initialValues: {
      title: "",
      body: "",
      type: "generic",
      targetId: "",
      audience: "all",
      userIds: [],
    },
    validate: {
      title: (v) =>
        !v.trim()
          ? "El título es obligatorio"
          : v.length > MAX_TITLE
            ? `Máximo ${MAX_TITLE} caracteres`
            : null,
      body: (v) =>
        !v.trim()
          ? "El mensaje es obligatorio"
          : v.length > MAX_BODY
            ? `Máximo ${MAX_BODY} caracteres`
            : null,
      targetId: (v, values) =>
        values.type !== "generic" && !v.trim() ? "Elegí a qué apunta la notificación" : null,
      userIds: (v, values) =>
        values.audience === "users" && v.length === 0 ? "Elegí al menos un usuario" : null,
    },
  });

  const viewHandlers: INotificationViews = useMemo(
    () => ({
      getNotificationsSuccess: ({ items, total }) => {
        setItems(items);
        setTotal(total);
      },
      getNotificationsError: (error) => {
        notifications.show({ title: "Error", message: error.message, color: "red" });
      },
      sendNotificationSuccess: (result) => {
        setSending(false);
        closeConfirm();
        closeModal();
        form.reset();
        notifications.show({
          title: "Notificación enviada",
          message:
            result.recipientCount === 0
              ? "No hubo destinatarios (revisá la audiencia o las preferencias)."
              : `${result.recipientCount} en bandeja · ${result.pushSentCount} push enviados · ${result.pushFailedCount} fallidos`,
          color: result.status === "failed" ? "red" : "green",
        });
        setPage(1);
        presenterRef.current?.getNotifications(0, PAGE_SIZE);
      },
      sendNotificationError: (error) => {
        setSending(false);
        closeConfirm();
        notifications.show({ title: "No se pudo enviar", message: error.message, color: "red" });
      },
    }),
    // eslint-disable-next-line react-hooks/exhaustive-deps
    [closeModal, closeConfirm]
  );

  useEffect(() => {
    const p = presenterProvider.getPresenter(viewHandlers);
    presenterRef.current = p;
    setPresenter(p);
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  useEffect(() => {
    presenter?.getNotifications(page - 1, PAGE_SIZE);
  }, [presenter, page]);

  // Datos para los selectores del formulario: se cargan al abrirlo.
  useEffect(() => {
    if (!modalOpened) return;
    if (users.length === 0) {
      getAppUsersAction
        .execute()
        .then(setUsers)
        .catch((error) => console.error("Error al cargar usuarios:", error));
    }
    if (Object.keys(targets).length > 0) return;
    Promise.allSettled([
      raffleGateway.list(),
      getCommerceAction.execute(),
      eventGateway.list(),
    ]).then(([raffles, commerces, events]) => {
      const rafflesOpts =
        raffles.status === "fulfilled"
          ? raffles.value.map((r) => ({ value: String(r.id), label: r.title }))
          : [];
      setTargets({
        raffle: rafflesOpts,
        benefit:
          commerces.status === "fulfilled"
            ? commerces.value
                .filter((c) => c.id)
                .map((c) => ({ value: String(c.id), label: c.name }))
            : [],
        event:
          events.status === "fulfilled"
            ? events.value.map((e) => ({
                value: String(e.id),
                label: `${e.title || "Sin título"}${e.startDate ? ` (${e.startDate})` : ""}`,
              }))
            : [],
      });
    });
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [modalOpened]);

  const targetKind = (type: NotificationType): "raffle" | "benefit" | "event" | "forum" | null => {
    if (type.startsWith("raffle_")) return "raffle";
    if (type === "benefit_new") return "benefit";
    if (type === "event_reminder") return "event";
    if (type === "forum_reply") return "forum";
    return null;
  };

  const handleSubmit = (values: FormValues) => {
    const audience: NotificationAudience =
      values.audience === "users"
        ? { userIds: values.userIds.map((id) => Number(id)) }
        : values.audience;
    setPending({
      title: values.title.trim(),
      body: values.body.trim(),
      type: values.type,
      targetId: values.type === "generic" ? null : values.targetId.trim(),
      audience,
    });
    openConfirm();
  };

  const confirmSend = () => {
    if (!pending || !presenter) return;
    setSending(true);
    presenter.sendNotification(pending);
  };

  const audienceSummary = (a?: NotificationAudience) => {
    if (!a) return "";
    if (typeof a === "object") {
      return `${a.userIds.length} usuario${a.userIds.length === 1 ? "" : "s"}`;
    }
    return audienceLabels[a].toLowerCase();
  };

  const kind = targetKind(form.values.type);
  const totalPages = Math.max(1, Math.ceil(total / PAGE_SIZE));

  return (
    <>
      <PageHeader
        title="Notificaciones"
        description="Enviá notificaciones push a la app y mirá el historial de envíos (manuales y automáticos)."
        action={canSend ? { label: "Nueva notificación", onClick: openModal } : undefined}
      />

      <DataTable
        data={items}
        columns={columns}
        canEdit={false}
        canDelete={false}
        page={page}
        totalPages={totalPages}
        onPageChange={setPage}
        emptyMessage="Todavía no se envió ninguna notificación"
      />

      <Modal
        opened={modalOpened}
        onClose={closeModal}
        title="Nueva notificación"
        centered
        size="lg"
        styles={{ title: { fontWeight: 600, color: "white" } }}
      >
        <form onSubmit={form.onSubmit(handleSubmit)}>
          <Stack gap="md">
            <TextInput
              label="Título"
              placeholder="Ej.: ¡Nuevo sorteo disponible!"
              maxLength={MAX_TITLE}
              description={`${form.values.title.length}/${MAX_TITLE}`}
              {...form.getInputProps("title")}
              styles={inputStyles}
            />
            <Textarea
              label="Mensaje"
              placeholder="Lo que va a ver el usuario en la notificación"
              minRows={3}
              autosize
              maxLength={MAX_BODY}
              description={`${form.values.body.length}/${MAX_BODY}`}
              {...form.getInputProps("body")}
              styles={inputStyles}
            />
            <Select
              label="Audiencia"
              data={[
                { value: "all", label: "Todos" },
                { value: "pro", label: "Solo usuarios PRO" },
                { value: "free", label: "Solo usuarios sin PRO" },
                { value: "users", label: "Usuarios específicos" },
              ]}
              allowDeselect={false}
              {...form.getInputProps("audience")}
              styles={inputStyles}
            />
            {form.values.audience === "users" && (
              <MultiSelect
                label="Usuarios"
                placeholder="Buscá por nombre o email"
                searchable
                clearable
                maxDropdownHeight={260}
                data={users
                  .filter((u) => u.id)
                  .map((u) => ({
                    value: String(u.id),
                    label: `${u.name}${u.lastname ? ` ${u.lastname}` : ""} (${u.email})`,
                  }))}
                {...form.getInputProps("userIds")}
                styles={inputStyles}
              />
            )}
            <Select
              label="Tipo"
              description="Define a qué pantalla lleva la notificación al tocarla y qué preferencia del usuario se respeta."
              data={(Object.keys(typeLabels) as NotificationType[]).map((t) => ({
                value: t,
                label: typeLabels[t],
              }))}
              allowDeselect={false}
              value={form.values.type}
              onChange={(value) => {
                form.setFieldValue("type", (value as NotificationType) || "generic");
                form.setFieldValue("targetId", "");
              }}
              error={form.errors.type}
              styles={inputStyles}
            />
            {kind && kind !== "forum" && (
              <Select
                label={
                  kind === "raffle" ? "Sorteo" : kind === "benefit" ? "Comercio" : "Evento"
                }
                placeholder="Elegí uno"
                searchable
                nothingFoundMessage="Sin resultados"
                data={targets[kind] ?? []}
                value={form.values.targetId || null}
                onChange={(value) => form.setFieldValue("targetId", value ?? "")}
                error={form.errors.targetId}
                styles={inputStyles}
              />
            )}
            {kind === "forum" && (
              <TextInput
                label="Id del topic del foro"
                placeholder="Ej.: 12345"
                {...form.getInputProps("targetId")}
                styles={inputStyles}
              />
            )}
            <Group justify="flex-end" mt="md">
              <Button variant="subtle" color="gray" onClick={closeModal}>
                Cancelar
              </Button>
              <Button type="submit" styles={{ root: { backgroundColor: "white", color: "black" } }}>
                Enviar
              </Button>
            </Group>
          </Stack>
        </form>
      </Modal>

      <ConfirmModal
        opened={confirmOpened}
        onClose={closeConfirm}
        onConfirm={confirmSend}
        loading={sending}
        title="Confirmar envío"
        message={`Vas a enviar "${pending?.title ?? ""}" a ${audienceSummary(
          pending?.audience
        )}. Se guarda en la bandeja de cada usuario y no se puede deshacer.`}
        confirmLabel="Enviar ahora"
      />
    </>
  );
}
