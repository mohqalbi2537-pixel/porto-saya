const menuToggle = document.querySelector(".menu-toggle");
const navLinks = document.querySelector("#nav-links");
const sections = Array.from(document.querySelectorAll("main > section[id]"));
const navigationLinks = Array.from(document.querySelectorAll('.nav-links a[href^="#"]'));
const modal = document.querySelector("#cv-modal");
const toast = document.querySelector('[data-testid="toast-notification"]');
let toastTimer;

function closeMenu() {
    if (!menuToggle || !navLinks) return;
    navLinks.classList.remove("is-open");
    menuToggle.setAttribute("aria-expanded", "false");
    menuToggle.setAttribute("aria-label", "Buka menu");
    document.body.classList.remove("menu-open");
}

menuToggle?.addEventListener("click", () => {
    const isOpen = menuToggle.getAttribute("aria-expanded") === "true";
    menuToggle.setAttribute("aria-expanded", String(!isOpen));
    menuToggle.setAttribute("aria-label", isOpen ? "Buka menu" : "Tutup menu");
    navLinks?.classList.toggle("is-open", !isOpen);
    document.body.classList.toggle("menu-open", !isOpen);
});

navLinks?.addEventListener("click", (event) => {
    if (event.target instanceof Element && event.target.closest("a")) closeMenu();
});

window.addEventListener("resize", () => {
    if (window.innerWidth > 850) closeMenu();
});

function setActiveLink(id) {
    navigationLinks.forEach((link) => {
        const isCurrent = link.getAttribute("href") === `#${id}`;
        if (isCurrent) link.setAttribute("aria-current", "page");
        else link.removeAttribute("aria-current");
    });
}

function showPage(id, { updateHash = false, scrollTop = true } = {}) {
    const target = document.getElementById(id);
    const activeSection = target?.closest("main > section[id]");
    if (!activeSection) return false;

    sections.forEach((section) => {
        section.hidden = section !== activeSection;
    });

    setActiveLink(activeSection.id);

    if (updateHash && window.location.hash !== `#${activeSection.id}`) {
        window.history.pushState(null, "", `#${activeSection.id}`);
    }
    if (scrollTop) window.scrollTo(0, 0);
    return true;
}

function showPageFromHash() {
    const requestedPage = decodeURIComponent(window.location.hash.slice(1) || "");
    const fallbackId = sections.some((s) => s.id === "Home")
        ? "Home"
        : sections[0]?.id || "Profil";

    if (!requestedPage || !showPage(requestedPage, { scrollTop: false })) {
        showPage(fallbackId, { scrollTop: false });
    }
}

document.addEventListener("click", (event) => {
    if (!(event.target instanceof Element)) return;
    const link = event.target.closest('a[href^="#"]');
    if (!link) return;

    const rawHref = link.getAttribute("href") || "";
    const pageId = decodeURIComponent(rawHref.slice(1));
    if (!pageId) return;

    if (showPage(pageId, { updateHash: true, scrollTop: true })) {
        event.preventDefault();
        closeMenu();
    }
});

window.addEventListener("popstate", showPageFromHash);
showPageFromHash();

// Observer hanya aktif untuk section yang sedang terlihat (tidak tersembunyi)
const sectionObserver = new IntersectionObserver((entries) => {
    const visible = entries
        .filter((entry) => !entry.target.hidden && entry.isIntersecting)
        .sort((a, b) => b.intersectionRatio - a.intersectionRatio)[0];
    if (visible) setActiveLink(visible.target.id);
}, { rootMargin: "-32% 0px -56%", threshold: [0, 0.25, 0.6] });

sections.forEach((section) => sectionObserver.observe(section));

function showToast(message) {
    if (!toast) return;
    const messageNode = toast.querySelector("span");
    if (messageNode) messageNode.textContent = message;
    toast.hidden = false;
    window.clearTimeout(toastTimer);
    toastTimer = window.setTimeout(() => { toast.hidden = true; }, 2500);
}

async function copyText(text) {
    try {
        await navigator.clipboard.writeText(text);
        showToast(text.includes("@") ? "Email disalin ke clipboard." : "Ringkasan disalin ke clipboard.");
    } catch {
        showToast("Salin manual diperlukan.");
    }
}

document.querySelectorAll("[data-copy]").forEach((button) => {
    button.addEventListener("click", () => copyText(button.getAttribute("data-copy") || ""));
});

const API_BASE =
    window.PORTFOLIO_API_BASE ||
    (window.location.hostname === "127.0.0.1" || window.location.hostname === "localhost"
        ? "http://127.0.0.1:8000"
        : "");

const contactForm = document.querySelector("#contact-form");
const contactStatus = document.querySelector('[data-testid="contact-form-status"]');
const contactSubmit = document.querySelector('[data-testid="contact-submit-button"]');

contactForm?.addEventListener("submit", async (event) => {
    event.preventDefault();
    if (!(contactForm instanceof HTMLFormElement)) return;

    const formData = new FormData(contactForm);
    const payload = {
        name: String(formData.get("name") || "").trim(),
        email: String(formData.get("email") || "").trim(),
        message: String(formData.get("message") || "").trim(),
    };

    if (!payload.name || !payload.email || !payload.message) {
        if (contactStatus) {
            contactStatus.hidden = false;
            contactStatus.classList.add("is-error");
            contactStatus.textContent = "Lengkapi nama, email, dan pesan terlebih dahulu.";
        }
        return;
    }

    if (contactStatus) {
        contactStatus.hidden = false;
        contactStatus.classList.remove("is-error");
        contactStatus.textContent = "Mengirim pesan...";
    }
    if (contactSubmit instanceof HTMLButtonElement) contactSubmit.disabled = true;

    try {
        const response = await fetch(`${API_BASE}/api/contact`, {
            method: "POST",
            headers: { "Content-Type": "application/json" },
            body: JSON.stringify(payload),
        });
        const result = await response.json().catch(() => ({}));
        if (!response.ok) throw new Error(result.detail || result.message || "Pesan belum dapat dikirim.");
        if (contactStatus) contactStatus.textContent = result.message || "Pesan berhasil dikirim.";
        contactForm.reset();
    } catch (error) {
        if (contactStatus) {
            contactStatus.classList.add("is-error");
            contactStatus.textContent = error instanceof Error ? error.message : "Pesan belum dapat dikirim.";
        }
    } finally {
        if (contactSubmit instanceof HTMLButtonElement) contactSubmit.disabled = false;
    }
});

function openCv() {
    if (!modal) return;
    modal.hidden = false;
    document.body.classList.add("modal-open");
    modal.querySelector('[data-testid="cv-close-button"]')?.focus();
}

function closeCv() {
    if (!modal) return;
    modal.hidden = true;
    document.body.classList.remove("modal-open");
}

document.querySelectorAll("[data-open-cv]").forEach((button) => button.addEventListener("click", openCv));
document.querySelectorAll("[data-close-cv]").forEach((button) => button.addEventListener("click", closeCv));
document.addEventListener("keydown", (event) => {
    if (event.key === "Escape") {
        closeMenu();
        if (modal && !modal.hidden) closeCv();
    }
});

const currentYear = document.querySelector("#current-year");
if (currentYear) currentYear.textContent = String(new Date().getFullYear());