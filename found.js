/* CAMPUS LOST AND FOUND - MEMBER 3 */

// Get form elements

const foundForm = document.getElementById("foundForm");
const message = document.getElementById("message");
const dateInput = document.getElementById("dateFound");
const imageInput = document.getElementById("itemImage");

// Common LocalStorage key
// Shared with Member 2 and Member 4

const STORAGE_KEY = "items";

// Get today's date in local time

function getTodayDate() {
    const today = new Date();

    const year = today.getFullYear();
    const month = String(today.getMonth() + 1).padStart(2, "0");
    const day = String(today.getDate()).padStart(2, "0");

    return `${year}-${month}-${day}`;
}

// Prevent future dates

dateInput.max = getTodayDate();


// Display success and error messages

function showMessage(text, type) {

    message.textContent = text;
    message.className = type;

}


// Validate email or phone number

function validContact(contact) {

    const email = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;

    const phone = /^\+?[0-9\s()-]{7,20}$/;

    return email.test(contact) || phone.test(contact);

}


// Read optional image

function readImage(file) {

    return new Promise((resolve, reject) => {

        if (!file) {
            resolve("");
            return;
        }

        // Check image format

        if (!["image/jpeg", "image/png", "image/webp"].includes(file.type)) {

            reject(
                new Error("Please upload a JPG, PNG or WEBP image.")
            );

            return;
        }

        // Check image size

        if (file.size > 1024 * 1024) {

            reject(
                new Error("Image must be smaller than 1 MB.")
            );

            return;
        }

        const reader = new FileReader();

        reader.onload = () => resolve(reader.result);

        reader.onerror = () => {

            reject(new Error("Image upload failed."));

        };

        reader.readAsDataURL(file);

    });

}


// Submit found item form

foundForm.addEventListener("submit", async function(event) {

    event.preventDefault();

    // Get form values

    const itemName = document.getElementById("itemName")
        .value.trim();

    const category = document.getElementById("category")
        .value;

    const dateFound = dateInput.value;

    const location = document.getElementById("location")
        .value.trim();

    const description = document.getElementById("description")
        .value.trim();

    const contact = document.getElementById("contact")
        .value.trim();


    // Check required fields

    if (
        !itemName ||
        !category ||
        !dateFound ||
        !location ||
        !description ||
        !contact
    ) {

        showMessage(
            "Please fill in all required fields.",
            "error"
        );

        return;
    }


    // Validate date

    if (dateFound > getTodayDate()) {

        showMessage(
            "Date found cannot be in the future.",
            "error"
        );

        return;
    }


    // Validate contact

    if (!validContact(contact)) {

        showMessage(
            "Please enter a valid email or phone number.",
            "error"
        );

        return;
    }


    try {

        // Read optional image

        const image = await readImage(imageInput.files[0]);


        // Get existing reports

        let items = JSON.parse(
            localStorage.getItem(STORAGE_KEY) || "[]"
        );


        if (!Array.isArray(items)) {

            throw new Error("Stored report data is invalid.");

        }


        // Create new found item

        const newItem = {

            id: "FOUND-" + Date.now(),

            type: "found",

            itemName: itemName,

            category: category,

            description: description,

            location: location,

            dateFound: dateFound,

            contact: contact,

            image: image,

            status: "Found",

            createdAt: new Date().toISOString()

        };


        // Add report to existing items

        items.push(newItem);


        // Save to LocalStorage

        localStorage.setItem(
            STORAGE_KEY,
            JSON.stringify(items)
        );


        // Display success message

        showMessage(
            "Success! Your found item has been reported.",
            "success"
        );


        // Reset form

        foundForm.reset();

        dateInput.max = getTodayDate();


    } catch (error) {

        showMessage(
            error.message || "Unable to save your report.",
            "error"
        );

    }

});