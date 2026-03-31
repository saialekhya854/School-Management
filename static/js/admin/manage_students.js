let editId = null;
let students = [];
let filteredStudents = [];

let page = 1;
let limit = 1;

document.addEventListener("DOMContentLoaded", () => {
    createTable();
    loadStudents(page);
    // loadClasses();

    // MODAL CONTROLS
    document.getElementById("addStudentBtn").addEventListener("click", () => {
        editId = null;
        document.getElementById("studentForm").reset();
        document.getElementById("studentModal").style.display = "flex";
        loadClasses(page);
    });

    document.getElementById("searchBtn").addEventListener("click", searchData);

    document.getElementById("closeStudentModal").addEventListener("click", () => {
        document.getElementById("studentModal").style.display = "none";
    });

    document.getElementById("closeViewModal").addEventListener("click", () => {
        document.getElementById("viewModal").style.display = "none";
    });

    document.getElementById("openClassModal").addEventListener("click", () => {
        document.getElementById("classModal").style.display = "flex";
    });

    document.getElementById("closeClassModal").addEventListener("click", () => {
        document.getElementById("classModal").style.display = "none";
    });

    // ADD CLASS
    document.getElementById("addClassBtn").addEventListener("click", async () => {
        const class_name = document.getElementById("class_name").value;

        if (!class_name.trim()) {
            alert("Enter class name");
            return;
        }

        const res = await fetch("/add_class", {
            method: "POST",
            headers: { "Content-Type": "application/json" },
            body: JSON.stringify({ class_name })
        });

        const result = await res.json();

        alert(result.message);

        document.getElementById("classModal").style.display = "none";
        document.getElementById("class_name").value = "";

        loadClasses(page);
    });
    // ADD / UPDATE STUDENT
    document.getElementById("studentForm").addEventListener("submit", async (e) => {
        e.preventDefault();
        // GET VALUES
        const name = document.getElementById("name").value.trim();
        const email = document.getElementById("email").value.trim();
        const class_id = document.getElementById("class_id").value;
        const age = document.getElementById("age").value;
        const gender = document.getElementById("gender").value.trim();
        const parent_phone = document.getElementById("parent_phone").value.trim();
        const address = document.getElementById("address").value.trim();

        // VALIDATION

        if (!name) {
            alert("Please enter student name");
            return;
        }

        if (name.length < 3) {
            alert("Name must be at least 3 characters");
            return;
        }

        if (!email) {
            alert("Please enter email");
            return;
        }

        if (!email.includes("@")) {
            alert("Please enter valid email");
            return;
        }

        if (!class_id) {
            alert("Please select class");
            return;
        }

        if (age && (age < 3 || age > 25)) {
            alert("Age must be between 3 and 25");
            return;
        }

        if (gender && !["male", "female", "other"].includes(gender.toLowerCase())) {
            alert("Gender should be Male, Female or Other");
            return;
        }

        if (parent_phone && !/^\d{10}$/.test(parent_phone)) {
            alert("Parent phone must be 10 digits");
            return;
        }


        const data = {
            id: editId,
            name: document.getElementById("name").value,
            email: document.getElementById("email").value,
            class_id: document.getElementById("class_id").value,
            age: document.getElementById("age").value,
            gender: document.getElementById("gender").value,
            parent_name: document.getElementById("parent_name").value,
            parent_phone: document.getElementById("parent_phone").value,
            address: document.getElementById("address").value
        };

        const url = editId ? "/update_student" : "/add_student";

        const res = await fetch(url, {
            method: "POST",
            headers: { "Content-Type": "application/json" },
            body: JSON.stringify(data)
        });
        const result = await res.json();
        alert(result.message)
        
        document.getElementById("studentModal").style.display = "none";
        loadStudents(page);
    });
});

// TABLE
function createTable() {
    const table = document.createElement("table");

    const headers = ["Name", "Email", "Class", "Age", "Gender", "Actions"];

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

// LOAD STUDENTS
async function loadStudents(page = 1) {
    currentPage = page;

    const res = await fetch(`/get_students`);
    const result = await res.json();
    console.log("API response:", result);
    
    
    students = result.data;
    limit = result.limit;

    filteredStudents = [...students];
    renderTable();
}


// load data 
function renderTable() {
    const tbody = document.getElementById("tableBody");
    tbody.innerHTML = "";

    // const start = (currentPage - 1) * limit;
    // const paginatedData = filteredStudents.slice(start, start + limit);

    paginatedData = filteredStudents;

    paginatedData.forEach(s => {
        const row = document.createElement("tr");
        console.log(s)
        row.innerHTML = `
            <td>${s.name || '-'}</td>
            <td>${s.email || '-'}</td>
            <td>${s.class_name || '-'}</td>
            <td>${s.age || '-'}</td>
            <td>${s.gender || '-'}</td>
            <td>
                <button data-id="${s.id}" class="view-btn">View</button>
                <button data-id="${s.id}" class="edit-btn">Edit</button>
                <button data-id="${s.id}" class="delete-btn">Delete</button>
            </td>
        `;

        tbody.appendChild(row);
    });

    createPagination(filteredStudents.length, limit, currentPage, (page) => {
        currentPage = page;
        renderTable();
    });
}


// load data by email or name
function searchData() {
    const value = document.getElementById("searchInput").value.toLowerCase();

    if (!value) {
        filteredStudents = [...students];
    } else {
        filteredStudents = students.filter(s =>
            (s.name && s.name.toLowerCase().includes(value)) ||
            (s.email && s.email.toLowerCase().includes(value))
        );
    }

    currentPage = 1;
    renderTable()
}

// load classes
async function loadClasses() {
    console.log("class_id:", class_id)
    const res = await fetch("/get_classes");
    const data = await res.json();

    const dropdown = document.getElementById("class_id");
    dropdown.innerHTML = '<option value="">Select Class</option>';

    data.data.forEach(c => {
        const option = document.createElement("option");
        option.value = c.id;
        option.textContent = c.class_name;
        dropdown.appendChild(option);
    });
}

// HANDLE ACTIONS
function handleActions(e) {
    const id = e.target.dataset.id;

    if (e.target.classList.contains("view-btn")) viewStudent(id);
    if (e.target.classList.contains("edit-btn")) editStudent(id);
    if (e.target.classList.contains("delete-btn")) deleteStudent(id);
}

// VIEW
async function viewStudent(id) {
    const res = await fetch(`/view_student/${id}`);

    if (!res.ok) {
        alert("Student not found");
        return;
    }

    const s = await res.json();

    document.getElementById("vname").textContent = s.name;
    document.getElementById("vemail").textContent = s.email;
    document.getElementById("vclass").textContent = s.class_name;
    document.getElementById("vage").textContent = s.age;
    document.getElementById("vgender").textContent = s.gender;

    document.getElementById("viewModal").style.display = "flex";
}

// EDIT
async function editStudent(id) {
    const res = await fetch(`/view_student/${id}`);
    const s = await res.json();

    editId = id;

    // load dropdown first
    await loadClasses();

    document.getElementById("name").value = s.name;
    document.getElementById("email").value = s.email;
    document.getElementById("class_id").value = s.class_id;
    document.getElementById("age").value = s.age;
    document.getElementById("gender").value = s.gender;
    document.getElementById("parent_name").value = s.parent_name;
    document.getElementById("parent_phone").value = s.parent_phone;
    document.getElementById("address").value = s.address;

    document.getElementById("studentModal").style.display = "flex";
}

// DELETE
async function deleteStudent(id) {
    if (confirm("Are you sure?")) {
        await fetch(`/delete_student/${id}`, {
            method: "DELETE"
        });

        loadStudents(page);
    }
}