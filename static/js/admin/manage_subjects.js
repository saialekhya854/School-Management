let editId = null;

document.addEventListener("DOMContentLoaded", () => {
    createTable();
    loadSubjects(page);

    // OPEN ADD MODAL
    document.getElementById("addSubjectBtn").addEventListener("click", () => {
        editId = null;
        document.getElementById("modalTitle").textContent = "Add Subject";
        document.getElementById("subjectForm").reset();
        document.getElementById("subjectModal").style.display = "flex";
    });

    // CLOSE MODAL
    document.getElementById("closeModal").addEventListener("click", () => {
        document.getElementById("subjectModal").style.display = "none";
    });

    // SUBMIT (ADD / UPDATE)
    document.getElementById("subjectForm").addEventListener("submit", async (e) => {
        e.preventDefault();

        const data = {
            id: editId,
            subject_name: document.getElementById("subject_name").value
        };

        const url = editId ? "/update_subject" : "/add_subject";

        const res = await fetch(url, {
            method: "POST",
            headers: {"Content-Type": "application/json"},
            body: JSON.stringify(data)
        });

        const result = await res.json();
        alert(result.message);
        
        document.getElementById("subjectModal").style.display = "none";
        loadSubjects(page);
    });
});
let page = 1;
const limit = 3;
// CREATE TABLE
function createTable() {
    const table = document.createElement("table");

    const headers = ["Subject Name", "Actions"];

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

// LOAD Subjects
async function loadSubjects(page) {
    const currentPage = page;
    const res = await fetch(`/get_subjects?page=${page}&limit=${limit}`);
    const result = await res.json();

    const data = result.data;
    const tbody = document.getElementById("tableBody");
    tbody.innerHTML = "";

    data.forEach(c => {
        const row = document.createElement("tr");

        row.innerHTML = `
            <td>${c.subject_name}</td>
            <td>
                <button data-id="${c.id}" class="edit-btn">Edit</button>
            </td>
        `;
                // <button data-id="${c.id}" class="delete-btn">Delete</button>

        tbody.appendChild(row);
    });
    createPagination(result.total, limit, currentPage, loadSubjects);
}

// HANDLE ACTIONS
function handleActions(e) {
    const id = e.target.dataset.id;

    if (e.target.classList.contains("edit-btn")) editSubject(id);
    // if (e.target.classList.contains("delete-btn")) deleteSubject(id);
}

// EDIT subjects
async function editSubject(id) {
    const res = await fetch(`/view_subject/${id}`);
    const data = await res.json();

    editId = id;

    document.getElementById("modalTitle").textContent = "Edit Subject";
    document.getElementById("subject_name").value = data.subject_name;

    document.getElementById("subjectModal").style.display = "flex";
}

// DELETE SUBJECTS
// async function deleteSubject(id) {
//     if (confirm("Are you sure?")) {
//         await fetch(`/delete_subject/${id}`, {method: "DELETE"});
//         loadSubjects(currentPage);
//     }
// }