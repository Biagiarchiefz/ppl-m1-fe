import { Zap } from "lucide-react";
import { Controller } from "react-hook-form";
import Modal, { ModalFooter } from "../../../components/common/Modal/Modal";
import Input from "../../../components/common/Input/Input";
import Select, { type SelectOption } from "../../../components/common/Select/Select";
import Button from "../../../components/common/Button/Button";
import Alert from "../../../components/common/Alert/Alert";
import { ContractIssues } from "./ContractIssues";
import { useActionForm } from "../hooks/useActionsTab";
import type { PermissionActionRecord, RegistryContext } from "../../../types";

interface ActionFormModalProps {
  /** Modul admin; null = super admin memilih modul pengusul. */
  ownModule: string | null;
  moduleOptions: SelectOption[];
  ctx: Pick<RegistryContext, "actions">;
  /** Aksi yang ditolak dan diajukan ulang; kosong = usulan baru. */
  resubmit?: PermissionActionRecord;
  onClose: () => void;
  onSaved: (message: string) => void;
}

const ActionFormModal = ({ ownModule, moduleOptions, ctx, resubmit, onClose, onSaved }: ActionFormModalProps) => {
  const { register, control, errors, warnings, error, loading, onSubmit } = useActionForm(ownModule, ctx, onSaved, resubmit);

  return (
    <Modal
      title={resubmit ? "Ajukan ulang aksi kustom" : "Usulkan aksi kustom"}
      description={
        resubmit
          ? "Aksi ini pernah ditolak. Perjelas artinya agar super admin bisa meninjau ulang; statusnya kembali menunggu."
          : "Gunakan bila tidak ada aksi standar yang setara. Aksi bisa dipakai setelah disetujui super admin, lalu berlaku untuk semua modul."
      }
      icon={Zap}
      size="md"
      onClose={onClose}
    >
      <form onSubmit={onSubmit} className="flex flex-col gap-4" noValidate>
        {error && <Alert>{error}</Alert>}
        {ownModule || resubmit ? (
          <p className="text-sm text-text-muted">
            Modul pengusul: <code className="font-mono text-text-default">{resubmit?.module ?? ownModule}</code>
          </p>
        ) : (
          <Controller
            control={control}
            name="module"
            render={({ field }) => (
              <Select label="Modul pengusul" id="action-module" value={field.value} placeholder="Pilih modul" options={moduleOptions} onChange={field.onChange} error={errors.module?.message} />
            )}
          />
        )}
        <Controller
          control={control}
          name="code"
          render={({ field }) => (
            <Input label="Kode aksi" id="action-code" name={field.name} ref={field.ref} value={field.value} onBlur={field.onBlur} readOnly={Boolean(resubmit)} onChange={(e) => field.onChange(e.target.value.toLowerCase().replace(/\s+/g, "-"))} placeholder="mis. dispatch" error={errors.code?.message} hint="Satu kata kerja bahasa Inggris, huruf kecil. Hindari sinonim aksi standar." />
          )}
        />
        <ContractIssues issues={warnings} />
        {resubmit && (
          <p className="text-xs text-text-muted">
            Arti sebelumnya: <span className="text-text-default">{resubmit.description}</span>
          </p>
        )}
        <Input label="Arti aksi" id="action-description" placeholder="mis. Memberangkatkan barang ke kurir" error={errors.description?.message} {...register("description")} />
        <ModalFooter>
          <Button type="button" variant="secondary" onClick={onClose}>
            Batal
          </Button>
          <Button type="submit" loading={loading} className="sm:w-auto">
            {loading ? "Mengirim..." : resubmit ? "Ajukan ulang" : "Usulkan aksi"}
          </Button>
        </ModalFooter>
      </form>
    </Modal>
  );
};

export default ActionFormModal;
