import { PrismaClient } from "@prisma/client";
import { hashPassword } from "../src/lib/auth/password";

const CONFIRMATION = "CREATE_FIRST_REAL_ADMIN";
const prisma = new PrismaClient();

function required(name: string) {
  const value = process.env[name]?.trim();
  if (!value) throw new Error(`Variavel obrigatoria ausente: ${name}`);
  return value;
}

async function main() {
  if (!process.argv.includes(`--confirm=${CONFIRMATION}`)) {
    throw new Error(
      `Confirmacao obrigatoria. Use --confirm=${CONFIRMATION} depois de revisar o banco e as variaveis.`,
    );
  }

  const name = required("BOOTSTRAP_ADMIN_NAME");
  const email = required("BOOTSTRAP_ADMIN_EMAIL").toLowerCase();
  const phone = required("BOOTSTRAP_ADMIN_PHONE");
  const password = required("BOOTSTRAP_ADMIN_PASSWORD");

  if (name.length < 3) throw new Error("BOOTSTRAP_ADMIN_NAME deve ter ao menos 3 caracteres.");
  if (!email.includes("@")) throw new Error("BOOTSTRAP_ADMIN_EMAIL invalido.");
  if (phone.length < 8) throw new Error("BOOTSTRAP_ADMIN_PHONE invalido.");
  if (password.length < 12) throw new Error("BOOTSTRAP_ADMIN_PASSWORD deve ter ao menos 12 caracteres.");

  const activeAdminCount = await prisma.user.count({
    where: { role: "ADMIN", isActive: true },
  });
  if (activeAdminCount > 0) {
    throw new Error("Bootstrap abortado: ja existe ADMIN ativo. Use o painel administrativo.");
  }

  const conflictingUser = await prisma.user.findFirst({
    where: { OR: [{ email }, { phone }] },
    select: { id: true },
  });
  if (conflictingUser) {
    throw new Error("Bootstrap abortado: email ou telefone ja pertence a outro usuario.");
  }

  const passwordHash = await hashPassword(password);
  const admin = await prisma.$transaction(async (tx) => {
    const created = await tx.user.create({
      data: {
        name,
        email,
        phone,
        passwordHash,
        role: "ADMIN",
        isActive: true,
      },
    });

    await tx.auditLog.create({
      data: {
        action: "FIRST_REAL_ADMIN_BOOTSTRAPPED",
        entity: "User",
        entityId: created.id,
        metadata: { email, source: "scripts/bootstrap-admin.ts" },
      },
    });

    return created;
  });

  console.log(`Primeiro admin real criado: ${admin.email}. A senha nao foi exibida nem registrada no AuditLog.`);
}

main()
  .catch((error) => {
    console.error(error instanceof Error ? error.message : error);
    process.exitCode = 1;
  })
  .finally(async () => {
    await prisma.$disconnect();
  });
