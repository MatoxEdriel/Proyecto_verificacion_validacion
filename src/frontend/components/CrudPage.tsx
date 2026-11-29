import { useCallback, useEffect, useState, type ReactNode } from "react";
import { invalidEmailMessage, isEmail } from "../../lib/email";
import { api } from "../api";
import type { AnimationName } from "./Animation";
import { ConfirmModal, FormModal, RecordModal } from "./Modal";
import { TextInput } from "./TextInput";
import { ActionButton, DataTable, ErrorMessage, NewButton, Sheet } from "./ui";

export type Field = { name: string; label: string; type?: "text" | "email" | "numeric" | "tel" | "number" };

type Row = { id: number } & Record<string, unknown>;

type Props = {
  path: string;
  singular: string;
  plural: string;
  icon: AnimationName;
  fields: Field[];
  columns: { label: string; render: (row: any) => ReactNode }[];
  summary: (row: any) => { title: string; subtitle: string; badge: ReactNode; items: [string, ReactNode][] };
};

export function CrudPage({ path, singular, plural, icon, fields, columns, summary }: Props) {
  const empty = Object.fromEntries(fields.map((field) => [field.name, ""]));
  const [rows, setRows] = useState<Row[]>([]);
  const [form, setForm] = useState<Record<string, string>>(empty);
  const [editing, setEditing] = useState<number | "new" | null>(null);
  const [selected, setSelected] = useState<Row | null>(null);
  const [error, setError] = useState("");
  const [removing, setRemoving] = useState<Row | null>(null);
  const [removeError, setRemoveError] = useState("");
  const [formError, setFormError] = useState("");
  const [touched, setTouched] = useState<Record<string, boolean>>({});

  async function run(action: () => Promise<void>, report = setError) {
    try {
      report("");
      await action();
    } catch (e) {
      report((e as Error).message);
    }
  }

  const load = useCallback(async () => setRows(await api<Row[]>("GET", path)), [path]);

  useEffect(() => {
    run(load);
  }, [load]);

  function open(row?: Row) {
    setSelected(null);
    setFormError("");
    setTouched({});
    setForm(row ? Object.fromEntries(fields.map(({ name }) => [name, String(row[name])])) : empty);
    setEditing(row ? row.id : "new");
  }

  const invalid = ({ name, type }: Field) => type === "email" && form[name] !== "" && !isEmail(form[name]!);

  function save() {
    const wrong = fields.find(invalid);
    if (wrong) {
      setTouched((current) => ({ ...current, [wrong.name]: true }));
      setFormError(invalidEmailMessage);
      return;
    }
    const body = Object.fromEntries(
      fields.map(({ name, type }) => [name, type === "number" ? Number(form[name]) : form[name]]),
    );
    run(async () => {
      if (editing === "new") await api("POST", path, body);
      else await api("PUT", `${path}/${editing}`, body);
      setEditing(null);
      await load();
    }, setFormError);
  }

  function askRemove(row: Row) {
    setError("");
    setRemoveError("");
    setRemoving(row);
  }

  function remove(row: Row) {
    run(async () => {
      await api("DELETE", `${path}/${row.id}`);
      setRemoving(null);
      await load();
    }, setRemoveError);
  }

  return (
    <>
      <ErrorMessage message={error} />
      <Sheet icon={icon} count={rows.length} title={`Todos los ${plural}`} action={<NewButton label={`Nuevo ${singular}`} onClick={() => open()} />}>
        <DataTable headers={columns.map((column) => column.label)} empty={rows.length === 0}>
          {rows.map((row) => (
            <tr key={row.id} className="hover:bg-base-200">
              {columns.map((column) => (
                <td key={column.label}>{column.render(row)}</td>
              ))}
              <td>
                <div className="flex justify-end gap-1">
                  <ActionButton icon="view" label="Consultar" onClick={() => run(async () => setSelected(await api<Row>("GET", `${path}/${row.id}`)))} />
                  <ActionButton icon="edit" label="Editar" onClick={() => open(row)} />
                  <ActionButton icon="delete" label="Eliminar" danger onClick={() => askRemove(row)} />
                </div>
              </td>
            </tr>
          ))}
        </DataTable>
      </Sheet>
      {editing !== null && (
        <FormModal
          title={editing === "new" ? `Nuevo ${singular}` : `Editar ${singular}`}
          icon={editing === "new" ? "add" : "edit"}
          submitLabel={editing === "new" ? "Guardar" : "Actualizar"}
          error={formError}
          onSubmit={save}
          onClose={() => setEditing(null)}
        >
          {fields.map((field) => {
            const { name, label, type = "text" } = field;
            const showError = touched[name] && invalid(field);
            return (
              <label key={name} className={showError ? "field field-invalid" : "field"} onBlur={() => setTouched((current) => ({ ...current, [name]: true }))}>
                {label}
                <TextInput
                  name={name}
                  inputMode={type === "number" ? "numeric" : type}
                  value={form[name]!}
                  onChange={(value) => {
                    setFormError("");
                    setForm((current) => ({ ...current, [name]: value }));
                  }}
                />
                {showError && <span className="field-error">{invalidEmailMessage}. Ejemplo: nombre@correo.com</span>}
              </label>
            );
          })}
        </FormModal>
      )}
      {removing && (
        <ConfirmModal
          title={`Eliminar ${singular}`}
          subtitle={summary(removing).title}
          message={`¿Seguro que desea eliminar este ${singular}?`}
          error={removeError}
          onConfirm={() => remove(removing)}
          onClose={() => setRemoving(null)}
        />
      )}
      {selected && <RecordModal {...summary(selected)} onEdit={() => open(selected)} onClose={() => setSelected(null)} />}
    </>
  );
}
