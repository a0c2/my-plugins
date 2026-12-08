(function (exports) {
  "use strict";
  const { findByProps, findByStoreName } = vendetta.metro;
  const { React, ReactNative: RN } = vendetta.metro.common;
  const { storage } = vendetta.plugin;
  const { showToast } = vendetta.ui.toasts;

  function getStore() {
    for (const n of ["RecentMentionsStore", "RecentMentionStore"]) {
      try { const s = findByStoreName(n); if (s) return s; } catch (e) {}
    }
    return findByProps("getMentions");
  }

  function getMentions() {
    const store = getStore();
    if (!store) return [];
    const list = (store.getMentions && store.getMentions()) || [];
    return [...list].sort((a, b) => (a.id < b.id ? 1 : -1));
  }

  function MentionsPanel() {
    storage.seen = storage.seen || {};
    const mentions = getMentions();
    const [seenSnapshot] = React.useState({ ...storage.seen });

    React.useEffect(() => {
      mentions.forEach((m) => (storage.seen[m.id] = true));
    }, []);

    const fresh = mentions.filter((m) => !seenSnapshot[m.id]);
    const old = mentions.filter((m) => seenSnapshot[m.id]);

    const Row = ({ m, isNew }) => {
      const name = (m.author && (m.author.globalName || m.author.username)) || "؟";
      return React.createElement(RN.View, {
        style: { padding: 12, marginBottom: 6, borderRadius: 10,
                 backgroundColor: isNew ? "#5865F233" : "#00000033" }
      },
        React.createElement(RN.Text, { style: { color: "#fff", fontWeight: "bold" } }, name + (isNew ? "  • جديد" : "")),
        React.createElement(RN.Text, { style: { color: "#ccc" }, numberOfLines: 2 }, m.content || "")
      );
    };

    const Title = (t) => React.createElement(RN.Text,
      { style: { color: "#fff", fontSize: 16, fontWeight: "bold", margin: 8 } }, t);

    return React.createElement(RN.ScrollView, { style: { flex: 1, padding: 8 } },
      mentions.length === 0 && React.createElement(RN.Text, { style: { color: "#ccc", padding: 16 } }, "ما فيه منشنات محفوظة"),
      fresh.length > 0 && Title("الجدد (" + fresh.length + ")"),
      ...fresh.map((m) => React.createElement(Row, { key: m.id, m, isNew: true })),
      old.length > 0 && Title("الأقدم"),
      ...old.map((m) => React.createElement(Row, { key: m.id, m, isNew: false }))
    );
  }

  exports.settings = MentionsPanel;
  exports.onLoad = () => {
    const n = getMentions().length;
    showToast("Mentions List: " + n + " منشن", 0);
  };
  exports.onUnload = () => {};
  return exports;
})({});
                               
