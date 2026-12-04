import { Zap } from "lucide-react";
import { Controller } from "react-hook-form";
import Modal, { ModalFooter } from "../../../components/common/Modal/Modal";
import Input from "../../../components/common/Input/Input";
import Select, { type SelectOption } from "../../../components/common/Select/Select";
import Button from "../../../components/common/Button/Button";
import Alert from "../../../components/common/Alert/Alert";
import { ContractIssues } from "./ContractIssues";
import { useActionForm } from "../hooks/useActionsTab";
import type { RegistryContext } from "../../../types";

interface ActionFormModalProps {
  /** Modul admin; null = super admin memilih modul pengusul. */
  ownModule: string | null;
  moduleOptions: SelectOption[];
  ctx: Pick<RegistryContext, "actions">;
  onClose: () => void;
  onSaved: (message: string) => void;
}

const ActionFormModal = ({ ownModule, moduleOptions, ctx, onClose, onSaved }: ActionFormModalProps) => {
  const { register, control, errors, warnings, error, loading, onSubmit } = useActionForm(ownModule, ctx, onSaved);

  return (
    <Modal
      title="Usulkan aksi kustom"
      description="Gunakan bila tidak ada aksi standar yang setara. Aksi bisa dipakai setelah disetujui super admin, lalu berlaku untuk semua modul."
      icon={Zap}
      size="md"
      onClose={onClose}
    >
      <form onSubmit={onSubmit} className="flex flex-col gap-4" noValidate>
        {error && <Alert>{error}</Alert>}
        {ownModule ? (
          <p className="text-sm text-text-muted">
            Modul pengusul: <code className="font-mono text-text-default">{ownModule}</code>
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
            <Input label="Kode aksi" id="action-code" name={field.name} ref={field.ref} value={field.value} onBlur={field.onBlur} onChange={(e) => field.onChange(e.target.value.toLowerCase().replace(/\s+/g, "-"))} placeholder="mis. dispatch" error={errors.code?.message} hint="Satu kata kerja bahasa Inggris, huruf kecil. Hindari sinonim aksi standar." />
          )}
        />
        <ContractIssues issues={warnings} />
        <Input label="Arti aksi" id="action-description" placeholder="mis. Memberangkatkan barang ke kurir" error={errors.description?.message} {...register("description")} />
        <ModalFooter>
          <Button type="button" variant="secondary" onClick={onClose}>
            Batal
          </Button>
          <Button type="submit" loading={loading} className="sm:w-auto">
            {loading ? "Mengirim..." : "Usulkan aksi"}
          </Button>
        </ModalFooter>
      </form>
    </Modal>
  );
};

export default ActionFormModal;
