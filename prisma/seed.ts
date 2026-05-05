import { PrismaClient } from '../src/generated/prisma';

const prisma = new PrismaClient();

async function main() {
  const tenant = await prisma.tenant.upsert({
    where: { ctProjectKey: 'dev-project' },
    update: {},
    create: {
      ctProjectKey: 'dev-project',
      name: 'Development Tenant',
      status: 'ACTIVE',
      dataResidency: 'eu-central-1',
      dpaAcceptedAt: new Date(),
      dpaAcceptedBy: 'seed',
    },
  });

  await prisma.workspace.upsert({
    where: { id: '00000000-0000-0000-0000-000000000001' },
    update: {},
    create: {
      id: '00000000-0000-0000-0000-000000000001',
      tenantId: tenant.id,
      ctProjectKey: 'dev-project',
      name: 'Default Workspace',
    },
  });

  console.log('Seeded dev tenant:', tenant.id);
}

main()
  .catch(console.error)
  .finally(() => prisma.$disconnect());
