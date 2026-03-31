document.addEventListener("DOMContentLoaded", async () => {

    const result = await fetch("/student_dashboard_data");
    const data = await result.json();
    console.log(data)
    // fill student details

    if (!data.student) {
        alert("Session expired or data not found");
        return;
    }

    document.getElementById("name").textContent = data.student.name;
    document.getElementById("email").textContent = data.student.email;
    document.getElementById("age").textContent = data.student.age;
    document.getElementById("gender").textContent = data.student.gender;

    // fill marks table
    const tbody = document.getElementById("marksTable");
    tbody.innerHTML = "";

    data.marks.forEach(m => {
        const row = document.createElement("tr");

        row.innerHTML = `
            <td>${m.subject}</td>
            <td>${m.marks}</td>
        `;

        tbody.appendChild(row);
    });

});