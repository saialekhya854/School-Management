let editId = null;

document.addEventListener("DOMContentLoaded", () => {
    createTable();
    loadClasses(currentPage);

    // OPEN ADD MODAL
    document.getElementById("addClassBtn").addEventListener("click", () => {
        editId = null;
        document.getElementById("modalTitle").textContent = "Add Class";
        document.getElementById("classForm").reset();
        document.getElementById("classModal").style.display = "flex";
    });

    // CLOSE MODAL
    document.getElementById("closeModal").addEventListener("click", () => {
        document.getElementById("classModal").style.display = "none";
    });

    // SUBMIT (ADD / UPDATE)
    document.getElementById("classForm").addEventListener("submit", async (e) => {
        e.preventDefault();

        const data = {
            id: editId,
            class_name: document.getElementById("class_name").value
        };

        const url = editId ? "/update_class" : "/add_class";

        const res = await fetch(url, {
            method: "POST",
            headers: {"Content-Type": "application/json"},
            body: JSON.stringify(data)
        });

        const result = await res.json();
        alert(result.message);
        
        document.getElementById("classModal").style.display = "none";
        loadClasses(currentPage);
    });
});
// CREATE TABLE
function createTable() {
    const table = document.createElement("table");

    const headers = ["Class Name", "Actions"];

    const thead = document.createElement("thead");
    const row = document.createElement("tr");

    headers.forEach(h => {
        const th = document.createElement("th");
        th.textContent = h;
        th.style.padding = "10px 8px";
        th.style.textAlign = "left";
        th.style.borderBottom = "2px solid #dee2e6";
        row.appendChild(th);
    });

    thead.appendChild(row);
    table.appendChild(thead);

    const tbody = document.createElement("tbody");
    tbody.id = "tableBody";
    table.appendChild(tbody);

    document.getElementById("table_container").appendChild(table);

    tbody.addEventListener("click", handleActions);
}

// LOAD CLASSES
let currentPage = 1;
const limit = 3;

async function loadClasses(page = 1) {
    currentPage = page;

    const res = await fetch(`/get_classes?page=${page}&limit=${limit}`);
    const result = await res.json();

    const data = result.data;
    const tbody = document.getElementById("tableBody");
    tbody.innerHTML = "";

    data.forEach(c => {
        const row = document.createElement("tr");

        row.innerHTML = `
            <td>${c.class_name}</td>
            <td>
                <button data-id="${c.id}" class="edit-btn">Edit</button>
            </td>
        `;
                // <button data-id="${c.id}" class="delete-btn">Delete</button>

        tbody.appendChild(row);
    });

    createPagination(result.total, limit, currentPage, loadClasses);
}

// HANDLE ACTIONS
function handleActions(e) {
    const id = e.target.dataset.id;

    if (e.target.classList.contains("edit-btn")) editClass(id);
    // if (e.target.classList.contains("delete-btn")) deleteClass(id);
}

// EDIT CLASS
async function editClass(id) {
    const res = await fetch(`/update_class/${id}`);
    const data = await res.json();

    editId = id;

    document.getElementById("modalTitle").textContent = "Edit Class";
    document.getElementById("class_name").value = data.class_name;

    document.getElementById("classModal").style.display = "flex";
}

// DELETE CLASS
// async function deleteClass(id) {
//     if (confirm("Are you sure?")) {
//         await fetch(`/delete_class/${id}`, {method: "DELETE"});
//         loadClasses(currentPage);
//     }
// }