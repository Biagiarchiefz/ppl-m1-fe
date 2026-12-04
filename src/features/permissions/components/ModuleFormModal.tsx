import { Boxes } from "lucide-react";
import { Controller } from "react-hook-form";
import Modal, { ModalFooter } from "../../../components/common/Modal/Modal";
import Input from "../../../components/common/Input/Input";
import Select from "../../../components/common/Select/Select";
import Button from "../../../components/common/Button/Button";
import Alert from "../../../components/common/Alert/Alert";
import { useModuleForm } from "../hooks/useModulesTab";
import type { PermissionModule } from "../../../types";

interface ModuleFormModalProps {
  module: PermissionModule | null; // null = modul baru
  existingCodes: string[];
  onClose: () => void;
  onSaved: (message: string) => void;
}

const ModuleFormModal = ({ module, existingCodes, onClose, onSaved }: ModuleFormModalProps) => {
  const { isEdit, register, control, errors, userOptions, usersLoading, error, loading, onSubmit } = useModuleForm(module, existingCodes, onSaved);

  return (
    <Modal
      title={isEdit ? "Ubah modul" : "Tambah modul pengaju"}
      description="Admin modul hanya bisa membuka Katalog Hak Akses dan mengelola domain serta hak akses modulnya sendiri."
      icon={Boxes}
      size="md"
      onClose={onClose}
    >
      <form onSubmit={onSubmit} className="flex flex-col gap-4" noValidate>
        {error && <Alert>{error}</Alert>}
        {isEdit ? (
          <p className="text-sm text-text-muted">
            Kode modul: <code className="font-mono text-text-default">{module?.code}</code>
          </p>
        ) : (
          <Controller
            control={control}
            name="code"
            render={({ field }) => (
              <Input label="Kode modul" id="module-code" name={field.name} ref={field.ref} value={field.value} onBlur={field.onBlur} onChange={(e) => field.onChange(e.target.value.toLowerCase().replace(/\s+/g, "-"))} placeholder="mis. logistics-management" error={errors.code?.message} hint="Identitas modul pengaju di payload registrasi. Tidak bisa diubah." />
            )}
          />
        )}
        <Input label="Nama modul" id="module-name" placeholder="mis. Manajemen Logistik (Kelompok 4)" error={errors.name?.message} {...register("name")} />
        <Controller
          control={control}
          name="adminUserId"
          render={({ field }) => (
            <Select
              label="Admin modul"
              id="module-admin"
              value={field.value}
              placeholder={usersLoading ? "Memuat pengguna..." : "Belum ditunjuk"}
              options={userOptions}
              onChange={field.onChange}
              error={errors.adminUserId?.message}
            />
          )}
        />
        <p className="-mt-2 text-xs text-text-subtle">Buat akunnya dulu di menu Pengguna. Admin perlu login ulang agar aksesnya berlaku.</p>
        <ModalFooter>
          <Button type="button" variant="secondary" onClick={onClose}>
            Batal
          </Button>
          <Button type="submit" loading={loading} className="sm:w-auto">
            {loading ? "Menyimpan..." : isEdit ? "Simpan perubahan" : "Tambah modul"}
          </Button>
        </ModalFooter>
      </form>
    </Modal>
  );
};

export default ModuleFormModal;
