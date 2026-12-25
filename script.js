// ==========================================
// NEXORA DIGITAL - DASHBOARD
// Google Login temporarily disabled
// ==========================================

const WHATSAPP_NUMBER = "923098304711";

const pageNames = {
    dashboard: "Dashboard",
    profile: "My Profile",
    services: "My Services",
    web: "Web Development",
    learning: "Learning Center",
    orders: "My Orders",
    earnings: "Earnings & Finance",
    membership: "Membership",
    settings: "Settings",
    contact: "Contact Support"
};


// PAGE NAVIGATION

function showPage(pageName) {

    const target = document.getElementById("page-" + pageName);

    if (!target) return;

    document.querySelectorAll(".page").forEach(page => {
        page.classList.remove("active");
    });

    target.classList.add("active");

    document.querySelectorAll(".nav-item").forEach(button => {
        button.classList.remove("active");
    });

    const activeButton = document.querySelector(
        `.nav-item[data-page="${pageName}"]`
    );

    if (activeButton) {
        activeButton.classList.add("active");
    }

    const title = document.getElementById("pageTitle");

    if (title) {
        title.textContent = pageNames[pageName] || "Dashboard";
    }

    window.scrollTo({
        top: 0,
        behavior: "smooth"
    });

    closeSidebar();

    refreshIcons();
}


// SIDEBAR

const sidebar = document.getElementById("sidebar");

function openSidebar() {
    sidebar?.classList.add("open");
}

function closeSidebar() {
    sidebar?.classList.remove("open");
}

document.getElementById("menuToggle")?.addEventListener("click", openSidebar);

document.getElementById("closeSidebar")?.addEventListener("click", closeSidebar);


// NAV BUTTONS

document.querySelectorAll(".nav-item").forEach(button => {

    button.addEventListener("click", () => {

        const page = button.dataset.page;

        if (page) {
            showPage(page);
        }

    });

});


// NOTIFICATIONS

let toastTimer;

function showNotification(message) {

    const toast = document.getElementById("toast");
    const toastMessage = document.getElementById("toastMessage");

    if (!toast || !toastMessage) return;

    toastMessage.textContent = message;

    toast.classList.add("show");

    clearTimeout(toastTimer);

    toastTimer = setTimeout(() => {
        toast.classList.remove("show");
    }, 3000);
}


// WHATSAPP

function contactWhatsApp() {

    const message = encodeURIComponent(
        "Hello NEXORA DIGITAL! I want to know more about your digital services."
    );

    window.open(
        `https://wa.me/${WHATSAPP_NUMBER}?text=${message}`,
        "_blank"
    );

}


// PROFILE STORAGE

const PROFILE_KEY = "nexora_profile_v2";

function getProfile() {

    try {

        const saved = localStorage.getItem(PROFILE_KEY);

        if (saved) {
            return JSON.parse(saved);
        }

    } catch (error) {
        console.error("Profile loading error:", error);
    }

    return {
        name: "Shaaf Ahmad",
        username: "@shaafahmad",
        bio: "",
        skills: "",
        photo: ""
    };

}


function saveProfile() {

    const name = document.getElementById("editName")?.value.trim();
    const username = document.getElementById("editUsername")?.value.trim();
    const bio = document.getElementById("editBio")?.value.trim();
    const skills = document.getElementById("editSkills")?.value.trim();

    if (!name) {
        showNotification("Please enter your name.");
        return;
    }

    const oldProfile = getProfile();

    const profile = {
        name,
        username: username || "@username",
        bio,
        skills,
        photo: oldProfile.photo || ""
    };

    try {

        localStorage.setItem(
            PROFILE_KEY,
            JSON.stringify(profile)
        );

        updateProfileDisplay(profile);

        showNotification("Profile saved successfully!");

    } catch (error) {

        showNotification("Unable to save profile.");

    }

}


function loadProfile() {

    const profile = getProfile();

    const nameInput = document.getElementById("editName");
    const usernameInput = document.getElementById("editUsername");
    const bioInput = document.getElementById("editBio");
    const skillsInput = document.getElementById("editSkills");

    if (nameInput) nameInput.value = profile.name;
    if (usernameInput) usernameInput.value = profile.username;
    if (bioInput) bioInput.value = profile.bio;
    if (skillsInput) skillsInput.value = profile.skills;

    updateProfileDisplay(profile);

}


function updateProfileDisplay(profile) {

    const name = profile.name || "NEXORA Member";

    const elements = [
        "topUserName",
        "sideName",
        "profileName"
    ];

    elements.forEach(id => {

        const element = document.getElementById(id);

        if (element) {
            element.textContent = name;
        }

    });

    const welcomeName = document.getElementById("welcomeName");

    if (welcomeName) {
        welcomeName.textContent = name.split(" ")[0];
    }

    const username = document.getElementById("profileUsername");

    if (username) {
        username.textContent = profile.username || "@username";
    }

    const bio = document.getElementById("profileBio");

    if (bio) {
        bio.textContent = profile.bio || "No bio added yet.";
    }

    const skills = document.getElementById("profileSkills");

    if (skills) {
        skills.textContent = profile.skills || "No skills added yet.";
    }

    updateAvatar("topAvatar", name, profile.photo);
    updateAvatar("sideAvatar", name, profile.photo);
    updateAvatar("profileAvatar", name, profile.photo);

}


function updateAvatar(id, name, photo) {

    const element = document.getElementById(id);

    if (!element) return;

    if (photo) {

        element.style.backgroundImage = `url("${photo}")`;
        element.style.backgroundSize = "cover";
        element.style.backgroundPosition = "center";
        element.textContent = "";

    } else {

        element.style.backgroundImage = "none";
        element.textContent = name.charAt(0).toUpperCase();

    }

}


// PROFILE PHOTO UPLOAD

document.getElementById("photoInput")?.addEventListener("change", function(event) {

    const file = event.target.files[0];

    if (!file) return;

    if (!file.type.startsWith("image/")) {
        showNotification("Please select an image.");
        return;
    }

    if (file.size > 2 * 1024 * 1024) {
        showNotification("Image must be smaller than 2 MB.");
        return;
    }

    const reader = new FileReader();

    reader.onload = function(e) {

        const profile = getProfile();

        profile.photo = e.target.result;

        try {

            localStorage.setItem(
                PROFILE_KEY,
                JSON.stringify(profile)
            );

            updateProfileDisplay(profile);

            showNotification("Profile picture updated!");

        } catch (error) {

            showNotification("Image is too large to save.");

        }

    };

    reader.readAsDataURL(file);

});


// FREE TRIAL DEMO

function startTrial() {

    const trialKey = "nexora_trial_started";

    if (localStorage.getItem(trialKey)) {

        showNotification("Your trial has already been started.");

        return;

    }

    localStorage.setItem(
        trialKey,
        new Date().toISOString()
    );

    showNotification("7-day trial demo started!");

}


// PAYMENT MODAL

function showPaymentInfo(plan, price, localPrice) {

    const modal = document.getElementById("paymentModal");

    document.getElementById("modalPlanName").textContent = plan + " Plan";
    document.getElementById("modalPlanPrice").textContent = price;
    document.getElementById("modalLocalPrice").textContent = localPrice;

    modal.classList.add("show");

    refreshIcons();

}


function closePaymentModal() {

    document.getElementById("paymentModal")?.classList.remove("show");

}


document.getElementById("paymentModal")?.addEventListener("click", function(event) {

    if (event.target === this) {
        closePaymentModal();
    }

});


// RESET PROFILE

function resetProfile() {

    const confirmed = confirm(
        "Are you sure you want to reset your locally saved profile information?"
    );

    if (!confirmed) return;

    localStorage.removeItem(PROFILE_KEY);

    loadProfile();

    showNotification("Local profile reset successfully.");

}


// SEARCH

function setupSearch() {

    const searchInput = document.getElementById("globalSearch");

    if (!searchInput) return;

    searchInput.addEventListener("keydown", function(event) {

        if (event.key !== "Enter") return;

        const query = searchInput.value.toLowerCase().trim();

        if (!query) return;

        const pages = Object.keys(pageNames);

        const match = pages.find(page => {

            return pageNames[page].toLowerCase().includes(query);

        });

        if (match) {

            showPage(match);

            searchInput.value = "";

        } else {

            showNotification("No matching section found.");

        }

    });

}


// KEYBOARD SHORTCUT

document.addEventListener("keydown", function(event) {

    if ((event.ctrlKey || event.metaKey) && event.key.toLowerCase() === "k") {

        event.preventDefault();

        document.getElementById("globalSearch")?.focus();

    }

    if (event.key === "Escape") {

        closeSidebar();
        closePaymentModal();

    }

});


// ICONS

function refreshIcons() {

    if (window.lucide) {
        lucide.createIcons();
    }

}


// INITIALIZE

document.addEventListener("DOMContentLoaded", function() {

    loadProfile();

    setupSearch();

    refreshIcons();

    showPage("dashboard");

});