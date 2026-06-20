const profileName = "Devin Thomas";
const maxMessageLength = 300;
const desktopMediaQuery = window.matchMedia("(min-width: 1024px)");
const emailPattern = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
const invalidEmailCharacterPattern = /[^a-zA-Z0-9@._-]/;
const invalidMessageCharacterPattern = /[^a-zA-Z0-9@._\-\s]/;

const fallbackProject = {
    project_name: "Project details coming soon",
    short_description: "More project details will be added soon.",
    long_description: "This project is still being documented, so a full description is not available yet.",
    card_image: "./images/card_placeholder_bg.webp",
    spotlight_image: "./images/spotlight_placeholder_bg.webp",
    url: ""
};

const customProjects = [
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

const state = {
    projects: [],
    selectedProjectId: "",
    scrollTimerId: null,
    scrollDelayId: null
};

const elements = {
    pageTitle: document.querySelector("title"),
    headerTitle: document.querySelector("header h1"),
    aboutMe: document.getElementById("aboutMe"),
    projectList: document.getElementById("projectList"),
    projectSpotlight: document.getElementById("projectSpotlight"),
    spotlightTitles: document.getElementById("spotlightTitles"),
    arrowLeft: document.querySelector(".arrow-left"),
    arrowRight: document.querySelector(".arrow-right"),
    form: document.getElementById("formSection"),
    email: document.getElementById("contactEmail"),
    message: document.getElementById("contactMessage"),
    emailError: document.getElementById("emailError"),
    messageError: document.getElementById("messageError"),
    charactersLeft: document.getElementById("charactersLeft")
};

function normalizeAssetPath(pathValue) {
    if (typeof pathValue !== "string" || pathValue.trim() === "") {
        return "";
    }

    return pathValue.replace(/^\.\.\//, "./");
}

function getSafeText(value, fallbackText) {
    if (typeof value !== "string" || value.trim() === "") {
        return fallbackText;
    }

    return value.trim();
}

function getSafeProject(project) {
    return {
        project_id: getSafeText(project.project_id, `project-${Date.now()}`),
        project_name: getSafeText(project.project_name, fallbackProject.project_name),
        short_description: getSafeText(project.short_description, fallbackProject.short_description),
        long_description: getSafeText(project.long_description, fallbackProject.long_description),
        card_image: normalizeAssetPath(getSafeText(project.card_image, fallbackProject.card_image)),
        spotlight_image: normalizeAssetPath(getSafeText(project.spotlight_image, fallbackProject.spotlight_image)),
        url: getSafeText(project.url, fallbackProject.url)
    };
}

function createLoadingCard(label) {
    const card = document.createElement("div");
    const title = document.createElement("h4");
    const description = document.createElement("p");

    card.className = "projectCard inactive";
    card.style.backgroundImage = `url("${fallbackProject.card_image}")`;
    card.style.backgroundPosition = "center";
    card.style.backgroundSize = "cover";

    title.textContent = label;
    description.textContent = "Please wait while content loads.";

    card.append(title, description);

    return card;
}

function renderLoadingState() {
    elements.aboutMe.replaceChildren();
    elements.projectList.replaceChildren();
    elements.spotlightTitles.replaceChildren();

    const loadingCopy = document.createElement("p");
    loadingCopy.textContent = "Loading profile details...";

    const headshotContainer = document.createElement("div");
    headshotContainer.className = "headshotContainer";
    headshotContainer.textContent = "Loading headshot...";

    elements.aboutMe.append(loadingCopy, headshotContainer);

    const projectFragment = document.createDocumentFragment();

    Array.from({ length: 3 }).forEach((_, index) => {
        projectFragment.append(createLoadingCard(`Loading project ${index + 1}`));
    });

    elements.projectList.append(projectFragment);

    const spotlightHeading = document.createElement("h3");
    const spotlightDescription = document.createElement("p");

    spotlightHeading.textContent = "Loading spotlight...";
    spotlightDescription.textContent = "Project details will appear here once the data is ready.";

    elements.spotlightTitles.append(spotlightHeading, spotlightDescription);
    elements.projectSpotlight.style.backgroundImage = `url("${fallbackProject.spotlight_image}")`;
    elements.projectSpotlight.style.backgroundPosition = "center";
    elements.projectSpotlight.style.backgroundSize = "cover";
}

async function fetchJson(url) {
    const response = await fetch(url);

    if (!response.ok) {
        throw new Error(`Unable to load ${url}`);
    }

    return response.json();
}

function updatePageTitles() {
    elements.headerTitle.textContent = profileName;
    elements.pageTitle.textContent = `${profileName} | Personal Portfolio`;
}

function renderAboutMe(aboutData) {
    const aboutFragment = document.createDocumentFragment();
    const aboutCopy = document.createElement("p");
    const headshotContainer = document.createElement("div");
    const headshot = document.createElement("img");

    aboutCopy.textContent = getSafeText(
        aboutData.aboutMe,
        "I am a developer who enjoys building accessible, responsive experiences for the web."
    );

    headshotContainer.className = "headshotContainer";
    headshot.src = normalizeAssetPath(getSafeText(aboutData.headshot, "./images/headshot.webp"));
    headshot.alt = `${profileName} headshot`;
    headshot.loading = "lazy";

    headshotContainer.append(headshot);
    aboutFragment.append(aboutCopy, headshotContainer);
    elements.aboutMe.replaceChildren(aboutFragment);
}

function createProjectCard(project) {
    const card = document.createElement("div");
    const title = document.createElement("h4");
    const description = document.createElement("p");

    card.className = "projectCard inactive";
    card.id = project.project_id;
    card.tabIndex = 0;
    card.setAttribute("role", "button");
    card.setAttribute("aria-label", `${project.project_name} project card`);
    card.style.backgroundImage = `url("${project.card_image}")`;
    card.style.backgroundPosition = "center";
    card.style.backgroundSize = "cover";

    title.textContent = project.project_name;
    description.textContent = project.short_description;

    card.append(title, description);

    return card;
}

function updateCardSelection(selectedProjectId) {
    const cards = elements.projectList.querySelectorAll(".projectCard");

    cards.forEach((card) => {
        const isActive = card.id === selectedProjectId;

        card.classList.toggle("active", isActive);
        card.classList.toggle("inactive", !isActive);
        card.setAttribute("aria-pressed", String(isActive));
    });
}

function updateSpotlight(project) {
    const heading = document.createElement("h3");
    const description = document.createElement("p");
    const link = document.createElement("a");
    const hasProjectUrl = project.url !== "";

    heading.textContent = project.project_name;
    description.textContent = project.long_description;
    link.textContent = hasProjectUrl ? "Click here to see more..." : "Project details coming soon...";
    link.href = hasProjectUrl ? project.url : "#projectsContainer";

    if (hasProjectUrl) {
        link.target = "_blank";
        link.rel = "noreferrer";
    } else {
        link.setAttribute("aria-disabled", "true");
        link.addEventListener("click", (event) => {
            event.preventDefault();
        });
    }

    elements.projectSpotlight.style.backgroundImage = `url("${project.spotlight_image}")`;
    elements.projectSpotlight.style.backgroundPosition = "center";
    elements.projectSpotlight.style.backgroundSize = "cover";
    elements.spotlightTitles.replaceChildren(heading, description, link);
}

function selectProject(projectId) {
    const selectedProject = state.projects.find((project) => project.project_id === projectId);

    if (!selectedProject) {
        return;
    }

    state.selectedProjectId = projectId;
    updateSpotlight(selectedProject);
    updateCardSelection(projectId);
}

function renderProjects(projects) {
    const projectFragment = document.createDocumentFragment();

    projects.forEach((project) => {
        projectFragment.append(createProjectCard(project));
    });

    elements.projectList.replaceChildren(projectFragment);
    selectProject(projects[0].project_id);
}

function getScrollAmount() {
    return desktopMediaQuery.matches ? 240 : 220;
}

function scrollProjectList(direction) {
    const scrollAmount = getScrollAmount() * direction;

    if (desktopMediaQuery.matches) {
        elements.projectList.scrollBy({
            top: scrollAmount,
            behavior: "smooth"
        });
        return;
    }

    elements.projectList.scrollBy({
        left: scrollAmount,
        behavior: "smooth"
    });
}

function stopContinuousScroll() {
    window.clearTimeout(state.scrollDelayId);
    window.clearInterval(state.scrollTimerId);
    state.scrollDelayId = null;
    state.scrollTimerId = null;
}

function startContinuousScroll(direction) {
    stopContinuousScroll();
    scrollProjectList(direction);

    state.scrollDelayId = window.setTimeout(() => {
        state.scrollTimerId = window.setInterval(() => {
            scrollProjectList(direction);
        }, 220);
    }, 220);
}

function handleProjectCardSelection(event) {
    const projectCard = event.target.closest(".projectCard");

    if (!projectCard) {
        return;
    }

    selectProject(projectCard.id);
}

function handleProjectCardKeydown(event) {
    if (event.key !== "Enter" && event.key !== " ") {
        return;
    }

    const projectCard = event.target.closest(".projectCard");

    if (!projectCard) {
        return;
    }

    event.preventDefault();
    selectProject(projectCard.id);
}

function renderProjectError() {
    elements.projectList.replaceChildren();
    elements.spotlightTitles.replaceChildren();

    const errorCard = createLoadingCard("Projects unavailable");
    const heading = document.createElement("h3");
    const description = document.createElement("p");

    heading.textContent = "Projects are unavailable right now.";
    description.textContent = "Please refresh the page and try again in a moment.";

    elements.projectList.append(errorCard);
    elements.spotlightTitles.append(heading, description);
    elements.projectSpotlight.style.backgroundImage = `url("${fallbackProject.spotlight_image}")`;
}

function updateCharacterCount() {
    const currentLength = elements.message.value.length;
    const remainingCharacters = maxMessageLength - currentLength;
    const isOverLimit = remainingCharacters < 0;

    elements.charactersLeft.textContent = `Characters left: ${remainingCharacters}`;
    elements.charactersLeft.classList.toggle("error", isOverLimit);
    elements.charactersLeft.style.color = isOverLimit ? "var(--error)" : "";
}

function getEmailValidationErrors(emailValue) {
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

function getMessageValidationErrors(messageValue) {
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

function displayValidationMessages(emailErrors, messageErrors) {
    elements.emailError.textContent = emailErrors.join(" ");
    elements.messageError.textContent = messageErrors.join(" ");
}

function validateFieldState() {
    const emailValue = elements.email.value.trim();
    const messageValue = elements.message.value;
    const emailErrors = getEmailValidationErrors(emailValue);
    const messageErrors = getMessageValidationErrors(messageValue);

    displayValidationMessages(emailErrors, messageErrors);

    return emailErrors.length === 0 && messageErrors.length === 0;
}

function handleFormSubmit(event) {
    event.preventDefault();

    if (!validateFieldState()) {
        return;
    }

    window.alert("Validation successful. Your message is ready to be sent.");
    elements.form.reset();
    displayValidationMessages([], []);
    updateCharacterCount();
}

function registerProjectEvents() {
    elements.projectList.addEventListener("click", handleProjectCardSelection);
    elements.projectList.addEventListener("keydown", handleProjectCardKeydown);

    [
        [elements.arrowLeft, -1],
        [elements.arrowRight, 1]
    ].forEach(([arrow, direction]) => {
        arrow.addEventListener("pointerdown", () => {
            startContinuousScroll(direction);
        });
        arrow.addEventListener("pointerup", stopContinuousScroll);
        arrow.addEventListener("pointerleave", stopContinuousScroll);
        arrow.addEventListener("pointercancel", stopContinuousScroll);
    });

    window.addEventListener("pointerup", stopContinuousScroll);
}

function registerFormEvents() {
    elements.charactersLeft.setAttribute("aria-live", "polite");
    elements.emailError.setAttribute("aria-live", "polite");
    elements.messageError.setAttribute("aria-live", "polite");
    elements.form.addEventListener("submit", handleFormSubmit);
    elements.email.addEventListener("input", validateFieldState);
    elements.message.addEventListener("input", () => {
        updateCharacterCount();
        validateFieldState();
    });
}

async function initializePortfolio() {
    updatePageTitles();
    renderLoadingState();
    registerProjectEvents();
    registerFormEvents();
    updateCharacterCount();

    try {
        const [aboutData, projectData] = await Promise.all([
            fetchJson("./data/aboutMeData.json"),
            fetchJson("./data/projectsData.json")
        ]);

        state.projects = [...projectData, ...customProjects].map(getSafeProject);

        renderAboutMe(aboutData);
        renderProjects(state.projects);
    } catch (error) {
        console.error(error);

        renderAboutMe({});
        renderProjectError();
    }
}

initializePortfolio();
