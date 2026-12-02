"use client";

import { createContext, useActionState, useContext, useId } from "react";
import { useFormStatus } from "react-dom";

import { type FormState, idle } from "@/modules/shared/form";

type Action = (state: FormState, data: FormData) => Promise<FormState>;

const FormContext = createContext<FormState>(idle);

/**
 * Shared form shell: wires a Server Action, announces the result, and keeps typed values
 * and per-field errors after a failed submit.
 */
export function ActionForm({
  action,
  children,
  className,
  replaceOnSuccess = false,
  confirm,
}: {
  action: Action;
  children: React.ReactNode;
  className?: string;
  replaceOnSuccess?: boolean;
  confirm?: string;
}) {
  const [state, formAction] = useActionState(action, idle);

  if (replaceOnSuccess && state.status === "success") {
    return (
      <p
        role="status"
        className="border-teal bg-sand text-ink rounded-lg border-l-4 p-5 font-medium"
      >
        {state.message}
      </p>
    );
  }

  return (
    <FormContext value={state}>
      <form
        action={formAction}
        className={className}
        noValidate
        onSubmit={(event) => {
          if (confirm && !window.confirm(confirm)) event.preventDefault();
        }}
      >
        {children}
        {state.message && (
          <p
            role={state.status === "error" ? "alert" : "status"}
            className={`col-span-full text-sm font-medium ${state.status === "error" ? "text-danger" : "text-teal"}`}
          >
            {state.message}
          </p>
        )}
      </form>
    </FormContext>
  );
}

type FieldProps = {
  label: string;
  name: string;
  hint?: string;
  required?: boolean;
  className?: string;
  defaultValue?: string | number | null;
};

function useField({ name, defaultValue }: Pick<FieldProps, "name" | "defaultValue">) {
  const state = useContext(FormContext);
  const id = useId();
  const error = state.fieldErrors?.[name]?.[0];
  const value = state.values?.[name] ?? defaultValue ?? "";
  return {
    error,
    value: String(value),
    control: {
      id,
      name,
      "aria-invalid": error ? true : undefined,
      "aria-describedby": `${id}-note`,
    },
  };
}

function Wrapper({
  id,
  label,
  hint,
  required,
  error,
  className,
  children,
}: Omit<FieldProps, "name" | "defaultValue"> & {
  id: string;
  error?: string;
  children: React.ReactNode;
}) {
  return (
    <div className={className}>
      <label htmlFor={id} className="text-sm font-medium">
        {label}
        {required && <span className="text-muted font-normal"> (required)</span>}
      </label>
      {children}
      <p id={`${id}-note`} className={`mt-1 text-xs ${error ? "text-danger" : "text-muted"}`}>
        {error ?? hint}
      </p>
    </div>
  );
}

export function TextField({
  type = "text",
  autoComplete,
  ...props
}: FieldProps & { type?: string; autoComplete?: string }) {
  const field = useField(props);
  return (
    <Wrapper {...props} id={field.control.id} error={field.error}>
      <input
        {...field.control}
        type={type}
        autoComplete={autoComplete}
        required={props.required}
        defaultValue={type === "password" || type === "file" ? undefined : field.value}
        step={type === "number" ? "any" : undefined}
        accept={type === "file" ? "image/jpeg,image/png,image/webp" : undefined}
        className="field"
      />
    </Wrapper>
  );
}

export function TextArea({ rows = 4, ...props }: FieldProps & { rows?: number }) {
  const field = useField(props);
  return (
    <Wrapper {...props} id={field.control.id} error={field.error}>
      <textarea
        {...field.control}
        rows={rows}
        required={props.required}
        defaultValue={field.value}
        className="field"
      />
    </Wrapper>
  );
}

export function SelectField({
  options,
  placeholder,
  ...props
}: FieldProps & {
  options: ReadonlyArray<readonly [value: string, label: string]>;
  placeholder?: string;
}) {
  const field = useField(props);
  return (
    <Wrapper {...props} id={field.control.id} error={field.error}>
      {/* The key makes React apply a new default after a failed submit resets the form. */}
      <select
        key={field.value}
        {...field.control}
        required={props.required}
        defaultValue={field.value}
        className="field"
      >
        {placeholder !== undefined && <option value="">{placeholder}</option>}
        {options.map(([value, label]) => (
          <option key={value} value={value}>
            {label}
          </option>
        ))}
      </select>
    </Wrapper>
  );
}

export function CheckField({
  label,
  name,
  defaultChecked = false,
  className,
}: {
  label: string;
  name: string;
  defaultChecked?: boolean;
  className?: string;
}) {
  const state = useContext(FormContext);
  const error = state.fieldErrors?.[name]?.[0];
  const checked = state.values ? state.values[name] === "on" : defaultChecked;
  return (
    <div className={className}>
      <label className="flex items-start gap-3 text-sm">
        <input
          key={String(checked)}
          type="checkbox"
          name={name}
          defaultChecked={checked}
          aria-invalid={error ? true : undefined}
          className="accent-teal mt-0.5 size-4"
        />
        <span>{label}</span>
      </label>
      {error && <p className="text-danger mt-1 text-xs">{error}</p>}
    </div>
  );
}

export function SubmitButton({
  children,
  className = "btn btn-dark",
  name,
  value,
}: {
  children: React.ReactNode;
  className?: string;
  name?: string;
  value?: string;
}) {
  const { pending } = useFormStatus();
  return (
    <button type="submit" className={className} disabled={pending} name={name} value={value}>
      {pending ? "Working…" : children}
    </button>
  );
}
