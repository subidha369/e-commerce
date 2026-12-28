
import { useState, useEffect } from "react";
import axios from "axios";
import toast from "react-hot-toast";

export default function ProductForm({ product, onSave, onClose }) {
  const [formData, setFormData] = useState({
    name: "",
    category: "",
    price: "",
    stock: "",
    image: "",
    description: "",
  });

  const [submitting, setSubmitting] = useState(false);
  const [errors, setErrors] = useState({});
  const [categories, setCategories] = useState([]);
  const [categoriesLoading, setCategoriesLoading] = useState(true);

  const [selectedImage, setSelectedImage] = useState(null);
  const [imagePreview, setImagePreview] = useState("");

  // Fetch categories
  useEffect(() => {
    const fetchCategories = async () => {
      try {
        const res = await axios.get("/categories", {
          withCredentials: true,
        });

        if (res.data.success && Array.isArray(res.data.categories)) {
          setCategories(
            res.data.categories.filter(
              (category) => category.isActive !== false
            )
          );
        } else {
          setCategories([]);
        }
      } catch (error) {
        console.error("Failed to load categories:", error);
        toast.error("Failed to load categories");
      } finally {
        setCategoriesLoading(false);
      }
    };

    fetchCategories();
  }, []);

  // Load existing product
  useEffect(() => {
    if (product) {
      setFormData({
        name: product.name || "",
        category: product.category || "",
        price: product.price ?? "",
        stock: product.stock ?? "",
        image: product.image || "",
        description: product.description || "",
      });

      setSelectedImage(null);
    }
  }, [product]);

  // Generate local image preview
  useEffect(() => {
    if (!selectedImage) {
      setImagePreview("");
      return;
    }

    const previewUrl = URL.createObjectURL(selectedImage);
    setImagePreview(previewUrl);

    return () => URL.revokeObjectURL(previewUrl);
  }, [selectedImage]);

  // Validate form
  const validateForm = () => {
    const newErrors = {};

    if (!formData.name.trim()) {
      newErrors.name = "Product name is required";
    }

    if (!formData.category.trim()) {
      newErrors.category = "Category is required";
    }

    if (!formData.price || !Number.isFinite(Number(formData.price)) ||
        Number(formData.price) <= 0) {
      newErrors.price = "Price must be greater than 0";
    }

    if (
      formData.stock === "" ||
      !Number.isFinite(Number(formData.stock)) ||
      Number(formData.stock) < 0
    ) {
      newErrors.stock = "Stock cannot be negative";
    }

    setErrors(newErrors);
    return Object.keys(newErrors).length === 0;
  };

  // Select image
  const handleImageChange = (e) => {
    const file = e.target.files?.[0];

    if (!file) return;

    const allowedTypes = [
      "image/jpeg",
      "image/png",
      "image/webp",
      "image/gif",
    ];

    if (!allowedTypes.includes(file.type)) {
      toast.error("Only JPG, PNG, WEBP and GIF images are allowed.");
      e.target.value = "";
      return;
    }

    if (file.size > 5 * 1024 * 1024) {
      toast.error("Image size cannot exceed 5 MB.");
      e.target.value = "";
      return;
    }

    setSelectedImage(file);
  };

  const handleRemoveImage = () => {
    setSelectedImage(null);

    const fileInput = document.getElementById("edit-product-image");
    if (fileInput) fileInput.value = "";
  };

  // Submit form
  const handleSubmit = async (e) => {
    e.preventDefault();

    if (submitting || categoriesLoading) return;
    if (!validateForm()) return;

    setSubmitting(true);

    try {
      const submitData = new FormData();

      submitData.append("name", formData.name.trim());
      submitData.append("category", formData.category);
      submitData.append("price", String(Number(formData.price)));
      submitData.append("stock", String(Number(formData.stock)));
      submitData.append("description", formData.description);

      // Uploaded file takes priority over image URL
      if (selectedImage) {
        submitData.append("image", selectedImage);
      } else {
        submitData.append("image", formData.image || "");
      }

      await onSave(submitData);
    } catch (error) {
      console.error("Form submission error:", error);
    } finally {
      setSubmitting(false);
    }
  };

  // Handle text changes
  const handleChange = (field, value) => {
    setFormData((prev) => ({
      ...prev,
      [field]: value,
    }));

    if (errors[field]) {
      setErrors((prev) => ({
        ...prev,
        [field]: null,
      }));
    }
  };

  return (
    <div className="fixed inset-0 bg-black/60 backdrop-blur-sm flex items-center justify-center z-50 p-4">
      <div className="bg-white rounded-2xl shadow-2xl w-full max-w-lg max-h-[90vh] overflow-hidden flex flex-col">

        {/* Header */}
        <div className="flex items-center justify-between p-6 border-b border-gray-100">
          <div>
            <h2 className="text-xl font-bold text-gray-900">
              {product ? "✏️ Edit Product" : "➕ Add New Product"}
            </h2>

            <p className="text-sm text-gray-500 mt-1">
              {product
                ? "Update product details"
                : "Fill in the details to create a new product"}
            </p>
          </div>

          <button
            type="button"
            onClick={onClose}
            className="p-2 hover:bg-gray-100 rounded-lg transition"
          >
            <svg
              className="w-5 h-5 text-gray-500"
              fill="none"
              viewBox="0 0 24 24"
              stroke="currentColor"
            >
              <path
                strokeLinecap="round"
                strokeLinejoin="round"
                strokeWidth={2}
                d="M6 18L18 6M6 6l12 12"
              />
            </svg>
          </button>
        </div>

        {/* Form Body */}
        <div className="p-6 overflow-y-auto flex-1">
          <form
            id="product-form"
            onSubmit={handleSubmit}
            className="space-y-5"
          >

            {/* Product Name */}
            <div>
              <label className="block text-sm font-semibold text-gray-700 mb-1.5">
                Product Name <span className="text-red-500">*</span>
              </label>

              <input
                type="text"
                value={formData.name}
                onChange={(e) => handleChange("name", e.target.value)}
                placeholder="Enter product name"
                className={`w-full border rounded-xl px-4 py-2.5 text-sm outline-none transition-all ${
                  errors.name
                    ? "border-red-300 focus:ring-2 focus:ring-red-500"
                    : "border-gray-300 focus:ring-2 focus:ring-purple-500"
                }`}
              />

              {errors.name && (
                <p className="text-red-500 text-xs mt-1">
                  {errors.name}
                </p>
              )}
            </div>

            {/* Category */}
            <div>
              <label className="block text-sm font-semibold text-gray-700 mb-1.5">
                Category <span className="text-red-500">*</span>
              </label>

              <select
                value={formData.category}
                onChange={(e) => handleChange("category", e.target.value)}
                disabled={categoriesLoading}
                className={`w-full border rounded-xl px-4 py-2.5 text-sm outline-none transition-all bg-white ${
                  errors.category
                    ? "border-red-300 focus:ring-2 focus:ring-red-500"
                    : "border-gray-300 focus:ring-2 focus:ring-purple-500"
                }`}
              >
                <option value="">
                  {categoriesLoading
                    ? "Loading categories..."
                    : "Select category"}
                </option>

                {product &&
                  formData.category &&
                  !categories.some(
                    (cat) => cat.name === formData.category
                  ) && (
                    <option value={formData.category}>
                      {formData.category} (existing)
                    </option>
                  )}

                {categories.map((cat) => (
                  <option key={cat._id} value={cat.name}>
                    {cat.name}
                  </option>
                ))}
              </select>

              {errors.category && (
                <p className="text-red-500 text-xs mt-1">
                  {errors.category}
                </p>
              )}

              {!categoriesLoading && categories.length === 0 && (
                <p className="text-amber-600 text-xs mt-1">
                  No categories available. Add a category from Admin Categories.
                </p>
              )}
            </div>

            {/* Price and Stock */}
            <div className="grid grid-cols-2 gap-4">
              <div>
                <label className="block text-sm font-semibold text-gray-700 mb-1.5">
                  Price (रू) <span className="text-red-500">*</span>
                </label>

                <input
                  type="number"
                  min="0"
                  step="0.01"
                  value={formData.price}
                  onChange={(e) => handleChange("price", e.target.value)}
                  placeholder="0.00"
                  className={`w-full border rounded-xl px-4 py-2.5 text-sm outline-none transition-all ${
                    errors.price
                      ? "border-red-300 focus:ring-2 focus:ring-red-500"
                      : "border-gray-300 focus:ring-2 focus:ring-purple-500"
                  }`}
                />

                {errors.price && (
                  <p className="text-red-500 text-xs mt-1">
                    {errors.price}
                  </p>
                )}
              </div>

              <div>
                <label className="block text-sm font-semibold text-gray-700 mb-1.5">
                  Stock Quantity <span className="text-red-500">*</span>
                </label>

                <input
                  type="number"
                  min="0"
                  step="1"
                  value={formData.stock}
                  onChange={(e) => handleChange("stock", e.target.value)}
                  placeholder="0"
                  className={`w-full border rounded-xl px-4 py-2.5 text-sm outline-none transition-all ${
                    errors.stock
                      ? "border-red-300 focus:ring-2 focus:ring-red-500"
                      : "border-gray-300 focus:ring-2 focus:ring-purple-500"
                  }`}
                />

                {errors.stock && (
                  <p className="text-red-500 text-xs mt-1">
                    {errors.stock}
                  </p>
                )}
              </div>
            </div>

            {/* Description */}
            <div>
              <label className="block text-sm font-semibold text-gray-700 mb-1.5">
                Description
              </label>

              <textarea
                value={formData.description}
                onChange={(e) =>
                  handleChange("description", e.target.value)
                }
                rows={4}
                placeholder="Describe your product..."
                maxLength={2000}
                className="w-full border border-gray-300 rounded-xl px-4 py-2.5 text-sm outline-none focus:ring-2 focus:ring-purple-500 focus:border-purple-500 transition-all resize-none"
              />

              <div className="flex justify-between items-center mt-1">
                <p className="text-xs text-gray-400">
                  Brief description of the product
                </p>

                <p className="text-xs text-gray-400">
                  {formData.description.length}/2000
                </p>
              </div>
            </div>

            {/* Image Upload */}
            <div className="space-y-4">
              <div>
                <label className="block text-sm font-semibold text-gray-700 mb-1.5">
                  Upload Image From Computer
                </label>

                <input
                  id="edit-product-image"
                  type="file"
                  accept="image/jpeg,image/png,image/webp,image/gif"
                  onChange={handleImageChange}
                  className="w-full text-sm text-gray-600 file:mr-4 file:py-2.5 file:px-4 file:rounded-lg file:border-0 file:bg-gray-100 file:text-gray-700 file:font-medium hover:file:bg-gray-200 file:cursor-pointer"
                />

                <p className="text-xs text-gray-400 mt-2">
                  JPG, PNG, WEBP or GIF. Maximum size: 5 MB.
                </p>
              </div>

              {/* Image URL */}
              <div>
                <label className="block text-sm font-semibold text-gray-700 mb-1.5">
                  Or use an Image URL
                </label>

                <input
                  type="url"
                  value={formData.image}
                  onChange={(e) => handleChange("image", e.target.value)}
                  placeholder="https://example.com/product-image.jpg"
                  className="w-full border border-gray-300 rounded-xl px-4 py-2.5 text-sm outline-none focus:ring-2 focus:ring-purple-500 focus:border-purple-500 transition-all"
                />

                <p className="text-xs text-gray-400 mt-2">
                  A newly uploaded image takes priority over this URL.
                </p>
              </div>

              {/* Preview */}
              {(imagePreview || formData.image) && (
                <div className="border border-gray-200 rounded-xl p-4">
                  <p className="text-sm font-semibold text-gray-700 mb-3">
                    Image Preview
                  </p>

                  <img
                    src={imagePreview || formData.image}
                    alt="Product preview"
                    className="w-28 h-28 object-cover rounded-xl border border-gray-200 bg-gray-50"
                  />

                  {selectedImage && (
                    <div className="mt-3 flex items-center gap-3">
                      <span className="text-xs text-gray-500 truncate">
                        {selectedImage.name}
                      </span>

                      <button
                        type="button"
                        onClick={handleRemoveImage}
                        className="text-xs font-medium text-red-600 hover:text-red-700"
                      >
                        Remove upload
                      </button>
                    </div>
                  )}
                </div>
              )}
            </div>
          </form>
        </div>

        {/* Footer */}
        <div className="flex gap-3 p-6 border-t border-gray-100 bg-gray-50">
          <button
            type="button"
            onClick={onClose}
            className="flex-1 px-4 py-2.5 border border-gray-300 text-gray-700 rounded-xl hover:bg-gray-100 font-medium text-sm transition-all"
          >
            Cancel
          </button>

          <button
            type="submit"
            form="product-form"
            disabled={submitting || categoriesLoading}
            className="flex-1 px-4 py-2.5 bg-purple-600 text-white rounded-xl hover:bg-purple-700 disabled:bg-gray-400 font-semibold text-sm transition-all flex items-center justify-center gap-2"
          >
            {submitting ? (
              <>
                <span className="animate-spin h-4 w-4 border-2 border-white border-t-transparent rounded-full"></span>
                Saving...
              </>
            ) : (
              product ? "✏️ Update Product" : "➕ Add Product"
            )}
          </button>
        </div>
      </div>
    </div>
  );
}
