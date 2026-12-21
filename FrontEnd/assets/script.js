let allWorks = [];
let allCategories = [];

//-----Photo-----

async function getWorks() {
    const response = await fetch("http://localhost:5678/api/works");
    const works = await response.json();
    return works;
}

function displayWorks(works) {
    const gallery = document.querySelector(".gallery");
    gallery.innerHTML = "";

    works.forEach((work) => {
        const figure = document.createElement("figure");
        const img = document.createElement("img");
        img.src = work.imageUrl;
        img.alt = work.title;
        const caption = document.createElement("figcaption");
        caption.textContent = work.title;
        figure.appendChild(img);
        figure.appendChild(caption);
        gallery.appendChild(figure);
       });
}

// ----Filtre----

async function getCategories() {
    const response = await fetch("http://localhost:5678/api/categories");
    const categories = await response.json();
    return categories;
}

function displayFilters(categories) {
    const filters = document.querySelector(".filtres");

    const allButton = document.createElement("button");
    allButton.textContent = "Tous";
    allButton.classList.add("filter-btn", "active");
    allButton.addEventListener("click", () => {
        displayWorks(allWorks);
        setActive(allButton);
    })
    filters.appendChild(allButton);

    categories.forEach((category) => {
        const button = document.createElement("button");
        button.textContent = category.name;
        button.classList.add("filter-btn");
        button.addEventListener("click", () => {
            const filteredWorks = allWorks.filter(
                (work) => work.categoryId === category.id
            );
            displayWorks(filteredWorks);
            setActive(button);
        });
        filters.appendChild(button);
    });
}

function setActive(activeButton) {
    document.querySelectorAll(".filter-btn").forEach((btn) => {
        btn.classList.remove("active");
    });
    activeButton.classList.add("active");
}

//-----connexion-----

function updateLoginLink() {
    const loginLink = document.querySelector("#login-link");
    const token = localStorage.getItem("token");

    if (token) {
        loginLink.textContent = "logout";
        loginLink.href = "#";
        loginLink.addEventListener("click", (event) => {
            event.preventDefault();
            localStorage.removeItem("token");
            window.location.reload();
        })
    }
}

function enableEditMode() {
    const token = localStorage.getItem("token");
    if (token) {
        document.body.classList.add("edit-mode");
    }
}

//----Modale----

const overlay = document.querySelector("#modal-overlay");
const viewGallery = document.querySelector("#view-gallery")
const viewAdd = document.querySelector("#view-add")

function showView(name) {
    viewGallery.classList.toggle("hidden", name !== "gallery");
    viewAdd.classList.toggle("hidden", name !== "add");
}

function openModal() {
    displayModalGallery();
    showView("gallery");
    overlay.classList.add("open");
}

function closeModal () {
    overlay.classList.remove("open");
    resetAddForm();
}

//----Image existante + Suppression----

function displayModalGallery() {
    const container = document.querySelector("#modal-gallery");
    container.innerHTML = "";

    allWorks.forEach((work) => {
        const item = document.createElement("div");
        item.classList.add("modal-item");

        const img = document.createElement("img");
        img.src = work.imageUrl;
        img.alt = work.tilte;

        const btn = document.createElement("button");
        btn.classList.add("delete-btn");
        btn.innerHTML = '<i class="fa-solid fa-trash-can"></i>';
        btn.addEventListener("click", () => {
            if (confirm(`Voulez-vous vraiment supprimer « ${work.title} » ?`)) {
                deleteWork(work.id);
            }
        });

        item.appendChild(img);
        item.appendChild(btn);
        container.appendChild(item);
    });
}

async function deleteWork(id) {
    const token = localStorage.getItem("token");
    const response = await fetch(`http://localhost:5678/api/works/${id}`, {
        method: "DELETE",
        headers: { Authorization: `Bearer ${token}` },
    });

    if (response.ok) {
        allWorks = allWorks.filter((work) => work.id !== id);
        displayWorks(allWorks);
        displayModalGallery();
    }
    else {
        alert("Suppression impossible");
    }
}

//----Ajout photo + categories------

const addForm = document.querySelector("#add-form");
const imageInput = document.querySelector("#image");
const titleInput = document.querySelector("#title");
const categorySelect = document.querySelector("#category");
const submitBtn = document.querySelector("#submit-btn");
const addError1 = document.querySelector("#add-error1")
const addError = document.querySelector("#add-error");
const preview = document.querySelector("#preview");

function fillCategorySelect() {
    categorySelect.innerHTML = '<option value=""></option>';
    allCategories.forEach((category) => {
        const option = document.createElement("option");
        option.value = category.id;
        option.textContent = category.name;
        categorySelect.appendChild(option);
    });
}

function checkForm() {
    const ok =
        imageInput.files[0] && titleInput.value.trim() && categorySelect.value;
    submitBtn.disabled = !ok;
}

function resetAddForm() {
    addForm.reset();
    preview.hidden = true;
    preview.src = "";
    ["#upload-icon", "#upload-label", "#upload-info"].forEach((selector) => {
        document.querySelector(selector).style.display = "";
    });
    addError.textContent = "";
    submitBtn.disabled = true;
}

imageInput.addEventListener("change", () => {
    const file = imageInput.files[0];
    if (!file) return;

    if (file.size > 4 * 1024 * 1024) {
        addError1.textContent = "Fichier supérieur à 4 Mo";
        imageInput.value = "";
        return
    }
    addError1.textContent = "";

    preview.src = URL.createObjectURL(file);
    preview.hidden = false;
    ["#upload-icon", "#upload-label", "#upload-info"].forEach((selector) => {
        document.querySelector(selector).style.display = "none";
    });
    checkForm();
});

titleInput.addEventListener("input", checkForm);
categorySelect.addEventListener("change", checkForm);

addForm.addEventListener("submit", async (event) => {
    event.preventDefault();

    const formData = new FormData();
    formData.append("image", imageInput.files[0]);
    formData.append("title", titleInput.value.trim());
    formData.append("category", categorySelect.value);

    const token = localStorage.getItem("token");
    const response = await fetch("http://localhost:5678/api/works", {
        method: "POST",
        headers: { Authorization: `Bearer ${token}`},
        body: formData,
    });

    if (!response.ok) {
        addError.textContent = "Erreur lors de l'ajout";
        return;
    }

    const newWork = await response.json();
    newWork.categoryId = Number(newWork.categoryId);
    allWorks.push(newWork);
    displayWorks(allWorks);
    resetAddForm();
    displayModalGallery();
    showView("gallery");
});

//-----Bouton------

function setupModal() {
    fillCategorySelect();

    document.querySelector("#edit-button").addEventListener("click", openModal);
    document.querySelector("#go-add").addEventListener("click", () => showView("add"));
    document.querySelector("#modal-back").addEventListener("click", () => showView("gallery"));
    document.querySelectorAll(".modal-close").forEach((btn) => {
        btn.addEventListener("click", closeModal);
    });

    overlay.addEventListener("click", (event) => {
        if (event.target === overlay) closeModal();
    });
}

// -----Appel-----
async function init() {
    allWorks = await getWorks();
    allCategories = await getCategories();
    displayWorks(allWorks);
    displayFilters(allCategories);
    updateLoginLink();
    enableEditMode();
    setupModal();
}


init();