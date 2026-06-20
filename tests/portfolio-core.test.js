import { describe, expect, it } from "vitest";

import {
    fallbackProject,
    getEmailValidationErrors,
    getMessageValidationErrors,
    getSafeProject,
    normalizeAssetPath
} from "../js/portfolio-core.js";

describe("portfolio core helpers", () => {
    it("normalizes Udacity starter asset paths for local rendering", () => {
        expect(normalizeAssetPath("../images/headshot.webp")).toBe("./images/headshot.webp");
        expect(normalizeAssetPath("")).toBe("");
    });

    it("fills in missing project fields with fallback content", () => {
        const safeProject = getSafeProject({
            project_id: "demo",
            project_name: "Demo"
        });

        expect(safeProject.project_id).toBe("demo");
        expect(safeProject.short_description).toBe(fallbackProject.short_description);
        expect(safeProject.long_description).toBe(fallbackProject.long_description);
        expect(safeProject.card_image).toBe(fallbackProject.card_image);
        expect(safeProject.spotlight_image).toBe(fallbackProject.spotlight_image);
        expect(safeProject.url).toBe("");
    });

    it("returns the expected email validation errors", () => {
        expect(getEmailValidationErrors("")).toEqual(["Email is required."]);
        expect(getEmailValidationErrors("hello!@example.com")).toContain("Email can only include letters, numbers, @, ., _, and -.");
        expect(getEmailValidationErrors("hello@example")).toContain("Email must use a valid address format.");
        expect(getEmailValidationErrors("hello@example.com")).toEqual([]);
    });

    it("returns the expected message validation errors", () => {
        expect(getMessageValidationErrors("")).toContain("Message is required.");
        expect(getMessageValidationErrors("Need help with launch <script>")).toContain("Message can only include letters, numbers, spaces, @, ., _, and -.");
        expect(getMessageValidationErrors("a".repeat(301))).toContain("Message must be 300 characters or fewer.");
        expect(getMessageValidationErrors("Need help with launch timing.")).toEqual([]);
    });
});
