import { CrudPage, type Field } from "../components/CrudPage";

const fields: Field[] = [
  { name: "idNumber", label: "Cédula" },
  { name: "firstName", label: "Nombres" },
  { name: "lastName", label: "Apellidos" },
  { name: "email", label: "Correo", type: "email" },
  { name: "phone", label: "Teléfono" },
];

const columns = fields.map(({ name, label }) => ({ label, render: (row: any) => row[name] }));

export function Users() {
  return <CrudPage path="/users" singular="usuario" plural="usuarios" fields={fields} columns={columns} />;
}
