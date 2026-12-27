// ==========================================
// NEXORA DIGITAL - DASHBOARD + SUPABASE AUTH
// Database Based CEO Verification
// ==========================================

const WHATSAPP_NUMBER = "923098304711";

const SUPABASE_URL = "https://umbutajpqzenaplwydgi.supabase.co";
const SUPABASE_KEY = "sb_publishable_DM3bDnVV4SI4mEY_zJynZQ_jQ4Kr6ic";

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
    contact: "Contact Support",
    marketplace: "Service Marketplace",
    "create-gig": "Create a Service",
    "find-projects": "Find Projects",
    "post-project": "Post a Project",
    recurring: "Recurring Clients",
    "ai-manager": "AI Project Manager",
    "voice-job": "Urdu Voice-to-Job",
    "skill-passport": "Verified Skill Passport",
    ceo: "CEO Console"
};

let supabaseClient = null;
let currentUser = null;
let currentUserIsCEO = false;
let authMode = "login";
let authBusy = false;
let toastTimer;


// ==========================================
// SUPABASE LIBRARY
// ==========================================

function loadSupabaseLibrary() {
    return new Promise((resolve, reject) => {

        if (window.supabase) {
            resolve();
            return;
        }

        const script = document.createElement("script");

        script.src = "https://cdn.jsdelivr.net/npm/@supabase/supabase-js@2";

        script.onload = resolve;
        script.onerror = () => reject(
            new Error("Supabase library load nahi hui.")
        );

        document.head.appendChild(script);
    });
}


// ==========================================
// NOTIFICATIONS
// ==========================================

function showNotification(message) {

    const toast = document.getElementById("toast");
    const toastMessage = document.getElementById("toastMessage");

    if (!toast || !toastMessage) {
        alert(message);
        return;
    }

    toastMessage.textContent = message;
    toast.classList.add("show");

    clearTimeout(toastTimer);

    toastTimer = setTimeout(() => {
        toast.classList.remove("show");
    }, 3000);
}


// ==========================================
// AUTH SCREEN
// ==========================================

function createAuthScreen() {

    if (document.getElementById("nexoraAuthGate")) return;

    const gate = document.createElement("div");

    gate.id = "nexoraAuthGate";

    gate.innerHTML = `
        <div class="nex-auth-card">

            <div class="nex-auth-brand">NEXORA DIGITAL</div>

            <h1 id="nexAuthTitle">Welcome Back</h1>

            <p id="nexAuthIntro">
                Log in to open your NEXORA workspace.
            </p>

            <form id="nexAuthForm">

                <label>Email Address</label>

                <input
                    id="nexAuthEmail"
                    type="email"
                    autocomplete="email"
                    placeholder="you@example.com"
                    required
                >

                <label>Password</label>

                <input
                    id="nexAuthPassword"
                    type="password"
                    autocomplete="current-password"
                    minlength="6"
                    placeholder="Enter password"
                    required
                >

                <button id="nexAuthSubmit" type="submit">
                    Log In
                </button>

            </form>

            <button id="nexAuthToggle" type="button">
                New to NEXORA? Create account
            </button>

            <div class="nex-auth-divider">OR</div>

            <button id="nexGoogleLogin" type="button">
                Continue with Google
            </button>

            <p id="nexAuthMessage"></p>

            <small>
                Secure authentication powered by Supabase.
            </small>

        </div>
    `;

    document.body.appendChild(gate);

    const style = document.createElement("style");

    style.textContent = `
        #nexoraAuthGate {
            position:fixed;
            inset:0;
            z-index:999999;
            display:flex;
            align-items:center;
            justify-content:center;
            padding:20px;
            background:rgba(5,8,18,.98);
            font-family:'DM Sans',sans-serif;
        }

        .nex-auth-card {
            width:min(430px,100%);
            padding:32px;
            border-radius:22px;
            background:#111827;
            color:white;
            border:1px solid #374151;
            box-shadow:0 25px 80px #0008;
            text-align:center;
        }

        .nex-auth-brand {
            color:#d6b36a;
            font-size:13px;
            font-weight:800;
            letter-spacing:4px;
        }

        .nex-auth-card h1 {
            margin:20px 0 8px;
            font-size:27px;
        }

        .nex-auth-card p {
            color:#aeb7c8;
            font-size:13px;
            line-height:1.6;
        }

        .nex-auth-card form {
            text-align:left;
            margin-top:22px;
        }

        .nex-auth-card label {
            display:block;
            font-size:12px;
            margin:13px 0 6px;
            color:#cbd5e1;
        }

        .nex-auth-card input {
            box-sizing:border-box;
            width:100%;
            padding:14px;
            background:#0b1220;
            border:1px solid #374151;
            border-radius:10px;
            color:white;
            font-size:14px;
        }

        .nex-auth-card button {
            width:100%;
            padding:14px;
            margin-top:14px;
            border:0;
            border-radius:10px;
            cursor:pointer;
            font-weight:700;
        }

        #nexAuthSubmit {
            background:linear-gradient(90deg,#7657ed,#3c82e8);
            color:white;
        }

        #nexGoogleLogin {
            background:white;
            color:#172033;
        }

        #nexAuthToggle {
            background:none;
            color:#c4b5fd;
        }

        .nex-auth-divider {
            margin:18px 0;
            color:#64748b;
            font-size:11px;
        }

        #nexAuthMessage {
            min-height:20px;
            color:#fca5a5;
        }

        .nex-auth-card small {
            color:#778197;
            font-size:10px;
        }

        #nexAuthSubmit:disabled,
        #nexGoogleLogin:disabled {
            opacity:.6;
            cursor:wait;
        }

        #nexoraAccountChip {
            position:fixed;
            right:18px;
            bottom:18px;
            z-index:9000;
            display:none;
            padding:10px 13px;
            border:1px solid #d6b36a;
            border-radius:12px;
            background:#111827;
            color:white;
            font:12px Arial;
        }

        #nexoraAccountChip button {
            margin-left:10px;
            padding:6px 9px;
            border:0;
            border-radius:7px;
            cursor:pointer;
        }

        #page-ceo .ceo-grid {
            display:grid;
            grid-template-columns:repeat(3,minmax(0,1fr));
            gap:15px;
            margin:20px 0;
        }

        #page-ceo .ceo-card {
            background:white;
            border:1px solid var(--border);
            border-radius:13px;
            padding:20px;
        }

        #page-ceo .ceo-card h3 {
            font-size:12px;
            color:var(--muted);
        }

        #page-ceo .ceo-card strong {
            display:block;
            font-size:25px;
            margin-top:10px;
        }

        #page-ceo .ceo-table {
            width:100%;
            border-collapse:collapse;
            background:white;
        }

        #page-ceo .ceo-table th,
        #page-ceo .ceo-table td {
            padding:13px;
            border-bottom:1px solid var(--border);
            text-align:left;
            font-size:11px;
        }

        #page-ceo .ceo-table th {
            color:var(--muted);
        }

        @media(max-width:700px) {
            #page-ceo .ceo-grid {
                grid-template-columns:1fr;
            }

            .nex-auth-card {
                padding:23px;
            }
        }
    `;

    document.head.appendChild(style);

    const chip = document.createElement("div");

    chip.id = "nexoraAccountChip";

    chip.innerHTML = `
        <span id="nexoraAccountText"></span>
        <button id="nexoraSignOut">Sign Out</button>
    `;

    document.body.appendChild(chip);
}


// ==========================================
// AUTH MODE
// ==========================================

function setAuthMode(mode) {

    authMode = mode;

    const title = document.getElementById("nexAuthTitle");
    const intro = document.getElementById("nexAuthIntro");
    const submit = document.getElementById("nexAuthSubmit");
    const toggle = document.getElementById("nexAuthToggle");
    const password = document.getElementById("nexAuthPassword");
    const message = document.getElementById("nexAuthMessage");

    if (!title) return;

    if (mode === "signup") {

        title.textContent = "Create Your Account";
        intro.textContent = "Create your secure NEXORA workspace.";
        submit.textContent = "Create Account";
        toggle.textContent = "Already have an account? Log in";
        password.autocomplete = "new-password";

    } else {

        title.textContent = "Welcome Back";
        intro.textContent = "Log in to open your NEXORA workspace.";
        submit.textContent = "Log In";
        toggle.textContent = "New to NEXORA? Create account";
        password.autocomplete = "current-password";

    }

    message.textContent = "";
}


// ==========================================
// AUTH BUSY STATE
// ==========================================

function setAuthBusy(value) {

    authBusy = value;

    ["nexAuthSubmit", "nexGoogleLogin", "nexAuthToggle"]
        .forEach(id => {

            const button = document.getElementById(id);

            if (button) button.disabled = value;

        });
}


// ==========================================
// AUTH FORM
// ==========================================

function setupAuthentication() {

    const form = document.getElementById("nexAuthForm");

    form.addEventListener("submit", async event => {

        event.preventDefault();

        if (authBusy) return;

        const email = document
            .getElementById("nexAuthEmail")
            .value.trim();

        const password = document
            .getElementById("nexAuthPassword")
            .value;

        const message = document.getElementById("nexAuthMessage");

        message.textContent = "";
        setAuthBusy(true);

        try {

            let result;

            if (authMode === "signup") {

                result = await supabaseClient.auth.signUp({
                    email,
                    password,
                    options: {
                        emailRedirectTo: window.location.origin +
                            window.location.pathname
                    }
                });

                if (!result.error && !result.data.session) {

                    message.style.color = "#86efac";

                    message.textContent =
                        "Account created. Confirm your email, then log in.";

                }

            } else {

                result = await supabaseClient.auth.signInWithPassword({
                    email,
                    password
                });

            }

            if (result.error) {
                throw result.error;
            }

            if (result.data.session) {
                await handleSession(result.data.session);
            }

        } catch (error) {

            message.style.color = "#fca5a5";
            message.textContent = error.message || "Authentication failed.";

        } finally {

            setAuthBusy(false);

        }

    });

    document.getElementById("nexAuthToggle").addEventListener("click", () => {

        setAuthMode(authMode === "login" ? "signup" : "login");

    });

    document.getElementById("nexGoogleLogin").addEventListener("click", async () => {

        if (authBusy) return;

        setAuthBusy(true);

        try {

            const { error } = await supabaseClient.auth.signInWithOAuth({

                provider: "google",

                options: {
                    redirectTo: window.location.origin +
                        window.location.pathname,
                    queryParams: {
                        prompt: "select_account"
                    }
                }

            });

            if (error) throw error;

        } catch (error) {

            document.getElementById("nexAuthMessage").textContent =
                error.message;

            setAuthBusy(false);

        }

    });

    document.getElementById("nexoraSignOut").addEventListener("click", async () => {

        const { error } = await supabaseClient.auth.signOut();

        if (error) {
            showNotification(error.message);
        }

    });

}


// ==========================================
// SESSION + CEO VERIFICATION
// ==========================================

async function handleSession(session) {

    if (!session?.user) {

        currentUser = null;
        currentUserIsCEO = false;

        document.getElementById("nexoraAuthGate").style.display = "flex";
        document.getElementById("nexoraAccountChip").style.display = "none";

        removeCeoAccess();

        return;

    }

    currentUser = session.user;

    const gate = document.getElementById("nexoraAuthGate");

    gate.style.display = "none";

    document.getElementById("nexoraAccountChip").style.display = "block";

    const email = (currentUser.email || "").toLowerCase();

    document.getElementById("nexoraAccountText").textContent = email;

    await verifyCeoAccess();

    updateAuthenticatedUser();

}


async function verifyCeoAccess() {

    currentUserIsCEO = false;

    try {

        const { data, error } = await supabaseClient.rpc("is_ceo");

        if (error) throw error;

        currentUserIsCEO = data === true;

        if (currentUserIsCEO) {

            enableCeoAccess();

            showNotification("CEO access verified successfully.");

            await loadCeoDirectory();

        } else {

            removeCeoAccess();

        }

    } catch (error) {

        console.error("CEO verification failed:", error);

        removeCeoAccess();

        showNotification("CEO verification failed. Check Supabase policies.");

    }

}


// ==========================================
// USER DISPLAY
// ==========================================

function updateAuthenticatedUser() {

    if (!currentUser) return;

    const email = currentUser.email || "";

    const metadata = currentUser.user_metadata || {};

    const name =
        metadata.full_name ||
        metadata.name ||
        email.split("@")[0] ||
        "NEXORA User";

    const firstName = name.trim().split(/\s+/)[0];

    const role = currentUserIsCEO ? "CEO" : "Member";

    ["sideName", "topUserName", "profileName"].forEach(id => {

        const element = document.getElementById(id);

        if (element) element.textContent = name;

    });

    const sideRole = document.getElementById("sideRole");
    const topRole = document.getElementById("topRole");
    const welcome = document.getElementById("welcomeName");

    if (sideRole) sideRole.textContent = role + " Account";
    if (topRole) topRole.textContent = role + " Account";
    if (welcome) welcome.textContent = firstName;

    const initial = firstName.charAt(0).toUpperCase();

    ["sideAvatar", "topAvatar", "profileAvatar"].forEach(id => {

        const element = document.getElementById(id);

        if (element) {
            element.textContent = initial;
        }

    });

    const profileRole = document.getElementById("profileRole");

    if (profileRole) {

        profileRole.innerHTML =
            `<i data-lucide="badge-check"></i> NEXORA ${role}`;

    }

    const username = document.getElementById("profileUsername");

    if (username) {
        username.textContent = "@" + email.split("@")[0];
    }

    const editName = document.getElementById("editName");

    if (editName && !editName.value) {
        editName.value = name;
    }

    document.documentElement.dataset.nexoraRole =
        currentUserIsCEO ? "ceo" : "member";

    refreshIcons();

}


// ==========================================
// CEO CONSOLE
// ==========================================

function enableCeoAccess() {

    if (!currentUserIsCEO) return;

    let nav = document.getElementById("ceoNavButton");

    if (!nav) {

        const navigation = document.querySelector(".navigation");

        if (!navigation) return;

        nav = document.createElement("button");

        nav.id = "ceoNavButton";
        nav.className = "nav-item";
        nav.dataset.page = "ceo";

        nav.innerHTML = `
            <i data-lucide="shield-check"></i>
            <span>CEO Console</span>
        `;

        navigation.appendChild(nav);

        nav.addEventListener("click", () => showPage("ceo"));

    }

    if (!document.getElementById("page-ceo")) {

        const content = document.querySelector(".content");

        const page = document.createElement("section");

        page.id = "page-ceo";
        page.className = "page";

        page.innerHTML = `
            <div class="page-intro">
                <div>
                    <div class="eyebrow">NEXORA DIGITAL MANAGEMENT</div>
                    <h1>CEO Console</h1>
                    <p>Secure CEO management workspace.</p>
                </div>
                <span class="market-tag">CEO VERIFIED</span>
            </div>

            <div class="ceo-grid">

                <div class="ceo-card">
                    <h3>CEO STATUS</h3>
                    <strong>Verified</strong>
                </div>

                <div class="ceo-card">
                    <h3>CEO ACCOUNTS</h3>
                    <strong id="ceoAccountCount">...</strong>
                </div>

                <div class="ceo-card">
                    <h3>YOUR ROLE</h3>
                    <strong>CEO</strong>
                </div>

            </div>

            <div class="panel" style="padding:20px;overflow:auto">

                <h2 style="margin-bottom:15px">CEO Directory</h2>

                <div id="ceoDirectory">
                    Loading CEO accounts...
                </div>

            </div>
        `;

        content.appendChild(page);

    }

    refreshIcons();

}


function removeCeoAccess() {

    document.getElementById("ceoNavButton")?.remove();
    document.getElementById("page-ceo")?.remove();

    if (document.getElementById("page-dashboard")) {
        showPage("dashboard");
    }

}


async function loadCeoDirectory() {

    if (!currentUserIsCEO) return;

    const box = document.getElementById("ceoDirectory");

    if (!box) return;

    box.textContent = "Loading CEO accounts...";

    try {

        const { data, error } = await supabaseClient
            .from("profiles")
            .select("email, role")
            .eq("role", "ceo")
            .order("email");

        if (error) throw error;

        const accounts = data || [];

        const count = document.getElementById("ceoAccountCount");

        if (count) count.textContent = accounts.length;

        if (!accounts.length) {

            box.textContent = "No CEO accounts found.";

            return;

        }

        box.innerHTML = `
            <table class="ceo-table">

                <thead>
                    <tr>
                        <th>EMAIL</th>
                        <th>ROLE</th>
                        <th>STATUS</th>
                    </tr>
                </thead>

                <tbody>

                    ${accounts.map(account => `

                        <tr>
                            <td>${escapeHTML(account.email)}</td>
                            <td>${escapeHTML(account.role)}</td>
                            <td><span class="market-tag">CEO VERIFIED</span></td>
                        </tr>

                    `).join("")}

                </tbody>

            </table>
        `;

    } catch (error) {

        console.error(error);

        box.textContent =
            "CEO directory load nahi hui. Profiles SELECT policy check karein.";

    }

}


function escapeHTML(value) {

    return String(value ?? "").replace(/[&<>"']/g, character => ({
        "&": "&amp;",
        "<": "&lt;",
        ">": "&gt;",
        '"': "&quot;",
        "'": "&#39;"
    })[character]);

}


// ==========================================
// PAGE NAVIGATION
// ==========================================

function showPage(pageName) {

    const target = document.getElementById("page-" + pageName);

    if (!target) return;

    if (pageName === "ceo" && !currentUserIsCEO) {
        showNotification("CEO access required.");
        return;
    }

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


// ==========================================
// SIDEBAR
// ==========================================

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

        if (page) showPage(page);

    });

});


// ==========================================
// WHATSAPP
// ==========================================

function contactWhatsApp() {

    const message = encodeURIComponent(
        "Hello NEXORA DIGITAL! I want to know more about your digital services."
    );

    window.open(
        `https://wa.me/${WHATSAPP_NUMBER}?text=${message}`,
        "_blank"
    );

}


// ==========================================
// PROFILE STORAGE
// ==========================================

const PROFILE_KEY = "nexora_profile_v2";

function getProfile() {

    try {

        const saved = localStorage.getItem(PROFILE_KEY);

        if (saved) return JSON.parse(saved);

    } catch (error) {

        console.error(error);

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

        localStorage.setItem(PROFILE_KEY, JSON.stringify(profile));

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

    ["topUserName", "sideName", "profileName"].forEach(id => {

        const element = document.getElementById(id);

        if (element) element.textContent = name;

    });

    const welcome = document.getElementById("welcomeName");

    if (welcome) welcome.textContent = name.split(" ")[0];

    const username = document.getElementById("profileUsername");

    if (username) username.textContent = profile.username || "@username";

    const bio = document.getElementById("profileBio");

    if (bio) bio.textContent = profile.bio || "No bio added yet.";

    const skills = document.getElementById("profileSkills");

    if (skills) skills.textContent = profile.skills || "No skills added yet.";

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


// PHOTO UPLOAD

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

            localStorage.setItem(PROFILE_KEY, JSON.stringify(profile));

            updateProfileDisplay(profile);

            showNotification("Profile picture updated!");

        } catch (error) {

            showNotification("Image is too large to save.");

        }

    };

    reader.readAsDataURL(file);

});


// ==========================================
// FREE TRIAL
// ==========================================

function startTrial() {

    const trialKey = "nexora_trial_started";

    if (localStorage.getItem(trialKey)) {

        showNotification("Your trial has already been started.");

        return;

    }

    localStorage.setItem(trialKey, new Date().toISOString());

    showNotification("7-day trial demo started!");

}


// ==========================================
// PAYMENT MODAL
// ==========================================

function showPaymentInfo(plan, price, localPrice) {

    const modal = document.getElementById("paymentModal");

    if (!modal) return;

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

    if (event.target === this) closePaymentModal();

});


// ==========================================
// RESET PROFILE
// ==========================================

function resetProfile() {

    const confirmed = confirm(
        "Are you sure you want to reset your locally saved profile information?"
    );

    if (!confirmed) return;

    localStorage.removeItem(PROFILE_KEY);

    loadProfile();

    showNotification("Local profile reset successfully.");

}


// ==========================================
// SEARCH
// ==========================================

function setupSearch() {

    const searchInput = document.getElementById("globalSearch");

    if (!searchInput) return;

    searchInput.addEventListener("keydown", function(event) {

        if (event.key !== "Enter") return;

        const query = searchInput.value.toLowerCase().trim();

        if (!query) return;

        const match = Object.keys(pageNames).find(page =>
            pageNames[page].toLowerCase().includes(query)
        );

        if (match) {

            showPage(match);

            searchInput.value = "";

        } else {

            showNotification("No matching section found.");

        }

    });

}


// ==========================================
// KEYBOARD SHORTCUTS
// ==========================================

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


// ==========================================
// ICONS
// ==========================================

function refreshIcons() {

    if (window.lucide) {
        lucide.createIcons();
    }

}


// ==========================================
// STARTUP
// ==========================================

async function initializeSupabase() {

    createAuthScreen();

    setAuthMode("login");

    setupAuthentication();

    try {

        await loadSupabaseLibrary();

        supabaseClient = window.supabase.createClient(
            SUPABASE_URL,
            SUPABASE_KEY
        );

        supabaseClient.auth.onAuthStateChange((_event, session) => {

            setTimeout(() => {
                handleSession(session);
            }, 0);

        });

        const { data, error } = await supabaseClient.auth.getSession();

        if (error) throw error;

        await handleSession(data.session);

    } catch (error) {

        console.error("NEXORA initialization error:", error);

        document.getElementById("nexAuthMessage").textContent =
            error.message || "Unable to connect to Supabase.";

    }

}


document.addEventListener("DOMContentLoaded", function() {

    loadProfile();

    setupSearch();

    refreshIcons();

    showPage("dashboard");

    initializeSupabase();

});
