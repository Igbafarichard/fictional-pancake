/********************************
 GLOBAL VARIABLES
*********************************/
let uploadedImage = "";
let deleteIndex = null;

/********************************
 PAGE LOAD (ONE PLACE ONLY)
*********************************/
document.addEventListener("DOMContentLoaded", function () {
    initializeDefaults();
    loadAnnouncements();
    checkAdmin();
    loadTheme();
    setupImageUpload();
});

/********************************
 DARK MODE
*********************************/
function loadTheme() {
    const darkMode = localStorage.getItem("darkMode");
    const toggle = document.getElementById("modeToggle");

    if (darkMode === "enabled") {
        document.body.classList.add("dark-mode");
        if (toggle) toggle.checked = true;
    }
}

function toggleMode() {
    const toggle = document.getElementById("modeToggle");

    if (!toggle) return;

    if (toggle.checked) {
        document.body.classList.add("dark-mode");
        localStorage.setItem("darkMode", "enabled");
    } else {
        document.body.classList.remove("dark-mode");
        localStorage.setItem("darkMode", "disabled");
    }
}

/********************************
 DEFAULT ANNOUNCEMENTS
*********************************/
function initializeDefaults() {
    if (!localStorage.getItem("announcements")) {
        localStorage.setItem("announcements", JSON.stringify([
            { title: "Village Meeting", message: "Meeting at the palace tomorrow.", date: "Aug 12" },
            { title: "Sanitation", message: "Monthly sanitation exercise.", date: "Aug 10" },
            { title: "Festival Prep", message: "Cultural festival preparations begin.", date: "Aug 8" },
            { title: "Water Repair", message: "Borehole maintenance tomorrow.", date: "Aug 7" },
            { title: "Farmers Meeting", message: "Discussion on improved farming.", date: "Aug 6" },
            { title: "Market Cleanup", message: "Traders clean stalls.", date: "Aug 5" },
            { title: "Security Alert", message: "Report suspicious activity.", date: "Aug 4" }
        ]));
    }
}

/********************************
 LOAD ANNOUNCEMENTS
*********************************/
function loadAnnouncements() {
    const list = document.getElementById("announcementList");
    if (!list) return;

    const data = JSON.parse(localStorage.getItem("announcements")) || [];
    const isAdmin = localStorage.getItem("isAdmin") === "true";

    list.innerHTML = "";

    data.forEach((a, i) => {
        list.innerHTML += `
            <div class="announcement">
                ${isAdmin ? `
                <div class="card-actions">
                    <button class="edit-btn" onclick="openEditModal(${i})">Edit</button>
                    <button class="delete-btn" onclick="openDeleteModal(${i})">Delete</button>
                </div>
                ` : ""}

                <h2>${a.title}</h2>
                <small>${a.date}</small>
                ${a.image ? `<img src="${a.image}" class="announcement-img">` : ""}
                <p>${a.message}</p>
            </div>
        `;
    });
}


/********************************
 IMAGE UPLOAD (LOCAL FILE)
*********************************/
function setupImageUpload() {
    const imageInput = document.getElementById("imageUpload");
    if (!imageInput) return;

    imageInput.addEventListener("change", function () {
        const file = this.files[0];
        if (!file) return;

        const reader = new FileReader();
        reader.onload = function () {
            uploadedImage = reader.result;
        };
        reader.readAsDataURL(file);
    });
}

/********************************
 ADD ANNOUNCEMENT
*********************************/

function searchAnnouncements() {
    const searchValue = document
        .getElementById("searchInput")
        .value
        .toLowerCase();

    const announcements = document.querySelectorAll(".announcement");

    announcements.forEach(item => {
        const text = item.innerText.toLowerCase();

        if (text.includes(searchValue)) {
            item.style.display = "block";
        } else {
            item.style.display = "none";
        }
    });
}

function addAnnouncement() {
    const titleInput = document.getElementById("title");
    const messageInput = document.getElementById("message");
    const categoryInput = document.getElementById("category");

    if (!titleInput || !messageInput) return;

    const data = JSON.parse(localStorage.getItem("announcements")) || [];

    data.unshift({
        title: titleInput.value,
        message: messageInput.value,
        category: categoryInput ? categoryInput.value : "General",
        image: uploadedImage,
        date: new Date().toDateString()
    });

    localStorage.setItem("announcements", JSON.stringify(data));
    window.location.href = "index.html";
}

/********************************
 ADMIN CHECK
*********************************/
function checkAdmin() {
    if (localStorage.getItem("isAdmin")) {
        document.getElementById("addLink")?.style.setProperty("display", "inline");
        document.getElementById("logoutLink")?.style.setProperty("display", "inline");
        document.getElementById("loginLink")?.style.setProperty("display", "none");
    }
}

/********************************
 LOGIN
*********************************/
document.getElementById("confirmLoginBtn")?.addEventListener("click", () => {
    const u = document.getElementById("username").value;
    const p = document.getElementById("password").value;

    if (u === "admin" && p === "1234") {
        localStorage.setItem("isAdmin", "true");
        window.location.href = "add.html";
    }
});

/********************************
 DELETE MODAL
*********************************/
function openDeleteModal(i) {
    deleteIndex = i;
    document.getElementById("confirmModal").style.display = "flex";
}

document.getElementById("confirmDeleteBtn")?.addEventListener("click", () => {
    const data = JSON.parse(localStorage.getItem("announcements"));
    data.splice(deleteIndex, 1);
    localStorage.setItem("announcements", JSON.stringify(data));
    document.getElementById("confirmModal").style.display = "none";
    loadAnnouncements();
});

function closeDeleteModal() {
    document.getElementById("confirmModal").style.display = "none";
}

let editIndex = null;

function openEditModal(index) {
    if (localStorage.getItem("isAdmin") !== "true") {
        alert("Admin access only");
        return;
    }

    editIndex = index;
    const data = JSON.parse(localStorage.getItem("announcements"));

    document.getElementById("editTitle").value = data[index].title;
    document.getElementById("editMessage").value = data[index].message;

    document.getElementById("editModal").style.display = "flex";
}


function closeEditModal() {
    document.getElementById("editModal").style.display = "none";
    editIndex = null;
}

document.getElementById("saveEditBtn")?.addEventListener("click", () => {
    const data = JSON.parse(localStorage.getItem("announcements"));

    data[editIndex].title =
        document.getElementById("editTitle").value;

    data[editIndex].message =
        document.getElementById("editMessage").value;

    localStorage.setItem("announcements", JSON.stringify(data));

    closeEditModal();
    loadAnnouncements();
});




/********************************
 LOGOUT
*********************************/
function openLogoutModal() {
    document.getElementById("logoutModal").style.display = "flex";
}

document.getElementById("confirmLogoutBtn")?.addEventListener("click", () => {
    localStorage.removeItem("isAdmin");
    window.location.reload();
});


document.querySelector(".village-footer p:last-child").innerHTML += ` © ${new Date().getFullYear()}`;
