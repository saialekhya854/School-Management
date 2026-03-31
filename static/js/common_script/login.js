document.getElementById("loginForm").addEventListener("submit", async function (e) {

    e.preventDefault();

    const email = document.getElementById('email').value;
    const password = document.getElementById('password').value;

    const response = await fetch("/login", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ email, password })
    });

    const result = await response.json();

    if (result.status === "success") {

        // redirect
        if (result.role === "admin") {
            window.location.href = "/admin_dashboard";
        }
        else if (result.role === "teacher") {
            window.location.href = "/teacher_dashboard";
        }
        else if (result.role === "student") {
            window.location.href = "/student_dashboard";
        }

    } else {
        alert(result.message);
    }
});

