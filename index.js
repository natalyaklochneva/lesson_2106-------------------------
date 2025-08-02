const products = loadFromLocalStorage() || [
    {
        id: crypto.randomUUID(),
        title: "Product #1",
        description: "Lorem ipsum dolor sit amet consectetur adipisicing.",
        price: 100,
        image: "cap.jpg",
    },
    {
        id: crypto.randomUUID(),
        title: "Product #2",
        description: "Lorem ipsum dolor sit amet consectetur adipisicing.",
        price: 200,
        image: "dress.jpg",
    },
    {
        id: crypto.randomUUID(),
        title: "Product #3",
        description: "Lorem ipsum dolor sit amet consectetur adipisicing.",
        price: 50,
        image: "gloves.jpg",
    },
    {
        id: crypto.randomUUID(),
        title: "Product #4",
        description: "Lorem ipsum dolor sit amet consectetur adipisicing.",
        price: 110,
        image: "hat.jpg",
    },
];

const cardsContainer = document.querySelector(".cards");
const modalWindow = document.querySelector(".modal"); //модальное окно
const addModalBtn = document.querySelector(".add-btn"); //кнопка открытия модального окна
const closeModalBtn = document.querySelector(".close-modal-btn"); //кнопка закрытия модального окна
const form = document.querySelector("form"); //форма добавления товара
const productTitleInput = document.querySelector("#productTitleInput");
const productDescriptionInput = document.querySelector("#productDescInput");
const productPriceInput = document.querySelector("#productPriceInput");
const productImageInput = document.querySelector("#productImageInput");
const priceRegExp = /^\d+$/; //только числа в цене
let editedProductId = null; //id изменяемого товара, записывается при нажатии на кнопку Изменить

//проходим циклом по массиву
for (const product of products) {
    //вызываем функцию создания карточки и записываем полученную карточку в блок товаров
    cardsContainer.appendChild(createProductCard(product));
}

//горячие клавиши
document.addEventListener("keydown", (e) => {
    //console.log(e.key);
    //если нажата Ctrl + F2 - открывается модальное окно
    if (e.ctrlKey && e.key === "F2") modalWindow.classList.add("active");
    //если нажата Escape - закрывается модальное окно
    if (e.key === "Escape") modalWindow.classList.remove("active");
});

//открытие модального окна при нажатии на кнопку Добавить
addModalBtn.addEventListener("click", () =>
    modalWindow.classList.add("active")
);

closeModalBtn.addEventListener("click", closeModalWindow);

//проверка ввода цены
productPriceInput.addEventListener("input", (e) => {
    //если цена не соответствует регулярному выражению
    if (!priceRegExp.test(e.target.value)) {
        productPriceInput.style.border = "2px solid red";
    } else {
        productPriceInput.style.border = "none";
    }
});

//создание нового товара, запись в массив, добавление в блок товаров
form.addEventListener("submit", (e) => {
    e.preventDefault();
    const title = productTitleInput.value;
    const description = productDescriptionInput.value;
    const price = productPriceInput.value;
    //получаем выбранный файл и записываем его имя
    const image = productImageInput.files[0].name;
    //валидация полей ввода
    //todo: сделать методы для проверки остальных полей, вызвать в этом же условии через ||
    if (!validateProductTitle(title)) {
        alert("Проверьте введенные данные");
        return;
    }
    //создаем новый товар с id существующего товара или, если он null или undefined, с новым сгенерированным id
    const newProduct = {
        id: editedProductId ?? crypto.randomUUID(),
        title: title,
        description: description,
        price,
        image: image,
    };

    //если сохранен id изменяемого товара
    if (editedProductId) {
        editProduct(newProduct);
    } else {
        addNewProduct(newProduct);
    }
    saveToLocalStorage();
    closeModalWindow();
});

//функция создания товара по данным из полей ввода в модальном окне, вызывается при нажатии на кнопку Сохранить
function addNewProduct(product) {
    //записываем товар в массив
    products.push(product);
    cardsContainer.appendChild(createProductCard(product));
}

function editProduct(product) {
    //находим индекс изменяемого товара в массиве по id
    const editedProductIndex = products.findIndex(
        (p) => p.id === editedProductId
    );
    //если индекс товара найден
    if (editedProductIndex !== -1) {
        //меняем товар на новый с тем же id
        products.splice(editedProductIndex, 1, product);
        cardsContainer.replaceChild(
            createProductCard(product),
            cardsContainer.querySelector(`[data-id='${editedProductId}']`)
        );
    }
}

//удаление товара по id
function deleteProduct(productId) {
    //находим индекс удаляемого товара в массиве по id
    const deletedProductIndex = products.findIndex((p) => p.id === productId);
    //если индекс товара найден
    if (deletedProductIndex !== -1) {
        //удаляем товар из массива
        products.splice(deletedProductIndex, 1);
        //находим в контейнере товаров товар по атрибуту data-id и удаляем
        cardsContainer.querySelector(`[data-id='${productId}']`).remove();
        saveToLocalStorage();
    } else {
        alert("Товар не найден");
        return;
    }
}

//очистка формы
function clearForm() {
    productTitleInput.value = "";
    productDescriptionInput.value = "";
    productPriceInput.value = "";
    productImageInput.value = "";
}

//закрытие модального окна, очистка данных формы
function closeModalWindow() {
    modalWindow.classList.remove("active");
    editedProductId = null;
    clearForm();
}

//проверка поля ввода
function validateProductTitle(title) {
    //обрезаем лишние пробелы
    const trimmedTitle = title.trim();
    if (trimmedTitle !== "") {
        //проверяем, чтобы длина названия товара была больше 5 символов
        if (trimmedTitle.length > 5) {
            return true;
        } else {
            return false;
        }
    } else {
        return false;
    }
}

//создание карточки товара по данным товара
function createProductCard(product) {
    const cardDiv = document.createElement("div");
    cardDiv.className = "card";
    cardDiv.dataset.id = product.id;
    cardDiv.innerHTML = `
                        <div class="card-control-block">
                            <button class="btn edit-btn">Изменить</button>
                            <button class="btn delete-btn">Удалить</button>
                        </div>
                        <img src="images/${product.image}" alt="${product.title}">
                        <h3>${product.title}</h3>
                        <p>${product.description}</p>
                        <p class="semibold">${product.price}$</p>`;

    //обработчик нажатия кнопки Изменить(открытие модального окна, передача данных товара в поля ввода)
    cardDiv.querySelector(".edit-btn").addEventListener("click", () => {
        //открываем модальное окно
        modalWindow.classList.add("active");
        //сохраняем id изменяемого товара
        editedProductId = product.id;
        //передаем данные товара в поля ввода
        productTitleInput.value = product.title;
        productDescriptionInput.value = product.description;
        productPriceInput.value = product.price;
    });
    //обработчик нажатия кнопки Удалить
    cardDiv
        .querySelector(".delete-btn")
        .addEventListener("click", () => deleteProduct(product.id));
    //возврат карточки товара
    return cardDiv;
}

//загрузка из localStorage
function loadFromLocalStorage() {
    //получаем данные под ключом products, преобразуем из json в объекты/массив js
    return JSON.parse(localStorage.getItem("products"));
}

//сохранение в localStorage, вызывается при изменении массива товаров
function saveToLocalStorage() {
    //преобразуем массива товаров в json, сохраняем под ключом products
    localStorage.setItem("products", JSON.stringify(products));
}
