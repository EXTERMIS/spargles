const menuButton = document.querySelector(".menu-button");
const navigation = document.querySelector(".site-nav");

menuButton.addEventListener("click", () => {
  const isOpen = navigation.classList.toggle("open");
  menuButton.setAttribute("aria-expanded", String(isOpen));
});

navigation.addEventListener("click", (event) => {
  if (event.target.matches("a")) {
    navigation.classList.remove("open");
    menuButton.setAttribute("aria-expanded", "false");
  }
});

const sections = [...document.querySelectorAll("main section[id]")];
const navLinks = [...document.querySelectorAll(".site-nav a")];

const observer = new IntersectionObserver((entries) => {
  entries.forEach((entry) => {
    if (entry.isIntersecting) {
      navLinks.forEach((link) => {
        link.classList.toggle("active", link.getAttribute("href") === `#${entry.target.id}`);
      });
    }
  });
}, { rootMargin: "-35% 0px -55%", threshold: 0 });

sections.forEach((section) => observer.observe(section));

const slides = [...document.querySelectorAll(".carousel-slide")];
const dots = [...document.querySelectorAll(".carousel-dot")];
const prevButton = document.querySelector(".carousel-prev");
const nextButton = document.querySelector(".carousel-next");
let activeSlide = 0;

function showSlide(index) {
  activeSlide = (index + slides.length) % slides.length;
  slides.forEach((slide, slideIndex) => {
    slide.classList.toggle("is-active", slideIndex === activeSlide);
  });
  dots.forEach((dot, dotIndex) => {
    const isActive = dotIndex === activeSlide;
    dot.classList.toggle("is-active", isActive);
    dot.toggleAttribute("aria-current", isActive);
  });
}

prevButton.addEventListener("click", () => showSlide(activeSlide - 1));
nextButton.addEventListener("click", () => showSlide(activeSlide + 1));
dots.forEach((dot, index) => dot.addEventListener("click", () => showSlide(index)));

const modal = document.querySelector(".image-modal");
const modalImage = modal.querySelector("img");
const modalPdf = modal.querySelector(".modal-pdf");
const closeModalButton = document.querySelector(".modal-close");

function openModal() {
  document.documentElement.classList.add("modal-open");
  modal.showModal();
}

document.querySelectorAll(".carousel-image-button").forEach((button) => {
  button.addEventListener("click", () => {
    const sourceImage = button.querySelector("img");
    modal.classList.remove("show-pdf");
    modalPdf.removeAttribute("src");
    modalImage.src = sourceImage.src;
    modalImage.alt = sourceImage.alt;
    openModal();
  });
});

closeModalButton.addEventListener("click", () => modal.close());
modal.addEventListener("click", (event) => {
  if (event.target === modal) modal.close();
});
modal.addEventListener("close", () => {
  document.documentElement.classList.remove("modal-open");
  modal.classList.remove("show-pdf");
  modalPdf.removeAttribute("src");
});

const statisticsButton = document.querySelector(".statistics-button");
const statisticsPdf = document.querySelector("#statistics-pdf");

statisticsButton.addEventListener("click", () => {
  modal.classList.add("show-pdf");
  modalPdf.src = statisticsPdf.src;
  openModal();
});

const citationLinks = [...document.querySelectorAll(".citation a[href^='#ref-']")];
let activeSource = null;
let activeSourceEnteredViewport = false;

const sourceHighlightObserver = new IntersectionObserver((entries) => {
  entries.forEach((entry) => {
    if (entry.target !== activeSource) return;

    if (entry.isIntersecting) {
      activeSourceEnteredViewport = true;
      entry.target.classList.add("source-highlight");
    } else if (activeSourceEnteredViewport) {
      entry.target.classList.remove("source-highlight");
      sourceHighlightObserver.unobserve(entry.target);
      activeSource = null;
      activeSourceEnteredViewport = false;
    }
  });
}, { threshold: 0 });

citationLinks.forEach((link) => {
  link.addEventListener("click", () => {
    if (activeSource) {
      activeSource.classList.remove("source-highlight");
      sourceHighlightObserver.unobserve(activeSource);
    }

    const target = document.getElementById(link.hash.slice(1));
    if (!target) return;

    activeSource = target;
    activeSourceEnteredViewport = false;
    sourceHighlightObserver.observe(target);
  });
});
