/**
 * @file
 * AdTRUE UI behaviors for Drupal 7: attach after every page load and AJAX insert,
 * detach before Drupal removes markup. Add to the theme .info: scripts[] = js/adtrue_ui.js
 * (after adtrue-ui/adtrue.js). Works next to jQuery and existing Drupal.behaviors.
 */
(function (Drupal) {
  Drupal.behaviors.adtrueUi = {
    attach: function (context) {
      if (window.AdtrueUI) window.AdtrueUI.init(context);
    },
    detach: function (context, settings, trigger) {
      if (trigger === "unload" && window.AdtrueUI) window.AdtrueUI.destroy(context);
    }
  };
})(Drupal);
