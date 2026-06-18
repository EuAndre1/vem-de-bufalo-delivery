import { PrismaClient } from "@prisma/client";
import { assertDemoAdminCanBeDeactivated, demoUserEmails } from "../src/lib/seed/demo-safety";

const CONFIRMATION = "DEACTIVATE_DEMO_USERS";
const confirmed = process.argv.includes(`--confirm=${CONFIRMATION}`);
const prisma = new PrismaClient();

async function main() {
  const users = await prisma.user.findMany({
    where: { email: { in: [...demoUserEmails] } },
    select: { id: true, name: true, email: true, role: true, isActive: true },
    orderBy: { email: "asc" },
  });

  if (users.length === 0) {
    console.log("Nenhum usuario demo conhecido foi encontrado.");
    return;
  }

  console.table(
    users.map((user) => ({
      name: user.name,
      email: user.email,
      role: user.role,
      isActive: user.isActive,
    })),
  );

  if (!confirmed) {
    console.log(`Simulacao apenas. Para desativar, execute novamente com --confirm=${CONFIRMATION}.`);
    return;
  }

  const activeNonDemoAdminCount = await prisma.user.count({
    where: {
      role: "ADMIN",
      isActive: true,
      OR: [{ email: null }, { email: { notIn: [...demoUserEmails] } }],
    },
  });

  assertDemoAdminCanBeDeactivated({ users, activeNonDemoAdminCount });

  const activeUsers = users.filter((user) => user.isActive);
  if (activeUsers.length === 0) {
    console.log("Todos os usuarios demo conhecidos ja estao inativos.");
    return;
  }

  await prisma.$transaction(async (tx) => {
    await tx.session.deleteMany({ where: { userId: { in: activeUsers.map((user) => user.id) } } });
    await tx.user.updateMany({
      where: { id: { in: activeUsers.map((user) => user.id) } },
      data: { isActive: false },
    });

    for (const user of activeUsers) {
      await tx.auditLog.create({
        data: {
          action: "DEMO_USER_DEACTIVATED",
          entity: "User",
          entityId: user.id,
          metadata: { email: user.email, source: "scripts/deactivate-demo-users.ts" },
        },
      });
    }
  });

  console.log(`${activeUsers.length} usuario(s) demo desativado(s). Nenhum usuario ou dado operacional foi removido.`);
}

main()
  .catch((error) => {
    console.error(error instanceof Error ? error.message : error);
    process.exitCode = 1;
  })
  .finally(async () => {
    await prisma.$disconnect();
  });
