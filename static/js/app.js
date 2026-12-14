window.SkillSwap = (() => {
  const memberSelect = document.getElementById("member-select");
  const notifBtn = document.getElementById("notif-btn");
  const notifPopover = document.getElementById("notif-popover");
  const mobileMenuBtn = document.getElementById("mobile-menu-btn");
  const navLinks = document.getElementById("nav-links");

  const watchDemoBtn = document.getElementById("watch-demo-btn");
  const demoModal = document.getElementById("demo-modal");
  const closeDemoModal = document.getElementById("close-demo-modal");
  const demoCloseBtn = document.getElementById("demo-close-btn");

  function showToast(message, isError = false) {
    const container = document.getElementById("toast-container");
    if (!container) return;
    const toast = document.createElement("div");
    toast.className = "toast";
    if (isError) {
      toast.style.borderColor = "rgba(239, 68, 68, 0.65)";
      toast.style.color = "#fecaca";
    }
    toast.textContent = message;
    container.appendChild(toast);
    setTimeout(() => toast.remove(), 3500);
  }

  function formatDateTime(iso) {
    if (!iso) return "—";
    const normalized = iso.endsWith("Z") ? iso : `${iso}Z`;
    const dt = new Date(normalized);
    if (Number.isNaN(dt.getTime())) return iso;
    return dt.toLocaleString(undefined, {
      month: "short",
      day: "numeric",
      hour: "2-digit",
      minute: "2-digit",
      timeZone: "UTC",
    }) + " UTC";
  }

  function escapeHtml(text) {
    const div = document.createElement("div");
    div.textContent = text ?? "";
    return div.innerHTML;
  }

  async function refreshNavBalance() {
    try {
      const res = await fetch("/api/members/current");
      if (!res.ok) return;
      const data = await res.json();
      const balEl = document.getElementById("nav-credit-balance");
      if (balEl && data.member) balEl.textContent = data.member.balance;
    } catch {
      // ignore transient network errors
    }
  }

  if (memberSelect) {
    memberSelect.addEventListener("change", async (e) => {
      const memberId = Number(e.target.value);
      try {
        const res = await fetch("/api/members/switch", {
          method: "POST",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify({ member_id: memberId }),
        });
        const data = await res.json();
        if (!res.ok) {
          showToast(data.error || "Could not switch member.", true);
          return;
        }
        window.location.reload();
      } catch {
        showToast("Network error while switching member.", true);
      }
    });
  }

  if (notifBtn && notifPopover) {
    notifBtn.addEventListener("click", (e) => {
      e.stopPropagation();
      notifPopover.classList.toggle("hidden");
    });
    document.addEventListener("click", (e) => {
      if (!notifPopover.contains(e.target) && e.target !== notifBtn) {
        notifPopover.classList.add("hidden");
      }
    });
  }

  if (mobileMenuBtn && navLinks) {
    mobileMenuBtn.addEventListener("click", () => {
      navLinks.classList.toggle("open");
    });
  }

  function closeDemo() {
    if (demoModal) demoModal.classList.add("hidden");
  }

  if (watchDemoBtn && demoModal) {
    watchDemoBtn.addEventListener("click", () => {
      demoModal.classList.remove("hidden");
    });
  }
  if (closeDemoModal) closeDemoModal.addEventListener("click", closeDemo);
  if (demoCloseBtn) demoCloseBtn.addEventListener("click", closeDemo);
  if (demoModal) {
    demoModal.addEventListener("click", (e) => {
      if (e.target === demoModal) closeDemo();
    });
  }

  return {
    showToast,
    formatDateTime,
    escapeHtml,
    refreshNavBalance,
  };
})();
