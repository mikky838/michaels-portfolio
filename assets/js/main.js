(function () {
  "use strict";

  var root = document.documentElement;

  /* ------------------------------------------------------------------
     Footer year
     ------------------------------------------------------------------ */
  var year = document.getElementById("year");
  if (year) year.textContent = new Date().getFullYear();

  /* ------------------------------------------------------------------
     Theme toggle
     ------------------------------------------------------------------ */
  var toggle = document.getElementById("themeToggle");

  function syncToggleLabel() {
    var isDark = root.getAttribute("data-theme") === "dark";
    toggle.setAttribute("aria-label", isDark ? "Switch to light theme" : "Switch to dark theme");
    var meta = document.querySelector('meta[name="theme-color"]');
    if (meta) meta.setAttribute("content", isDark ? "#0B1222" : "#F4F6FA");
  }

  if (toggle) {
    syncToggleLabel();
    toggle.addEventListener("click", function () {
      var next = root.getAttribute("data-theme") === "dark" ? "light" : "dark";
      root.setAttribute("data-theme", next);
      try { localStorage.setItem("theme", next); } catch (e) {}
      syncToggleLabel();
    });
  }

  /* ------------------------------------------------------------------
     Hero chart: pizzas sold by hour of day (from the 2015 pizza dataset)
     Source: pizza_sales.xlsx, sum of quantity grouped by hour of order_time.
     Hours before 11am and after 10pm hold fewer than 100 pizzas in total
     and are left out.
     ------------------------------------------------------------------ */
  var HOURLY = [
    { hour: 11, pizzas: 2728 },
    { hour: 12, pizzas: 6776 },
    { hour: 13, pizzas: 6413 },
    { hour: 14, pizzas: 3613 },
    { hour: 15, pizzas: 3216 },
    { hour: 16, pizzas: 4239 },
    { hour: 17, pizzas: 5211 },
    { hour: 18, pizzas: 5417 },
    { hour: 19, pizzas: 4406 },
    { hour: 20, pizzas: 3534 },
    { hour: 21, pizzas: 2545 },
    { hour: 22, pizzas: 1386 }
  ];
  var PEAK_THRESHOLD = 5000;
  var AXIS_MAX = 7000;
  var AXIS_TICKS = [0, 2000, 4000, 6000];

  function hourLabel(h, short) {
    var suffix = h >= 12 ? "pm" : "am";
    var h12 = h % 12 === 0 ? 12 : h % 12;
    return short ? h12 + (h >= 12 ? "p" : "a") : h12 + suffix;
  }

  function fmt(n) { return n.toLocaleString("en-US"); }

  var chart = document.getElementById("hourChart");
  var readout = document.getElementById("chartReadout");

  if (chart && readout) {
    var peak = HOURLY.reduce(function (a, b) { return b.pizzas > a.pizzas ? b : a; });
    var defaultText = "Busiest hour: " + hourLabel(peak.hour) + ", " + fmt(peak.pizzas) + " pizzas";
    readout.textContent = defaultText;

    var grid = document.createElement("div");
    grid.className = "plot-grid";

    AXIS_TICKS.forEach(function (t) {
      var line = document.createElement("div");
      line.className = "plot-line";
      line.style.bottom = (t / AXIS_MAX * 100) + "%";
      var label = document.createElement("span");
      label.textContent = t === 0 ? "0" : (t / 1000) + "k";
      line.appendChild(label);
      grid.appendChild(line);
    });

    var bars = document.createElement("ol");
    bars.className = "bars";
    bars.style.setProperty("--n", HOURLY.length);
    bars.setAttribute("aria-label", "Pizzas sold by hour of day");

    var hours = document.createElement("ol");
    hours.className = "hours";
    hours.style.setProperty("--n", HOURLY.length);
    hours.setAttribute("aria-hidden", "true");

    HOURLY.forEach(function (d, i) {
      var li = document.createElement("li");
      var btn = document.createElement("button");
      btn.type = "button";
      btn.className = "col" + (d.hour === 12 || d.hour === 13 ? " is-lunch" : (d.hour === 17 || d.hour === 18 ? " is-eve" : ""));
      btn.setAttribute("aria-label", hourLabel(d.hour) + ": " + fmt(d.pizzas) + " pizzas");

      var fill = document.createElement("span");
      fill.className = "fill";
      fill.style.setProperty("--h", (d.pizzas / AXIS_MAX * 100) + "%");
      fill.style.setProperty("--i", i);
      btn.appendChild(fill);

      var show = function () {
        readout.textContent = hourLabel(d.hour) + ": " + fmt(d.pizzas) + " pizzas";
      };
      var reset = function () { readout.textContent = defaultText; };
      btn.addEventListener("pointerenter", show);
      btn.addEventListener("focus", show);
      btn.addEventListener("pointerleave", reset);
      btn.addEventListener("blur", reset);

      li.appendChild(btn);
      bars.appendChild(li);

      var tick = document.createElement("li");
      tick.textContent = hourLabel(d.hour, true);
      hours.appendChild(tick);
    });

    grid.appendChild(bars);
    chart.textContent = "";
    chart.appendChild(grid);
    chart.appendChild(hours);
  }

  /* ------------------------------------------------------------------
     Lightbox for dashboard screenshots
     ------------------------------------------------------------------ */
  var dialog = document.getElementById("lightbox");
  var dialogImg = document.getElementById("lightboxImg");
  var dialogTitle = document.getElementById("lightboxTitle");

  if (dialog && typeof dialog.showModal === "function") {
    document.querySelectorAll(".media-btn").forEach(function (btn) {
      btn.addEventListener("click", function () {
        var thumb = btn.querySelector("img");
        dialogImg.src = thumb ? thumb.src : "";
        dialogImg.alt = thumb ? thumb.alt : "";
        dialogTitle.textContent = btn.getAttribute("data-title") || "";
        dialog.showModal();
      });
    });

    // Clicking the dark backdrop closes the dialog
    dialog.addEventListener("click", function (e) {
      if (e.target === dialog) dialog.close();
    });
  } else {
    // Older browsers: open the image in a new tab instead
    document.querySelectorAll(".media-btn").forEach(function (btn) {
      btn.addEventListener("click", function () {
        
      });
    });
  }
})();
