let editId = null;

document.addEventListener("DOMContentLoaded", () => {
    createTable();
    loadTeachers();
    loadClasses();
    loadSubjects();
    loadAssignments();

    document.getElementById("assignBtn").addEventListener("click", assignTeacher);
});

// LOAD DROPDOWNS
async function loadTeachers() {
    const res = await fetch("/get_teachers");
    const result = await res.json();

    const select = document.getElementById("teacher_id");
    select.innerHTML = "<option>Select Teacher</option>";

    
    result.data.forEach(t => {
        const option = document.createElement("option");
        option.value = t.id;
        option.textContent = t.name;
        select.appendChild(option);
    });
}

async function loadClasses() {
    const res = await fetch("/get_classes");
    const data = await res.json();

    const select = document.getElementById("class_id");
    select.innerHTML = "<option>Select Classes</option>";

    data.data.forEach(c => {
        const option = document.createElement("option");
        option.value = c.id;
        option.textContent = c.class_name;
        select.appendChild(option);
    });
}

async function loadSubjects() {
    const res = await fetch("/get_subjects");
    const data = await res.json();

    const select = document.getElementById("subject_id");
    select.innerHTML = "<option>Select Subjects</option>";

    data.data.forEach(s => {
        const option = document.createElement("option");
        option.value = s.id;
        option.textContent = s.subject_name;
        select.appendChild(option);
    });
}

// ASSIGN
async function assignTeacher() {
        const id = editId;
        const teacher_id = document.getElementById('teacher_id').value;
        const class_id =  document.getElementById('class_id').value;
        const subject_id = document.getElementById('subject_id').value

    if (!teacher_id || !class_id || !subject_id) {
    alert("Please select all fields");
    return;
    }
    const data = {
        id: editId,
        teacher_id: parseInt(teacher_id),
        class_id: parseInt(class_id),
        subject_id: parseInt(subject_id)
    };
    const url = editId ? "/update_assignment" : "/add_assignment";

    const res = await fetch(url, {
        method: "POST",
        headers: {"Content-Type": "application/json"},
        body: JSON.stringify(data)
    });
    const result = await res.json();
    console.log(result)
    if (result.error){
        alert(result.error)
    }
    //  Reset form
    document.querySelector("#assignmentForm").reset();

    editId = null;
    loadAssignments();
}

// CREATE TABLE
function createTable() {
    const table = document.createElement("table");

    const headers = ["Teacher", "Class", "Subject", "Actions"];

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

// LOAD ASSIGNMENTS
async function loadAssignments() {
    const res = await fetch("/get_assignments");
    const data = await res.json();

    const tbody = document.getElementById("tableBody");
    tbody.innerHTML = "";

    data.forEach(a => {
        const row = document.createElement("tr");

        row.innerHTML = `
            <td>${a.teacher_name}</td>
            <td>${a.class_name}</td>
            <td>${a.subject_name}</td>
            <td>
                <button data-id="${a.id}" class="edit-btn">Edit</button>
                <button data-id="${a.id}" class="delete-btn">Delete</button>
            </td>
        `;

        tbody.appendChild(row);
    });
}

// HANDLE ACTIONS
function handleActions(e) {
    const id = e.target.dataset.id;

    if (e.target.classList.contains("edit-btn")) editAssignment(id);
    if (e.target.classList.contains("delete-btn")) deleteAssignment(id);
}

// EDIT
async function editAssignment(id) {
    const res = await fetch(`/view_assignment/${id}`);
    const data = await res.json();

    editId = id;

    document.getElementById("teacher_id").value = data.teacher_id;
    document.getElementById("class_id").value = data.class_id;
    document.getElementById("subject_id").value = data.subject_id;
}

// DELETE
async function deleteAssignment(id) {
    if (confirm("Are you sure?")) {
        await fetch(`/delete_assignment/${id}`, { method: "DELETE" });
        loadAssignments();
    }
}