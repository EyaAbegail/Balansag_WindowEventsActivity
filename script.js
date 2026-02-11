const sidebar = document.getElementById("sidebar");
const menuBtn = document.getElementById("menuBtn");
const navItems = document.querySelectorAll("#sidebar li");
const video = document.getElementById("featuredVideo");

/* CLICK EVENT – Open / Close Sidebar */
menuBtn.addEventListener("click", () => {
  sidebar.classList.toggle("active");
});

/* CLICK EVENT – Smooth Navigation */
navItems.forEach(item => {
  item.addEventListener("click", () => {
    document.getElementById(item.dataset.target)
      .scrollIntoView({ behavior: "smooth" });
    sidebar.classList.remove("active");
  });
});

/* KEYBOARD EVENTS */
document.addEventListener("keydown", e => {
  if (e.key === "Escape") {
    sidebar.classList.remove("active");
  }

  if (e.key === "ArrowDown") {
    window.scrollBy(0, window.innerHeight);
  }

  if (e.key === "ArrowUp") {
    window.scrollBy(0, -window.innerHeight);
  }
});

/* SCROLL EVENT – Parallax Effect */
window.addEventListener("scroll", () => {
  const hero = document.getElementById("hero");
  hero.style.backgroundPositionY = window.scrollY * 0.5 + "px";
});

/* INTERSECTION OBSERVER – Video Play / Pause */
const observer = new IntersectionObserver(entries => {
  entries.forEach(entry => {
    if (entry.isIntersecting) {
      video.play();
    } else {
      video.pause();
    }
  });
}, { threshold: 0.5 });

observer.observe(video);

/* MOUSE EVENTS – Video Click Toggle */
video.addEventListener("click", () => {
  video.paused ? video.play() : video.pause();
});

/* RESIZE EVENT – Auto Close Sidebar */
window.addEventListener("resize", () => {
  if (window.innerWidth > 768) {
    sidebar.classList.remove("active");
  }
});
