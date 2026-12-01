(() => {
  "use strict";

  const header = document.querySelector("[data-header]");
  const menuToggle = document.querySelector("[data-menu-toggle]");
  const navigation = document.querySelector("[data-navigation]");
  const backToTop = document.querySelector("[data-back-to-top]");
  const yearTarget = document.querySelector("[data-current-year]");
  const filterButtons = Array.from(document.querySelectorAll("[data-filter]"));
  const achievementCards = Array.from(document.querySelectorAll("[data-achievement]"));
  const filterStatus = document.querySelector("[data-filter-status]");
  const modal = document.querySelector("[data-modal]");
  const modalDialog = modal?.querySelector(".modal-dialog");
  const prefersReducedMotion = window.matchMedia("(prefers-reduced-motion: reduce)");
  let lastFocusedElement = null;

  const achievementDetails = {
    "field-notes": {
      category: "视觉感知 · 课程演示项目",
      title: "场域观察笔记",
      description: "用分层颜色、标记与观察线索组织复杂场景信息的界面概念。该展示强调信息呈现的可读性，并不包含真实采集数据或分析结论。",
      stage: "概念梳理",
      tags: "视觉层级、信息组织、演示数据"
    },
    "co-dialogue": {
      category: "人机协作 · 课程演示项目",
      title: "共创对话板",
      description: "一个把讨论观点、待验证假设与下一步行动放在同一工作面板中的交互概念，用于演示如何让协作过程保持可见与可讨论。",
      stage: "交互原型",
      tags: "协同讨论、透明反馈、可解释性"
    },
    "data-trace": {
      category: "可信数据 · 课程演示项目",
      title: "数据来源轨迹",
      description: "通过来源、处理与使用边界的简明说明，展示数据语境应如何随可视内容一同被呈现。页面只使用虚构样例，不涉及个人或敏感数据。",
      stage: "信息结构",
      tags: "数据语境、边界说明、合规表达"
    },
    "motion-atlas": {
      category: "视觉感知 · 课程演示项目",
      title: "动态语义图谱",
      description: "把不同观察线索组织成可探索的视觉节点关系，演示静态页面如何以清晰结构表达关联信息，而不夸大其为真实研究成果。",
      stage: "视觉探索",
      tags: "关系图谱、渐进呈现、CSS 图形"
    },
    "inclusive-kit": {
      category: "人机协作 · 课程演示项目",
      title: "包容性体验工具包",
      description: "围绕清晰层级、键盘可操作性、可见焦点与减少动态效果设置，汇总前端展示站应具备的基础无障碍设计考虑。",
      stage: "体验审阅",
      tags: "无障碍、键盘操作、动效降级"
    },
    "review-ledger": {
      category: "可信数据 · 课程演示项目",
      title: "审阅记录页",
      description: "用轻量记录结构呈现内容修订时应说明的理由、范围与遗留问题，帮助展示者把信息准确性与合规检查留在可追溯的过程里。",
      stage: "复盘归档",
      tags: "内容审阅、可追溯性、风险意识"
    }
  };

  const categoryNames = {
    all: "全部",
    vision: "视觉感知",
    human: "人机协作",
    data: "可信数据"
  };

  if (yearTarget) {
    yearTarget.textContent = String(new Date().getFullYear());
  }

  const closeMobileMenu = () => {
    if (!header || !menuToggle) return;
    header.classList.remove("nav-open");
    menuToggle.setAttribute("aria-expanded", "false");
    const label = menuToggle.querySelector(".sr-only");
    if (label) label.textContent = "打开导航菜单";
  };

  if (menuToggle && header) {
    menuToggle.addEventListener("click", () => {
      const isOpen = header.classList.toggle("nav-open");
      menuToggle.setAttribute("aria-expanded", String(isOpen));
      const label = menuToggle.querySelector(".sr-only");
      if (label) label.textContent = isOpen ? "关闭导航菜单" : "打开导航菜单";
    });
  }

  if (navigation) {
    navigation.addEventListener("click", (event) => {
      if (event.target.closest("a")) closeMobileMenu();
    });
  }

  const toggleScrollControls = () => {
    const isScrolled = window.scrollY > 28;
    header?.classList.toggle("is-scrolled", isScrolled);
    backToTop?.classList.toggle("is-visible", window.scrollY > 520);
  };

  toggleScrollControls();
  window.addEventListener("scroll", toggleScrollControls, { passive: true });

  backToTop?.addEventListener("click", () => {
    window.scrollTo({ top: 0, behavior: prefersReducedMotion.matches ? "auto" : "smooth" });
  });

  if ("IntersectionObserver" in window && navigation) {
    const navLinks = Array.from(navigation.querySelectorAll('a[href^="#"]'));
    const sections = navLinks
      .map((link) => document.querySelector(link.getAttribute("href")))
      .filter(Boolean);

    const observer = new IntersectionObserver(
      (entries) => {
        const visibleEntry = entries.find((entry) => entry.isIntersecting);
        if (!visibleEntry?.target.id) return;
        navLinks.forEach((link) => {
          link.classList.toggle("is-active", link.getAttribute("href") === `#${visibleEntry.target.id}`);
        });
      },
      { rootMargin: "-35% 0px -55%", threshold: 0 }
    );

    sections.forEach((section) => observer.observe(section));
  }

  const renderFilterStatus = (category, count) => {
    if (!filterStatus) return;
    const name = categoryNames[category] || "全部";
    filterStatus.textContent = category === "all"
      ? `正在展示全部 ${count} 项课程演示成果。`
      : `正在展示“${name}”方向的 ${count} 项课程演示成果。`;
  };

  filterButtons.forEach((button) => {
    button.addEventListener("click", () => {
      const selectedCategory = button.dataset.filter || "all";
      let visibleCount = 0;

      filterButtons.forEach((item) => {
        const isActive = item === button;
        item.classList.toggle("is-active", isActive);
        item.setAttribute("aria-pressed", String(isActive));
      });

      achievementCards.forEach((card) => {
        const isVisible = selectedCategory === "all" || card.dataset.category === selectedCategory;
        card.hidden = !isVisible;
        if (isVisible) visibleCount += 1;
      });

      renderFilterStatus(selectedCategory, visibleCount);
    });
  });

  const getFocusableElements = (container) => Array.from(
    container.querySelectorAll('a[href], button:not([disabled]), [tabindex]:not([tabindex="-1"])')
  ).filter((element) => !element.hasAttribute("hidden"));

  const closeModal = () => {
    if (!modal || modal.hidden) return;
    modal.hidden = true;
    document.body.classList.remove("modal-open");
    lastFocusedElement?.focus();
    lastFocusedElement = null;
  };

  const openModal = (achievementId, trigger) => {
    const detail = achievementDetails[achievementId];
    if (!detail || !modal || !modalDialog) return;

    lastFocusedElement = trigger;
    modal.querySelector("[data-modal-category]").textContent = detail.category;
    modal.querySelector("[data-modal-title]").textContent = detail.title;
    modal.querySelector("[data-modal-description]").textContent = detail.description;
    modal.querySelector("[data-modal-stage]").textContent = detail.stage;
    modal.querySelector("[data-modal-tags]").textContent = detail.tags;
    modal.hidden = false;
    document.body.classList.add("modal-open");
    modalDialog.focus();
  };

  achievementCards.forEach((card) => {
    const openButton = card.querySelector(".card-open");
    openButton?.addEventListener("click", () => openModal(card.dataset.achievement, openButton));
  });

  modal?.addEventListener("click", (event) => {
    if (event.target.closest("[data-modal-close]")) closeModal();
  });

  document.addEventListener("keydown", (event) => {
    if (!modal || modal.hidden) return;

    if (event.key === "Escape") {
      closeModal();
      return;
    }

    if (event.key !== "Tab" || !modalDialog) return;
    const focusable = getFocusableElements(modalDialog);
    if (!focusable.length) {
      event.preventDefault();
      return;
    }

    const first = focusable[0];
    const last = focusable[focusable.length - 1];
    if (event.shiftKey && document.activeElement === first) {
      event.preventDefault();
      last.focus();
    } else if (!event.shiftKey && document.activeElement === last) {
      event.preventDefault();
      first.focus();
    }
  });
})();
