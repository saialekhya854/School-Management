document.addEventListener("DOMContentLoaded", () => {
    loadDashboardCounts();
});

async function loadDashboardCounts() {
    try {
        const res = await fetch("/admin_dashboard_data");
        const data = await res.json();

        document.getElementById("totalStudents").textContent = data.students;
        document.getElementById("totalTeachers").textContent = data.teachers;
        document.getElementById("totalClasses").textContent = data.classes;

    } catch (error) {
        console.error("Error loading dashboard:", error);
    }
}