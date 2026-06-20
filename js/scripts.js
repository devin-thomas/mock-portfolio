import {
    customProjects,
    fallbackProject,
    getEmailValidationErrors,
    getMessageValidationErrors,
    getSafeProject,
    getSafeText,
    maxMessageLength,
    normalizeAssetPath,
    profileName
} from "./portfolio-core.js";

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

function isDesktopViewport() {
    return window.matchMedia("(min-width: 1024px)").matches;
}

function createLoadingCard(label) {
    const card = document.createElement("div");
    const title = document.createElement("h4");
    const description = document.createElement("p");

    card.className = "projectCard inactive";
    card.setAttribute("aria-hidden", "true");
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

    spotlightHeading.id = "projectSpotlightHeading";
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
    const card = document.createElement("button");
    const title = document.createElement("h4");
    const description = document.createElement("p");

    card.className = "projectCard inactive";
    card.id = project.project_id;
    card.type = "button";
    card.value = project.project_id;
    card.setAttribute("role", "option");
    card.setAttribute("aria-label", `${project.project_name} project card`);
    card.setAttribute("aria-selected", "false");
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
        card.setAttribute("aria-selected", String(isActive));
        card.tabIndex = isActive ? 0 : -1;
    });
}

function updateSpotlight(project) {
    const heading = document.createElement("h3");
    const description = document.createElement("p");
    const link = document.createElement("a");
    const hasProjectUrl = project.url !== "";

    heading.id = "projectSpotlightHeading";
    heading.textContent = project.project_name;
    description.textContent = project.long_description;
    link.textContent = hasProjectUrl ? "Click here to see more..." : "Project details coming soon...";
    link.href = hasProjectUrl ? project.url : "#projectsContainer";
    link.setAttribute("aria-label", hasProjectUrl ? `Open ${project.project_name} details in a new tab` : `${project.project_name} details are not available yet`);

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

function focusProjectCard(projectId) {
    const card = document.getElementById(projectId);

    if (card) {
        card.focus({ preventScroll: true });
    }
}

function selectProject(projectId, options = {}) {
    const selectedProject = state.projects.find((project) => project.project_id === projectId);

    if (!selectedProject) {
        return;
    }

    state.selectedProjectId = projectId;
    updateSpotlight(selectedProject);
    updateCardSelection(projectId);

    if (options.focusCard) {
        focusProjectCard(projectId);
    }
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
    return isDesktopViewport() ? 240 : 220;
}

function scrollProjectList(direction) {
    const scrollAmount = getScrollAmount() * direction;

    if (isDesktopViewport()) {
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

function getProjectCards() {
    return Array.from(elements.projectList.querySelectorAll(".projectCard"));
}

function moveProjectSelection(direction) {
    const cards = getProjectCards();
    const selectedIndex = cards.findIndex((card) => card.id === state.selectedProjectId);
    const nextIndex = selectedIndex + direction;

    if (nextIndex < 0 || nextIndex >= cards.length) {
        return;
    }

    selectProject(cards[nextIndex].id, { focusCard: true });
}

function handleProjectCardSelection(event) {
    const projectCard = event.target.closest(".projectCard");

    if (!projectCard) {
        return;
    }

    selectProject(projectCard.id);
}

function handleProjectCardKeydown(event) {
    const projectCard = event.target.closest(".projectCard");

    if (!projectCard) {
        return;
    }

    if (event.key === "Enter" || event.key === " ") {
        event.preventDefault();
        selectProject(projectCard.id);
        return;
    }

    const previousKey = isDesktopViewport() ? "ArrowUp" : "ArrowLeft";
    const nextKey = isDesktopViewport() ? "ArrowDown" : "ArrowRight";

    if (event.key === previousKey) {
        event.preventDefault();
        moveProjectSelection(-1);
    }

    if (event.key === nextKey) {
        event.preventDefault();
        moveProjectSelection(1);
    }
}

function renderProjectError() {
    elements.projectList.replaceChildren();
    elements.spotlightTitles.replaceChildren();

    const errorCard = createLoadingCard("Projects unavailable");
    const heading = document.createElement("h3");
    const description = document.createElement("p");

    heading.id = "projectSpotlightHeading";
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
}

function displayValidationMessages(emailErrors, messageErrors) {
    elements.emailError.textContent = emailErrors.join(" ");
    elements.messageError.textContent = messageErrors.join(" ");
    elements.email.setAttribute("aria-invalid", String(emailErrors.length > 0));
    elements.message.setAttribute("aria-invalid", String(messageErrors.length > 0));
}

function validateFieldState() {
    const emailValue = elements.email.value.trim();
    const messageValue = elements.message.value;
    const emailErrors = getEmailValidationErrors(emailValue);
    const messageErrors = getMessageValidationErrors(messageValue);

    displayValidationMessages(emailErrors, messageErrors);

    return emailErrors.length === 0 && messageErrors.length === 0;
}

function focusFirstInvalidField(emailErrors, messageErrors) {
    if (emailErrors.length > 0) {
        elements.email.focus();
        return;
    }

    if (messageErrors.length > 0) {
        elements.message.focus();
    }
}

function handleFormSubmit(event) {
    event.preventDefault();

    const emailValue = elements.email.value.trim();
    const messageValue = elements.message.value;
    const emailErrors = getEmailValidationErrors(emailValue);
    const messageErrors = getMessageValidationErrors(messageValue);

    displayValidationMessages(emailErrors, messageErrors);

    if (emailErrors.length > 0 || messageErrors.length > 0) {
        focusFirstInvalidField(emailErrors, messageErrors);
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

export async function initializePortfolio() {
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
