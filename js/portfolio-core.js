export const profileName = "Devin Thomas";
export const maxMessageLength = 300;
export const emailPattern = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
export const invalidEmailCharacterPattern = /[^a-zA-Z0-9@._-]/;
export const invalidMessageCharacterPattern = /[^a-zA-Z0-9@._\-\s]/;

export const fallbackProject = {
    project_name: "Project details coming soon",
    short_description: "More project details will be added soon.",
    long_description: "This project is still being documented, so a full description is not available yet.",
    card_image: "./images/card_placeholder_bg.webp",
    spotlight_image: "./images/spotlight_placeholder_bg.webp",
    url: ""
};

export const customProjects = [
    {
        project_id: "project_ui_audit",
        project_name: "Portfolio Accessibility Audit",
        short_description: "Improve keyboard and screen reader support.",
        long_description: "Review a portfolio experience for semantic structure, focus behavior, contrast, and responsive interactions to create a more inclusive final product.",
        card_image: "./images/social_media_card.webp",
        spotlight_image: "./images/social_media_spotlight.webp",
        url: "https://example.com/accessibility-audit"
    },
    {
        project_id: "project_dashboard",
        project_name: "Neighborhood Events Dashboard",
        short_description: "Track local events with a clean dashboard.",
        long_description: "Build a responsive dashboard that highlights community events, upcoming schedules, and user-friendly filtering patterns for quick browsing.",
        card_image: "./images/weather_app_card.webp",
        spotlight_image: "./images/weather_app_spotlight.webp",
        url: "https://example.com/neighborhood-events"
    }
];

export function normalizeAssetPath(pathValue) {
    if (typeof pathValue !== "string" || pathValue.trim() === "") {
        return "";
    }

    return pathValue.replace(/^\.\.\//, "./");
}

export function getSafeText(value, fallbackText) {
    if (typeof value !== "string" || value.trim() === "") {
        return fallbackText;
    }

    return value.trim();
}

export function getSafeProject(project) {
    return {
        project_id: getSafeText(project.project_id, "project-fallback"),
        project_name: getSafeText(project.project_name, fallbackProject.project_name),
        short_description: getSafeText(project.short_description, fallbackProject.short_description),
        long_description: getSafeText(project.long_description, fallbackProject.long_description),
        card_image: normalizeAssetPath(getSafeText(project.card_image, fallbackProject.card_image)),
        spotlight_image: normalizeAssetPath(getSafeText(project.spotlight_image, fallbackProject.spotlight_image)),
        url: getSafeText(project.url, fallbackProject.url)
    };
}

export function getEmailValidationErrors(emailValue) {
    const emailErrors = [];

    if (emailValue === "") {
        emailErrors.push("Email is required.");
        return emailErrors;
    }

    if (invalidEmailCharacterPattern.test(emailValue)) {
        emailErrors.push("Email can only include letters, numbers, @, ., _, and -.");
    }

    if (!emailPattern.test(emailValue)) {
        emailErrors.push("Email must use a valid address format.");
    }

    return emailErrors;
}

export function getMessageValidationErrors(messageValue) {
    const messageErrors = [];

    if (messageValue.trim() === "") {
        messageErrors.push("Message is required.");
    }

    if (invalidMessageCharacterPattern.test(messageValue)) {
        messageErrors.push("Message can only include letters, numbers, spaces, @, ., _, and -.");
    }

    if (messageValue.length > maxMessageLength) {
        messageErrors.push(`Message must be ${maxMessageLength} characters or fewer.`);
    }

    return messageErrors;
}
