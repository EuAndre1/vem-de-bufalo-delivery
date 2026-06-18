import type { Prisma } from "@prisma/client";

export type AuditLogInput = {
  actorId?: string;
  action: string;
  entity: string;
  entityId: string;
  metadata?: Prisma.InputJsonValue;
};

export function buildAuditLog(input: AuditLogInput): Prisma.AuditLogUncheckedCreateInput {
  return {
    actorId: input.actorId ?? null,
    action: input.action,
    entity: input.entity,
    entityId: input.entityId,
    metadata: input.metadata ?? {},
    createdAt: new Date(),
  };
}
