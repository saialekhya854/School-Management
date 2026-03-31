document.addEventListener("DOMContentLoaded", () => {
    loadDashboard();
    loadFilters();

    // click on total students
    document.getElementById("totalStudents").addEventListener("click", () => {
        document.getElementById("studentsSection").style.display = "block";
        loadStudents();
    });

    // filter change
    document.getElementById("classFilter").addEventListener("change", loadStudents);
    document.getElementById("subjectFilter").addEventListener("change", loadStudents);
});


// ======================
// LOAD DASHBOARD COUNTS
// ======================
async function loadDashboard() {
    const res = await fetch("/teacher_dashboard_data");
    const data = await res.json();

    document.getElementById("assignedClasses").textContent = data.classes;
    document.getElementById("assignedSubjects").textContent = data.subjects;
    document.getElementById("totalStudents").textContent = data.students;
}


// ======================
// LOAD FILTER DROPDOWNS
// ======================
async function loadFilters() {

    // load classes
    const classRes = await fetch("/get_classes");
    const classData = await classRes.json();

    const classSelect = document.getElementById("classFilter");
    classSelect.innerHTML = `<option value="all">All Classes</option>`;

    classData.data.forEach(c => {
        const option = document.createElement("option");
        option.value = c.id;
        option.textContent = c.class_name;
        classSelect.appendChild(option);
    });

    // load subjects
    const subRes = await fetch("/get_subjects");
    const subData = await subRes.json();

    const subjectSelect = document.getElementById("subjectFilter");
    subjectSelect.innerHTML = `<option value="all">All Subjects</option>`;

    subData.data.forEach(s => {
        const option = document.createElement("option");
        option.value = s.id;
        option.textContent = s.subject_name;
        subjectSelect.appendChild(option);
    });
}


// ======================
// LOAD STUDENTS TABLE
// ======================
async function loadStudents() {

    const classId = document.getElementById("classFilter").value;
    const subjectId = document.getElementById("subjectFilter").value;

    const res = await fetch(`/teacher_students?class_id=${classId}&subject_id=${subjectId}`);
    const data = await res.json();

    const tbody = document.getElementById("studentsTable");
    tbody.innerHTML = "";

    if (data.length === 0) {
        tbody.innerHTML = `<tr><td colspan="5">No students found</td></tr>`;
        return;
    }

    data.forEach(s => {
        const row = document.createElement("tr");

        row.innerHTML = `
            <td>${s.name}</td>
            <td>${s.class}</td>
            <td>${s.subject}</td>
            <td>
                <input 
                    type="number" 
                    value="${s.marks || ''}" 
                    id="marks_${s.student_id}_${s.subject_id}"
                    style="width:80px;"
                >
            </td>
            <td>
                <button onclick="saveMarks(${s.student_id}, ${s.subject_id})">
                    ${s.marks ? "Edit" : "Add"}
                </button>
            </td>
        `;

        tbody.appendChild(row);
    });
}


// ======================
// SAVE / UPDATE MARKS
// ======================
async function saveMarks(studentId, subjectId) {

    const marksInput = document.getElementById(`marks_${studentId}_${subjectId}`);
    const marks = marksInput.value;

    if (!marks) {
        alert("Please enter marks");
        return;
    }

    await fetch("/save_marks", {
        method: "POST",
        headers: {
            "Content-Type": "application/json"
        },
        body: JSON.stringify({
            student_id: studentId,
            subject_id: subjectId,
            marks: parseInt(marks)
        })
    });

    alert("Marks saved successfully");

    loadStudents(); // refresh
}