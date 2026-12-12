
(function () {
  "use strict";

  const ID = "candle-ai-floating-widget";

  const old = document.getElementById(ID);

  if (old) {
    old.remove();
    return;
  }

  const root = document.createElement("div");
  root.id = ID;

  root.style.cssText = `
    position:fixed;
    top:35%;
    right:18px;
    z-index:2147483647;
  `;

  const shadow = root.attachShadow({ mode: "open" });

  shadow.innerHTML = `
    <style>
      * { box-sizing:border-box; }

      .orb {
        width:66px;
        height:66px;
        border-radius:50%;
        border:2px solid #16dcff;
        background:radial-gradient(
          circle at 30% 25%,
          #19465d,#07131e 65%,#02070b
        );
        color:white;
        display:flex;
        flex-direction:column;
        justify-content:center;
        align-items:center;
        box-shadow:0 0 14px #00d9ff,
                   0 0 30px #008cff66;
        cursor:grab;
        touch-action:none;
        padding:0;
      }

      .brand {
        font-size:21px;
        font-weight:900;
        letter-spacing:2px;
      }

      .small {
        font-size:8px;
        color:#62eaff;
      }

      .panel {
        display:none;
        position:absolute;
        right:0;
        top:76px;
        width:235px;
        padding:15px;
        border:1px solid #14dcff;
        border-radius:14px;
        background:#071522;
        color:white;
        font:13px Arial,sans-serif;
        box-shadow:0 0 20px #00bfff55;
      }

      .panel.open { display:block; }

      .heading {
        color:#35e5ff;
        font-size:16px;
        font-weight:bold;
        margin-bottom:12px;
      }

      .status {
        line-height:1.8;
        color:#d9edf5;
      }

      .progress {
        height:5px;
        background:#18313e;
        border-radius:5px;
        margin-top:12px;
        overflow:hidden;
      }

      .bar {
        width:0;
        height:100%;
        background:#16dcff;
      }

      .close {
        width:100%;
        margin-top:12px;
        padding:9px;
        border:0;
        border-radius:7px;
        color:white;
        background:#263744;
      }
    </style>

    <button class="orb" type="button">
      <span class="brand">AM</span>
      <span class="small">CANDLE AI</span>
    </button>

    <section class="panel">
      <div class="heading">AM ANALYSIS PANEL</div>

      <div class="status">
        Status: Ready<br>
        Market Data: Not Connected<br>
        Analysis: Waiting for authorized data
      </div>

      <div class="progress">
        <div class="bar"></div>
      </div>

      <button class="close" type="button">CLOSE</button>
    </section>
  `;

  document.documentElement.appendChild(root);

  const orb = shadow.querySelector(".orb");
  const panel = shadow.querySelector(".panel");
  const status = shadow.querySelector(".status");
  const close = shadow.querySelector(".close");

  let timer = null;
  let longPressed = false;
  let dragging = false;
  let moved = false;

  let startX = 0;
  let startY = 0;
  let initialX = 0;
  let initialY = 0;

  // Long press: 5 seconds
  orb.addEventListener("pointerdown", event => {
    dragging = true;
    moved = false;
    longPressed = false;

    startX = event.clientX;
    startY = event.clientY;

    const rect = root.getBoundingClientRect();

    initialX = rect.left;
    initialY = rect.top;

    orb.setPointerCapture(event.pointerId);

    timer = setTimeout(() => {
      if (!moved) {
        longPressed = true;
        panel.classList.add("open");
      }
    }, 5000);
  });

  // Drag support
  orb.addEventListener("pointermove", event => {
    if (!dragging) return;

    const dx = event.clientX - startX;
    const dy = event.clientY - startY;

    if (Math.abs(dx) > 7 || Math.abs(dy) > 7) {
      moved = true;
      clearTimeout(timer);
    }

    if (!moved) return;

    const maxX = window.innerWidth - root.offsetWidth;
    const maxY = window.innerHeight - orb.offsetHeight;

    root.style.left =
      Math.max(0, Math.min(maxX, initialX + dx)) + "px";

    root.style.top =
      Math.max(0, Math.min(maxY, initialY + dy)) + "px";

    root.style.right = "auto";
  });

  // Release pointer
  orb.addEventListener("pointerup", () => {
    dragging = false;
    clearTimeout(timer);
  });

  orb.addEventListener("pointercancel", () => {
    dragging = false;
    clearTimeout(timer);
  });

  // Single tap: check for authorized market data
  orb.addEventListener("click", () => {
    if (moved || longPressed) {
      moved = false;
      longPressed = false;
      return;
    }

    status.innerHTML =
      "Status: Checking data availability...<br>" +
      "Market Data: DATA UNAVAILABLE<br>" +
      "Analysis Result: Not generated.<br>" +
      "An authorized OHLC data source is required.";
  });

  close.addEventListener("click", () => {
    panel.classList.remove("open");
  });

})();
