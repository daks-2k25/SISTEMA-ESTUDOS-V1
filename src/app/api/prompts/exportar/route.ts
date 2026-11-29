import { downloadResponse, rejectUnlessLoggedIn } from "@/lib/http";
import { promptRepository } from "@/lib/repositories";
import { exportPrompts, promptsFileName } from "@/use-cases/prompts";

export async function GET(): Promise<Response> {
  const rejection = await rejectUnlessLoggedIn();
  if (rejection) return rejection;

  const now = new Date();
  const data = await exportPrompts(promptRepository, now);
  return downloadResponse(JSON.stringify(data, null, 2), promptsFileName(now), "application/json");
}
