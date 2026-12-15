/**
 * @file
 * AdTRUE UI behaviors for Drupal 7: attach after every page load and AJAX insert,
 * detach before Drupal removes markup. Add to the theme .info: scripts[] = js/adtrue_ui.js
 * (after adtrue-ui/adtrue.js). Works next to jQuery and existing Drupal.behaviors.
 */
(function (Drupal) {
  /**
   * The element, document or fragment nodes in a behavior's context. After an AJAX insert Drupal 7 passes a jQuery
   * object (which may hold text nodes), not a DOM node.
   */
  function nodes(context) {
    var list = context && context.jquery ? context.toArray() : [context];
    var out = [];
    for (var i = 0; i < list.length; i++) {
      var n = list[i];
      if (n && (n.nodeType === 1 || n.nodeType === 9 || n.nodeType === 11)) out.push(n);
    }
    return out;
  }

  Drupal.behaviors.adtrueUi = {
    attach: function (context) {
      if (!window.AdtrueUI) return;
      nodes(context).forEach(function (n) { window.AdtrueUI.init(n); });
    },
    detach: function (context, settings, trigger) {
      if (trigger !== "unload" || !window.AdtrueUI) return;
      nodes(context).forEach(function (n) { window.AdtrueUI.destroy(n); });
    }
  };

  /**
   * Core's tabledrag.js adds a.tabledrag-handle to each draggable row once the page loads: give it the
   * at-drag-handle look (grip icon from the theme's sprite, Drupal.settings.adtrueUi.sprite), a name
   * for screen readers, and data-dragging on the row while it moves.
   */
  var dropListening = false;
  Drupal.behaviors.adtrueTabledrag = {
    attach: function (context, settings) {
      var sprite = settings && settings.adtrueUi && settings.adtrueUi.sprite;
      if (!sprite) return;
      // "!name", not "@name": aria-label is set as text, so Drupal.t's HTML escaping would show "&amp;".
      var t = Drupal.t || function (text, args) { return text.replace("!name", args["!name"]); };
      var handles = [];
      nodes(context).forEach(function (n) {
        Array.prototype.push.apply(handles, n.querySelectorAll("a.tabledrag-handle:not(.at-drag-handle)"));
      });
      handles.forEach(function (handle) {
        var name = (handle.parentNode.textContent || "").replace(/\s+/g, " ").trim();
        handle.classList.add("at-drag-handle");
        handle.setAttribute("aria-label", t("Drag to reorder: !name", { "!name": name }));
        var ns = "http" + "://www.w3.org/2000/svg";
        var svg = document.createElementNS(ns, "svg");
        svg.setAttribute("class", "at-icon");
        svg.setAttribute("width", "16");
        svg.setAttribute("height", "16");
        svg.setAttribute("aria-hidden", "true");
        svg.setAttribute("focusable", "false");
        var use = document.createElementNS(ns, "use");
        use.setAttribute("href", sprite + "#at-icon-grip-vertical");
        svg.appendChild(use);
        while (handle.firstChild) handle.removeChild(handle.firstChild);
        handle.appendChild(svg);
        var start = function () {
          var row = handle.closest("tr");
          if (row) row.setAttribute("data-dragging", "");
        };
        handle.addEventListener("mousedown", start);
        handle.addEventListener("touchstart", start);
      });
      if (!dropListening) {
        dropListening = true;
        var end = function () {
          Array.prototype.forEach.call(document.querySelectorAll("tr[data-dragging]"), function (row) {
            row.removeAttribute("data-dragging");
          });
        };
        document.addEventListener("mouseup", end);
        document.addEventListener("touchend", end);
      }
    }
  };
})(Drupal);
