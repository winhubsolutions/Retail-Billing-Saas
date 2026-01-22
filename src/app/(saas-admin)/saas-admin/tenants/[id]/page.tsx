export default function TenantDetailsPage({ params }: { params: { id: string } }) {
  return (
    <div className="p-8">
      <h1 className="text-2xl font-bold mb-4">Tenant Details</h1>
      <p>Tenant ID: {params.id}</p>
    </div>
  );
}
