import {
  expect,
  test,
} from "../../src/fixtures/fixtures.js";

test.describe("Smart Search", () => {
  test(
    "should return a relevant product for a valid search request",
    async ({ searchAgent }) => {
      const userRequest = "sleeveless dress";

      const bestMatch =
        await searchAgent.executeSmartSearch(
          userRequest,
        );

      expect(bestMatch).not.toBe("None");

      expect(
        bestMatch.toLowerCase(),
      ).toContain("dress");
    },
  );

  test(
  "should reject an empty search request",
  async ({ searchAgent }) => {
    await expect(
      searchAgent.executeSmartSearch(""),
    ).rejects.toThrow(
      "Search input must not be empty",
    );
  },
);

test(
  "should reject a whitespace-only search request",
  async ({ searchAgent }) => {
    await expect(
      searchAgent.executeSmartSearch("   "),
    ).rejects.toThrow(
      "Search input must not be empty",
    );
  },
);
});