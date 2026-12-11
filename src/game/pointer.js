(() => {
  "use strict";

  function bindPointer(surface, { compare, drop }) {
    let drag = null;
    let ghost = null;
    let hovered = null;
    let swallowedClick = null;

    function clearTarget() {
      hovered?.classList.remove("is-drop-over");
      hovered = null;
    }

    function clearDrag() {
      clearTarget();
      ghost?.remove();
      ghost = null;
      drag = null;
    }

    function updateComparison(event) {
      const area = drag.source.getBoundingClientRect();
      compare(100 * (event.clientX - area.left) / area.width);
    }

    function targetAt(event) {
      const candidate = document.elementFromPoint(event.clientX, event.clientY)?.closest("[data-drop]");
      return candidate && !candidate.disabled && candidate.dataset.drop === drag.type ? candidate : null;
    }

    surface.addEventListener("pointerdown", (event) => {
      if (!event.isPrimary || event.button !== 0 || drag) return;
      const source = event.target.closest("[data-drag], #photo-compare");
      if (!source || source.disabled) return;
      swallowedClick = null;
      drag = {
        source, type: source.dataset.drag || "comparison",
        x: event.clientX, y: event.clientY, pointer: event.pointerId, moved: false
      };
      if (drag.type === "comparison") {
        surface.setPointerCapture(event.pointerId);
        updateComparison(event);
      }
    });

    surface.addEventListener("pointermove", (event) => {
      if (!drag || drag.pointer !== event.pointerId) return;
      if (drag.type === "comparison") {
        updateComparison(event);
        return;
      }
      if (!drag.moved && Math.hypot(event.clientX - drag.x, event.clientY - drag.y) < 7) return;
      if (!drag.moved) {
        drag.moved = true;
        surface.setPointerCapture(event.pointerId);
        ghost = document.createElement("span");
        ghost.className = `drag-ghost drag-${drag.type}`;
        ghost.setAttribute("aria-hidden", "true");
        ghost.textContent = drag.type === "map" ? "●" : globalThis.CourtyardLocale.text("وصّل هنا", "Connect here");
        document.body.append(ghost);
      }
      ghost.style.transform = `translate(${event.clientX}px, ${event.clientY}px) translate(-50%, -50%)`;
      const target = targetAt(event);
      if (target !== hovered) {
        clearTarget();
        hovered = target;
        hovered?.classList.add("is-drop-over");
      }
    });

    window.addEventListener("pointerup", (event) => {
      if (!drag || drag.pointer !== event.pointerId) return;
      if (drag.type === "comparison") {
        updateComparison(event);
      } else if (drag.moved) {
        const target = targetAt(event);
        const type = drag.type;
        const source = drag.source.dataset.value;
        swallowedClick = drag.source;
        clearDrag();
        if (target) drop(type, source, target.dataset.value);
        return;
      }
      clearDrag();
    });

    window.addEventListener("pointercancel", (event) => {
      if (event.pointerId === drag?.pointer) clearDrag();
    });

    surface.addEventListener("click", (event) => {
      if (swallowedClick && swallowedClick.contains(event.target)) {
        event.preventDefault();
        event.stopPropagation();
      }
      swallowedClick = null;
    }, true);
  }

  globalThis.bindCourtyardPointer = bindPointer;
})();
