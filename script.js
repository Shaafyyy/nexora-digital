// ==========================================
// NEXORA DIGITAL
// SUPABASE AUTH + CEO ACCESS + DASHBOARD
// ==========================================

const WHATSAPP_NUMBER = "923098304711";

const SUPABASE_URL = "https://umbutajpqzenaplwydgi.supabase.co";
const SUPABASE_PUBLISHABLE_KEY =
    "sb_publishable_DM3bDnVV4SI4mEY_zJynZQ_jQ4Kr6ic";

const PROFILE_KEY = "nexora_profile_v2";

let supabaseClient = null;
let currentAuthUser = null;
let currentUserIsCEO = false;
let authSubscription = null;
let toastTimer;
let authCheckId = 0;


// ==========================================
// AUTH SCREEN
// ==========================================

function createAuthScreen() {
    if (document.getElementById("nexora-auth-gate")) return;

    const style = document.createElement("style");

    style.textContent = `
        #nexora-auth-gate {
            position:fixed;
            inset:0;
            z-index:99999;
            display:flex;
            align-items:center;
            justify-content:center;
            padding:20px;
            background:#09090f;
            font-family:'DM Sans',sans-serif;
            overflow-y:auto;
        }

        .nexora-auth-card {
            width:100%;
            max-width:420px;
            padding:38px 32px;
            background:#15151f;
            border:1px solid rgba(255,255,255,.1);
            border-radius:22px;
            color:white;
            box-shadow:0 25px 80px rgba(0,0,0,.45);
        }

        .nexora-auth-logo {
            font-size:28px;
            font-weight:800;
            letter-spacing:2px;
            margin-bottom:5px;
            background:linear-gradient(90deg,#fff,#b8a4ff);
            -webkit-background-clip:text;
            background-clip:text;
            color:transparent;
        }

        .nexora-auth-subtitle {
            color:#9999aa;
            font-size:13px;
            margin-bottom:30px;
        }

        .nexora-auth-card h2 {
            font-size:25px;
            margin-bottom:8px;
        }

        .nexora-auth-description {
            font-size:13px;
            color:#9999aa;
            margin-bottom:25px;
        }

        .nexora-auth-card label {
            display:block;
            font-size:13px;
            margin-bottom:8px;
            color:#ddd;
        }

        .nexora-auth-card input {
            display:block;
            width:100%;
            box-sizing:border-box;
            padding:14px;
            margin-bottom:19px;
            border-radius:10px;
            border:1px solid #343444;
            background:#20202c;
            color:white;
            outline:none;
            font-size:14px;
        }

        .nexora-auth-card input:focus {
            border-color:#9a7aff;
        }

        .nexora-auth-button,
        .nexora-google-button {
            width:100%;
            padding:15px;
            border-radius:10px;
            cursor:pointer;
            font-size:14px;
            font-weight:700;
        }

        .nexora-auth-button {
            border:none;
            background:linear-gradient(100deg,#7655ec,#a17aff);
            color:white;
        }

        .nexora-auth-button:disabled,
        .nexora-google-button:disabled {
            opacity:.5;
            cursor:not-allowed;
        }

        .nexora-google-button {
            margin-top:12px;
            border:1px solid #343444;
            background:#20202c;
            color:white;
        }

        .nexora-auth-status {
            min-height:20px;
            margin-top:18px;
            font-size:12px;
            color:#b8a4ff;
            text-align:center;
            overflow-wrap:anywhere;
        }

        .nexora-auth-footer {
            margin-top:24px;
            text-align:center;
            font-size:11px;
            color:#77778a;
        }

        #nexora-auth-controls {
            display:flex;
            align-items:center;
            gap:10px;
            margin-left:15px;
        }

        .nexora-role-badge {
            padding:6px 11px;
            background:rgba(142,110,255,.14);
            color:#bba9ff;
            border:1px solid rgba(142,110,255,.3);
            border-radius:20px;
            font-size:10px;
            font-weight:800;
            letter-spacing:1px;
        }

        .nexora-logout-button {
            border:1px solid rgba(255,255,255,.15);
            background:transparent;
            color:inherit;
            padding:9px 12px;
            border-radius:9px;
            cursor:pointer;
            font-size:12px;
        }

        .ceo-info-card {
            padding:25px;
            border-radius:15px;
            background:linear-gradient(120deg,#19172a,#202035);
            border:1px solid rgba(165,140,255,.2);
            margin-bottom:25px;
        }

        .ceo-info-card p {
            color:#a9a5b9;
            font-size:13px;
        }

        .ceo-account-list {
            display:grid;
            gap:12px;
            margin-top:20px;
        }

        .ceo-account-item {
            padding:15px;
            border:1px solid rgba(255,255,255,.1);
            border-radius:10px;
            display:flex;
            justify-content:space-between;
            gap:15px;
            flex-wrap:wrap;
            background:rgba(255,255,255,.025);
        }

        .ceo-account-item span {
            font-size:13px;
            overflow-wrap:anywhere;
        }

        .ceo-account-item strong {
            color:#bba9ff;
            font-size:11px;
        }

        @media(max-width:600px) {
            .nexora-auth-card {
                padding:28px 22px;
            }

            #nexora-auth-controls {
                margin-left:5px;
            }

            .nexora-role-badge {
                display:none;
            }
        }
    `;

    document.head.appendChild(style);

    const gate = document.createElement("div");
    gate.id = "nexora-auth-gate";

    gate.innerHTML = `
        <div class="nexora-auth-card">
            <div class="nexora-auth-logo">NEXORA</div>
            <div class="nexora-auth-subtitle">DIGITAL WORKSPACE</div>

            <h2>Welcome Back</h2>

            <p class="nexora-auth-description">
                Sign in to access your NEXORA DIGITAL account.
            </p>

            <form id="nexoraLoginForm">
                <label for="nexoraEmail">Email Address</label>
                <input id="nexoraEmail" type="email"
                    placeholder="Enter your email"
                    autocomplete="username" required>

                <label for="nexoraPassword">Password</label>
                <input id="nexoraPassword" type="password"
                    placeholder="Enter your password"
                    autocomplete="current-password" required>

                <button type="submit"
                    class="nexora-auth-button"
                    id="nexoraLoginButton" disabled>
                    Connecting...
                </button>
            </form>

            <button type="button"
                class="nexora-google-button"
                id="nexoraGoogleLogin" disabled>
                Continue with Google
            </button>

            <div class="nexora-auth-status" id="nexoraAuthStatus">
                Connecting to secure login...
            </div>

            <div class="nexora-auth-footer">
                © 2026 NEXORA DIGITAL
            </div>
        </div>
    `;

    document.body.appendChild(gate);

    document.getElementById("nexoraLoginForm")
        .addEventListener("submit", loginWithEmail);

    document.getElementById("nexoraGoogleLogin")
        .addEventListener("click", loginWithGoogle);
}

function setAuthStatus(message) {
    const status = document.getElementById("nexoraAuthStatus");
    if (status) status.textContent = message;
}

function showAuthScreen(show) {
    const gate = document.getElementById("nexora-auth-gate");
    if (gate) gate.style.display = show ? "flex" : "none";
}


// ==========================================
// SUPABASE INITIALIZATION
// ==========================================

async function initializeSupabase() {
    createAuthScreen();

    try {
        const { createClient } = await import(
            "https://cdn.jsdelivr.net/npm/@supabase/supabase-js@2/+esm"
        );

        supabaseClient = createClient(
            SUPABASE_URL,
            SUPABASE_PUBLISHABLE_KEY,
            {
                auth: {
                    persistSession: true,
                    autoRefreshToken: true,
                    detectSessionInUrl: true
                }
            }
        );

        window.nexoraSupabase = supabaseClient;

        const loginButton = document.getElementById("nexoraLoginButton");
        const googleButton = document.getElementById("nexoraGoogleLogin");

        if (loginButton) {
            loginButton.disabled = false;
            loginButton.textContent = "Sign In";
        }

        if (googleButton) googleButton.disabled = false;

        setAuthStatus("Secure connection established. Please sign in.");

        const {
            data: { session },
            error
        } = await supabaseClient.auth.getSession();

        if (error) throw error;

        window.nexoraSession = session;

        const { data } = supabaseClient.auth.onAuthStateChange(
            (event, newSession) => {
                window.nexoraSession = newSession;

                setTimeout(() => {
                    handleAuthSession(newSession);
                }, 0);
            }
        );

        authSubscription = data.subscription;

        await handleAuthSession(session);

    } catch (error) {
        console.error("Supabase initialization error:", error);
        setAuthStatus("Connection error: " + error.message);
        showNotification("Supabase connection failed: " + error.message);
    }
}


// ==========================================
// EMAIL LOGIN
// ==========================================

async function loginWithEmail(event) {
    event.preventDefault();

    if (!supabaseClient) {
        setAuthStatus("Supabase is still connecting.");
        return;
    }

    const email = document.getElementById("nexoraEmail").value.trim();
    const password = document.getElementById("nexoraPassword").value;
    const button = document.getElementById("nexoraLoginButton");

    button.disabled = true;
    button.textContent = "Signing In...";

    setAuthStatus("Checking your account...");

    try {
        const { data, error } =
            await supabaseClient.auth.signInWithPassword({
                email,
                password
            });

        if (error) throw error;

        if (!data.session) {
            throw new Error("Login session was not created.");
        }

        await handleAuthSession(data.session);

    } catch (error) {
        console.error("Login error:", error);
        setAuthStatus(error.message);

    } finally {
        button.disabled = false;
        button.textContent = "Sign In";
    }
}


// ==========================================
// GOOGLE LOGIN
// ==========================================

async function loginWithGoogle() {
    if (!supabaseClient) {
        showNotification("Supabase is still connecting.");
        return;
    }

    try {
        const { error } = await supabaseClient.auth.signInWithOAuth({
            provider: "google",
            options: {
                redirectTo:
                    window.location.origin + window.location.pathname
            }
        });

        if (error) throw error;

    } catch (error) {
        console.error("Google login error:", error);
        setAuthStatus(error.message);
    }
}

async function signInWithGoogle() {
    return loginWithGoogle();
}


// ==========================================
// AUTH SESSION + CEO VERIFICATION
// ==========================================

async function handleAuthSession(session) {
    const thisCheck = ++authCheckId;

    if (!session || !session.user) {
        currentAuthUser = null;
        currentUserIsCEO = false;
        window.nexoraSession = null;

        showAuthScreen(true);
        removeCeoAccess();
        updateAccountLabels(null);

        return;
    }

    currentAuthUser = session.user;
    currentUserIsCEO = false;
    window.nexoraSession = session;

    showAuthScreen(false);

    loadProfile();
    updateAccountLabels(session.user);
    ensureLogoutButton();

    try {
        // First check: Supabase CEO function.
        const { data, error } =
            await supabaseClient.rpc("is_ceo");

        if (error) throw error;

        if (thisCheck !== authCheckId) return;

        currentUserIsCEO = data === true;

        // Fallback: check the signed-in user's own profile row.
        if (!currentUserIsCEO) {
            const { data: profile, error: profileError } =
                await supabaseClient
                    .from("profiles")
                    .select("role")
                    .eq("user_id", session.user.id)
                    .maybeSingle();

            if (!profileError && profile) {
                currentUserIsCEO =
                    String(profile.role).toLowerCase() === "ceo";
            }
        }

        if (thisCheck !== authCheckId) return;

        updateAccountLabels(session.user);

        if (currentUserIsCEO) {
            enableCeoAccess();

            showNotification("CEO access verified successfully.");

            await loadCeoDirectory();

        } else {
            removeCeoAccess();

            showNotification(
                "Signed in successfully. This account does not have CEO access."
            );
        }

        console.log("NEXORA USER:", session.user.email);
        console.log("CEO ACCESS:", currentUserIsCEO);

    } catch (error) {
        if (thisCheck !== authCheckId) return;

        console.error("CEO verification error:", error);

        currentUserIsCEO = false;

        updateAccountLabels(session.user);
        removeCeoAccess();

        showNotification(
            "CEO verification error: " + error.message
        );
    }
}


// ==========================================
// ACCOUNT LABELS
// ==========================================

function updateAccountLabels(user) {
    const topName = document.getElementById("topUserName");
    const sideName = document.getElementById("sideName");

    const topProfile = document.querySelector(".top-profile");

    const profileBadge = document.getElementById("profileRoleBadge");
    const roleBadge = document.getElementById("nexoraRoleBadge");

    if (!user) {
        if (topName) topName.textContent = "Guest";
        if (sideName) sideName.textContent = "Guest";
    } else {
        const metadata = user.user_metadata || {};

        const name =
            metadata.full_name ||
            metadata.name ||
            user.email.split("@")[0];

        if (topName) topName.textContent = name;
        if (sideName) sideName.textContent = name;
    }

    const roleText = currentUserIsCEO
        ? "NEXORA CEO"
        : "NEXORA Member";

    if (profileBadge) {
        profileBadge.innerHTML = `
            <i data-lucide="badge-check"></i>
            ${roleText}
        `;
    }

    if (roleBadge) {
        roleBadge.textContent = currentUserIsCEO ? "CEO" : "MEMBER";
    }

    if (topProfile) {
        const small = topProfile.querySelector("small");

        if (small) {
            small.textContent = currentUserIsCEO
                ? "CEO Account"
                : "Personal Account";
        }
    }

    const sideInfo = document.querySelector(".sidebar-user-info small");

    if (sideInfo) {
        sideInfo.textContent = currentUserIsCEO
            ? "CEO Account"
            : "Member Account";
    }

    refreshIcons();
}


// ==========================================
// LOGOUT
// ==========================================

function ensureLogoutButton() {
    const topbar = document.querySelector(".topbar-right");

    if (!topbar) return;

    if (document.getElementById("nexora-auth-controls")) return;

    const controls = document.createElement("div");
    controls.id = "nexora-auth-controls";

    controls.innerHTML = `
        <span class="nexora-role-badge" id="nexoraRoleBadge">
            MEMBER
        </span>

        <button class="nexora-logout-button"
            onclick="logoutUser()">
            Logout
        </button>
    `;

    topbar.appendChild(controls);
}

async function logoutUser() {
    if (!supabaseClient) return;

    const { error } = await supabaseClient.auth.signOut();

    if (error) {
        console.error(error);
        showNotification("Logout failed.");
        return;
    }

    authCheckId++;

    currentAuthUser = null;
    currentUserIsCEO = false;
    window.nexoraSession = null;

    updateAccountLabels(null);
    removeCeoAccess();
    showAuthScreen(true);

    showNotification("Logged out successfully.");
}


// ==========================================
// CEO ACCESS
// ==========================================

function enableCeoAccess() {
    if (!currentUserIsCEO) return;

    ensureCeoConsole();
    ensureLogoutButton();

    updateAccountLabels(currentAuthUser);

    addCeoNavigation();
}

function removeCeoAccess() {
    const button = document.getElementById("ceoNavigationButton");

    if (button) button.remove();

    const page = document.getElementById("page-ceo");

    if (page) page.remove();

    const badge = document.getElementById("nexoraRoleBadge");

    if (badge) badge.textContent = "MEMBER";

    if (document.querySelector(".page.active")?.id === "page-ceo") {
        showPage("dashboard");
    }
}


// ==========================================
// CEO NAVIGATION
// ==========================================

function addCeoNavigation() {
    if (!currentUserIsCEO) return;

    // Remove an old button if one exists.
    document.getElementById("ceoNavigationButton")?.remove();

    // Find all sidebar navigation containers.
    const navigationMenus = document.querySelectorAll(
        "#sidebar .navigation, .sidebar .navigation"
    );

    if (!navigationMenus.length) {
        console.error("NEXORA: Sidebar navigation was not found.");
        showNotification("CEO verified, but sidebar navigation was not found.");
        return;
    }

    // Add CEO button to the first sidebar navigation menu.
    const navigation = navigationMenus[0];

    const button = document.createElement("button");

    button.className = "nav-item";
    button.id = "ceoNavigationButton";
    button.dataset.page = "ceo";

    button.innerHTML = `
        <i data-lucide="shield-check"></i>
        <span>CEO Console</span>
    `;

    button.addEventListener("click", function(event) {
        event.preventDefault();

        if (!currentUserIsCEO) {
            showNotification("CEO access denied.");
            return;
        }

        showPage("ceo");
    });

    navigation.appendChild(button);

    refreshIcons();

    console.log("NEXORA: CEO navigation added.");
}


// ==========================================
// CEO CONSOLE PAGE
// ==========================================

function ensureCeoConsole() {
    if (!currentUserIsCEO) return;

    if (document.getElementById("page-ceo")) return;

    const content = document.querySelector(".content");

    if (!content) {
        console.error("NEXORA: Main content container not found.");
        return;
    }

    const section = document.createElement("section");

    section.className = "page";
    section.id = "page-ceo";

    section.innerHTML = `
        <div class="page-intro">
            <div>
                <div class="eyebrow">NEXORA DIGITAL MANAGEMENT</div>
                <h1>CEO Console</h1>
                <p>Manage and monitor your CEO account.</p>
            </div>
        </div>

        <div class="ceo-info-card">
            <h3>
                <i data-lucide="shield-check"></i>
                CEO Access Verified
            </h3>

            <p>Your account has been verified through Supabase.</p>

            <p style="margin-top:15px;">
                Logged in as:
                <strong id="ceoCurrentEmail"></strong>
            </p>
        </div>

        <div class="panel">
            <div class="panel-heading">
                <div>
                    <h2>CEO Accounts</h2>
                    <p>Registered CEO accounts in NEXORA DIGITAL.</p>
                </div>
            </div>

            <div class="ceo-account-list" id="ceoTeamList">
                <p>Loading CEO accounts...</p>
            </div>
        </div>

        <div class="panel" style="margin-top:20px;padding:20px;">
            <h3>Security Status</h3>

            <p style="margin-top:12px;">
                Supabase Authentication:
                <strong style="color:#45c98b;">Connected</strong>
            </p>

            <p style="margin-top:8px;">
                CEO Verification:
                <strong style="color:#45c98b;">Active</strong>
            </p>

            <p style="margin-top:8px;">
                Database:
                <strong style="color:#45c98b;">Connected</strong>
            </p>
        </div>
    `;

    const footer = content.querySelector(".footer");

    if (footer) {
        content.insertBefore(section, footer);
    } else {
        content.appendChild(section);
    }

    refreshIcons();
}


// ==========================================
// CEO DIRECTORY
// ==========================================

async function loadCeoDirectory() {
    if (!supabaseClient || !currentUserIsCEO) return;

    const list = document.getElementById("ceoTeamList");
    const emailDisplay = document.getElementById("ceoCurrentEmail");

    if (!list) return;

    if (emailDisplay) {
        emailDisplay.textContent = currentAuthUser?.email || "";
    }

    list.innerHTML = "<p>Loading accounts...</p>";

    try {
        const { data, error } = await supabaseClient
            .from("profiles")
            .select("email, role")
            .ilike("role", "ceo")
            .order("email");

        if (error) throw error;

        if (!data || data.length === 0) {
            list.innerHTML = "<p>No CEO accounts found.</p>";
            return;
        }

        list.innerHTML = data.map(account => `
            <div class="ceo-account-item">
                <span>${escapeHTML(account.email || "Unknown")}</span>
                <strong>${escapeHTML(account.role || "CEO")}</strong>
            </div>
        `).join("");

    } catch (error) {
        console.error("CEO directory error:", error);

        list.innerHTML = `
            <p>Unable to load CEO accounts: ${escapeHTML(error.message)}</p>
        `;
    }
}

function escapeHTML(value) {
    return String(value).replace(/[&<>"']/g, character => ({
        "&": "&amp;",
        "<": "&lt;",
        ">": "&gt;",
        '"': "&quot;",
        "'": "&#039;"
    })[character]);
}


// ==========================================
// PAGE NAMES
// ==========================================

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
    ceo: "CEO Console",

    "voice-job": "Urdu Voice-to-Job",
    "skill-passport": "Verified Skill Passport",
    marketplace: "Service Marketplace",
    "create-service": "Create a Service",
    "find-projects": "Find Projects",
    "post-project": "Post a Project",
    "recurring-clients": "Recurring Clients",
    "ai-manager": "AI Project Manager"
};


// ==========================================
// PAGE NAVIGATION
// ==========================================

function showPage(pageName) {
    if (pageName === "ceo" && !currentUserIsCEO) {
        showNotification("CEO access denied.");
        return;
    }

    const target = document.getElementById("page-" + pageName);

    if (!target) {
        console.error("NEXORA: Page not found:", pageName);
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

    if (pageName === "ceo") {
        loadCeoDirectory();
    }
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

document.getElementById("menuToggle")
    ?.addEventListener("click", openSidebar);

document.getElementById("closeSidebar")
    ?.addEventListener("click", closeSidebar);


// ==========================================
// NAVIGATION BUTTONS
// ==========================================

document.querySelectorAll(".nav-item").forEach(button => {
    button.addEventListener("click", () => {
        const page = button.dataset.page;
        if (page) showPage(page);
    });
});


// ==========================================
// NOTIFICATIONS
// ==========================================

function showNotification(message) {
    const toast = document.getElementById("toast");
    const toastMessage = document.getElementById("toastMessage");

    if (!toast || !toastMessage) {
        console.log(message);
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

function getProfileStorageKey() {
    if (currentAuthUser?.id) {
        return PROFILE_KEY + "_" + currentAuthUser.id;
    }

    return PROFILE_KEY;
}

function getDefaultProfileName() {
    if (currentAuthUser) {
        const metadata = currentAuthUser.user_metadata || {};

        return (
            metadata.full_name ||
            metadata.name ||
            currentAuthUser.email.split("@")[0]
        );
    }

    return "Shaaf Ahmad";
}

function getProfile() {
    try {
        const saved = localStorage.getItem(getProfileStorageKey());

        if (saved) return JSON.parse(saved);

    } catch (error) {
        console.error("Profile loading error:", error);
    }

    return {
        name: getDefaultProfileName(),
        username: "@username",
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
            getProfileStorageKey(),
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

    ["topUserName", "sideName", "profileName"].forEach(id => {
        const element = document.getElementById(id);
        if (element) element.textContent = name;
    });

    const welcomeName = document.getElementById("welcomeName");

    if (welcomeName) {
        welcomeName.textContent = name.split(" ")[0];
    }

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


// ==========================================
// PROFILE PHOTO UPLOAD
// ==========================================

document.getElementById("photoInput")
    ?.addEventListener("change", function(event) {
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
                    getProfileStorageKey(),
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


// ==========================================
// FREE TRIAL
// ==========================================

function startTrial() {
    const trialKey = currentAuthUser
        ? "nexora_trial_" + currentAuthUser.id
        : "nexora_trial_started";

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

document.getElementById("paymentModal")
    ?.addEventListener("click", function(event) {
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

    localStorage.removeItem(getProfileStorageKey());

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
            if (match === "ceo" && !currentUserIsCEO) {
                showNotification("CEO access denied.");
                return;
            }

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
    if (
        (event.ctrlKey || event.metaKey) &&
        event.key.toLowerCase() === "k"
    ) {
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
// INITIALIZATION
// ==========================================

document.addEventListener("DOMContentLoaded", function() {
    createAuthScreen();

    loadProfile();
    setupSearch();
    refreshIcons();

    showPage("dashboard");

    initializeSupabase();
});
