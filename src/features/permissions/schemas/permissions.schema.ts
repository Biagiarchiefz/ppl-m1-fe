import { z } from "zod";
import { anyText, requiredText } from "../../../utils/validators";
import { actionIssues, codeIssues, domainIssues, firstError, isNewAction, moduleDomainIssue, newActionIssues, newDomainIssues, SEGMENT_PATTERN } from "../contract";
import type { ActionForm, DomainForm, ModuleForm, PermissionForm, RegistryContext } from "../../../types";

export const buildSlug = (form: Pick<PermissionForm, "domain" | "entity" | "action">) =>
  `${form.domain || "domain"}.${form.entity || "entitas"}.${form.action || "aksi"}`;

// Mode ubah hanya mengirim nama & deskripsi (slug tidak bisa diubah, Bagian 4.5 no. 5),
// jadi field penyusun slug tidak divalidasi. Aturan yang butuh data registry (domain
// milik modul, aksi, duplikasi) dicek di superRefine.
export const permissionSchema = (isEdit: boolean, ctx: RegistryContext) =>
  z
    .object({
      module: isEdit ? anyText() : requiredText("Pilih modul pengaju"),
      domain: isEdit ? anyText() : requiredText("Pilih domain"),
      entity: isEdit
        ? anyText()
        : requiredText()
            .refine((v) => !v.includes("_"), { error: "Gunakan tanda hubung (-), bukan underscore", abort: true })
            .refine((v) => SEGMENT_PATTERN.test(v), { error: "Hanya huruf kecil, angka, dan tanda hubung (-)" }),
      action: isEdit ? anyText() : requiredText("Isi aksi"),
      proposeAction: z.boolean(),
      actionDescription: z.string(),
      name: requiredText(),
      description: requiredText(),
    })
    .superRefine((form, ctx2) => {
      if (isEdit) return;
      const add = (path: keyof PermissionForm, message?: string) => message && ctx2.addIssue({ code: "custom", path: [path], message });
      if (form.domain) add("domain", firstError(domainIssues(form.domain, ctx, form.module)));
      if (form.action) add("action", firstError(actionIssues(form.action, ctx)));
      if (isNewAction(form.action, ctx)) {
        // Aksi di luar daftar hanya diterima bila dipilih lewat opsi "Usulkan aksi baru".
        if (!form.proposeAction) add("action", "Pilih aksi dari daftar, atau pilih “Usulkan aksi baru” bila memang belum ada");
        else if (form.actionDescription.trim() === "") add("actionDescription", "Jelaskan arti aksi kustom ini untuk super admin");
      }
      if (form.domain && form.entity && form.action && ctx.existingSlugs.has(buildSlug(form))) add("entity", "Slug ini sudah terdaftar; gunakan hak akses yang ada");
    }) satisfies z.ZodType<PermissionForm, PermissionForm>;

export const domainSchema = (ctx: Pick<RegistryContext, "domains">) =>
  z.object({
    module: requiredText("Pilih modul pemilik"),
    code: z.string().superRefine((code, c) => {
      const message = firstError(newDomainIssues(code, ctx));
      if (message) c.addIssue({ code: "custom", message });
    }),
    name: requiredText(),
    description: z.string(),
  })
    .superRefine((form, c) => {
      const issue = form.module ? moduleDomainIssue(form.module, ctx) : null;
      if (issue) c.addIssue({ code: "custom", path: ["code"], message: issue.message });
    }) satisfies z.ZodType<DomainForm, DomainForm>;

export const actionSchema = (ctx: Pick<RegistryContext, "actions">) =>
  z.object({
    module: requiredText("Pilih modul pengusul"),
    code: z.string().superRefine((code, c) => {
      const message = firstError(newActionIssues(code, ctx));
      if (message) c.addIssue({ code: "custom", message });
    }),
    description: requiredText(),
  }) satisfies z.ZodType<ActionForm, ActionForm>;

export const moduleSchema = (isEdit: boolean, existingCodes: string[]) =>
  z.object({
    code: isEdit
      ? anyText()
      : z.string().superRefine((code, c) => {
          const message = firstError(codeIssues(code, "Kode modul")) ?? (existingCodes.includes(code) ? "Kode modul sudah dipakai" : undefined);
          if (message) c.addIssue({ code: "custom", message });
        }),
    name: requiredText(),
    adminUserId: z.string(),
  }) satisfies z.ZodType<ModuleForm, ModuleForm>;
