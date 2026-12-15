import { describe, expect, it, vi } from "vitest";

vi.mock("@/lib/session", () => ({ isAuthenticated: async () => false }));
vi.mock("@/lib/repositories", () => ({}));

import { POST } from "@/app/api/chat/route";

describe("POST /api/chat", () => {
  it("responde 401 sem sessão", async () => {
    const response = await POST(new Request("http://localhost/api/chat", { method: "POST", body: "{}" }));

    expect(response.status).toBe(401);
  });
});
