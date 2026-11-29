import { useEffect, useState } from "react";
import { api } from "../api";
import { Icon } from "../components/Icon";
import { ConfirmModal, FormModal, RecordModal } from "../components/Modal";
import { ActionButton, DataTable, ErrorMessage, Identity, NewButton, Sheet } from "../components/ui";

type Loan = {
  id: number;
  userName: string;
  bookTitle: string;
  loanDate: string;
  dueDate: string;
  returnDate: string | null;
  status: "active" | "returned";
};
type User = { id: number; firstName: string; lastName: string };
type Book = { id: number; title: string; availableCopies: number };

const today = () => new Date().toLocaleDateString("en-CA");
const statusLabel = { active: "Activo", returned: "Devuelto" };
const emptyForm = () => ({ userId: "", bookId: "", loanDate: today(), dueDate: "" });

const statusBadge = (loan: Loan) => (
  <span className={`badge font-bold ${loan.status === "active" ? "badge-primary" : "badge-ghost"}`}>{statusLabel[loan.status]}</span>
);

export function Loans() {
  const [loans, setLoans] = useState<Loan[]>([]);
  const [users, setUsers] = useState<User[]>([]);
  const [books, setBooks] = useState<Book[]>([]);
  const [form, setForm] = useState<ReturnType<typeof emptyForm> | null>(null);
  const [editing, setEditing] = useState<Loan | null>(null);
  const [selected, setSelected] = useState<Loan | null>(null);
  const [error, setError] = useState("");
  const [removing, setRemoving] = useState<Loan | null>(null);
  const [removeError, setRemoveError] = useState("");
  const [formError, setFormError] = useState("");

  async function run(action: () => Promise<void>, report = setError) {
    try {
      report("");
      await action();
    } catch (e) {
      report((e as Error).message);
    }
  }

  async function load() {
    setLoans(await api<Loan[]>("GET", "/loans"));
    setUsers(await api<User[]>("GET", "/users"));
    setBooks(await api<Book[]>("GET", "/books"));
  }

  useEffect(() => {
    run(load);
  }, []);

  function openNew() {
    setFormError("");
    setForm(emptyForm());
  }

  function openEdit(loan: Loan) {
    setSelected(null);
    setFormError("");
    setEditing(loan);
  }

  function create() {
    if (!form) return;
    run(async () => {
      await api("POST", "/loans", { ...form, userId: Number(form.userId), bookId: Number(form.bookId) });
      setForm(null);
      await load();
    }, setFormError);
  }

  function saveDueDate() {
    if (!editing) return;
    run(async () => {
      await api("PUT", `/loans/${editing.id}`, { dueDate: editing.dueDate });
      setEditing(null);
      await load();
    }, setFormError);
  }

  function giveBack(loan: Loan) {
    run(async () => {
      await api("PUT", `/loans/${loan.id}`, { status: "returned" });
      await load();
    });
  }

  function askRemove(loan: Loan) {
    setError("");
    setRemoveError("");
    setRemoving(loan);
  }

  function remove(loan: Loan) {
    run(async () => {
      await api("DELETE", `/loans/${loan.id}`);
      setRemoving(null);
      await load();
    }, setRemoveError);
  }

  return (
    <>
      <ErrorMessage message={error} />
      <Sheet icon="loans" count={loans.length} title="Todos los préstamos" action={<NewButton label="Realizar préstamo" onClick={openNew} />}>
        <DataTable headers={["Usuario", "Libro", "Prestado", "Devolver hasta", "Estado"]} empty={loans.length === 0}>
          {loans.map((loan) => (
            <tr key={loan.id} className="hover:bg-base-200">
              <td>
                <Identity badge={loan.userName.split(" ").map((word) => word[0]).slice(0, 2).join("")} title={loan.userName} />
              </td>
              <td>{loan.bookTitle}</td>
              <td className="whitespace-nowrap">{loan.loanDate}</td>
              <td className="whitespace-nowrap">{loan.dueDate}</td>
              <td>{statusBadge(loan)}</td>
              <td>
                <div className="flex justify-end gap-1">
                  <ActionButton icon="view" label="Consultar" onClick={() => run(async () => setSelected(await api<Loan>("GET", `/loans/${loan.id}`)))} />
                  {loan.status === "active" && (
                    <>
                      <ActionButton icon="edit" label="Editar" onClick={() => openEdit(loan)} />
                      <ActionButton icon="return" label="Registrar devolución" onClick={() => giveBack(loan)} />
                    </>
                  )}
                  <ActionButton icon="delete" label="Eliminar" danger onClick={() => askRemove(loan)} />
                </div>
              </td>
            </tr>
          ))}
        </DataTable>
      </Sheet>
      {form && (
        <FormModal title="Realizar préstamo" icon="add" submitLabel="Guardar" error={formError} onSubmit={create} onClose={() => setForm(null)}>
          <label className="field">
            Usuario
            <select className="select w-full" name="userId" value={form.userId} onChange={(e) => setForm({ ...form, userId: e.target.value })}>
              <option value="">Seleccione</option>
              {users.map((user) => (
                <option key={user.id} value={user.id}>
                  {user.firstName} {user.lastName}
                </option>
              ))}
            </select>
          </label>
          <label className="field">
            Libro
            <select className="select w-full" name="bookId" value={form.bookId} onChange={(e) => setForm({ ...form, bookId: e.target.value })}>
              <option value="">Seleccione</option>
              {books
                .filter((book) => book.availableCopies > 0)
                .map((book) => (
                  <option key={book.id} value={book.id}>
                    {book.title} ({book.availableCopies})
                  </option>
                ))}
            </select>
          </label>
          <label className="field">
            Fecha de préstamo
            <input className="input w-full" name="loanDate" type="date" value={form.loanDate} onChange={(e) => setForm({ ...form, loanDate: e.target.value })} />
          </label>
          <label className="field">
            Fecha de devolución
            <input className="input w-full" name="dueDate" type="date" value={form.dueDate} onChange={(e) => setForm({ ...form, dueDate: e.target.value })} />
          </label>
        </FormModal>
      )}
      {editing && (
        <FormModal title="Editar préstamo" icon="edit" submitLabel="Actualizar" error={formError} onSubmit={saveDueDate} onClose={() => setEditing(null)}>
          <label className="field">
            Fecha de devolución
            <input className="input w-full" name="dueDate" type="date" value={editing.dueDate} onChange={(e) => setEditing({ ...editing, dueDate: e.target.value })} />
          </label>
        </FormModal>
      )}
      {removing && (
        <ConfirmModal
          title="Eliminar préstamo"
          subtitle={`${removing.bookTitle} · ${removing.userName}`}
          message={
            removing.status === "active"
              ? "¿Seguro que desea eliminar este préstamo? El libro volverá a estar disponible."
              : "¿Seguro que desea eliminar este préstamo del historial?"
          }
          error={removeError}
          onConfirm={() => remove(removing)}
          onClose={() => setRemoving(null)}
        />
      )}
      {selected && (
        <RecordModal
          title={selected.bookTitle}
          subtitle={`Prestado a ${selected.userName}`}
          badge={<Icon name="loans" />}
          items={[
            ["Prestado", selected.loanDate],
            ["Devolver hasta", selected.dueDate],
            ["Devuelto", selected.returnDate ?? "Pendiente"],
            ["Estado", statusBadge(selected)],
          ]}
          onEdit={selected.status === "active" ? () => openEdit(selected) : undefined}
          onClose={() => setSelected(null)}
        />
      )}
    </>
  );
}
