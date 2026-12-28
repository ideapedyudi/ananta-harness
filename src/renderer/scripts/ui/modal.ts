export function openModal(id: string): void {
  document.getElementById(id)?.classList.add("show");
}

export function closeModal(id: string): void {
  document.getElementById(id)?.classList.remove("show");
}

export function initModals(): void {
  document.querySelectorAll<HTMLDivElement>(".modal-overlay").forEach((overlay) => {
    overlay.addEventListener("click", (e: MouseEvent) => {
      if (e.target === overlay) closeModal(overlay.id);
    });
    overlay.querySelectorAll<HTMLElement>("[data-close]").forEach((btn) => {
      btn.addEventListener("click", () => closeModal(overlay.id));
    });
  });

  document.addEventListener("keydown", (e: KeyboardEvent) => {
    if (e.key !== "Escape") return;
    document.querySelectorAll<HTMLDivElement>(".modal-overlay.show").forEach((overlay) => closeModal(overlay.id));
  });
}
