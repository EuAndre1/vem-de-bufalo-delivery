export function AdminStoreOwnerSelector({
  users,
  ownerId,
}: {
  users: { id: string; name: string; email: string | null; role: string }[];
  ownerId?: string;
}) {
  return (
    <section className="grid gap-3 rounded-lg border border-border p-3">
      <h2 className="font-black">Dono da loja</h2>
      <label className="grid gap-1 text-sm font-semibold">
        Usuario existente
        <select name="ownerId" defaultValue={ownerId ?? ""} className="rounded-lg border border-border px-3 py-2">
          <option value="">Criar novo dono abaixo</option>
          {users.map((user) => (
            <option key={user.id} value={user.id}>
              {user.name} - {user.email ?? "sem email"} - {user.role}
            </option>
          ))}
        </select>
      </label>
      <div className="grid gap-3 md:grid-cols-2">
        <label className="grid gap-1 text-sm font-semibold">
          Nome do novo dono
          <input name="ownerName" className="rounded-lg border border-border px-3 py-2" />
        </label>
        <label className="grid gap-1 text-sm font-semibold">
          Email do novo dono
          <input name="ownerEmail" type="email" className="rounded-lg border border-border px-3 py-2" />
        </label>
        <label className="grid gap-1 text-sm font-semibold">
          Telefone do novo dono
          <input name="ownerPhone" className="rounded-lg border border-border px-3 py-2" />
        </label>
        <label className="grid gap-1 text-sm font-semibold">
          Senha temporaria local
          <input name="temporaryPassword" type="password" placeholder="VemDeBufalo@2026" className="rounded-lg border border-border px-3 py-2" />
        </label>
      </div>
    </section>
  );
}
