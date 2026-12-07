/* Тёплые лапы — главная страница */
(function () {
  "use strict";

  const $ = (sel, root = document) => root.querySelector(sel);
  const $$ = (sel, root = document) => Array.from(root.querySelectorAll(sel));

  const FAV_KEY = "tl-favorites";

  function getFavorites() {
    try {
      const saved = JSON.parse(localStorage.getItem(FAV_KEY) || "[]");
      return Array.isArray(saved) ? saved : [];
    } catch (e) {
      return [];
    }
  }

  function setFavorites(list) {
    try { localStorage.setItem(FAV_KEY, JSON.stringify(list)); } catch (e) { /* localStorage может быть недоступен */ }
  }

  function isFavorite(id) {
    return getFavorites().includes(id);
  }

  function syncFavButtons() {
    $$("[data-fav]").forEach(function (btn) {
      const id = btn.getAttribute("data-fav");
      const active = isFavorite(id);
      btn.classList.toggle("is-active", active);
      btn.setAttribute("aria-pressed", active ? "true" : "false");
      const pet = (window.PETS || []).find(function (p) { return p.id === id; });
      if (pet) {
        btn.setAttribute("aria-label", (active ? "Убрать " : "Добавить ") + pet.name + (active ? " из избранного" : " в избранное"));
      }
    });
  }

  function toggleFavorite(id) {
    const list = getFavorites();
    const exists = list.includes(id);
    const next = exists ? list.filter(function (item) { return item !== id; }) : list.concat(id);
    setFavorites(next);
    syncFavButtons();
    const pet = (window.PETS || []).find(function (p) { return p.id === id; });
    if (pet) {
      showToast(exists ? pet.name + " убрали из избранного" : pet.name + " теперь в избранном");
    }
  }

  let toastTimer;
  function showToast(message) {
    const toast = $("#toast");
    if (!toast) return;
    toast.textContent = message;
    toast.classList.add("show");
    clearTimeout(toastTimer);
    toastTimer = setTimeout(function () { toast.classList.remove("show"); }, 3200);
  }

  const speciesIcon = { dog: "i-dog", cat: "i-cat", bird: "i-bird", exotic: "i-sparkle" };

  function petCard(pet) {
    const traits = pet.traits.slice(0, 3).map(function (t) {
      return '<span class="tag">' + t + "</span>";
    }).join("");
    return (
      '<article class="pet-card" data-species="' + pet.species + '">' +
        '<div class="pet-media">' +
          '<img src="' + pet.image + '" width="900" height="1125" alt="' + pet.speciesLabel + " " + pet.name + " — " + pet.breed + '" loading="lazy">' +
          '<span class="pet-badge"><svg class="icon" aria-hidden="true"><use href="#' + (speciesIcon[pet.species] || "i-paw") + '"></use></svg> ' + pet.speciesLabel + "</span>" +
          '<button class="fav" type="button" data-fav="' + pet.id + '" aria-label="Добавить ' + pet.name + ' в избранное" aria-pressed="false">' +
            '<svg class="icon" aria-hidden="true"><use href="#i-heart"></use></svg>' +
          "</button>" +
        "</div>" +
        '<div class="pet-body">' +
          '<div class="pet-name-row"><h3>' + pet.name + '</h3><span class="pet-age">' + pet.age + "</span></div>" +
          '<div class="pet-breed">' + pet.breed + " · " + pet.sex + "</div>" +
          '<p class="pet-short">' + pet.short + "</p>" +
          '<div class="pet-traits">' + traits + "</div>" +
          '<a class="pet-link" href="pets.html?pet=' + pet.id + '">Познакомиться <svg class="icon" aria-hidden="true"><use href="#i-arrow"></use></svg></a>' +
        "</div>" +
      "</article>"
    );
  }

  const featuredIds = ["barney", "yuna", "kleo", "simba", "kesha", "fiona", "rocky", "lu"];

  function renderHomePets(filter) {
    const grid = $("#featured-pets");
    if (!grid) return;
    const all = window.PETS || [];
    let list;
    if (!filter || filter === "all") {
      list = featuredIds.map(function (id) {
        return all.find(function (p) { return p.id === id; });
      }).filter(Boolean);
    } else {
      list = all.filter(function (p) { return p.species === filter; });
    }
    grid.innerHTML = list.map(petCard).join("");
    syncFavButtons();
  }

  function initFilters() {
    const buttons = $$("[data-filter]");
    buttons.forEach(function (btn) {
      btn.addEventListener("click", function () {
        buttons.forEach(function (b) {
          b.classList.toggle("active", b === btn);
          b.setAttribute("aria-pressed", b === btn ? "true" : "false");
        });
        renderHomePets(btn.getAttribute("data-filter"));
      });
    });
  }

  function initFavorites() {
    document.addEventListener("click", function (event) {
      const btn = event.target.closest(".fav[data-fav]");
      if (!btn) return;
      event.preventDefault();
      event.stopPropagation();
      toggleFavorite(btn.getAttribute("data-fav"));
    });
    syncFavButtons();
  }

  function initHeader() {
    const header = $("#site-header");
    const onScroll = function () {
      if (header) header.classList.toggle("scrolled", window.scrollY > 8);
    };
    window.addEventListener("scroll", onScroll, { passive: true });
    onScroll();
  }

  function initMenu() {
    const burger = $(".burger");
    const menu = $("#mobile-menu");
    if (!burger || !menu) return;

    function setOpen(open) {
      burger.setAttribute("aria-expanded", open ? "true" : "false");
      burger.setAttribute("aria-label", open ? "Закрыть меню" : "Открыть меню");
      menu.classList.toggle("open", open);
      document.body.classList.toggle("nav-open", open);
    }

    burger.addEventListener("click", function () {
      setOpen(burger.getAttribute("aria-expanded") !== "true");
    });

    $$("a", menu).forEach(function (link) {
      link.addEventListener("click", function () { setOpen(false); });
    });

    document.addEventListener("keydown", function (event) {
      if (event.key === "Escape") setOpen(false);
    });
  }

  function initReveal() {
    const items = $$(".reveal");
    if (!("IntersectionObserver" in window)) {
      items.forEach(function (el) { el.classList.add("is-visible"); });
      return;
    }
    const observer = new IntersectionObserver(function (entries) {
      entries.forEach(function (entry) {
        if (entry.isIntersecting) {
          entry.target.classList.add("is-visible");
          observer.unobserve(entry.target);
        }
      });
    }, { threshold: 0.12, rootMargin: "0px 0px -40px 0px" });
    items.forEach(function (el) { observer.observe(el); });
  }

  function initDonation() {
    const amounts = $$(".amount-btn");
    const caption = $("#donate-caption");
    if (!amounts.length) return;
    amounts.forEach(function (btn) {
      btn.addEventListener("click", function () {
        amounts.forEach(function (b) { b.classList.toggle("active", b === btn); });
        if (caption) caption.textContent = btn.getAttribute("data-label") || "";
      });
    });

    const donateBtn = $("#donate-btn");
    if (donateBtn) {
      donateBtn.addEventListener("click", function () {
        const active = $(".amount-btn.active");
        const amount = active ? active.getAttribute("data-amount") : "700";
        showToast("Спасибо! " + amount + " ₽ — это демо-макет, платёж пока не подключён.");
      });
    }
  }

  function initFaq() {
    const details = $$(".faq-list details");
    details.forEach(function (item) {
      item.addEventListener("toggle", function () {
        if (!item.open) return;
        details.forEach(function (other) {
          if (other !== item) other.open = false;
        });
      });
    });
  }

  function initYear() {
    $$("[data-year]").forEach(function (el) { el.textContent = new Date().getFullYear(); });
  }

  document.addEventListener("DOMContentLoaded", function () {
    initHeader();
    initMenu();
    initFavorites();
    renderHomePets("all");
    initFilters();
    initReveal();
    initDonation();
    initFaq();
    initYear();
  });
})();
