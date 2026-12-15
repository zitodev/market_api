const form = document.getElementById("addProductForm");
const imageInput = document.getElementById("image");
const imagePreview = document.getElementById("imagePreview");
const submitBtn = document.getElementById("submitBtn");
const message = document.getElementById("message");

let previewUrl = null;

// Display selected image
imageInput.addEventListener("change", () => {
  const file = imageInput.files[0];

  if (previewUrl) {
    URL.revokeObjectURL(previewUrl);
    previewUrl = null;
  }

  imagePreview.style.display = "none";

  if (!file) return;

  const allowedTypes = ["image/jpeg", "image/png", "image/webp"];

  if (!allowedTypes.includes(file.type)) {
    imageInput.value = "";
    showMessage("Please select a JPG, PNG or WEBP image.", "error");
    return;
  }

  if (file.size > 5 * 1024 * 1024) {
    imageInput.value = "";
    showMessage("Image size must not exceed 5MB.", "error");
    return;
  }

  previewUrl = URL.createObjectURL(file);
  imagePreview.src = previewUrl;
  imagePreview.style.display = "block";
});

// Display messages
function showMessage(text, type) {
  message.textContent = text;
  message.className = type;
  message.style.display = "block";
}

// Submit product
form.addEventListener("submit", async (e) => {
  e.preventDefault();

  const formData = new FormData(form);

  submitBtn.disabled = true;
  submitBtn.textContent = "Adding Product...";
  message.style.display = "none";

  try {
    const response = await apiFetch(`${API_URL}/create-product`, {
      method: "POST",
      credentials: "include",
      body: formData,
    });

    const data = await response.json();

    if (!response.ok) {
      throw new Error(data.message || "Failed to add product.");
    }

    showMessage(data.message || "Product added successfully!", "success");

    form.reset();
    imagePreview.style.display = "none";

    if (previewUrl) {
      URL.revokeObjectURL(previewUrl);
      previewUrl = null;
    }
  } catch (error) {
    showMessage(error.message || "An error occurred.", "error");
    console.error("Add product error:", error);
  } finally {
    submitBtn.disabled = false;
    submitBtn.textContent = "Add Product";
  }
});

// Reset image preview when clearing the form
form.addEventListener("reset", () => {
  if (previewUrl) {
    URL.revokeObjectURL(previewUrl);
    previewUrl = null;
  }

  imagePreview.style.display = "none";
  message.style.display = "none";
});
