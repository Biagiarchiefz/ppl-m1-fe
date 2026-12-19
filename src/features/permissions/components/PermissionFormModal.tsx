import { CircleCheck, KeyRound, Plus } from "lucide-react";
import { Controller } from "react-hook-form";
import Modal, { ModalFooter } from "../../../components/common/Modal/Modal";
import Input from "../../../components/common/Input/Input";
import Textarea from "../../../components/common/Textarea/Textarea";
import Select from "../../../components/common/Select/Select";
import Combobox from "../../../components/common/Combobox/Combobox";
import Button from "../../../components/common/Button/Button";
import Alert from "../../../components/common/Alert/Alert";
import FormSection from "../../../components/common/FormSection/FormSection";
import { ContractIssues, DomainBadge, StatusBadge } from "./ContractIssues";
import { DomainInlineForm } from "./DomainForm";
import { usePermissionForm } from "../hooks/usePermissionForm";
import { hasError } from "../contract";
import type { RegisteredPermission, RegistryContext, RegistryReference } from "../../../types";
import type { RegistryAccess } from "../hooks/useRegistry";

interface PermissionFormModalProps {
  permission: RegisteredPermission | null; // null = daftarkan baru
  access: RegistryAccess;
  reference: RegistryReference;
  ctx: RegistryContext;
  onClose: () => void;
  onSaved: (message: string) => void;
}

const PermissionFormModal = ({ permission, access, reference, ctx, onClose, onSaved }: PermissionFormModalProps) => {
  const f = usePermissionForm(permission, access, reference, ctx, onSaved);
  const { isEdit, register, control, errors, slug, complete, previewIssues } = f;
  const [domain, entity, action] = slug.split(".");
  const valid = complete && !hasError(previewIssues);
  const pending = valid && f.pendingApproval;

  return (
    <Modal
      title={isEdit ? "Ubah hak akses" : "Tambah hak akses"}
      description={
        isEdit
          ? "Slug adalah identitas global dan tidak bisa diubah. Hanya nama dan deskripsi yang dapat diperbarui."
          : "Slug disusun otomatis dengan format domain.entitas.aksi sesuai kontrak standar RBAC."
      }
      icon={KeyRound}
      size="lg"
      onClose={onClose}
    >
      <form onSubmit={f.onSubmit} className="flex flex-col gap-6" noValidate>
        {f.error && <Alert>{f.error}</Alert>}

        {/* Pratinjau slug: tiap segmen diberi warna agar struktur kontrak terlihat jelas. */}
        <div className={`rounded-card border px-4 py-3 ${isEdit || valid ? "border-neutral-line bg-neutral-bg" : complete ? "border-danger/30 bg-danger-soft/40" : "border-dashed border-neutral-line-strong bg-neutral-bg"}`}>
          <div className="flex items-center justify-between gap-3">
            <span className="text-xs font-semibold tracking-wide text-text-subtle uppercase">Slug hak akses</span>
            {isEdit && permission ? (
              <div className="flex gap-1.5"><DomainBadge domain={permission.domain} /><StatusBadge status={permission.status} /></div>
            ) : (
              valid && (
                <span className={`inline-flex items-center gap-1 text-xs font-medium ${pending ? "text-warning" : "text-success"}`}>
                  <CircleCheck size={14} strokeWidth={1.5} aria-hidden /> {pending ? `Sesuai kontrak, menunggu persetujuan ${f.pendingReason}` : "Sesuai kontrak"}
                </span>
              )
            )}
          </div>
          <p className="mt-2 font-mono text-base break-all text-text-strong" aria-live="polite">
            <span className={domain === "domain" ? "text-text-subtle" : "text-brand-primary"}>{domain}</span>
            <span className="text-text-subtle">.</span>
            <span className={entity === "entitas" ? "text-text-subtle" : ""}>{entity}</span>
            <span className="text-text-subtle">.</span>
            <span className={action === "aksi" ? "text-text-subtle" : "text-success"}>{action}</span>
          </p>
          {isEdit && <p className="mt-1 text-xs text-text-muted">Modul pengaju: {permission?.module}</p>}
          {previewIssues.length > 0 && <div className="mt-2"><ContractIssues issues={previewIssues} /></div>}
        </div>

        {!isEdit && (
          <FormSection title="Susun slug" description="Domain bisnis terisi otomatis dari modul pengaju; aksi diambil dari registry.">
            {f.moduleLocked ? (
              <div className="flex flex-col gap-1.5">
                <span className="text-sm leading-5 font-medium text-text-default">Modul pengaju</span>
                <p className="flex min-h-10 items-center rounded-field border border-neutral-line bg-neutral-bg px-3.5 font-mono text-sm text-text-muted">{f.module}</p>
              </div>
            ) : (
              <Controller
                control={control}
                name="module"
                render={({ field }) => (
                  <Select
                    label="Modul pengaju"
                    id="perm-module"
                    value={field.value}
                    placeholder="Pilih modul"
                    options={f.moduleOptions}
                    onChange={(value) => {
                      field.onChange(value);
                      f.changeModule(value);
                    }}
                    error={errors.module?.message}
                  />
                )}
              />
            )}

            {/* Satu modul hanya punya satu domain, jadi domain tidak dipilih tetapi mengikuti modul. */}
            <div className="flex flex-col gap-1.5">
              <span className="text-sm leading-5 font-medium text-text-default">Domain bisnis</span>
              <p
                id="perm-domain"
                aria-describedby={errors.domain ? "perm-domain-error" : undefined}
                className={`flex min-h-10 items-center rounded-field border bg-neutral-bg px-3.5 text-sm ${errors.domain ? "border-danger" : "border-neutral-line"} ${f.moduleDomain ? "text-text-default" : "text-text-subtle"}`}
              >
                {f.moduleDomain ? (
                  <>
                    <span className="font-mono">{f.moduleDomain.code}</span>
                    <span className="ml-1.5 truncate text-text-muted">— {f.moduleDomain.name}</span>
                  </>
                ) : f.module ? (
                  "Modul ini belum punya domain bisnis"
                ) : (
                  "Terisi otomatis setelah memilih modul"
                )}
              </p>
              {errors.domain && (
                <p id="perm-domain-error" className="text-sm leading-5 text-danger">
                  {errors.domain.message}
                </p>
              )}
              {f.module && !f.moduleDomain && !f.addingDomain && (
                <button
                  type="button"
                  onClick={() => f.setAddingDomain(true)}
                  className="inline-flex items-center gap-1 self-start text-xs font-medium text-link hover:underline"
                >
                  <Plus size={14} strokeWidth={1.8} aria-hidden /> Daftarkan domain untuk modul ini
                </button>
              )}
            </div>

            {f.addingDomain && <DomainInlineForm module={f.module} ctx={ctx} onCreated={f.selectDomain} onCancel={() => f.setAddingDomain(false)} />}

            <Controller
              control={control}
              name="entity"
              render={({ field }) => (
                <Input label="Entitas" id="perm-entity" name={field.name} ref={field.ref} value={field.value} onBlur={field.onBlur} onChange={(e) => field.onChange(e.target.value.toLowerCase().replace(/\s+/g, "-"))} placeholder="mis. shipment, audit-log" error={errors.entity?.message} hint="Objek bisnis; pisahkan kata dengan tanda hubung." />
              )}
            />
            <Controller
              control={control}
              name="action"
              render={({ field }) => (
                <Combobox
                  label="Aksi"
                  id="perm-action"
                  name={field.name}
                  ref={field.ref}
                  value={field.value}
                  options={f.actionOptions}
                  onChange={f.typeAction}
                  onBlur={field.onBlur}
                  onCreate={f.canProposeAction ? f.proposeNewAction : undefined}
                  createLabel={(text) => `Usulkan aksi baru: ${text}`}
                  normalize={(text) => text.toLowerCase().replace(/\s+/g, "-")}
                  placeholder="Cari aksi, mis. view, approve"
                  error={errors.action?.message}
                  hint={
                    f.newAction
                      ? "Aksi kustom: perlu persetujuan super admin."
                      : f.selectedAction
                        ? f.selectedAction.description
                        : "Pilih dari daftar; aksi baru diusulkan lewat opsi terakhir."
                  }
                />
              )}
            />

            {f.newAction && (
              <div className="animate-muncul motion-reduce:animate-none sm:col-span-2">
                <Input label="Arti aksi kustom" id="perm-action-desc" placeholder="mis. Memberangkatkan barang ke kurir" error={errors.actionDescription?.message} hint="Dibaca super admin saat menyetujui aksi ini." {...register("actionDescription")} />
              </div>
            )}
          </FormSection>
        )}

        <FormSection title="Metadata" columns={1}>
          <div className="flex flex-col gap-1.5">
            <Input label="Nama hak akses" id="perm-name" placeholder={f.nameSuggestion || "mis. Verify Vendor"} error={errors.name?.message} {...register("name")} />
            {!isEdit && f.nameSuggestion && (
              <button type="button" onClick={f.applyNameSuggestion} className="self-start text-xs font-medium text-link hover:underline">
                Gunakan saran: “{f.nameSuggestion}”
              </button>
            )}
          </div>
          <Textarea
            label="Deskripsi"
            id="perm-description"
            rows={4}
            placeholder="mis. Admin modul memverifikasi data vendor yang baru mendaftar, lalu mengubah statusnya menjadi terverifikasi."
            error={errors.description?.message}
            hint="Tulis siapa yang memakai, apa yang bisa dilakukan, dan dampaknya. Tekan Enter untuk baris baru."
            {...register("description")}
          />
        </FormSection>

        <ModalFooter>
          <Button type="button" variant="secondary" onClick={onClose}>
            Batal
          </Button>
          <Button type="submit" loading={f.loading} className="sm:w-auto">
            {f.loading ? "Menyimpan..." : isEdit ? "Simpan perubahan" : "Daftarkan hak akses"}
          </Button>
        </ModalFooter>
      </form>
    </Modal>
  );
};

export default PermissionFormModal;
