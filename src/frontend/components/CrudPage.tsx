import { useCallback, useEffect, useState, type FormEvent, type ReactNode } from "react";
import { api } from "../api";

export type Field = { name: string; label: string; type?: "text" | "email" | "number" };

type Row = { id: number } & Record<string, unknown>;

type Props = {
  path: string;
  singular: string;
  plural: string;
  fields: Field[];
  columns: { label: string; render: (row: any) => ReactNode }[];
};

export function CrudPage({ path, singular, plural, fields, columns }: Props) {
  const empty = Object.fromEntries(fields.map((field) => [field.name, ""]));
  const [rows, setRows] = useState<Row[]>([]);
  const [form, setForm] = useState<Record<string, string>>(empty);
  const [editingId, setEditingId] = useState<number | null>(null);
  const [selected, setSelected] = useState<Row | null>(null);
  const [error, setError] = useState("");

  async function run(action: () => Promise<void>) {
    try {
      setError("");
      await action();
    } catch (e) {
      setError((e as Error).message);
    }
  }

  const load = useCallback(async () => setRows(await api<Row[]>("GET", path)), [path]);

  useEffect(() => {
    run(load);
  }, [load]);

  function reset() {
    setForm(empty);
    setEditingId(null);
  }

  function save(event: FormEvent) {
    event.preventDefault();
    const body = Object.fromEntries(
      fields.map(({ name, type }) => [name, type === "number" ? Number(form[name]) : form[name]]),
    );
    run(async () => {
      if (editingId === null) await api("POST", path, body);
      else await api("PUT", `${path}/${editingId}`, body);
      reset();
      setSelected(null);
      await load();
    });
  }

  function edit(row: Row) {
    setEditingId(row.id);
    setForm(Object.fromEntries(fields.map(({ name }) => [name, String(row[name])])));
  }

  function remove(row: Row) {
    if (!confirm(`¿Eliminar este ${singular}?`)) return;
    run(async () => {
      await api("DELETE", `${path}/${row.id}`);
      if (editingId === row.id) reset();
      if (selected?.id === row.id) setSelected(null);
      await load();
    });
  }

  return (
    <>
      {error && <div className="error">{error}</div>}
      <form className="card" onSubmit={save} noValidate>
        <h2>{editingId === null ? `Nuevo ${singular}` : `Editar ${singular}`}</h2>
        <div className="fields">
          {fields.map(({ name, label, type = "text" }) => (
            <label key={name}>
              {label}
              <input
                name={name}
                type={type}
                value={form[name]}
                onChange={(e) => setForm({ ...form, [name]: e.target.value })}
              />
            </label>
          ))}
        </div>
        <div className="actions">
          <button type="submit">{editingId === null ? "Guardar" : "Actualizar"}</button>
          {editingId !== null && (
            <button type="button" onClick={reset}>
              Cancelar
            </button>
          )}
        </div>
      </form>
      {selected && (
        <div className="card">
          <h2>Consulta de {singular}</h2>
          <dl>
            {columns.map((column) => (
              <div key={column.label} style={{ display: "contents" }}>
                <dt>{column.label}</dt>
                <dd>{column.render(selected)}</dd>
              </div>
            ))}
          </dl>
          <button onClick={() => setSelected(null)}>Cerrar</button>
        </div>
      )}
      <div className="card">
        <h2>Todos los {plural}</h2>
        <table>
          <thead>
            <tr>
              {columns.map((column) => (
                <th key={column.label}>{column.label}</th>
              ))}
              <th>Acciones</th>
            </tr>
          </thead>
          <tbody>
            {rows.map((row) => (
              <tr key={row.id}>
                {columns.map((column) => (
                  <td key={column.label}>{column.render(row)}</td>
                ))}
                <td>
                  <div className="actions">
                    <button onClick={() => run(async () => setSelected(await api<Row>("GET", `${path}/${row.id}`)))}>
                      Consultar
                    </button>
                    <button onClick={() => edit(row)}>Editar</button>
                    <button onClick={() => remove(row)}>Eliminar</button>
                  </div>
                </td>
              </tr>
            ))}
          </tbody>
        </table>
        {rows.length === 0 && <p>No hay registros.</p>}
      </div>
    </>
  );
}
