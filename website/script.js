// Ubah data di bagian ini untuk mengganti isi website.
const profileData = {
  name: "Akia Zacky Maulana",
  shortName: "Zacky",
  initials: "NARCH",
  role: "Mahasiswa Teknik Informatika",
  location: "Kota Batu, Indonesia",
  email: "akia07zaki@gmail.com",
  summary:
    "Saya adalah seseorang yang tertarik pada teknologi, desain, dan pengembangan diri. Website ini berisi profil singkat, keahlian, pengalaman, dan kontak saya.",
  about:
    "Tulis cerita yang lebih lengkap tentang diri kamu di sini. Kamu bisa menjelaskan pendidikan, minat, pengalaman organisasi, proyek, pencapaian, atau tujuan karier kamu.",
  skills: [
    {
      title: "HTML",
      description: "Membuat struktur halaman web yang rapi dan mudah dipahami.",
    },
    {
      title: "CSS",
      description: "Mengatur tampilan, warna, layout, dan responsivitas website.",
    },
    {
      title: "JavaScript",
      description: "Menambahkan interaksi sederhana pada halaman web.",
    },
    {
      title: "C++",
      description: "Membuat program dan algoritma menggunakan bahasa pemrograman C++.",
    },
    {
      title: "Android Development",
      description: "Mengembangkan aplikasi mobile untuk platform Android.",
    },
    {
      title: "Rest API",
      description: "Mengembangkan dan mengintegrasikan layanan web berbasis REST.",
    },
    {
      title: "Python",
      description: "Membuat skrip, analisis data, dan pengembangan aplikasi menggunakan bahasa pemrograman Python.",
    },
  ],
  experiences: [
    {
      date: "2024",
      title: "Pengalaman program kerja lapangan",
      description:
        "saya pernah mengikuti program kerja lapangan di PT.Bimasakti Multi Sinergi pada bidang Dev Ops dan InfraNet, di mana saya terlibat dalam pengembangan aplikasi dan pemeliharaan sistemnya.",
    },
    {
      date: "2025",
      title: "Proyek APP Android Pemesanan Makanan",
      description:
        "Saya mengembangkan aplikasi Android untuk pemesanan makanan menggunakan Java dan Android Studio. Aplikasi ini memungkinkan pengguna untuk melihat menu, memesan makanan, dan melakukan pembayaran secara online.",
    },
  ],
  contacts: [
    {
      label: "Email",
      value: "akia07zaki@gmail.com",
      link: "mailto:akia07zaki@gmail.com",
    },
    {
      label: "Instagram",
      value: "@itsykcaz",
      link: "https://instagram.com/itsykcaz",
    },
    {
      label: "LinkedIn",
      value: "linkedin.com/in/akia-zacky",
      link: "https://linkedin.com/in/akia-zacky",
    },
  ],
};

function fillTextContent() {
  document.querySelectorAll("[data-profile]").forEach((element) => {
    const key = element.dataset.profile;
    element.textContent = profileData[key] || "";
  });
}

function renderSkills() {
  const skillsList = document.querySelector("#skillsList");
  skillsList.innerHTML = profileData.skills
    .map(
      (skill) => `
        <article class="card">
          <h3>${skill.title}</h3>
          <p>${skill.description}</p>
        </article>
      `
    )
    .join("");
}

function renderExperiences() {
  const experienceList = document.querySelector("#experienceList");
  experienceList.innerHTML = profileData.experiences
    .map(
      (item) => `
        <article class="timeline-item">
          <div class="timeline-date">${item.date}</div>
          <h3>${item.title}</h3>
          <p>${item.description}</p>
        </article>
      `
    )
    .join("");
}

function renderContacts() {
  const contactList = document.querySelector("#contactList");
  contactList.innerHTML = profileData.contacts
    .map(
      (contact) => `
        <a class="contact-link" href="${contact.link}" target="_blank" rel="noreferrer">
          <span>${contact.label}</span>
          <strong>${contact.value}</strong>
        </a>
      `
    )
    .join("");
}

function renderPage() {
  fillTextContent();
  renderSkills();
  renderExperiences();
  renderContacts();
  document.querySelector("#footerYear").textContent = new Date().getFullYear();
  setupRevealAnimation();
  setupActiveNavigation();
  setupAccentToggle();
}

renderPage();

function setupRevealAnimation() {
  const revealItems = document.querySelectorAll(
    ".section, .card, .timeline-item, .contact-link, .profile-panel"
  );

  revealItems.forEach((item) => item.classList.add("reveal"));

  const observer = new IntersectionObserver(
    (entries) => {
      entries.forEach((entry) => {
        if (entry.isIntersecting) {
          entry.target.classList.add("visible");
          observer.unobserve(entry.target);
        }
      });
    },
    { threshold: 0.16 }
  );

  revealItems.forEach((item) => observer.observe(item));
}

function setupActiveNavigation() {
  const sections = document.querySelectorAll("main section[id]");
  const navLinks = document.querySelectorAll(".nav a");

  const observer = new IntersectionObserver(
    (entries) => {
      entries.forEach((entry) => {
        if (!entry.isIntersecting) return;

        navLinks.forEach((link) => {
          const isActive = link.getAttribute("href") === `#${entry.target.id}`;
          link.classList.toggle("active", isActive);
        });
      });
    },
    { rootMargin: "-40% 0px -45% 0px" }
  );

  sections.forEach((section) => observer.observe(section));
}

function setupAccentToggle() {
  const toggle = document.querySelector("#accentToggle");

  toggle.addEventListener("click", () => {
    document.body.classList.toggle("green-accent");
  });
}
