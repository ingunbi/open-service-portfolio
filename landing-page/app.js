"use strict";
const menu = document.getElementById("menuToggle");
const navigation = document.getElementById("navigation");
function closeMenu() {
  navigation.classList.remove("open");
  menu.setAttribute("aria-expanded", "false");
}
menu.addEventListener("click", () => {
  const opened = navigation.classList.toggle("open");
  menu.setAttribute("aria-expanded", String(opened));
});
navigation.addEventListener("click", (event) => {
  if (event.target.closest("a")) closeMenu();
});
window.addEventListener("keydown", (event) => {
  if (event.key === "Escape" && navigation.classList.contains("open")) {
    closeMenu();
    menu.focus();
  }
});
const form = document.getElementById("inquiryForm");
const program = document.getElementById("program");
const people = document.getElementById("people");
const preview = document.getElementById("preview");
for (const link of document.querySelectorAll("[data-program]"))
  link.addEventListener("click", () => {
    program.value = link.dataset.program;
    preview.hidden = true;
  });
form.addEventListener("submit", (event) => {
  event.preventDefault();
  document.getElementById("previewText").textContent =
    `안녕하세요. ${program.value} 프로그램이 궁금합니다. 체험 희망 인원은 ${people.value}입니다. 이용 방법을 안내받고 싶습니다.`;
  preview.hidden = false;
});
for (const field of [program, people])
  field.addEventListener("change", () => {
    preview.hidden = true;
  });
