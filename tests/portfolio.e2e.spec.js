import { expect, test } from "@playwright/test";

test("users can switch spotlight projects and submit only valid contact details", async ({ page }) => {
    await page.goto("/");

    await expect(page).toHaveTitle("Devin Thomas | Personal Portfolio");
    await expect(page.getByRole("heading", { level: 3, name: "Personal Website" })).toBeVisible();

    const firstProjectCard = page.locator(".projectCard").first();
    const nextProjectCard = page.locator(".projectCard").nth(1);
    await firstProjectCard.press("ArrowDown");

    await expect(page.getByRole("heading", { level: 3, name: "To-Do List App" })).toBeVisible();
    await expect(nextProjectCard).toHaveAttribute("aria-selected", "true");

    await page.getByRole("button", { name: "Submit" }).click();

    await expect(page.locator("#contactEmail")).toBeFocused();
    await expect(page.locator("#emailError")).toContainText("Email is required.");
    await expect(page.locator("#messageError")).toContainText("Message is required.");

    await page.locator("#contactEmail").fill("dev!@example.com");
    await page.locator("#contactMessage").fill("a".repeat(301));

    await expect(page.locator("#charactersLeft")).toContainText("Characters left: -1");
    await expect(page.locator("#contactEmail")).toHaveAttribute("aria-invalid", "true");
    await expect(page.locator("#contactMessage")).toHaveAttribute("aria-invalid", "true");

    page.on("dialog", async (dialog) => {
        expect(dialog.message()).toBe("Validation successful. Your message is ready to be sent.");
        await dialog.accept();
    });

    await page.locator("#contactEmail").fill("dev@example.com");
    await page.locator("#contactMessage").fill("Looking forward to collaborating soon.");
    await page.getByRole("button", { name: "Submit" }).click();

    await expect(page.locator("#charactersLeft")).toContainText("Characters left: 300");
    await expect(page.locator("#emailError")).toBeEmpty();
    await expect(page.locator("#messageError")).toBeEmpty();
});
