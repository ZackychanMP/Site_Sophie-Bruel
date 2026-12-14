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

async function getCategories() {
    const response = await fetch("http://localhost:5678/api/categories");
    const categories = await response.json();
    return categories;
}

function displayFilters(categories, works) {
    const filters = document.querySelector(".filtres");

    const allButton = document.createElement("button");
    allButton.textContent = "Tous";
    allButton.classList.add("filter-btn", "active");
    allButton.addEventListener("click", () => {
        displayWorks(works);
        setActive(allButton);
    })
    filters.appendChild(allButton);

    categories.forEach((category) => {
        const button = document.createElement("button");
        button.textContent = category.name;
        button.classList.add("filter-btn");
        button.addEventListener("click", () => {
            const filteredWorks = works.filter(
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


async function init() {
    const works = await getWorks();
    const categories = await getCategories();
    displayWorks(works);
    displayFilters(categories, works);
}

init();