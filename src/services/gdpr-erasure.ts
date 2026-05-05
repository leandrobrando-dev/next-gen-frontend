import { inngest } from './inngest';
import { eraseUserData } from './clickhouse';
import { prisma } from '../lib/prisma';

export const gdprEraseUser = inngest.createFunction(
  { id: 'gdpr-erase-user', retries: 3 },
  { event: 'gdpr/erase.user' },
  // eslint-disable-next-line @typescript-eslint/no-explicit-any
  async ({ event, step }: { event: any; step: any }) => {
    const { tenantId, userHash } = event.data;

    const rowsDeleted = await step.run('erase-clickhouse', async () => {
      return eraseUserData(tenantId, userHash);
    });

    await step.run('log-erasure', async () => {
      await prisma.$executeRaw`
        INSERT INTO gdpr_erasure_log (tenant_id, user_hash, requested_at, completed_at, rows_deleted)
        VALUES (${tenantId}::uuid, ${userHash}, now(), now(), ${rowsDeleted})
        ON CONFLICT (tenant_id, user_hash) DO UPDATE
          SET completed_at = now(), rows_deleted = ${rowsDeleted}
      `;
    });

    return { tenantId, userHash, rowsDeleted };
  }
);
