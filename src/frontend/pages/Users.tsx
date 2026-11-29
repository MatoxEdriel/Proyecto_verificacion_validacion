import { CrudPage, type Field } from "../components/CrudPage";
import { Identity } from "../components/ui";

const fields: Field[] = [
  { name: "idNumber", label: "Cédula", type: "numeric" },
  { name: "firstName", label: "Nombres" },
  { name: "lastName", label: "Apellidos" },
  { name: "email", label: "Correo", type: "email" },
  { name: "phone", label: "Teléfono", type: "tel" },
];

const initials = (user: any) => `${user.firstName[0]}${user.lastName[0]}`.toUpperCase();
const fullName = (user: any) => `${user.firstName} ${user.lastName}`;

const columns = [
  { label: "Usuario", render: (user: any) => <Identity badge={initials(user)} title={fullName(user)} subtitle={user.email} /> },
  { label: "Cédula", render: (user: any) => user.idNumber },
  { label: "Teléfono", render: (user: any) => user.phone },
];

const summary = (user: any) => ({
  title: fullName(user),
  subtitle: "Usuario de la biblioteca",
  badge: initials(user),
  items: fields.map(({ name, label }): [string, string] => [label, user[name]]),
});

export function Users() {
  return <CrudPage path="/users" singular="usuario" plural="usuarios" icon="users" fields={fields} columns={columns} summary={summary} />;
}
