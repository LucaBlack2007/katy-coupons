"use strict";

const STORAGE_KEY = "katy_coupons_redeemed_v1";

const coupons = [
    { id: "ss_1", title: "Shake Shack", icon: "🍔" },
    { id: "movie_1", title: "Movie night", icon: "🎬" },
    { id: "phone_1", title: "Phone free night", icon: "📵" },
    { id: "dessert_1", title: "Dessert run", icon: "🍰" },
    { id: "kitchen_1", title: "Clean the kitchen", icon: "🧼" },

    { id: "bamboo_1", title: "Bamboo Sushi", icon: "🍣" },
    { id: "movie_2", title: "Movie night", icon: "🎥" },
    { id: "dessert_2", title: "Dessert run", icon: "🍪" },
    { id: "ss_2", title: "Shake Shack", icon: "🍟" },
    { id: "phone_2", title: "Phone free night", icon: "📴" },

    { id: "kitchen_2", title: "Clean the kitchen", icon: "🧽" },
    { id: "dessert_3", title: "Dessert run", icon: "🍦" },
    { id: "movie_3", title: "Movie night", icon: "🎞️" },
    { id: "ss_3", title: "Shake Shack", icon: "🥤" },
    { id: "phone_3", title: "Phone free night", icon: "✨" },

    { id: "dessert_4", title: "Dessert run", icon: "🍩" },
    { id: "bamboo_2", title: "Bamboo Sushi", icon: "🍱" },
    { id: "kitchen_3", title: "Clean the kitchen", icon: "🧹" },
    { id: "dessert_5", title: "Dessert run", icon: "🧁" },
    { id: "ss_4", title: "Shake Shack", icon: "🍔" },

    { id: "movie_4", title: "Movie night", icon: "🎬" },
    { id: "movie_5", title: "Movie night", icon: "🍿" },
];



const elGrid = document.getElementById("grid");
const elModalOverlay = document.getElementById("modalOverlay");
const elModalTitle = document.getElementById("modalTitle");
const elModalCancel = document.getElementById("modalCancel");
const elModalConfirm = document.getElementById("modalConfirm");
const elToast = document.getElementById("toast");
const elReset = document.getElementById("resetBtn");

let redeemedMap = loadRedeemed();
let selectedCouponId = null;
let busy = false;

function loadRedeemed() {
    try {
        const raw = localStorage.getItem(STORAGE_KEY);
        if (!raw) return {};
        const parsed = JSON.parse(raw);
        if (!parsed || typeof parsed !== "object") return {};
        return parsed;
    } catch {
        return {};
    }
}

function saveRedeemed() {
    localStorage.setItem(STORAGE_KEY, JSON.stringify(redeemedMap));
}

function showToast(message) {
    elToast.textContent = message;
    elToast.classList.remove("hidden");

    window.clearTimeout(showToast._t);
    showToast._t = window.setTimeout(() => {
        elToast.classList.add("hidden");
    }, 2400);
}

function fmtDate(ms) {
    const d = new Date(ms);
    return d.toLocaleDateString(undefined, { month: "short", day: "numeric", year: "numeric" });
}

function openModal(couponId) {
    selectedCouponId = couponId;
    const c = coupons.find((x) => x.id === couponId);
    elModalTitle.textContent = c ? `Redeem "${c.title}"?` : "Redeem this coupon?";
    elModalOverlay.classList.remove("hidden");
    elModalOverlay.setAttribute("aria-hidden", "false");
}

function closeModal() {
    if (busy) return;
    selectedCouponId = null;
    elModalOverlay.classList.add("hidden");
    elModalOverlay.setAttribute("aria-hidden", "true");
}

function render() {
    elGrid.innerHTML = "";

    for (const c of coupons) {
        const redeemed = !!redeemedMap[c.id];

        const btn = document.createElement("button");
        btn.className = "card";
        btn.type = "button";
        btn.disabled = redeemed;

        const top = document.createElement("div");
        top.className = "card-top";

        const titleRow = document.createElement("div");
        titleRow.className = "card-title-row";

        const title = document.createElement("div");
        title.className = "card-title";
        title.textContent = c.title;

        titleRow.appendChild(title);

        if (c.icon) {
            const icon = document.createElement("div");
            icon.className = "card-icon";
            icon.textContent = c.icon;
            titleRow.appendChild(icon);
        }

        top.appendChild(titleRow);

        if (c.description) {
            const desc = document.createElement("div");
            desc.className = "card-desc";
            desc.textContent = c.description;
            top.appendChild(desc);
        }

        const bottom = document.createElement("div");
        bottom.className = "card-bottom";

        if (redeemed) {
            const pill = document.createElement("span");
            pill.className = "pill";
            pill.textContent = "Redeemed";

            const date = document.createElement("span");
            date.textContent = fmtDate(redeemedMap[c.id]);

            bottom.appendChild(pill);
            bottom.appendChild(date);

            const stamp = document.createElement("div");
            stamp.className = "stamp";
            stamp.textContent = "REDEEMED";
            btn.appendChild(stamp);
        } else {
            const left = document.createElement("span");
            left.textContent = "Available";

            const right = document.createElement("span");
            right.style.color = "var(--accent)";
            right.textContent = "Click to redeem";

            bottom.appendChild(left);
            bottom.appendChild(right);

            btn.addEventListener("click", () => openModal(c.id));
        }

        btn.appendChild(top);
        btn.appendChild(bottom);

        elGrid.appendChild(btn);
    }
}

function redeemSelected() {
    if (!selectedCouponId) return;
    if (redeemedMap[selectedCouponId]) {
        showToast("That coupon was already redeemed.");
        return;
    }

    redeemedMap[selectedCouponId] = Date.now();
    saveRedeemed();

    const c = coupons.find((x) => x.id === selectedCouponId);
    showToast(c ? `Redeemed: ${c.title}` : "Redeemed!");
    render();
}

elModalOverlay.addEventListener("mousedown", (e) => {
    if (e.target === elModalOverlay) closeModal();
});

elModalCancel.addEventListener("click", closeModal);

elModalConfirm.addEventListener("click", () => {
    if (busy) return;
    busy = true;
    elModalConfirm.disabled = true;
    elModalCancel.disabled = true;

    try {
        redeemSelected();
    } finally {
        busy = false;
        elModalConfirm.disabled = false;
        elModalCancel.disabled = false;
        closeModal();
    }
});

window.addEventListener("keydown", (e) => {
    if (e.key === "Escape") closeModal();
});

elReset.addEventListener("click", () => {
    redeemedMap = {};
    saveRedeemed();
    render();
    showToast("Reset complete.");
});

render();
