console.log("Contacts js loaded")


function createContactsTable() {
    console.log("Table createdd")
    const container = document.getElementById("table_container");
    if (!container) return;

    container.innerHTML = ""; // clear previous table

    const table = document.createElement("table");

    const headers = ["Name", "Email", "Subject", "Message", "Status", "Actions"];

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
    console.log(headers)
    thead.appendChild(row);
    table.appendChild(thead);

    const tbody = document.createElement("tbody");
    tbody.id = "contactTableBody";   
    table.appendChild(tbody);

    container.appendChild(table);

    loadContacts(); 

}
async function updateContact(id, status) {
    const response = await fetch(`/update_contact/${id}`, {
        method: "POST",
        headers: {
            "Content-Type": "application/json"
        },
        body: JSON.stringify({
            status: status,
            response: status
        })
    });

    const result = await response.json();
    alert(result.message || result.error);

    loadContacts();
}

async function loadContacts() {
    const tbody = document.getElementById("contactTableBody");
    if (!tbody) return;

    const response = await fetch("/admin/contacts");
    const data = await response.json();

    tbody.innerHTML = "";

    data.contacts.forEach(c => {
        const tr = document.createElement("tr");

        const fields = [
            c.name,
            c.email,
            c.subject,
            c.message
        ];

        // Normal columns
        fields.forEach(val => {
            const td = document.createElement("td");
            td.textContent = val;
            td.style.padding = "8px";
            tr.appendChild(td);
        });

        // Status column
        const statusTd = document.createElement("td");
        statusTd.textContent = c.status || "pending";
        statusTd.style.color = getStatusColor(c.status);
        statusTd.style.fontWeight = "bold";
        tr.appendChild(statusTd);

        // Actions column
        const actionTd = document.createElement("td");

        if (c.status === "pending") {
            const approveBtn = document.createElement("button");
            approveBtn.textContent = "Approve";
            approveBtn.onclick = () => updateContact(c.id, "approved");

            const rejectBtn = document.createElement("button");
            rejectBtn.textContent = "Reject";
            rejectBtn.onclick = () => updateContact(c.id, "rejected");

            actionTd.appendChild(approveBtn);
            actionTd.appendChild(rejectBtn);
        } else {
            actionTd.textContent = "Done";
        }

        tr.appendChild(actionTd);

        tbody.appendChild(tr);
    });
}

function getStatusColor(status) {
    if (status === "approved") return "green";
    if (status === "rejected") return "red";
    return "orange";
}

document.addEventListener("DOMContentLoaded", () => {
    if (document.getElementById("table_container")) {
        createContactsTable();   
    }
});
