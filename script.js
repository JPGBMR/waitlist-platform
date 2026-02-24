(() => {
  const KEY = "waitlist-platform-v1";
  const hasStorage = (() => {
    try {
      localStorage.setItem("_t", "1");
      localStorage.removeItem("_t");
      return true;
    } catch {
      return false;
    }
  })();

  let entries = [];

  const el = {
    name: document.getElementById("name"),
    email: document.getElementById("email"),
    source: document.getElementById("source"),
    statusSel: document.getElementById("statusSel"),
    search: document.getElementById("search"),
    filterStatus: document.getElementById("filterStatus"),
    filterSource: document.getElementById("filterSource"),
    list: document.getElementById("list"),
    status: document.getElementById("status")
  };

  function setStatus(msg, kind) {
    el.status.textContent = msg;
    el.status.className = `status ${kind}`;
  }

  function save() {
    if (!hasStorage) return;
    localStorage.setItem(KEY, JSON.stringify(entries));
  }

  function load() {
    if (!hasStorage) {
      setStatus("Local storage unavailable. Session mode only.", "error");
      return;
    }
    try {
      const raw = localStorage.getItem(KEY);
      entries = raw ? JSON.parse(raw) : [];
    } catch {
      entries = [];
    }
  }

  function validateEmail(email) {
    return /^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email);
  }

  function render() {
    const q = (el.search.value || "").toLowerCase();
    const fs = el.filterStatus.value;
    const fr = el.filterSource.value;

    const filtered = entries.filter((x) => {
      if (fs && x.status !== fs) return false;
      if (fr && x.source !== fr) return false;
      if (q && !(`${x.name} ${x.email}`.toLowerCase().includes(q))) return false;
      return true;
    });

    el.list.innerHTML = "";
    if (filtered.length === 0) {
      const li = document.createElement("li");
      li.textContent = "No matching entries.";
      el.list.appendChild(li);
      return;
    }

    filtered.forEach((x) => {
      const li = document.createElement("li");
      li.textContent = `${x.name} <${x.email}> | ${x.source} | ${x.status}`;
      el.list.appendChild(li);
    });
  }

  function addEntry(name, email, source, status) {
    if (!name.trim()) {
      setStatus("Name is required.", "error");
      return;
    }
    if (!validateEmail(email)) {
      setStatus("Valid email is required.", "error");
      return;
    }
    if (entries.some((x) => x.email.toLowerCase() === email.toLowerCase())) {
      setStatus("Duplicate email entry.", "error");
      return;
    }

    entries.push({ name: name.trim(), email: email.trim().toLowerCase(), source, status });
    save();
    render();
    setStatus("Entry added.", "success");
  }

  function seedSample() {
    const sample = [
      { name: "Ada Lovelace", email: "ada@example.com", source: "organic", status: "new" },
      { name: "Linus Torvalds", email: "linus@example.com", source: "referral", status: "invited" },
      { name: "Grace Hopper", email: "grace@example.com", source: "ad", status: "joined" }
    ];
    entries = sample;
    save();
    render();
    setStatus("Deterministic sample seeded.", "success");
  }

  document.getElementById("add").addEventListener("click", () => addEntry(el.name.value, el.email.value, el.source.value, el.statusSel.value));
  document.getElementById("seed").addEventListener("click", seedSample);
  document.getElementById("clear").addEventListener("click", () => {
    entries = [];
    save();
    render();
    setStatus("Cleared.", "neutral");
  });
  document.getElementById("export").addEventListener("click", () => {
    const blob = new Blob([JSON.stringify(entries, null, 2)], { type: "application/json" });
    const a = document.createElement("a");
    a.href = URL.createObjectURL(blob);
    a.download = "waitlist-export.json";
    a.click();
    URL.revokeObjectURL(a.href);
    setStatus("Exported JSON.", "success");
  });

  [el.search, el.filterStatus, el.filterSource].forEach((n) => n.addEventListener("input", render));

  load();
  render();
})();
