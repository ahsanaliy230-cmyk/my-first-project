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

  function createCheckSvg() {
    var svg = document.createElementNS("http://www.w3.org/2000/svg", "svg");
    svg.setAttribute("class", "checkbox-icon");
    svg.setAttribute("viewBox", "0 0 24 24");
    svg.setAttribute("fill", "none");
    svg.setAttribute("stroke", "currentColor");
    svg.setAttribute("stroke-linecap", "round");
    svg.setAttribute("stroke-linejoin", "round");
    var path = document.createElementNS("http://www.w3.org/2000/svg", "polyline");
    path.setAttribute("points", "20 6 9 17 4 12");
    svg.appendChild(path);
    return svg;
  }

  function createDeleteSvg() {
    var svg = document.createElementNS("http://www.w3.org/2000/svg", "svg");
    svg.setAttribute("class", "delete-icon");
    svg.setAttribute("viewBox", "0 0 24 24");
    svg.setAttribute("fill", "none");
    svg.setAttribute("stroke", "currentColor");
    svg.setAttribute("stroke-width", "2");
    svg.setAttribute("stroke-linecap", "round");
    svg.setAttribute("stroke-linejoin", "round");
    var l1 = document.createElementNS("http://www.w3.org/2000/svg", "line");
    l1.setAttribute("x1", "18"); l1.setAttribute("y1", "6");
    l1.setAttribute("x2", "6"); l1.setAttribute("y2", "18");
    var l2 = document.createElementNS("http://www.w3.org/2000/svg", "line");
    l2.setAttribute("x1", "6"); l2.setAttribute("y1", "6");
    l2.setAttribute("x2", "18"); l2.setAttribute("y2", "18");
    svg.appendChild(l1);
    svg.appendChild(l2);
    return svg;
  }

  function createEmptyIcon(type) {
    var div = document.createElement("div");
    div.className = "empty-icon";
    var svg = document.createElementNS("http://www.w3.org/2000/svg", "svg");
    svg.setAttribute("width", "28");
    svg.setAttribute("height", "28");
    svg.setAttribute("viewBox", "0 0 24 24");
    svg.setAttribute("fill", "none");
    svg.setAttribute("stroke", "currentColor");
    svg.setAttribute("stroke-width", "1.5");
    svg.setAttribute("stroke-linecap", "round");
    svg.setAttribute("stroke-linejoin", "round");

    if (type === "completed") {
      var circle = document.createElementNS("http://www.w3.org/2000/svg", "circle");
      circle.setAttribute("cx", "12"); circle.setAttribute("cy", "12"); circle.setAttribute("r", "10");
      var path = document.createElementNS("http://www.w3.org/2000/svg", "polyline");
      path.setAttribute("points", "9 12 12 15 16 10");
      svg.appendChild(circle);
      svg.appendChild(path);
    } else if (type === "active") {
      var path1 = document.createElementNS("http://www.w3.org/2000/svg", "path");
      path1.setAttribute("d", "M22 11.08V12a10 10 0 1 1-5.93-9.14");
      var pl = document.createElementNS("http://www.w3.org/2000/svg", "polyline");
      pl.setAttribute("points", "22 4 12 14.01 9 11.01");
      svg.appendChild(path1);
      svg.appendChild(pl);
    } else {
      var line1 = document.createElementNS("http://www.w3.org/2000/svg", "line");
      line1.setAttribute("x1", "12"); line1.setAttribute("y1", "5");
      line1.setAttribute("x2", "12"); line1.setAttribute("y2", "19");
      var line2 = document.createElementNS("http://www.w3.org/2000/svg", "line");
      line2.setAttribute("x1", "5"); line2.setAttribute("y1", "12");
      line2.setAttribute("x2", "19"); line2.setAttribute("y2", "12");
      svg.appendChild(line1);
      svg.appendChild(line2);
    }

    div.appendChild(svg);
    return div;
  }

  function renderProgressBar() {
    var existing = document.querySelector(".progress-bar");
    if (existing) existing.remove();

    if (todos.length === 0) return;

    var completedCount = todos.filter(function (t) { return t.completed; }).length;
    var percent = Math.round((completedCount / todos.length) * 100);

    var bar = document.createElement("div");
    bar.className = "progress-bar";
    var fill = document.createElement("div");
    fill.className = "progress-fill";
    fill.style.width = percent + "%";
    bar.appendChild(fill);

    var filtersEl = document.querySelector(".filters");
    filtersEl.parentNode.insertBefore(bar, filtersEl.nextSibling);
  }

  function render() {
    var filtered = getFilteredTodos();
    todoList.innerHTML = "";

    renderProgressBar();

    if (filtered.length === 0) {
      var emptyDiv = document.createElement("div");
      emptyDiv.className = "empty-state";

      var h3 = document.createElement("h3");
      var p = document.createElement("p");

      if (currentFilter === "completed") {
        emptyDiv.appendChild(createEmptyIcon("completed"));
        h3.textContent = "No completed tasks";
        p.textContent = "Complete a task to see it here";
      } else if (currentFilter === "active") {
        emptyDiv.appendChild(createEmptyIcon("active"));
        h3.textContent = "All caught up!";
        p.textContent = "Every task is done. Time to celebrate.";
      } else {
        emptyDiv.appendChild(createEmptyIcon("add"));
        h3.textContent = "No tasks yet";
        p.textContent = "Add your first task to get started";
      }

      emptyDiv.appendChild(h3);
      emptyDiv.appendChild(p);
      todoList.appendChild(emptyDiv);
    } else {
      filtered.forEach(function (todo, index) {
        var li = document.createElement("li");
        li.className = "todo-item" + (todo.completed ? " completed" : "");
        li.style.animationDelay = (index * 0.05) + "s";

        var checkbox = document.createElement("button");
        checkbox.className = "checkbox";
        if (todo.completed) {
          checkbox.appendChild(createCheckSvg());
        }
        checkbox.setAttribute("aria-label", "Toggle complete");
        checkbox.addEventListener("click", function () { toggleTodo(todo.id); });

        var textSpan = document.createElement("span");
        textSpan.className = "todo-text";
        textSpan.textContent = todo.text;

        var deleteBtn = document.createElement("button");
        deleteBtn.className = "delete-btn";
        deleteBtn.appendChild(createDeleteSvg());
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
