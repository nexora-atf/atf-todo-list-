let authMode = "signin"; // "signin" | "signup"
let currentUser = null;
let lists = [];
let activeListId = null;
let items = [];
let currentFilter = "all";

const authSection = document.getElementById("auth-section");
const appSection = document.getElementById("app-section");
const tabSignIn = document.getElementById("tab-signin");
const tabSignUp = document.getElementById("tab-signup");
const authForm = document.getElementById("auth-form");
const authEmail = document.getElementById("auth-email");
const authPassword = document.getElementById("auth-password");
const authSubmit = document.getElementById("auth-submit");
const authMessage = document.getElementById("auth-message");

const userEmailEl = document.getElementById("user-email");
const signOutBtn = document.getElementById("sign-out-btn");
const listForm = document.getElementById("list-form");
const listInput = document.getElementById("list-input");
const listSelect = document.getElementById("list-select");
const deleteListBtn = document.getElementById("delete-list-btn");

const taskForm = document.getElementById("task-form");
const taskInput = document.getElementById("task-input");
const prioritySelect = document.getElementById("priority-select");
const taskList = document.getElementById("task-list");
const taskCounter = document.getElementById("task-counter");
const filterButtons = document.querySelectorAll(".filter-btn");
const clearCompletedBtn = document.getElementById("clear-completed");

function setAuthMode(mode) {
  authMode = mode;
  tabSignIn.classList.toggle("active", mode === "signin");
  tabSignUp.classList.toggle("active", mode === "signup");
  authSubmit.textContent = mode === "signin" ? "Sign In" : "Create Account";
  authMessage.textContent = "";
}

tabSignIn.addEventListener("click", () => setAuthMode("signin"));
tabSignUp.addEventListener("click", () => setAuthMode("signup"));

authForm.addEventListener("submit", async (e) => {
  e.preventDefault();
  authMessage.textContent = "Working...";
  const email = authEmail.value.trim();
  const password = authPassword.value;

  if (authMode === "signin") {
    const { error } = await supabaseClient.auth.signInWithPassword({ email, password });
    authMessage.textContent = error ? error.message : "";
  } else {
    const { data, error } = await supabaseClient.auth.signUp({ email, password });
    if (error) {
      authMessage.textContent = error.message;
    } else if (!data.session) {
      authMessage.textContent = "Account created! Check your email if confirmation is enabled.";
    } else {
      authMessage.textContent = "";
    }
  }
});

signOutBtn.addEventListener("click", async () => {
  await supabaseClient.auth.signOut();
});

async function loadLists() {
  const { data, error } = await supabaseClient
    .from("lists")
    .select("*")
    .order("created_at", { ascending: true });

  if (error) {
    console.error(error);
    return;
  }

  lists = data || [];

  // Create a default list if the user has none yet
  if (lists.length === 0 && currentUser) {
    const { data: created, error: createErr } = await supabaseClient
      .from("lists")
      .insert({ name: "General Tasks", user_id: currentUser.id })
      .select()
      .single();

    if (!createErr && created) {
      lists = [created];
    }
  }

  if (!lists.some((l) => l.id === activeListId)) {
    activeListId = lists[0]?.id || null;
  }

  renderListDropdown();
  await loadItems();
}

function renderListDropdown() {
  listSelect.innerHTML = "";
  lists.forEach((lst) => {
    const opt = document.createElement("option");
    opt.value = lst.id;
    opt.textContent = lst.name;
    if (lst.id === activeListId) opt.selected = true;
    listSelect.appendChild(opt);
  });
}

listForm.addEventListener("submit", async (e) => {
  e.preventDefault();
  const name = listInput.value.trim();
  if (!name || !currentUser) return;

  const { data, error } = await supabaseClient
    .from("lists")
    .insert({ name, user_id: currentUser.id })
    .select()
    .single();

  if (!error && data) {
    listInput.value = "";
    activeListId = data.id;
    await loadLists();
  }
});

listSelect.addEventListener("change", async () => {
  activeListId = listSelect.value;
  await loadItems();
});

deleteListBtn.addEventListener("click", async () => {
  if (!activeListId) return;
  const { error } = await supabaseClient.from("lists").delete().eq("id", activeListId);
  if (!error) {
    activeListId = null;
    await loadLists();
  }
});

async function loadItems() {
  if (!activeListId) {
    items = [];
    renderItems();
    return;
  }

  const { data, error } = await supabaseClient
    .from("items")
    .select("*")
    .eq("list_id", activeListId)
    .order("created_at", { ascending: false });

  if (!error) {
    items = data || [];
    renderItems();
  }
}

function renderItems() {
  const filtered = items.filter((item) => {
    if (currentFilter === "active") return !item.is_completed;
    if (currentFilter === "completed") return item.is_completed;
    return true;
  });

  taskList.innerHTML = "";

  if (filtered.length === 0) {
    const empty = document.createElement("li");
    empty.className = "empty-state";
    empty.textContent = activeListId ? "No items in this view." : "Create or select a list first.";
    taskList.appendChild(empty);
  } else {
    filtered.forEach((item) => {
      const li = document.createElement("li");
      li.className = `task-item ${item.is_completed ? "completed" : ""}`;

      li.innerHTML = `
        <div class="task-left">
          <input type="checkbox" ${item.is_completed ? "checked" : ""} aria-label="Toggle item" />
          <span class="priority-dot priority-${item.priority}" title="Priority: ${item.priority}"></span>
          <span class="task-text"></span>
        </div>
        <div class="task-actions">
          <button class="icon-btn edit-btn" type="button">Edit</button>
          <button class="icon-btn delete-btn" type="button">Del</button>
        </div>
      `;

      li.querySelector(".task-text").textContent = item.title;

      li.querySelector('input[type="checkbox"]').addEventListener("change", async (e) => {
        await supabaseClient
          .from("items")
          .update({ is_completed: e.target.checked })
          .eq("id", item.id);
        await loadItems();
      });

      li.querySelector(".edit-btn").addEventListener("click", async () => {
        const updated = prompt("Update item:", item.title);
        if (updated && updated.trim()) {
          await supabaseClient
            .from("items")
            .update({ title: updated.trim() })
            .eq("id", item.id);
          await loadItems();
        }
      });

      li.querySelector(".delete-btn").addEventListener("click", async () => {
        await supabaseClient.from("items").delete().eq("id", item.id);
        await loadItems();
      });

      taskList.appendChild(li);
    });
  }

  const remaining = items.filter((i) => !i.is_completed).length;
  taskCounter.textContent = `${remaining} left`;
}

taskForm.addEventListener("submit", async (e) => {
  e.preventDefault();
  const title = taskInput.value.trim();
  if (!title || !activeListId || !currentUser) return;

  const { error } = await supabaseClient.from("items").insert({
    list_id: activeListId,
    user_id: currentUser.id,
    title,
    priority: prioritySelect.value,
    is_completed: false,
  });

  if (!error) {
    taskInput.value = "";
    await loadItems();
  }
});

filterButtons.forEach((btn) => {
  btn.addEventListener("click", () => {
    filterButtons.forEach((b) => b.classList.remove("active"));
    btn.classList.add("active");
    currentFilter = btn.dataset.filter;
    renderItems();
  });
});

clearCompletedBtn.addEventListener("click", async () => {
  if (!activeListId) return;
  await supabaseClient
    .from("items")
    .delete()
    .eq("list_id", activeListId)
    .eq("is_completed", true);
  await loadItems();
});

supabaseClient.auth.onAuthStateChange(async (_event, session) => {
  currentUser = session?.user || null;
  if (currentUser) {
    authSection.classList.add("hidden");
    appSection.classList.remove("hidden");
    userEmailEl.textContent = currentUser.email;
    await loadLists();
  } else {
    appSection.classList.add("hidden");
    authSection.classList.remove("hidden");
    lists = [];
    items = [];
  }
});
