/* Тёплые лапы — каталог животных */
(function () {
  "use strict";

  const $ = (sel, root = document) => root.querySelector(sel);
  const $$ = (sel, root = document) => Array.from(root.querySelectorAll(sel));
  const PETS = window.PETS || [];
  const FAV_KEY = "tl-favorites";

  const state = {
    species: "all",
    search: "",
    sort: "default",
    favoritesOnly: false
  };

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
      const pet = PETS.find(function (p) { return p.id === id; });
      if (pet) {
        btn.setAttribute("aria-label", (active ? "Убрать " : "Добавить ") + pet.name + (active ? " из избранного" : " в избранное"));
      }
    });
    const counter = $("#fav-count");
    if (counter) counter.textContent = String(getFavorites().length);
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

  function toggleFavorite(id) {
    const list = getFavorites();
    const exists = list.includes(id);
    const next = exists ? list.filter(function (item) { return item !== id; }) : list.concat(id);
    setFavorites(next);
    syncFavButtons();
    const pet = PETS.find(function (p) { return p.id === id; });
    if (pet) showToast(exists ? pet.name + " убрали из избранного" : pet.name + " теперь в избранном");
    if (state.favoritesOnly) render();
  }

  const speciesIcon = { dog: "i-dog", cat: "i-cat", bird: "i-bird", exotic: "i-sparkle" };

  function plural(n, forms) {
    const abs = Math.abs(n) % 100;
    const last = abs % 10;
    if (abs > 10 && abs < 20) return forms[2];
    if (last > 1 && last < 5) return forms[1];
    if (last === 1) return forms[0];
    return forms[2];
  }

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
          '<a class="pet-link" href="?pet=' + pet.id + '" data-open-pet="' + pet.id + '">Познакомиться <svg class="icon" aria-hidden="true"><use href="#i-arrow"></use></svg></a>' +
        "</div>" +
      "</article>"
    );
  }

  function filteredPets() {
    const q = state.search.trim().toLowerCase();
    const favorites = getFavorites();
    let list = PETS.filter(function (pet) {
      if (state.species !== "all" && pet.species !== state.species) return false;
      if (state.favoritesOnly && !favorites.includes(pet.id)) return false;
      if (!q) return true;
      const haystack = [pet.name, pet.breed, pet.short, pet.story, pet.traits.join(" "), pet.speciesLabel].join(" ").toLowerCase();
      return haystack.indexOf(q) !== -1;
    });

    if (state.sort === "age-asc") list = list.slice().sort(function (a, b) { return a.ageMonths - b.ageMonths; });
    if (state.sort === "age-desc") list = list.slice().sort(function (a, b) { return b.ageMonths - a.ageMonths; });
    if (state.sort === "name") list = list.slice().sort(function (a, b) { return a.name.localeCompare(b.name, "ru"); });
    return list;
  }

  function render() {
    const grid = $("#pets-grid");
    const empty = $("#pets-empty");
    const count = $("#result-count");
    if (!grid) return;

    const list = filteredPets();
    grid.innerHTML = list.map(petCard).join("");

    if (empty) empty.classList.toggle("visible", list.length === 0);
    if (count) {
      count.textContent = list.length === 0
        ? "Ничего не найдено"
        : list.length + " " + plural(list.length, ["животное", "животных", "животных"]);
    }
    syncFavButtons();
  }

  function setSpecies(species) {
    state.species = species;
    $$(".toolbar-filters [data-filter]").forEach(function (btn) {
      const active = btn.getAttribute("data-filter") === species;
      btn.classList.toggle("active", active);
      btn.setAttribute("aria-pressed", active ? "true" : "false");
    });
    render();
  }

  function initToolbar() {
    $$(".toolbar-filters [data-filter]").forEach(function (btn) {
      btn.addEventListener("click", function () { setSpecies(btn.getAttribute("data-filter")); });
    });

    const search = $("#pet-search");
    if (search) {
      search.addEventListener("input", function () {
        state.search = search.value;
        render();
      });
    }

    const sort = $("#pet-sort");
    if (sort) {
      sort.addEventListener("change", function () {
        state.sort = sort.value;
        render();
      });
    }

    const favToggle = $("#fav-toggle");
    if (favToggle) {
      favToggle.addEventListener("click", function () {
        state.favoritesOnly = !state.favoritesOnly;
        favToggle.classList.toggle("is-active", state.favoritesOnly);
        favToggle.setAttribute("aria-pressed", state.favoritesOnly ? "true" : "false");
        render();
      });
    }

    const reset = $("#reset-filters");
    if (reset) {
      reset.addEventListener("click", function () {
        state.search = "";
        state.sort = "default";
        state.favoritesOnly = false;
        if (search) search.value = "";
        if (sort) sort.value = "default";
        if (favToggle) {
          favToggle.classList.remove("is-active");
          favToggle.setAttribute("aria-pressed", "false");
        }
        setSpecies("all");
      });
    }
  }

  function fact(label, value) {
    return '<div class="fact"><span>' + label + "</span><b>" + value + "</b></div>";
  }

  function modalTemplate(pet) {
    const traits = pet.traits.map(function (t) { return '<span class="tag">' + t + "</span>"; }).join("");
    return (
      '<div class="modal-media">' +
        '<img src="' + pet.image + '" width="900" height="1125" alt="' + pet.speciesLabel + " " + pet.name + " — " + pet.breed + '">' +
        '<span class="modal-media-note">ждёт знакомства</span>' +
      "</div>" +
      '<div class="modal-content">' +
        '<div class="modal-head">' +
          "<div>" +
            '<span class="modal-kicker">' + pet.speciesLabel + " · " + pet.status + "</span>" +
            '<h2 class="modal-title" id="modal-title">' + pet.name + "</h2>" +
            '<div class="modal-sub">' + pet.breed + " · " + pet.sex + " · " + pet.age + "</div>" +
          "</div>" +
          '<button class="fav" type="button" data-fav="' + pet.id + '" aria-label="Добавить ' + pet.name + ' в избранное" aria-pressed="false">' +
            '<svg class="icon" aria-hidden="true"><use href="#i-heart"></use></svg>' +
          "</button>" +
        "</div>" +
        '<div class="modal-facts">' +
          fact("Возраст", pet.age) +
          fact("Размер", pet.size) +
          fact("Вес", pet.weight) +
          fact("Пол", pet.sex) +
        "</div>" +
        '<p class="modal-story">' + pet.story + "</p>" +
        '<div class="modal-traits">' + traits + "</div>" +
        '<div class="modal-form">' +
          "<h3>Хочу познакомиться</h3>" +
          "<p>Оставьте контакты — куратор " + pet.name + " свяжется с вами и всё расскажет.</p>" +
          '<form id="adoption-form" novalidate>' +
            '<div class="form-grid">' +
              '<div class="field"><label for="f-name">Как вас зовут</label><input id="f-name" name="name" type="text" autocomplete="name" placeholder="Имя" required></div>' +
              '<div class="field"><label for="f-phone">Телефон</label><input id="f-phone" name="phone" type="tel" autocomplete="tel" placeholder="+7 (___) ___-__-__" required></div>' +
              '<div class="field full"><label for="f-comment">Пара слов о себе</label><textarea id="f-comment" name="comment" placeholder="Квартира или дом, есть ли другие животные, когда удобно приехать"></textarea></div>' +
              '<label class="consent full"><input type="checkbox" required><span>Согласен на обработку персональных данных. Это демо-форма, данные никуда не отправляются.</span></label>' +
            "</div>" +
            '<div class="form-actions">' +
              '<button class="btn btn-primary" type="submit">Отправить заявку <svg class="icon icon-arrow" aria-hidden="true"><use href="#i-arrow"></use></svg></button>' +
              '<span class="form-note">Ответим в течение дня.<br>Без звонков в час ночи.</span>' +
            "</div>" +
          "</form>" +
          '<div class="form-success" id="form-success">' +
            '<span class="form-success-icon"><svg class="icon" aria-hidden="true"><use href="#i-check"></use></svg></span>' +
            "<h3>Заявка отправлена</h3>" +
            "<p>Спасибо! Куратор " + pet.name + " свяжется с вами в течение дня. А пока можно ещё раз посмотреть фото — мы не против.</p>" +
          "</div>" +
        "</div>" +
      "</div>"
    );
  }

  function openPet(id, updateUrl) {
    const pet = PETS.find(function (p) { return p.id === id; });
    const dialog = $("#pet-modal");
    const body = $("#modal-grid");
    if (!pet || !dialog || !body) return;

    body.innerHTML = modalTemplate(pet);
    syncFavButtons();

    if (!dialog.open) {
      dialog.showModal();
      document.body.classList.add("modal-open");
    }

    const form = $("#adoption-form");
    if (form) {
      form.addEventListener("submit", function (event) {
        event.preventDefault();
        if (!form.checkValidity()) {
          form.reportValidity();
          return;
        }
        const submit = form.querySelector('button[type="submit"]');
        if (submit) {
          submit.disabled = true;
          submit.textContent = "Отправляем…";
        }
        setTimeout(function () {
          form.classList.add("hidden");
          const success = $("#form-success");
          if (success) success.classList.add("visible");
        }, 650);
      });
    }

    if (updateUrl !== false) {
      const url = new URL(window.location.href);
      url.searchParams.set("pet", id);
      history.replaceState(null, "", url.pathname + url.search + url.hash);
    }
    const closeBtn = $("#modal-close");
    if (closeBtn) closeBtn.focus();
  }

  function closeModal() {
    const dialog = $("#pet-modal");
    if (!dialog) return;
    if (dialog.open) dialog.close();
  }

  function initModal() {
    const dialog = $("#pet-modal");
    if (!dialog) return;

    document.addEventListener("click", function (event) {
      const fav = event.target.closest(".fav[data-fav]");
      if (fav) {
        event.preventDefault();
        event.stopPropagation();
        toggleFavorite(fav.getAttribute("data-fav"));
        return;
      }

      const opener = event.target.closest("[data-open-pet]");
      if (opener) {
        event.preventDefault();
        openPet(opener.getAttribute("data-open-pet"));
      }
    });

    const closeBtn = $("#modal-close");
    if (closeBtn) closeBtn.addEventListener("click", closeModal);

    dialog.addEventListener("click", function (event) {
      if (event.target === dialog) closeModal();
    });

    dialog.addEventListener("close", function () {
      document.body.classList.remove("modal-open");
      const url = new URL(window.location.href);
      if (url.searchParams.has("pet")) {
        url.searchParams.delete("pet");
        history.replaceState(null, "", url.pathname + (url.search ? url.search : "") + url.hash);
      }
    });

    const deepId = new URLSearchParams(window.location.search).get("pet");
    if (deepId && PETS.some(function (p) { return p.id === deepId; })) {
      openPet(deepId, false);
    }
  }

  function initYear() {
    $$("[data-year]").forEach(function (el) { el.textContent = new Date().getFullYear(); });
  }

  document.addEventListener("DOMContentLoaded", function () {
    render();
    initToolbar();
    initModal();
    initYear();
  });
})();
