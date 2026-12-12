
(function () {
  "use strict";

  const ROOT_ID = "candle-ai-floating-widget";

  // Prevent duplicate widgets
  if (document.getElementById(ROOT_ID)) {
    return;
  }

  const root = document.createElement("div");
  root.id = ROOT_ID;

  root.style.cssText = `
    position: fixed;
    top: 35%;
    right: 18px;
    z-index: 2147483647;
    font-family: Arial, sans-serif;
    user-select: none;
  `;

  const shadow = root.attachShadow({ mode: "closed" });

  shadow.innerHTML = `
    <style>
      * {
        box-sizing: border-box;
      }

      .orb {
        width: 66px;
        height: 66px;
        border-radius: 50%;
        border: 2px solid #19dfff;
        background:
          radial-gradient(circle at 30% 25%,
            #183e55,
            #07131f 65%,
            #02070d);
        color: #ffffff;
        box-shadow:
          0 0 12px #00cfff,
          0 0 30px #008cff55,
          inset 0 0 12px #00cfff55;
        display: flex;
        align-items: center;
        justify-content: center;
        flex-direction: column;
        cursor: grab;
        touch-action: none;
      }

      .orb:active {
        cursor: grabbing;
      }

      .brand {
        font-size: 20px;
        font-weight: 900;
        letter-spacing: 2px;
      }

      .status {
        font-size: 8px;
        color: #62eaff;
        margin-top: 3px;
      }

      .panel {
        display: none;
        width: 235px;
        margin-top: 10px;
        padding: 15px;
        color: white;
        background: #081522f5;
        border: 1px solid #12cfff;
        border-radius: 14px;
        box-shadow: 0 0 20px #00bfff55;
      }

      .panel.open {
        display: block;
      }

      .heading {
        font-size: 15px;
        font-weight: bold;
        margin-bottom: 12px;
        color: #38e5ff;
      }

      .message {
        font-size: 12px;
        line-height: 1.7;
        color: #d6e8f2;
      }

      .close {
        width: 100%;
        margin-top: 12px;
        padding: 9px;
        background: #12364b;
        color: white;
        border: 1px solid #20dfff;
        border-radius: 8px;
        cursor: pointer;
      }

      .remove {
        display: block;
        margin: 10px auto 0;
        background: transparent;
        color: #91a9b8;
        border: none;
        font-size: 10px;
        cursor: pointer;
      }
    </style>

    <button class="orb" aria-label="Open CANDLE AI">
      <span class="brand">AM</span>
      <span class="status">CANDLE AI</span>
    </button>

    <div class="panel">
      <div class="heading">CANDLE-AI</div>

      <div class="message">
        <strong>Status:</strong> Interface Active<br><br>
        Screenshot upload: Not required for this interface.<br><br>
        <strong>Chart data:</strong> Not connected.<br><br>
        No market analysis is available until an authorized
        OHLC data source is connected.
      </div>

      <button class="close">Close Panel</button>
      <button class="remove">Remove Widget</button>
    </div>
  `;

  document.documentElement.appendChild(root);

  const orb = shadow.querySelector(".orb");
  const panel = shadow.querySelector(".panel");
  const close = shadow.querySelector(".close");
  const remove = shadow.querySelector(".remove");

  orb.addEventListener("click", function () {
    panel.classList.toggle("open");
  });

  close.addEventListener("click", function () {
    panel.classList.remove("open");
  });

  remove.addEventListener("click", function () {
    root.remove();
  });

  // Floating drag support
  let dragging = false;
  let moved = false;
  let startX = 0;
  let startY = 0;
  let initialX = 0;
  let initialY = 0;

  orb.addEventListener("pointerdown", function (event) {
    dragging = true;
    moved = false;

    startX = event.clientX;
    startY = event.clientY;

    const rect = root.getBoundingClientRect();
    initialX = rect.left;
    initialY = rect.top;

    orb.setPointerCapture(event.pointerId);
  });

  orb.addEventListener("pointermove", function (event) {
    if (!dragging) return;

    const dx = event.clientX - startX;
    const dy = event.clientY - startY;

    if (Math.abs(dx) > 5 || Math.abs(dy) > 5) {
      moved = true;
    }

    if (!moved) return;

    const maxX = window.innerWidth - root.offsetWidth;
    const maxY = window.innerHeight - root.offsetHeight;

    root.style.left =
      Math.max(0, Math.min(maxX, initialX + dx)) + "px";

    root.style.top =
      Math.max(0, Math.min(maxY, initialY + dy)) + "px";

    root.style.right = "auto";
  });

  orb.addEventListener("pointerup", function () {
    dragging = false;
  });

  orb.addEventListener("pointercancel", function () {
    dragging = false;
  });

})();
