import type { ChangeEventHandler, FocusEventHandler, Ref } from "react";

// Kolom teks panjang (mis. deskripsi). Bisa dipakai langsung dengan react-hook-form:
// <Textarea {...register("description")} />. Tingginya ikut isi (field-sizing), dibatasi
// minimal `rows` baris dan maksimal ±10 baris, lalu menggulir.
interface TextareaProps {
  label: string;
  id: string;
  name?: string;
  value?: string;
  onChange?: ChangeEventHandler<HTMLTextAreaElement>;
  onBlur?: FocusEventHandler<HTMLTextAreaElement>;
  ref?: Ref<HTMLTextAreaElement>;
  placeholder?: string;
  rows?: number;
  error?: string;
  hint?: string;
}

const Textarea = ({ label, id, name, value, onChange, onBlur, ref, placeholder, rows = 3, error, hint }: TextareaProps) => {
  const messageId = `${id}-message`;
  return (
    <div className="flex flex-col gap-1.5">
      <label htmlFor={id} className="text-sm leading-5 font-medium text-text-default">
        {label}
      </label>
      <textarea
        id={id}
        name={name}
        value={value}
        onChange={onChange}
        onBlur={onBlur}
        ref={ref}
        rows={rows}
        placeholder={placeholder}
        aria-invalid={Boolean(error)}
        aria-describedby={error || hint ? messageId : undefined}
        style={{ minHeight: `calc(${rows} * 1.5rem + 1.25rem + 2px)` }}
        className={`field-sizing-content max-h-64 w-full resize-y rounded-field border bg-neutral-surface px-3.5 py-2.5 text-base leading-6 text-text-default outline-none transition-colors duration-150 placeholder:text-text-subtle focus:ring-2 sm:text-sm sm:leading-6 ${
          error
            ? "border-danger focus:ring-danger/20"
            : "border-neutral-line hover:border-neutral-line-strong focus:border-brand-accent focus:ring-brand-accent/30"
        }`}
      />
      {(error || hint) && (
        <p id={messageId} className={`text-sm leading-5 ${error ? "text-danger" : "text-text-subtle"}`}>
          {error ?? hint}
        </p>
      )}
    </div>
  );
};

export default Textarea;
