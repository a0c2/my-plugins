(function (exports) {
  "use strict";
  var v = typeof vendetta !== "undefined" ? vendetta : window.vendetta;
  var metro = v.metro, common = metro.common;
  var React = common.React, RN = common.ReactNative;
  var storage = v.plugin.storage;

  function getStore() {
    var names = ["RecentMentionsStore", "RecentMentionStore"];
    for (var i = 0; i < names.length; i++) {
      try { var s = metro.findByStoreName(names[i]); if (s) return s; } catch (e) {}
    }
    try { return metro.findByProps("getMentions"); } catch (e) { return null; }
  }

  function getMentions() {
    try {
      var s = getStore();
      var l = (s && s.getMentions && s.getMentions()) || [];
      return Array.prototype.slice.call(l).sort(function (a, b) { return a.id < b.id ? 1 : -1; });
    } catch (e) { return []; }
  }

  function Panel() {
    storage.seen = storage.seen || {};
    var mentions = getMentions();
    var snap = React.useState(function () { return Object.assign({}, storage.seen); })[0];
    React.useEffect(function () {
      mentions.forEach(function (m) { storage.seen[m.id] = true; });
    }, []);

    var h = React.createElement;
    function row(m, isNew) {
      var a = m.author || {};
      return h(RN.View, { key: m.id, style: { padding: 12, marginBottom: 6, borderRadius: 10, backgroundColor: isNew ? "#5865F244" : "#00000044" } },
        h(RN.Text, { style: { color: "#fff", fontWeight: "bold" } }, (a.globalName || a.username || "?") + (isNew ? "  - NEW" : "")),
        h(RN.Text, { style: { color: "#ccc" }, numberOfLines: 2 }, m.content || "")
      );
    }
    var fresh = mentions.filter(function (m) { return !snap[m.id]; });
    var old = mentions.filter(function (m) { return snap[m.id]; });
    var title = function (t) { return h(RN.Text, { key: t, style: { color: "#fff", fontSize: 16, fontWeight: "bold", margin: 8 } }, t); };

    var kids = [];
    if (!mentions.length) kids.push(h(RN.Text, { key: "e", style: { color: "#ccc", padding: 16 } }, "No mentions"));
    if (fresh.length) { kids.push(title("New (" + fresh.length + ")")); fresh.forEach(function (m) { kids.push(row(m, true)); }); }
    if (old.length) { kids.push(title("Earlier")); old.forEach(function (m) { kids.push(row(m, false)); }); }
    return h(RN.ScrollView, { style: { flex: 1, padding: 8 } }, kids);
  }

  exports.settings = Panel;
  exports.onLoad = function () {};
  exports.onUnload = function () {};
  return exports;
})({}):
