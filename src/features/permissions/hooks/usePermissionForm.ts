import { useState } from "react";
import { useForm, useWatch } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import { permissionRegistryKeys, registerPermissions, updatePermission } from "../services/permissions.service";
import { buildSlug, permissionSchema } from "../schemas/permissions.schema";
import { CONTRACT_VERSION, isApprovedAction, isNewAction, similarActions, slugIssues } from "../contract";
import type { ComboboxOption } from "../../../components/common/Combobox/Combobox";
import { useApiMutation } from "../../../hooks/useApiMutation";
import { applyServerErrors } from "../../../utils/formErrors";
import type { ContractIssue, PermissionForm, RegisteredPermission, RegistryContext, RegistryReference } from "../../../types";
import type { RegistryAccess } from "./useRegistry";

// Saran nama yang mudah dibaca, mis. "verify" + "business-unit" → "Verify Business Unit".
const titleCase = (text: string) => text.split("-").filter(Boolean).map((w) => w[0].toUpperCase() + w.slice(1)).join(" ");
export const suggestName = (entity: string, action: string) => (entity && action ? `${titleCase(action)} ${titleCase(entity)}` : "");

// permission = null → daftarkan hak akses baru (payload satu entri, Bagian 4.2).
// Hak akses yang sudah ada hanya bisa diubah nama & deskripsinya.
export function usePermissionForm(
  permission: RegisteredPermission | null,
  access: RegistryAccess,
  reference: RegistryReference,
  ctx: RegistryContext,
  onSaved: (message: string) => void,
) {
  const isEdit = permission !== null;
  // Form ringkas "+ Domain baru" di bawah dropdown domain.
  const [addingDomain, setAddingDomain] = useState(false);
  // Admin modul selalu atas nama modulnya; super admin memilih modul pengaju.
  const defaultModule = permission?.module ?? access.ownModule ?? (reference.modules.length === 1 ? reference.modules[0].code : "");
  // Satu modul hanya punya satu domain, jadi domain langsung mengikuti modul terpilih.
  const domainOf = (code: string) => reference.domains.find((d) => d.module === code);
  const {
    register,
    control,
    handleSubmit,
    setError,
    setValue,
    formState: { errors },
  } = useForm<PermissionForm>({
    defaultValues: {
      module: defaultModule,
      domain: permission?.domain ?? domainOf(defaultModule)?.code ?? "",
      entity: permission?.slug.split(".")[1] ?? "",
      action: permission?.slug.split(".")[2] ?? "",
      proposeAction: false,
      actionDescription: "",
      name: permission?.name ?? "",
      description: permission?.description ?? "",
    },
    resolver: zodResolver(permissionSchema(isEdit, ctx)),
  });

  const [module, domain, entity, action, proposeAction] = useWatch({ control, name: ["module", "domain", "entity", "action", "proposeAction"] });

  const moduleDomain = domainOf(module);
  const moduleOptions = reference.modules.map((m) => ({ value: m.code, label: `${m.code} — ${m.name}` }));
  // Pilihan aksi di combobox: standar, kustom disetujui, dan usulan modul ini yang masih menunggu.
  // Bila yang diketik tidak ada di daftar tetapi mirip aksi lain, saran itu disematkan di atas.
  const similar = action && !ctx.actions.some((a) => a.code === action) ? similarActions(action, ctx) : [];
  const actionOptions: ComboboxOption[] = [
    ...reference.actions
      .filter((a) => similar.includes(a.code))
      .map((a) => ({ value: a.code, description: a.description, group: "Mungkin maksud Anda", pinned: true })),
    ...reference.actions.filter((a) => a.is_standard).map((a) => ({ value: a.code, description: a.description, group: "Aksi standar" })),
    ...reference.actions
      .filter((a) => !a.is_standard && a.status === "approved")
      .map((a) => ({ value: a.code, description: a.description, group: "Aksi kustom disetujui" })),
    ...reference.actions
      .filter((a) => !a.is_standard && a.status === "pending" && a.module === module)
      .map((a) => ({ value: a.code, description: a.description, group: "Usulan modul ini", badge: "Menunggu" })),
  ];
  const selectedAction = reference.actions.find((a) => a.code === action);
  // Opsi "Usulkan aksi baru" hanya untuk teks yang memang belum dikenal (bukan sinonim/aksi yang sudah ada).
  const canProposeAction = !isEdit && isNewAction(action, ctx);
  const newAction = canProposeAction && proposeAction;

  // Pratinjau slug langsung dari isian; galat baru ditampilkan setelah ketiga segmen terisi.
  const slug = isEdit ? permission.slug : buildSlug({ domain, entity, action });
  const complete = Boolean(domain && entity && action);
  const previewIssues: ContractIssue[] = isEdit || !complete ? [] : [...slugIssues(slug, ctx, module || null)];
  if (complete && canProposeAction && !proposeAction) {
    previewIssues.push({ level: "error", message: "Aksi belum ada di daftar; pilih “Usulkan aksi baru” bila memang baru" });
  }
  if (!isEdit && complete && ctx.existingSlugs.has(slug)) previewIssues.push({ level: "error", message: "Slug sudah terdaftar" });

  const mutation = useApiMutation(
    (form: PermissionForm): Promise<unknown> =>
      permission
        ? updatePermission(permission.slug, { name: form.name.trim(), description: form.description.trim() })
        : registerPermissions({
            version: CONTRACT_VERSION,
            module: form.module,
            permissions: [
              {
                slug: buildSlug(form),
                name: form.name.trim(),
                description: form.description.trim(),
                domain: form.domain,
                action_description: isNewAction(form.action, ctx) && form.proposeAction ? form.actionDescription.trim() : undefined,
              },
            ],
          }),
    [permissionRegistryKeys.all],
  );

  const onSubmit = handleSubmit(async (form) => {
    try {
      await mutation.mutateAsync(form);
      if (permission) onSaved(`Hak akses ${permission.slug} diperbarui.`);
      else if (!access.canManage) onSaved(`Hak akses ${buildSlug(form)} diajukan dan menunggu persetujuan super admin.`);
      else if (!isApprovedAction(form.action, ctx))
        onSaved(`Hak akses ${buildSlug(form)} didaftarkan dan menunggu persetujuan aksi "${form.action}".`);
      else onSaved(`Hak akses ${buildSlug(form)} berhasil didaftarkan.`);
    } catch (err) {
      applyServerErrors(err, setError, { "permissions.0.slug": "entity" });
    }
  });

  return {
    isEdit,
    register,
    control,
    errors,
    module,
    moduleLocked: isEdit || access.ownModule !== null,
    moduleOptions,
    moduleDomain,
    actionOptions,
    selectedAction,
    canProposeAction,
    newAction,
    // Ajuan admin modul selalu menunggu super admin; ajuan super admin hanya menunggu aksi kustom.
    pendingApproval: complete && (!access.canManage || !isApprovedAction(action, ctx)),
    pendingReason: !access.canManage ? "super admin" : "aksi",
    // Mengetik ulang membatalkan usulan; usulan hanya lewat opsi eksplisit di combobox.
    typeAction: (text: string) => {
      setValue("action", text, { shouldValidate: Boolean(errors.action) });
      setValue("proposeAction", false);
    },
    proposeNewAction: (text: string) => {
      setValue("action", text);
      setValue("proposeAction", true, { shouldValidate: true });
    },
    slug,
    complete,
    previewIssues,
    nameSuggestion: suggestName(entity, action),
    applyNameSuggestion: () => setValue("name", suggestName(entity, action), { shouldValidate: true }),
    // Domain yang baru dibuat lewat "Daftarkan domain" langsung dipakai.
    addingDomain,
    setAddingDomain,
    selectDomain: (code: string) => {
      setValue("domain", code, { shouldValidate: true });
      setAddingDomain(false);
    },
    // Ganti modul (super admin) → domain ikut berganti ke domain milik modul baru.
    changeModule: (code: string) => {
      setValue("domain", domainOf(code)?.code ?? "", { shouldValidate: Boolean(errors.domain) });
      setAddingDomain(false);
    },
    error: errors.root?.server?.message,
    loading: mutation.isPending,
    onSubmit,
  };
}
