import { CrudPage, type Field } from "../components/CrudPage";

const fields: Field[] = [
  { name: "isbn", label: "ISBN" },
  { name: "title", label: "Título" },
  { name: "author", label: "Autor" },
  { name: "publisher", label: "Editorial" },
  { name: "year", label: "Año", type: "number" },
  { name: "totalCopies", label: "Cantidad total", type: "number" },
];

const columns = [
  ...fields.slice(0, 5).map(({ name, label }) => ({ label, render: (row: any) => row[name] })),
  { label: "Disponibles / Total", render: (row: any) => `${row.availableCopies} / ${row.totalCopies}` },
];

export function Books() {
  return <CrudPage path="/books" singular="libro" plural="libros" fields={fields} columns={columns} />;
}
