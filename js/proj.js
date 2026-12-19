class Project {
        constructor(config) {
          if (!config.title) throw new Error("Project title is required");
          if (!config.description)
            throw new Error("Project description is required");
          if (!config.link) throw new Error("Project link is required");

          this.title = config.title;
          this.description = config.description;
          this.link = config.link;
          this.tech = config.tech || [];
          this.icon = config.icon || "fa-globe";
          this.image = config.image || null;
          this.category = config.category || "web";
          this.featured = config.featured || false;
          this.date = config.date || new Date();
          this.tags = config.tags || [];
          this.id = this.generateId();
        }

        generateId() {
          const timestamp = Date.now().toString(36);
          const random = Math.random().toString(36).substr(2, 5);
          return `project-${timestamp}-${random}`;
        }

        /**
         * Get the preview image URL for the project.
         * Returns only the manually-set image. No external API.
         * @returns {string|null} Image URL or null if not set
         */
        getScreenshotUrl() {
          if (!this.image || this.image.trim() === "") {
            return null;
          }
          return this.image;
        }

        getFormattedDate() {
          const date =
            this.date instanceof Date ? this.date : new Date(this.date);
          return date.toLocaleDateString("en-US", {
            year: "numeric",
            month: "long",
            day: "numeric",
          });
        }

        toJSON() {
          return {
            id: this.id,
            title: this.title,
            description: this.description,
            tech: this.tech,
            link: this.link,
            icon: this.icon,
            image: this.image,
            category: this.category,
            featured: this.featured,
            date: this.date,
            tags: this.tags,
          };
        }

        static fromJSON(json) {
          return new Project(json);
        }
      }

      /**
       * ProjectManager Class - Manages collection of projects
       */
      class ProjectManager {
        constructor() {
          this.projects = [];
        }

        addProject(project) {
          const projectInstance =
            project instanceof Project ? project : new Project(project);
          this.projects.push(projectInstance);
          return projectInstance;
        }

        addProjects(projects) {
          return projects.map((project) => this.addProject(project));
        }

        removeProject(id) {
          const initialLength = this.projects.length;
          this.projects = this.projects.filter((p) => p.id !== id);
          return this.projects.length < initialLength;
        }

        updateProject(id, updates) {
          const index = this.projects.findIndex((p) => p.id === id);
          if (index === -1) return null;

          const currentProject = this.projects[index];
          const mergedConfig = {
            ...currentProject.toJSON(),
            ...updates,
          };
          delete mergedConfig.id;

          const updatedProject = new Project(mergedConfig);
          updatedProject.id = id;
          this.projects[index] = updatedProject;
          return updatedProject;
        }

        getProject(id) {
          return this.projects.find((p) => p.id === id) || null;
        }

        getAllProjects() {
          return [...this.projects];
        }

        filterByCategory(category) {
          return this.projects.filter((p) => p.category === category);
        }

        getFeaturedProjects() {
          return this.projects.filter((p) => p.featured);
        }

        searchProjects(query) {
          const searchTerm = query.toLowerCase();
          return this.projects.filter((project) => {
            const searchableText = [
              project.title,
              project.description,
              ...project.tech,
              ...project.tags,
            ]
              .join(" ")
              .toLowerCase();
            return searchableText.includes(searchTerm);
          });
        }

        sortByDate(ascending = false) {
          return [...this.projects].sort((a, b) => {
            const dateA = new Date(a.date);
            const dateB = new Date(b.date);
            return ascending ? dateA - dateB : dateB - dateA;
          });
        }

        getStatistics() {
          const stats = {
            total: this.projects.length,
            featured: this.getFeaturedProjects().length,
            categories: {},
            technologies: {},
          };

          this.projects.forEach((project) => {
            stats.categories[project.category] =
              (stats.categories[project.category] || 0) + 1;
            project.tech.forEach((tech) => {
              stats.technologies[tech] = (stats.technologies[tech] || 0) + 1;
            });
          });

          return stats;
        }

        renderProjects(containerId, options = {}) {
          const container = document.getElementById(containerId);
          if (!container) {
            console.error(`Container with ID "${containerId}" not found`);
            return;
          }

          let projects = [...this.projects];

          if (options.filter && typeof options.filter === "function") {
            projects = projects.filter(options.filter);
          }

          if (options.sort && typeof options.sort === "function") {
            projects.sort(options.sort);
          }

          if (projects.length === 0) {
            container.innerHTML = `
              <div class="empty-state">
                <i class="fas fa-folder-open" style="font-size: 3rem; color: var(--text-muted);"></i>
                <p style="margin-top: 20px; color: var(--text-secondary);">No projects found</p>
              </div>
            `;
            return;
          }

          container.innerHTML = projects
            .map((project) => this.renderProjectCard(project, options))
            .join("");
        }

        /**
         * Render a single project card.
         * Shows manual image if available; falls back to icon placeholder.
         */
        renderProjectCard(project, options = {}) {
          const previewUrl = project.getScreenshotUrl();
          const showDate = options.showDate || false;
          const showCategory = options.showCategory || false;

          const previewHTML = previewUrl
            ? `
              <div class="project-preview">
                <img src="${previewUrl}"
                     alt="${project.title} preview"
                     loading="lazy"
                     onerror="this.onerror=null; this.parentNode.innerHTML='<div class=\\'project-preview-placeholder\\'><i class=\\'fas ${project.icon}\\'></i></div>'">
              </div>
            `
            : `
              <div class="project-preview">
                <div class="project-preview-placeholder"><i class="fas ${project.icon}"></i></div>
              </div>
            `;

          return `
            <div class="project-card" data-project-id="${project.id}">
              ${previewHTML}
              <div class="project-content">
                <h3>
                  ${project.title}
                  ${project.featured ? '<span class="featured-badge"><i class="fas fa-star"></i> Featured</span>' : ""}
                </h3>
                ${showDate ? `<p class="project-date"><i class="fas fa-calendar"></i> ${project.getFormattedDate()}</p>` : ""}
                ${showCategory ? `<p class="project-category"><i class="fas fa-folder"></i> ${project.category}</p>` : ""}
                <p>${project.description}</p>
                <div class="project-tech">
                  ${project.tech.map((tech) => `<span class="tech-tag">${tech}</span>`).join("")}
                </div>
                <div class="project-links">
                  <a href="${project.link}" class="project-link" target="_blank" rel="noopener noreferrer">
                    <i class="fas fa-external-link-alt"></i> ${options.viewProjectText || "View Project"}
                  </a>
                </div>
              </div>
            </div>
          `;
        }
      }

      /**
       * ProjectsPage Class - Main page controller
       */
      class ProjectsPage {
        constructor() {
          this.projectManager = new ProjectManager();
          this.containerId = "projectsContainer";
          this.initializeProjects();
        }

        initializeProjects() {
          const projectConfigs = [
            {
              title: "Moussa English Academy — Personal English Learning Platform",
              description:
                "A personal offline English-learning platform built as a single-page app. Features a dashboard with CEFR levels A1–A2, 54 lessons, a daily study plan, skill tracking across grammar, vocabulary, reading, writing, listening, and speaking, plus streaks, achievements, a grammar library, vocabulary lists, stories, conversations, and reading/writing/speaking practice.",
              tech: ["HTML", "CSS", "JavaScript", "Vercel"],
              link: "https://moussa-academy.vercel.app/#/dashboard",
              icon: "fa-graduation-cap",
              category: "web",
              featured: true,
              image: "../images/projects/moussa-academy.png",
            },
            {
              title: "Moussa & the Crew — 8_3asaker",
              description:
                "An Arabic interactive page for tracking a shared team mission between 8 members (Moussa & the Crew). Features a countdown to March 1, 2028, daily and monthly progress tracking, key milestones, member profile cards, and sections for diaries, the bus, and finances.",
              tech: ["HTML", "CSS", "JavaScript", "Vercel"],
              link: "https://83asaker.vercel.app/",
              icon: "fa-people-group",
              category: "web",
              featured: true,
              image: "../images/projects/8-3asaker.png",
            },
            {
              title: "Fatma El-Sayed — Student & Data Analyst",
              description:
                "A personal portfolio for Fatma El-Sayed, a high school student into data analysis, design, and basketball (jersey #30). The site showcases Power BI dashboards, DAX measures, data analysis projects, certificates, and a personal timeline.",
              tech: ["HTML", "CSS", "JavaScript", "Vercel"],
              link: "https://fatma-el-sayed.vercel.app/",
              icon: "fa-chart-line",
              category: "web",
              featured: true,
              date: "2025-01-20",
              image: "../images/projects/fatma-el-sayed.png",
            },
            {
              title: "Helmy Travel",
              description:
                "A modern travel and tourism platform built with a sleek design, showcasing destinations and services with an immersive user experience.",
              tech: ["Next.js", "React", "Tailwind CSS", "Vercel"],
              link: "https://helmy-travel.vercel.app",
              icon: "fa-plane-departure",
              category: "web",
              featured: true,
              date: "2026-01-15",
              image: "../images/projects/helmy-travel.png",
            },
            {
              title: "Mohamed Atalla Portfolio",
              description:
                "A professional portfolio website for Mohamed Atalla, highlighting creative work, skills, and achievements with a clean layout.",
              tech: ["HTML5", "CSS3", "JavaScript", "Portfolio"],
              link: "https://mohamed-atalla.vercel.app",
              icon: "fa-user-tie",
              category: "portfolio",
              featured: false,
              date: "2026-03-10",
              image: "../images/projects/mohamed-atalla.png",
            },
            // {
            //   title: "Sanae Delta",
            //   description:
            //     "An elegant web presence for Sanae Delta, featuring a minimalist and engaging interface.",
            //   tech: ["Next.js", "Tailwind", "Animation", "UI/UX"],
            //   link: "https://sanae-delta.vercel.app",
            //   icon: "fa-star",
            //   category: "web",
            //   featured: false,
            //   date: "2026-04-05",
            //   image: "../images/projects/sanae-delta.png",
            // },
            {
              title: "Al Jazeera Sepia",
              description:
                "A news-inspired or media-rich platform with a sepia-themed design, offering a unique visual storytelling experience.",
              tech: ["React", "CSS", "Media", "Design"],
              link: "https://al-jazeera-sepia.vercel.app",
              icon: "fa-newspaper",
              category: "media",
              featured: false,
              date: "2026-05-12",
              image: "../images/projects/al-jazeera-sepia.png",
            },
            {
              title: "Tasneem Pied",
              description:
                "A delightful web application for Tasneem, potentially a bakery, patisserie, or creative portfolio with a charming aesthetic.",
              tech: ["JavaScript", "HTML", "CSS", "Vercel"],
              link: "https://tasneem-pied.vercel.app",
              icon: "fa-cake-candles",
              category: "web",
              featured: true,
              date: "2026-06-18",
              image: "../images/projects/tasneem-pied.png",
            },
            {
              title: "Ashraket Gamal",
              description:
                "A personal or business website for Ashraket Gamal, showcasing services, projects, or a brand identity with a polished look.",
              tech: ["React", "Tailwind", "Vercel", "Responsive"],
              link: "https://ashraket-gamal.vercel.app",
              icon: "fa-sun",
              category: "business",
              featured: false,
              date: "2026-07-22",
              image: "../images/projects/ashraket-gamal.png",
            },
            {
              title: "Malak Anime Art",
              description:
                "An anime art portfolio showcasing original monochrome pencil drawings, character designs, emotional portraits, and fantasy artwork.",
              tech: ["HTML", "CSS", "JavaScript", "Vercel"],
              link: "https://malak-roan.vercel.app/",
              icon: "fa-palette",
              category: "web",
              featured: false,
              date: "2026-08-27",
              image: "../images/projects/malak-anime-art.png",
            },
            {
              title: "Hossam El Karashy",
              description:
                "A robust portfolio or business site for Hossam El Karashy, emphasizing expertise, professionalism, and a strong visual presence.",
              tech: ["React", "HTML5", "CSS3", "Portfolio"],
              link: "https://hossam-el-karashy.vercel.app",
              icon: "fa-briefcase",
              category: "portfolio",
              featured: false,
              date: "2025-09-14",
              image: "../images/projects/hossam-el-karashy.png",
            },
            {
              title: "Salma Theta",
              description:
                "A creative and modern website for Salma, possibly a designer, developer, or artist, with a focus on theta-inspired branding.",
              tech: ["JavaScript", "Tailwind", "Animation", "Design"],
              link: "https://salma-theta.vercel.app",
              icon: "fa-paint-brush",
              category: "creative",
              featured: false,
              date: "2025-10-08",
              image: "../images/projects/salma-theta.png",
            },
            {
              title: "Haneen Two",
              description:
                "A dual-concept or second-iteration website for Haneen, offering a blend of personal branding, blog, or service showcase.",
              tech: ["React", "CSS", "Vercel", "Interactive"],
              link: "https://haneen-two.vercel.app",
              icon: "fa-heart",
              category: "web",
              featured: false,
              date: "2025-11-20",
              image: "../images/projects/haneen-two.png",
            },
            {
              title: "Heend Made",
              description:
                "A handmade e-commerce website for showcasing and selling bags, crochet, dresses, knitwear, and accessories, featuring an interactive shopping cart, checkout system, WhatsApp ordering, multiple payment methods, and an admin dashboard.",
              tech: ["HTML", "CSS", "JavaScript", "Vercel", "E-commerce"],
              link: "https://heend-made-bzvf.vercel.app/",
              icon: "fa-bag-shopping",
              category: "web",
              featured: true,
              date: "2025",
              image: "../images/projects/000000000000.png",
            },
            {
              title: "Heed Made CRM",
              description:
                "A customer management dashboard for Heed Made with sales tracking, customer records, search and filtering, sales statistics, and Excel export functionality.",
              tech: ["HTML", "CSS", "JavaScript", "Vercel", "CRM"],
              link: "https://heend-made-brqh.vercel.app/",
              icon: "fa-users",
              category: "web",
              featured: false,
              date: "2025-11-20",
              image: "../images/projects/heend-made-crm.png",
            },
            {
              title: "AbN BALED",
              description:
                "A photography portfolio website for showcasing captured moments and visual work with a dedicated management dashboard.",
              tech: ["HTML", "CSS", "JavaScript", "Vercel"],
              link: "https://ab-n-baled.vercel.app/",
              icon: "fa-camera",
              category: "web",
              featured: false,
              date: "2026-08-27",
              image: "../images/projects/abn-baled.png",
            },
            {
              title: "El Timsah Barber",
              description:
                "A modern barber business website featuring haircut services, pricing, gallery, customer reviews, and appointment booking.",
              tech: ["HTML", "CSS", "JavaScript", "Vercel"],
              link: "https://el-timsah.vercel.app/",
              icon: "fa-scissors",
              category: "web",
              featured: false,
              date: "2026-08-27",
              image: "../images/projects/el-timsah-barber.png",
            },
            {
              title: "Sanae Arrouch Portfolio",
              description:
                "A professional portfolio website for a Marketing and Organizational Management specialist, showcasing education, skills, services, portfolio projects, testimonials, and contact information.",
              tech: ["HTML", "CSS", "JavaScript", "Vercel"],
              link: "https://sanae-delta.vercel.app/",
              icon: "fa-bullhorn",
              category: "web",
              featured: false,
              date: "2026",
              image: "../images/projects/sanae-arrouch.png",
            },
            {
              title: "Instagram Pro Tools",
              description:
                "A web-based collection of useful Instagram tools designed for content creators, social media management, and productivity.",
              tech: ["HTML", "CSS", "JavaScript", "Vercel"],
              link: "https://instagram-pro-tools.vercel.app/",
              icon: "fa-instagram",
              category: "web",
              featured: false,
              date: "2026-08-28",
              image: "../images/projects/instagram-pro-tools.png",
            },
            {
              title: "Heend Made — Community Business Platform",
              description:
                "A modern handmade business platform that connects designers, content creators, marketing, sales, customer support, and data to build a collaborative community-driven business system.",
              tech: ["HTML", "CSS", "JavaScript", "Vercel"],
              link: "https://the-brand-idea.vercel.app/",
              icon: "fa-hand-sparkles",
              category: "web",
              featured: false,
              date: "2026-09-25",
              image: "../images/projects/heend-made.png",
            },
            // {
            //   title: "Ashraket Gamal — Flight Attendant Portfolio",
            //   description:
            //     "A professional flight attendant portfolio showcasing aviation experience, safety expertise, customer service skills, multilingual communication, leadership, and professional career achievements.",
            //   tech: ["HTML", "CSS", "JavaScript", "Vercel"],
            //   link: "https://ashraket-gamal.vercel.app/",
            //   icon: "fa-plane",
            //   category: "web",
            //   featured: false,
            //   date: "2026-09-25",
            //   image: "../images/projects/ashraket-gamal-flight.png",
            // },
            {
              title: "The Hive",
              description:
                "A dynamic collaborative workspace or community hub website featuring modern aesthetics and smooth navigation for team productivity.",
              tech: ["React", "CSS3", "JavaScript", "Responsive"],
              link: "https://new-the-hive.vercel.app",
              icon: "fa-hive",
              category: "web",
              featured: false,
              date: "2024-02-20",
              image: "../images/projects/the-hive.png",
            },
          ];

          this.projectManager.addProjects(projectConfigs);
        }

        render() {
          this.projectManager.renderProjects(this.containerId, {
            showDate: false,
            showCategory: false,
            showFeatured: true,
            viewProjectText: "View Project",
            sort: (a, b) => new Date(b.date) - new Date(a.date),
          });

          console.log(
            "Projects Statistics:",
            this.projectManager.getStatistics()
          );
        }

        getProjects() {
          return this.projectManager.getAllProjects();
        }

        addNewProject(projectConfig) {
          const project = this.projectManager.addProject(projectConfig);
          this.render();
          return project;
        }
      }

      // ============================================
      // PAGE INITIALIZATION
      // ============================================

      document.addEventListener("DOMContentLoaded", () => {
        const projectsPage = new ProjectsPage();
        projectsPage.render();
        window.projectsPage = projectsPage;

        // Navigation
        const menuToggle = document.getElementById("menuToggle");
        const navLinks = document.getElementById("navLinks");
        const navbar = document.getElementById("navbar");

        function toggleMenu() {
          menuToggle.classList.toggle("active");
          navLinks.classList.toggle("active");
          document.body.style.overflow = navLinks.classList.contains("active")
            ? "hidden"
            : "";
        }

        function closeMenu() {
          menuToggle.classList.remove("active");
          navLinks.classList.remove("active");
          document.body.style.overflow = "";
        }

        if (menuToggle && navLinks) {
          menuToggle.addEventListener("click", toggleMenu);
          document.querySelectorAll(".nav-links a").forEach((link) => {
            link.addEventListener("click", closeMenu);
          });
        }

        window.addEventListener("scroll", () => {
          if (navbar) navbar.classList.toggle("scrolled", window.scrollY > 50);
        });

        // Back to top button
        const fab = document.getElementById("fab");
        if (fab) {
          window.addEventListener("scroll", () =>
            fab.classList.toggle("show", window.scrollY > 300)
          );
          fab.addEventListener("click", () =>
            window.scrollTo({ top: 0, behavior: "smooth" })
          );
        }
      });