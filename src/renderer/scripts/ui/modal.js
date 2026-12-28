export function openModal(id) {
  document.getElementById(id).classList.add("show");
}

export function closeModal(id) {
  document.getElementById(id).classList.remove("show");
}

export function initModals() {
  document.querySelectorAll(".modal-overlay").forEach((overlay) => {
    overlay.addEventListener("click", (e) => {
      if (e.target === overlay) closeModal(overlay.id);
    });
    overlay.querySelectorAll("[data-close]").forEach((btn) => {
      btn.addEventListener("click", () => closeModal(overlay.id));
    });
  });

  document.addEventListener("keydown", (e) => {
    if (e.key !== "Escape") return;
    document.querySelectorAll(".modal-overlay.show").forEach((overlay) => closeModal(overlay.id));
  });
}
