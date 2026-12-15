import type { PrismaClient } from "@prisma/client";
import type { UsageClaim } from "@/domain/chat";
import type { ChatUsageRepository } from "@/repositories/chat-repositories";

export class PrismaChatUsageRepository implements ChatUsageRepository {
  constructor(private readonly client: PrismaClient) {}

  async claim(dateKey: string, limit: number, now: Date, lockUntil: Date): Promise<UsageClaim> {
    await this.client.chatUsage.upsert({ where: { date: dateKey }, create: { date: dateKey }, update: {} });
    const claimed = await this.client.chatUsage.updateMany({
      where: {
        date: dateKey,
        count: { lt: limit },
        OR: [{ activeUntil: null }, { activeUntil: { lt: now } }],
      },
      data: { count: { increment: 1 }, activeUntil: lockUntil },
    });
    if (claimed.count > 0) return "ok";

    const row = await this.client.chatUsage.findUnique({ where: { date: dateKey } });
    return row && row.count >= limit ? "limit" : "busy";
  }

  async release(dateKey: string): Promise<void> {
    await this.client.chatUsage.updateMany({ where: { date: dateKey }, data: { activeUntil: null } });
  }
}
