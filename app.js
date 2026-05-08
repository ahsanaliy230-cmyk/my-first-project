(function () {
  "use strict";

  const STORAGE_KEY = "todo-app-items";
  const THEME_KEY = "todo-app-theme";

  let todos = [];
  let currentFilter = "all";

  const todoInput = document.getElementById("todo-input");
  const addBtn = document.getElementById("add-btn");
  const todoList = document.getElementById("todo-list");
  const itemsLeft = document.getElementById("items-left");
  const clearCompletedBtn = document.getElementById("clear-completed");
  const themeToggle = document.getElementById("theme-toggle");
  const filterBtns = document.querySelectorAll(".filter-btn");

  function init() {
    loadTodos();
    loadTheme();
    render();
    bindEvents();
  }

  function bindEvents() {
    addBtn.addEventListener("click", addTodo);
    todoInput.addEventListener("keydown", function (e) {
      if (e.key === "Enter") addTodo();
    });
    clearCompletedBtn.addEventListener("click", clearCompleted);
    themeToggle.addEventListener("click", toggleTheme);
    filterBtns.forEach(function (btn) {
      btn.addEventListener("click", function () {
        currentFilter = btn.dataset.filter;
        filterBtns.forEach(function (b) { b.classList.remove("active"); });
        btn.classList.add("active");
        render();
      });
    });
  }

  function addTodo() {
    var text = todoInput.value.trim();
    if (!text) return;

    todos.push({
      id: Date.now(),
      text: text,
      completed: false,
    });

    todoInput.value = "";
    todoInput.focus();
    saveTodos();
    render();
  }

  function toggleTodo(id) {
    todos = todos.map(function (todo) {
      if (todo.id === id) {
        return { id: todo.id, text: todo.text, completed: !todo.completed };
      }
      return todo;
    });
    saveTodos();
    render();
  }

  function deleteTodo(id) {
    todos = todos.filter(function (todo) { return todo.id !== id; });
    saveTodos();
    render();
  }

  function clearCompleted() {
    todos = todos.filter(function (todo) { return !todo.completed; });
    saveTodos();
    render();
  }

  function getFilteredTodos() {
    if (currentFilter === "active") {
      return todos.filter(function (t) { return !t.completed; });
    }
    if (currentFilter === "completed") {
      return todos.filter(function (t) { return t.completed; });
    }
    return todos;
  }

  function render() {
    var filtered = getFilteredTodos();
    todoList.innerHTML = "";

    if (filtered.length === 0) {
      var emptyDiv = document.createElement("div");
      emptyDiv.className = "empty-state";

      var emojiSpan = document.createElement("span");
      emojiSpan.className = "emoji";

      var p = document.createElement("p");

      if (currentFilter === "completed") {
        emojiSpan.textContent = "\u2705";
        p.textContent = "No completed tasks yet";
      } else if (currentFilter === "active") {
        emojiSpan.textContent = "\uD83C\uDF89";
        p.textContent = "All tasks are done!";
      } else {
        emojiSpan.textContent = "\uD83D\uDCDD";
        p.textContent = "Add your first task above";
      }

      emptyDiv.appendChild(emojiSpan);
      emptyDiv.appendChild(p);
      todoList.appendChild(emptyDiv);
    } else {
      filtered.forEach(function (todo) {
        var li = document.createElement("li");
        li.className = "todo-item" + (todo.completed ? " completed" : "");

        var checkbox = document.createElement("button");
        checkbox.className = "checkbox";
        checkbox.textContent = todo.completed ? "\u2713" : "";
        checkbox.setAttribute("aria-label", "Toggle complete");
        checkbox.addEventListener("click", function () { toggleTodo(todo.id); });

        var textSpan = document.createElement("span");
        textSpan.className = "todo-text";
        textSpan.textContent = todo.text;

        var deleteBtn = document.createElement("button");
        deleteBtn.className = "delete-btn";
        deleteBtn.textContent = "\u00D7";
        deleteBtn.setAttribute("aria-label", "Delete task");
        deleteBtn.addEventListener("click", function () { deleteTodo(todo.id); });

        li.appendChild(checkbox);
        li.appendChild(textSpan);
        li.appendChild(deleteBtn);
        todoList.appendChild(li);
      });
    }

    var activeCount = todos.filter(function (t) { return !t.completed; }).length;
    itemsLeft.textContent = activeCount + (activeCount === 1 ? " item left" : " items left");
  }

  function saveTodos() {
    try {
      localStorage.setItem(STORAGE_KEY, JSON.stringify(todos));
    } catch (e) {
      // storage full or unavailable
    }
  }

  function loadTodos() {
    try {
      var stored = localStorage.getItem(STORAGE_KEY);
      if (stored) {
        todos = JSON.parse(stored);
      }
    } catch (e) {
      todos = [];
    }
  }

  function toggleTheme() {
    var isDark = document.documentElement.getAttribute("data-theme") === "dark";
    var newTheme = isDark ? "light" : "dark";
    document.documentElement.setAttribute("data-theme", newTheme);
    try {
      localStorage.setItem(THEME_KEY, newTheme);
    } catch (e) {
      // storage unavailable
    }
  }

  function loadTheme() {
    try {
      var savedTheme = localStorage.getItem(THEME_KEY);
      if (savedTheme) {
        document.documentElement.setAttribute("data-theme", savedTheme);
      } else if (window.matchMedia && window.matchMedia("(prefers-color-scheme: dark)").matches) {
        document.documentElement.setAttribute("data-theme", "dark");
      }
    } catch (e) {
      // storage unavailable
    }
  }

  document.addEventListener("DOMContentLoaded", init);
})();
