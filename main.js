/* =========================================================
   PORTAFOLIO — edita esta lista para agregar tus trabajos.
   poster   → imagen de portada en assets/img/  (obligatoria)
   video    → archivo en assets/video/ si la pieza es un video
   wide     → true para formato horizontal 16:9 (ocupa doble ancho)
   ========================================================= */
const PROJECTS = [
  { title: "Carro de dulces",     category: "Finca Alboroto", poster: "assets/img/carro-dulces.jpg" },
  { title: "Rincón de fotos",     category: "Finca Alboroto", poster: "assets/img/photocall.jpg" },
  { title: "Mesa bajo la pérgola", category: "Finca Alboroto", poster: "assets/img/mesa-pergola.jpg" },
  { title: "Cocina al aire libre", category: "Finca Alboroto", poster: "assets/img/cocina-exterior.jpg" },
  { title: "Corte de jamón",      category: "Finca Alboroto", poster: "assets/img/corte-jamon.jpg" },
  { title: "Mesa dulce",          category: "Finca Alboroto", poster: "assets/img/mesa-dulce.jpg" }
];

/* ---------- año del footer ---------- */
document.getElementById("year").textContent = new Date().getFullYear();

/* ---------- nav ---------- */
const nav = document.getElementById("nav");
const navToggle = document.getElementById("navToggle");
const navLinks = document.getElementById("navLinks");

window.addEventListener("scroll", () => {
  nav.classList.toggle("is-stuck", window.scrollY > 40);
}, { passive: true });

navToggle.addEventListener("click", () => {
  const open = nav.classList.toggle("is-open");
  navToggle.setAttribute("aria-expanded", String(open));
});

navLinks.addEventListener("click", (e) => {
  if (e.target.tagName === "A") {
    nav.classList.remove("is-open");
    navToggle.setAttribute("aria-expanded", "false");
  }
});

/* ---------- hero: usa el gradiente si todavía no hay video ---------- */
const heroVideo = document.getElementById("heroVideo");
heroVideo.addEventListener("loadeddata", () => {
  heroVideo.parentElement.classList.add("has-video");
});

/* ---------- portafolio ---------- */
const workGrid = document.getElementById("work");

PROJECTS.forEach((project, i) => {
  const item = document.createElement("button");
  item.type = "button";
  item.className = "work__item reveal" + (project.wide ? " work__item--wide" : "");
  item.style.transitionDelay = `${Math.min(i, 5) * 70}ms`;
  item.innerHTML = `
    <img src="${project.poster}" alt="${project.title}" loading="lazy">
    <span class="work__veil"></span>
    <span class="work__play${project.video ? "" : " work__play--zoom"}"></span>
    <span class="work__meta">
      <span class="work__cat">${project.category}</span>
      <span class="work__title">${project.title}</span>
    </span>`;

  const img = item.querySelector("img");
  img.addEventListener("error", () => img.remove());

  item.addEventListener("click", () => openLightbox(project));
  workGrid.appendChild(item);
});

/* ---------- lightbox ---------- */
const lightbox = document.getElementById("lightbox");
const stage = document.getElementById("lightboxStage");
const lightboxClose = document.getElementById("lightboxClose");

function openLightbox(project) {
  stage.innerHTML = "";

  if (project.video) {
    const video = document.createElement("video");
    video.src = project.video;
    video.controls = true;
    video.autoplay = true;
    video.playsInline = true;
    video.addEventListener("error", () => {
      stage.innerHTML = `<div class="lightbox__empty">
        <strong>${project.title}</strong><br>
        Todavía no hay video en <code>${project.video}</code>.<br>
        Copia el archivo a esa ruta y aparece aquí automáticamente.
      </div>`;
    });
    stage.appendChild(video);
  } else {
    const img = document.createElement("img");
    img.src = project.poster;
    img.alt = project.title;
    stage.appendChild(img);
  }

  lightbox.hidden = false;
  document.body.classList.add("is-locked");
  requestAnimationFrame(() => lightbox.classList.add("is-open"));
  lightboxClose.focus();
}

function closeLightbox() {
  lightbox.classList.remove("is-open");
  document.body.classList.remove("is-locked");
  setTimeout(() => {
    lightbox.hidden = true;
    stage.innerHTML = "";
  }, 300);
}

lightboxClose.addEventListener("click", closeLightbox);
lightbox.addEventListener("click", (e) => { if (e.target === lightbox) closeLightbox(); });
document.addEventListener("keydown", (e) => {
  if (e.key === "Escape" && !lightbox.hidden) closeLightbox();
});

/* ---------- animación al hacer scroll ---------- */
const observer = new IntersectionObserver((entries) => {
  entries.forEach((entry) => {
    if (entry.isIntersecting) {
      entry.target.classList.add("is-visible");
      observer.unobserve(entry.target);
    }
  });
}, { threshold: 0.15, rootMargin: "0px 0px -60px" });

document.querySelectorAll(".reveal").forEach((el) => observer.observe(el));

/* ---------- formulario (Web3Forms) ---------- */
const form = document.getElementById("contactForm");
const formDone = document.getElementById("formDone");

form.addEventListener("submit", async (e) => {
  e.preventDefault();
  const btn = form.querySelector("button[type=submit]");
  const label = btn.textContent;
  btn.disabled = true;
  btn.textContent = "Enviando…";
  try {
    const res = await fetch(form.action, {
      method: "POST",
      headers: { Accept: "application/json" },
      body: new FormData(form)
    });
    const data = await res.json();
    if (!data.success) throw new Error(data.message);
    form.hidden = true;
    formDone.hidden = false;
  } catch (err) {
    btn.disabled = false;
    btn.textContent = label;
    alert("No se pudo enviar el mensaje. Inténtalo de nuevo o escribe a macg2156@gmail.com");
  }
});
