
document.getElementById("forgotForm").addEventListener("submit", async (e) => {
    e.preventDefault();

    const email = document.getElementById("email").value;
    const password = document.getElementById("new_password").value;

    const res = await fetch("/reset_password", {
        method: "POST",
        headers: {
            "Content-Type": "application/json"
        },
        body: JSON.stringify({
            email: email,
            password: password
        })
    });

    const result = await res.json();

    alert(result.message);

    if (res.status === 200) {
        window.location.href = "/login";
    }
});