import { test, expect } from "@playwright/test";

const baseUrl = "http://localhost:3000";

test.describe("Chat API", () => {
  test("should return 200 for a valid prompt", async ({ request }) => {
    const response = await request.post(`${baseUrl}/chat`, {
      data: {
        prompt: "What is Playwright?",
      },
    });

    expect(response.status()).toBe(200);

    const body = await response.json();

    expect(body.answer).toBeTruthy();
    expect(typeof body.answer).toBe("string");

    expect(body.meta).toBeDefined();
    expect(body.meta.model).toBeTruthy();
    expect(typeof body.meta.latencyMs).toBe("number");
  });

  test("should return 400 when prompt is empty", async ({ request }) => {
    const response = await request.post(`${baseUrl}/chat`, {
      data: {
        prompt: "",
      },
    });

    expect(response.status()).toBe(400);

    const body = await response.json();

    expect(body.error).toBe("Invalid request");
    expect(body.details).toBeDefined();
  });

  test("should return 400 when prompt is missing", async ({ request }) => {
    const response = await request.post(`${baseUrl}/chat`, {
      data: {},
    });

    expect(response.status()).toBe(400);

    const body = await response.json();

    expect(body.error).toBe("Invalid request");
  });

  test("should return 400 when prompt has invalid type", async ({ request }) => {
    const response = await request.post(`${baseUrl}/chat`, {
      data: {
        prompt: 123,
      },
    });

    expect(response.status()).toBe(400);

    const body = await response.json();

    expect(body.error).toBe("Invalid request");
  });

  test("should return 400 when prompt contains only whitespace", async ({
    request,
  }) => {
    const response = await request.post(`${baseUrl}/chat`, {
      data: {
        prompt: "   ",
      },
    });

    expect(response.status()).toBe(400);

    const body = await response.json();

    expect(body.error).toBe("Invalid request");
  });
});