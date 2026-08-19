import { test, expect } from "@playwright/test";

test.describe("Health API", () => {
  test("should return 200 and healthy status", async ({
    request,
  }) => {
    const response = await request.get(
      "http://localhost:3000/health",
    );

    expect(response.status()).toBe(200);

    await expect(response).toBeOK();

    const body = await response.json();

    expect(body).toEqual({
      ok: true,
    });
  });
});