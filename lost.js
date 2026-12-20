
const lostForm = document.getElementById("lostForm");
const message = document.getElementById("message");
const dateInput = document.getElementById("dateLost");
const imageInput = document.getElementById("itemImage");

// Temporary storage key.
// Confirm the shared key with Member 4 before integration.
const STORAGE_KEY = "lostItems";

// Prevent future dates.
dateInput.max = new Date().toISOString().split("T")[0];

// Display messages.
function showMessage(text, type) {
    message.textContent = text;
    message.className = type;
}

// Validate email or phone.
function validContact(contact) {
    const email = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
    const phone = /^\+?[0-9\s()-]{7,20}$/;

    return email.test(contact) || phone.test(contact);
}

// Read optional image.
function readImage(file) {
    return new Promise((resolve, reject) => {

        if (!file) {
            resolve("");
            return;
        }

        if (!["image/jpeg", "image/png", "image/webp"].includes(file.type)) {
            reject(new Error("Please upload a JPG, PNG or WEBP image."));
            return;
        }

        if (file.size > 1024 * 1024) {
            reject(new Error("Image must be smaller than 1 MB."));
            return;
        }

        const reader = new FileReader();

        reader.onload = () => resolve(reader.result);
        reader.onerror = () => reject(new Error("Image upload failed."));

        reader.readAsDataURL(file);
    });
}

// Submit form.
lostForm.addEventListener("submit", async function(event) {

    event.preventDefault();

    const itemName = document.getElementById("itemName").value.trim();
    const category = document.getElementById("category").value;
    const dateLost = dateInput.value;
    const location = document.getElementById("location").value.trim();
    const description = document.getElementById("description").value.trim();
    const contact = document.getElementById("contact").value.trim();

    if (!itemName || !category || !dateLost ||
        !location || !description || !contact) {

        showMessage("Please fill in all required fields.", "error");
        return;
    }

    if (dateLost > new Date().toISOString().split("T")[0]) {
        showMessage("Date lost cannot be in the future.", "error");
        return;
    }

    if (!validContact(contact)) {
        showMessage("Please enter a valid email or phone number.", "error");
        return;
    }

    try {

        const image = await readImage(imageInput.files[0]);

        let items = JSON.parse(
            localStorage.getItem(STORAGE_KEY) || "[]"
        );

        if (!Array.isArray(items)) {
            throw new Error("Stored report data is invalid.");
        }

        const newItem = {
            id: "LOST-" + Date.now(),
            type: "lost",
            itemName,
            category,
            description,
            location,
            dateLost,
            contact,
            image,
            status: "Lost",
            createdAt: new Date().toISOString()
        };

        items.push(newItem);

        localStorage.setItem(
            STORAGE_KEY,
            JSON.stringify(items)
        );

        showMessage(
            "Success! Your lost item has been reported.",
            "success"
        );

        lostForm.reset();

    } catch (error) {

        showMessage(error.message, "error");

    }
});
