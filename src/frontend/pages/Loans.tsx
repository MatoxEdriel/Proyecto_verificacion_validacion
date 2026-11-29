import { useEffect, useState, type FormEvent } from "react";
import { api } from "../api";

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

export function Loans() {
  const [loans, setLoans] = useState<Loan[]>([]);
  const [users, setUsers] = useState<User[]>([]);
  const [books, setBooks] = useState<Book[]>([]);
  const [form, setForm] = useState({ userId: "", bookId: "", loanDate: today(), dueDate: "" });
  const [editing, setEditing] = useState<Loan | null>(null);
  const [selected, setSelected] = useState<Loan | null>(null);
  const [error, setError] = useState("");

  async function run(action: () => Promise<void>) {
    try {
      setError("");
      await action();
    } catch (e) {
      setError((e as Error).message);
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

  async function change(method: string, id: number, body?: unknown) {
    await api(method, `/loans/${id}`, body);
    setEditing(null);
    setSelected(null);
    await load();
  }

  function create(event: FormEvent) {
    event.preventDefault();
    run(async () => {
      await api("POST", "/loans", { ...form, userId: Number(form.userId), bookId: Number(form.bookId) });
      setForm({ userId: "", bookId: "", loanDate: today(), dueDate: "" });
      await load();
    });
  }

  function saveDueDate(event: FormEvent) {
    event.preventDefault();
    if (editing) run(() => change("PUT", editing.id, { dueDate: editing.dueDate }));
  }

  return (
    <>
      {error && <div className="error">{error}</div>}
      <form className="card" onSubmit={create} noValidate>
        <h2>Realizar préstamo</h2>
        <div className="fields">
          <label>
            Usuario
            <select name="userId" value={form.userId} onChange={(e) => setForm({ ...form, userId: e.target.value })}>
              <option value="">Seleccione</option>
              {users.map((user) => (
                <option key={user.id} value={user.id}>
                  {user.firstName} {user.lastName}
                </option>
              ))}
            </select>
          </label>
          <label>
            Libro
            <select name="bookId" value={form.bookId} onChange={(e) => setForm({ ...form, bookId: e.target.value })}>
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
          <label>
            Fecha de préstamo
            <input name="loanDate" type="date" value={form.loanDate} onChange={(e) => setForm({ ...form, loanDate: e.target.value })} />
          </label>
          <label>
            Fecha de devolución
            <input name="dueDate" type="date" value={form.dueDate} onChange={(e) => setForm({ ...form, dueDate: e.target.value })} />
          </label>
        </div>
        <button type="submit">Guardar</button>
      </form>
      {editing && (
        <form className="card" onSubmit={saveDueDate} noValidate>
          <h2>
            Editar préstamo de {editing.userName}
          </h2>
          <div className="fields">
            <label>
              Fecha de devolución
              <input type="date" value={editing.dueDate} onChange={(e) => setEditing({ ...editing, dueDate: e.target.value })} />
            </label>
          </div>
          <div className="actions">
            <button type="submit">Actualizar</button>
            <button type="button" onClick={() => setEditing(null)}>
              Cancelar
            </button>
          </div>
        </form>
      )}
      {selected && (
        <div className="card">
          <h2>Consulta de préstamo</h2>
          <dl>
            <dt>Usuario</dt>
            <dd>{selected.userName}</dd>
            <dt>Libro</dt>
            <dd>{selected.bookTitle}</dd>
            <dt>Prestado</dt>
            <dd>{selected.loanDate}</dd>
            <dt>Devolver hasta</dt>
            <dd>{selected.dueDate}</dd>
            <dt>Devuelto</dt>
            <dd>{selected.returnDate ?? "Pendiente"}</dd>
            <dt>Estado</dt>
            <dd>{statusLabel[selected.status]}</dd>
          </dl>
          <button onClick={() => setSelected(null)}>Cerrar</button>
        </div>
      )}
      <div className="card">
        <h2>Todos los préstamos</h2>
        <table>
          <thead>
            <tr>
              <th>Usuario</th>
              <th>Libro</th>
              <th>Prestado</th>
              <th>Devolver hasta</th>
              <th>Estado</th>
              <th>Acciones</th>
            </tr>
          </thead>
          <tbody>
            {loans.map((loan) => (
              <tr key={loan.id}>
                <td>{loan.userName}</td>
                <td>{loan.bookTitle}</td>
                <td>{loan.loanDate}</td>
                <td>{loan.dueDate}</td>
                <td>{statusLabel[loan.status]}</td>
                <td>
                  <div className="actions">
                    <button onClick={() => run(async () => setSelected(await api<Loan>("GET", `/loans/${loan.id}`)))}>Consultar</button>
                    {loan.status === "active" && (
                      <>
                        <button onClick={() => setEditing(loan)}>Editar</button>
                        <button onClick={() => run(() => change("PUT", loan.id, { status: "returned" }))}>Registrar devolución</button>
                      </>
                    )}
                    <button onClick={() => confirm("¿Eliminar este préstamo?") && run(() => change("DELETE", loan.id))}>Eliminar</button>
                  </div>
                </td>
              </tr>
            ))}
          </tbody>
        </table>
        {loans.length === 0 && <p>No hay registros.</p>}
      </div>
    </>
  );
}
