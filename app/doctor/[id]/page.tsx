import DoctorPatient from "./DoctorPatient";

export function generateStaticParams() {
  return [{ id: "nasreen" }, { id: "imran" }, { id: "farah" }];
}

export default async function Page({ params }: PageProps<"/doctor/[id]">) {
  const { id } = await params;
  return <DoctorPatient id={id} />;
}
