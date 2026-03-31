let editId = null;
let teachers = [];
let filteredTeachers = [];

let page = 1;
let limit = 1;
let totalRecords = 0;

document.addEventListener("DOMContentLoaded", () => {
    createTable();
    loadTeachers(page);

    document.getElementById("closeModal").addEventListener("click", closePopup);

    // OPEN ADD MODAL
    document.getElementById("addTeacherBtn").addEventListener("click", () => {
        editId = null;
        document.getElementById("teacherForm").reset();
        document.getElementById("photoPreview").style.display = "none";
        document.getElementById("photoPlaceholder").style.display = "flex";
        document.getElementById("teacherModalTitle").innerHTML = '<i class="fa fa-plus me-2 text-primary"></i>Add Teacher';
        document.getElementById("teacherModal").style.display = "flex";
    });

    document.getElementById("searchBtn").addEventListener("click", searchData);

    // CLOSE MODALS
    document.getElementById("closeTeacherModal").addEventListener("click", () => {
        document.getElementById("teacherModal").style.display = "none";
    });

    // SUBMIT FORM
    document.getElementById("teacherForm").addEventListener("submit", async (e) => {
        e.preventDefault();

        // GET VALUES
        const name = document.getElementById("name").value.trim();
        const email = document.getElementById("email").value.trim();
        const phone = document.getElementById("phone").value.trim();
        const qualification = document.getElementById("qualification").value.trim();
        const experience = document.getElementById("experience").value;
        const address = document.getElementById("address").value.trim();
        const photo = document.getElementById("photo").files[0];

        // VALIDATION START

        if (!name) {
            alert("Please enter your name");
            return;
        }

        if (name.length < 3) {
            alert("Name must be at least 3 characters");
            return;
        }

        if (!email) {
            alert("Please enter your email");
            return;
        }

        if (!email.includes("@")) {
            alert("Please enter a valid email");
            return;
        }

        if (!phone) {
            alert("Please enter your phone number");
            return;
        }

        if (!/^\d{10}$/.test(phone)) {
            alert("Phone number must be 10 digits");
            return;
        }

        if (!qualification) {
            alert("Please enter qualification");
            return;
        }

        if (!experience) {
            alert("Please enter experience");
            return;
        }

        if (experience < 0 || experience > 50) {
            alert("Experience must be between 0 and 50 years");
            return;
        }

        if (!address) {
            alert("Please enter address");
            return;
        }

        if (photo) {
            const allowedTypes = ["image/png", "image/jpeg", "image/jpg"];

            if (!allowedTypes.includes(photo.type)) {
                alert("Only JPG, JPEG, PNG images are allowed");
                return;
            }
        }

        const formData = new FormData();
        formData.append("name", document.getElementById("name").value);
        formData.append("email", document.getElementById("email").value);
        formData.append("phone", document.getElementById("phone").value);
        formData.append("qualification", document.getElementById("qualification").value);
        formData.append("experience", document.getElementById("experience").value);
        formData.append("address", document.getElementById("address").value);

        const photoFile = document.getElementById("photo").files[0];
        if (photoFile) {
            formData.append("photo", photoFile);
        }

        let url = "/add_teacher";
        if (editId) {
            formData.append("id", editId);
            url = "/update_teacher";
        }

        const res = await fetch(url, {
            method: "POST",
            body: formData
            // NOTE: Do NOT set Content-Type header — browser sets it with boundary for FormData
        });

        const result = await res.json();
        alert(result.message);

        document.getElementById("teacherModal").style.display = "none";
        document.getElementById("teacherForm").reset();
        document.getElementById("photoPreview").style.display = "none";
        document.getElementById("photoPlaceholder").style.display = "flex";
        editId = null;

        loadTeachers(page);
    });
});

// CREATE TABLE
function createTable() {
    const container = document.getElementById("table_container");
    container.innerHTML = `
        <table class="w-100" style="border-collapse:collapse;">
            <thead>
                <tr>
                    <th style="padding:10px 8px; text-align:left; border-bottom:2px solid #dee2e6;">Name</th>
                    <th style="padding:10px 8px; text-align:left; border-bottom:2px solid #dee2e6;">Email</th>
                    <th style="padding:10px 8px; text-align:left; border-bottom:2px solid #dee2e6;">Phone</th>
                    <th style="padding:10px 8px; text-align:left; border-bottom:2px solid #dee2e6;">Qualification</th>
                    <th style="padding:10px 8px; text-align:left; border-bottom:2px solid #dee2e6;">Exp (yrs)</th>
                    <th style="padding:10px 8px; text-align:left; border-bottom:2px solid #dee2e6;">Actions</th>
                </tr>
            </thead>
            <tbody id="tableBody"></tbody>
        </table>`;

    document.getElementById("tableBody").addEventListener("click", handleActions);
}

// LOAD DATA
async function loadTeachers(pg = 1) {
    page = pg;
    const response = await fetch(`/get_teachers?page=${page}`);
    const result = await response.json();

    console.log(result.limit);
    totalRecords = result.total;
    limit = result.limit;
    
    teachers = result.data;
    filteredTeachers = [...teachers];

    renderTable();
}

function renderTable() {
    const tableBody = document.getElementById("tableBody");
    tableBody.innerHTML = "";

    const paginatedData = filteredTeachers;
    
    console.log(limit);
    
    if (paginatedData.length === 0) {
        tableBody.innerHTML = "<tr><td colspan='7' style='text-align:center;'>No teachers found</td></tr>";
        return;
    }

    paginatedData.forEach(t => {
        const row = document.createElement("tr");

        row.innerHTML = `
            <td>${t.name}</td>
            <td>${t.email}</td>
            <td>${t.phone || '—'}</td>
            <td>${t.qualification || '—'}</td>
            <td>${t.experience || '—'}</td>
            <td>
                <button data-id="${t.id}" class="view-btn">View</button>
                <button data-id="${t.id}" class="edit-btn">Edit</button>
                <button data-id="${t.id}" class="delete-btn">Delete</button>
            </td>
        `;

        tableBody.appendChild(row);
    });

    createPagination(totalRecords, limit, page, (p) => {
    loadTeachers(p);   
});
}

// search data by mail or name
function searchData() {
    const value = document.getElementById("searchInput").value.toLowerCase().trim();

    if (!value) {
        filteredTeachers = [...teachers];
    } else {
        filteredTeachers = teachers.filter(t =>
            (t.name && t.name.toLowerCase().includes(value)) ||
            (t.email && t.email.toLowerCase().includes(value)) ||
            (t.phone && t.phone.toLowerCase().includes(value))
        );
    }

    page = 1;
    renderTable();
}

// HANDLE BUTTON CLICKS
function handleActions(e) {
    const id = e.target.dataset.id;
    if (e.target.classList.contains("view-btn")) viewTeacher(id);
    if (e.target.classList.contains("edit-btn")) editTeacher(id);
    if (e.target.classList.contains("delete-btn")) deleteTeacher(id);
}

// DELETE
async function deleteTeacher(id) {
    if (confirm("Are you sure you want to delete this teacher?")) {
        await fetch(`/delete_teacher/${id}`, { method: "DELETE" });
        loadTeachers(page);
    }
}

// VIEW
async function viewTeacher(id) {
    const response = await fetch(`/view_teacher/${id}`);
    if (!response.ok) { alert("Teacher not found"); return; }
    const data = await response.json();

    document.getElementById('vname').textContent = data.name;
    document.getElementById("vphone").textContent = data.phone || '—';
    document.getElementById("vqualification").textContent = data.qualification || '—';
    document.getElementById("vexperience").textContent = data.experience ? data.experience + ' years' : '—';
    document.getElementById("vaddress").textContent = data.address || '—';

    // Show photo in view modal
    if (data.photo) {
        document.getElementById("vphoto_img").src = data.photo;
        document.getElementById("vphoto_img").style.display = "block";
        document.getElementById("vphoto_placeholder").style.display = "none";
    } else {
        document.getElementById("vphoto_img").style.display = "none";
        document.getElementById("vphoto_placeholder").style.display = "flex";
    }

    document.getElementById("viewModal").style.display = "flex";
}

// CLOSE MODAL
function closePopup() {
    document.getElementById("viewModal").style.display = "none";
}

// EDIT
async function editTeacher(id) {
    const res = await fetch(`/view_teacher/${id}`);
    const data = await res.json();

    document.getElementById("name").value = data.name;
    document.getElementById("email").value = data.email;
    document.getElementById("phone").value = data.phone || '';
    document.getElementById("qualification").value = data.qualification || '';
    document.getElementById("experience").value = data.experience || '';
    document.getElementById("address").value = data.address || '';

    // Show existing photo preview if available
    if (data.photo) {
        document.getElementById("photoPreview").src = data.photo;
        document.getElementById("photoPreview").style.display = "block";
        document.getElementById("photoPlaceholder").style.display = "none";
    } else {
        document.getElementById("photoPreview").style.display = "none";
        document.getElementById("photoPlaceholder").style.display = "flex";
    }

    editId = id;
    document.getElementById("teacherModalTitle").innerHTML = '<i class="fa fa-edit me-2 text-primary"></i>Edit Teacher';
    document.getElementById("teacherModal").style.display = "flex";
}
