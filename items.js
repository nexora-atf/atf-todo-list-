(() => {
  const state = {
    listId: null,
    listName: "No list selected",
    user: null,
    items: [],
    filter: "all",
  };

  const activeListBadge = document.getElementById("active-list-badge");
  const itemForm = document.getElementById("item-form");
  const itemInput = document.getElementById("item-input");
  const itemPriority = document.getElementById("item-priority");
  const itemSubmitBtn = document.getElementById("item-submit-btn");
  const itemsListEl = document.getElementById("items-list");
  const itemsRemainingEl = document.getElementById("items-remaining");
  const filterPills = document.querySelectorAll(".filter-pill");
  const clearCompletedBtn = document.getElementById("clear-completed-btn");

  function syncComposerState() {
    const canAdd = Boolean(state.listId && state.user);
    itemInput.disabled = !canAdd;
    itemPriority.disabled = !canAdd;
    itemSubmitBtn.disabled = !canAdd;
    activeListBadge.textContent = state.listId ? `List: ${state.listName}` : "No list selected";
  }

  async function fetchItems() {
    if (!state.listId || !state.user) {
      state.items = [];
      renderItems();
      return;
    }

    const { data, error } = await supabaseClient
      .from("items")
      .select("*")
      .eq("list_id", state.listId)
      .order("created_at", { ascending: false });

    if (error) {
      console.error("Error loading items:", error.message);
      return;
    }

    state.items = data || [];
    renderItems();
  }

  function renderItems() {
    const visible = state.items.filter((item) => {
      if (state.filter === "active") return !item.is_completed;
      if (state.filter === "completed") return item.is_completed;
      return true;
    });

    itemsListEl.innerHTML = "";

    if (!state.listId) {
      const li = document.createElement("li");
      li.className = "empty-box";
      li.textContent = "Sign in and select or create a list to manage items.";
      itemsListEl.appendChild(li);
    } else if (visible.length === 0) {
      const li = document.createElement("li");
      li.className = "empty-box";
      li.textContent =
        state.filter === "all"
          ? "No items in this list yet. Add one above."
          : `No ${state.filter} items in this list.`;
      itemsListEl.appendChild(li);
    } else {
      visible.forEach((item) => {
        const li = document.createElement("li");
        li.className = `item-card ${item.is_completed ? "is-completed" : ""}`;

        const main = document.createElement("div");
        main.className = "item-main";

        const checkbox = document.createElement("input");
        checkbox.type = "checkbox";
        checkbox.className = "item-checkbox";
        checkbox.checked = Boolean(item.is_completed);
        checkbox.setAttribute("aria-label", `Mark "${item.title}" as completed`);
        checkbox.addEventListener("change", () => toggleItem(item.id, checkbox.checked));

        const prioBadge = document.createElement("span");
        const prio = ["high", "medium", "low"].includes(item.priority) ? item.priority : "medium";
        prioBadge.className = `prio-tag prio-${prio}`;
        prioBadge.textContent = prio;

        const titleSpan = document.createElement("span");
        titleSpan.className = "item-title";
        titleSpan.textContent = item.title;

        main.append(checkbox, prioBadge, titleSpan);

        const actions = document.createElement("div");
        actions.className = "item-actions";

        const editBtn = document.createElement("button");
        editBtn.type = "button";
        editBtn.className = "btn-action";
        editBtn.textContent = "Edit";
        editBtn.addEventListener("click", () => editItem(item));

        const delBtn = document.createElement("button");
        delBtn.type = "button";
        delBtn.className = "btn-action delete";
        delBtn.textContent = "Delete";
        delBtn.addEventListener("click", () => deleteItem(item.id));

        actions.append(editBtn, delBtn);
        li.append(main, actions);
        itemsListEl.appendChild(li);
      });
    }

    const remaining = state.items.filter((i) => !i.is_completed).length;
    itemsRemainingEl.textContent = `${remaining} remaining`;
  }

  async function addItem(title, priority) {
    if (!state.listId || !state.user) return;
    const { error } = await supabaseClient.from("items").insert({
      list_id: state.listId,
      user_id: state.user.id,
      title: title.trim(),
      priority,
      is_completed: false,
    });
    if (!error) {
      await fetchItems();
    } else {
      console.error("Error adding item:", error.message);
    }
  }

  async function toggleItem(id, isCompleted) {
    const { error } = await supabaseClient
      .from("items")
      .update({ is_completed: isCompleted })
      .eq("id", id);
    if (!error) {
      await fetchItems();
    }
  }

  async function editItem(item) {
    const nextTitle = prompt("Edit item title:", item.title);
    if (nextTitle === null) return;
    const trimmed = nextTitle.trim();
    if (!trimmed) return;

    const { error } = await supabaseClient
      .from("items")
      .update({ title: trimmed })
      .eq("id", item.id);
    if (!error) {
      await fetchItems();
    }
  }

  async function deleteItem(id) {
    const { error } = await supabaseClient.from("items").delete().eq("id", id);
    if (!error) {
      await fetchItems();
    }
  }

  itemForm.addEventListener("submit", async (e) => {
    e.preventDefault();
    const text = itemInput.value.trim();
    if (!text) return;
    await addItem(text, itemPriority.value);
    itemInput.value = "";
    itemInput.focus();
  });

  filterPills.forEach((pill) => {
    pill.addEventListener("click", () => {
      filterPills.forEach((p) => p.classList.remove("is-active"));
      pill.classList.add("is-active");
      state.filter = pill.dataset.filter;
      renderItems();
    });
  });

  clearCompletedBtn.addEventListener("click", async () => {
    if (!state.listId || !state.user) return;
    const { error } = await supabaseClient
      .from("items")
      .delete()
      .eq("list_id", state.listId)
      .eq("is_completed", true);
    if (!error) {
      await fetchItems();
    }
  });

  // Public API for Team Lead's Auth & Lists code
  window.AtfItems = {
    async setActiveList({ listId, listName, user }) {
      state.listId = listId || null;
      state.listName = listName || "Selected List";
      state.user = user || null;
      syncComposerState();
      await fetchItems();
    },
    reset() {
      state.listId = null;
      state.listName = "No list selected";
      state.user = null;
      state.items = [];
      syncComposerState();
      renderItems();
    },
  };

  syncComposerState();
  renderItems();
})();
