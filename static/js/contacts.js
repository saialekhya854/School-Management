document.addEventListener("DOMContentLoaded", () => {

    const form = document.getElementById("contactForm");

    form.addEventListener("submit", async function (e) {
        e.preventDefault(); // stop reload

        // get values
        const name = document.getElementById("name").value;
        const email = document.getElementById("email").value;
        const subject = document.getElementById("subject").value;
        const message = document.getElementById("message").value;

        try {
            const response = await fetch("/submit_contact", {
                method: "POST",
                headers: {
                    "Content-Type": "application/json"
                },
                body: JSON.stringify({
                    name,
                    email,
                    subject,
                    message
                })
            });

            const result = await response.json();

            alert(result.message || result.error);

            form.reset();

        } catch (error) {
            console.error(error);
            alert("Something went wrong");
        }
    });

});


