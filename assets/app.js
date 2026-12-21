/* Rendern der Übungsaufgaben, Formelsatz mit KaTeX. */
(function () {
  "use strict";

  function renderMath(el) {
    if (!window.renderMathInElement) return;
    window.renderMathInElement(el, {
      delimiters: [
        { left: "$$", right: "$$", display: true },
        { left: "$", right: "$", display: false },
      ],
      throwOnError: false,
    });
  }

  const SACH_KEY = "zsw-iw-sachbezug";
  const taskData = new WeakMap();
  let sachbezugAktiv = true;

  function article(task, data, mitSachbezug) {
    const hilfsmittel = task.hilfsmittel || (task.teil === "A" ? "ohne Hilfsmittel" : "mit MMS (GeoGebra Suite)");
    const punkte = task.punkte || (task.teil === "A" ? "5 Punkte" : "30 Punkte");
    const aufgabe = mitSachbezug && data.aufgabeSach ? data.aufgabeSach : data.aufgabe;
    return `
      <header>
        <span class="nr">${task.nr}</span>
        <h3>${task.titel}</h3>
        <span class="be">${punkte}</span>
      </header>
      <p class="meta">${task.typ} · ${task.thema} · ${hilfsmittel}</p>
      <div class="aufgabe-text">${aufgabe}</div>
      <div class="aktionen no-print"><button type="button" data-act="neu">Neue Zahlen</button></div>
      <details class="loesung">
        <summary>Lösung anzeigen</summary>
        <div class="loesung-body">${data.loesung}</div>
      </details>`;
  }

  function paint(task, host, data) {
    host.classList.add("aufgabe");
    host.innerHTML = article(task, data, sachbezugAktiv);
    renderMath(host);
    host.querySelector('[data-act="neu"]').addEventListener("click", () => mount(task, host));
  }

  function mount(task, host) {
    let data;
    try {
      data = task.gen();
    } catch (err) {
      host.innerHTML = `<p class="hinweis">Aufgabe konnte nicht erzeugt werden: ${err.message}</p>`;
      console.error(err);
      return;
    }
    taskData.set(host, data);
    paint(task, host, data);
  }

  document.addEventListener("DOMContentLoaded", () => {
    renderMath(document.body);
    const sachToggle = document.getElementById("sachbezug");
    if (sachToggle) {
      try {
        const saved = localStorage.getItem(SACH_KEY);
        if (saved !== null) sachbezugAktiv = saved !== "0";
      } catch (err) {
        /* localStorage nicht verfügbar: Standard (an) bleibt aktiv */
      }
      sachToggle.checked = sachbezugAktiv;
    }

    const tasks = [].concat(window.MATRIX_TASKS || [], window.ANALYSIS_TASKS || [], window.IW_TASKS || []);
    const hosts = [];
    tasks.forEach((task) => {
      const host = document.querySelector(`[data-task="${task.id}"]`);
      if (!host) return;
      hosts.push({ task, host });
      mount(task, host);
    });

    if (sachToggle) {
      sachToggle.addEventListener("change", () => {
        sachbezugAktiv = sachToggle.checked;
        try {
          localStorage.setItem(SACH_KEY, sachbezugAktiv ? "1" : "0");
        } catch (err) {
          /* Speichern optional */
        }
        hosts.forEach(({ task, host }) => {
          const data = taskData.get(host);
          if (data) paint(task, host, data);
        });
      });
    }

    const alle = document.getElementById("alle-neu");
    if (alle) {
      alle.addEventListener("click", () => hosts.forEach(({ task, host }) => mount(task, host)));
    }

    // Nach dem Rendern der Aufgaben/Formeln zum URL-Anker springen
    const jumpToHash = () => {
      if (!location.hash) return;
      const target = document.getElementById(decodeURIComponent(location.hash.slice(1)));
      if (target) target.scrollIntoView();
    };
    requestAnimationFrame(jumpToHash);
    window.addEventListener("hashchange", jumpToHash);

    // Inhaltsverzeichnis: aktuellen Abschnitt hervorheben
    const links = [...document.querySelectorAll(".toc a")];
    const sections = links.map((a) => document.querySelector(a.getAttribute("href"))).filter(Boolean);
    if ("IntersectionObserver" in window && sections.length) {
      const io = new IntersectionObserver((entries) => {
        entries.forEach((e) => {
          if (!e.isIntersecting) return;
          links.forEach((a) => a.classList.toggle("aktiv", a.getAttribute("href") === "#" + e.target.id));
        });
      }, { rootMargin: "-15% 0px -70% 0px" });
      sections.forEach((s) => io.observe(s));
    }
  });
})();
