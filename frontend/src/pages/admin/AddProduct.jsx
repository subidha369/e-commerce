
import { useState, useEffect } from "react";
import toast from "react-hot-toast";
import { useNavigate } from "react-router-dom";
import {
  PackagePlus,
  ArrowLeft,
  Image as ImageIcon,
} from "lucide-react";
import api from "../../services/api";

export default function AddProduct() {
  const [form, setForm] = useState({
    name: "",
    price: "",
    description: "",
    category: "",
    stock: "",
    image: "",
  });

  const [categories, setCategories] = useState([]);
  const [loadingCategories, setLoadingCategories] = useState(true);
  const [loading, setLoading] = useState(false);

  const [selectedImage, setSelectedImage] = useState(null);
  const [imagePreview, setImagePreview] = useState("");

  const navigate = useNavigate();

  // Fetch categories
  useEffect(() => {
    fetchCategories();
  }, []);

  // Create and clean up local image preview
  useEffect(() => {
    if (!selectedImage) {
      setImagePreview("");
      return;
    }

    const previewUrl = URL.createObjectURL(selectedImage);
    setImagePreview(previewUrl);

    return () => URL.revokeObjectURL(previewUrl);
  }, [selectedImage]);

  const fetchCategories = async () => {
    try {
      setLoadingCategories(true);

      const res = await api.get("/products/categories");

      // Support the categories response format used by the backend
      const categoryData = Array.isArray(res.data)
        ? res.data
        : Array.isArray(res.data.categories)
          ? res.data.categories
          : [];

      setCategories(
        categoryData.filter((cat) => cat.isActive !== false)
      );
    } catch (err) {
      console.error("Could not load categories:", err);
      setCategories([]);
      toast.error(
        err.response?.data?.message || "Failed to load categories"
      );
    } finally {
      setLoadingCategories(false);
    }
  };

  const handleChange = (e) => {
    setForm((prev) => ({
      ...prev,
      [e.target.name]: e.target.value,
    }));
  };

  // Handle image selection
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
    toast.success("Image selected successfully");
  };

  const handleRemoveImage = () => {
    setSelectedImage(null);

    const fileInput = document.getElementById("product-image");

    if (fileInput) {
      fileInput.value = "";
    }
  };

  // Submit product
  const handleSubmit = async (e) => {
    e.preventDefault();

    if (!form.name.trim() || form.price === "") {
      toast.error("Name and price are required");
      return;
    }

    if (
      !Number.isFinite(Number(form.price)) ||
      Number(form.price) < 0
    ) {
      toast.error("Please enter a valid price");
      return;
    }

    if (
      form.stock !== "" &&
      (!Number.isFinite(Number(form.stock)) ||
        Number(form.stock) < 0)
    ) {
      toast.error("Please enter a valid stock quantity");
      return;
    }

    try {
      setLoading(true);

      const formData = new FormData();

      formData.append("name", form.name.trim());
      formData.append("price", String(Number(form.price)));
      formData.append("description", form.description);
      formData.append("category", form.category);
      formData.append(
        "stock",
        String(form.stock === "" ? 0 : Number(form.stock))
      );

      // Uploaded image takes priority over image URL
      if (selectedImage) {
        formData.append("image", selectedImage);
      } else {
        formData.append("image", form.image.trim());
      }

      // Debug information
      console.log("Submitting product...");
      console.log("Selected image:", selectedImage);
      console.log("Image upload included:", Boolean(selectedImage));

      // Send multipart form data using shared API instance
      const response = await api.post("/products", formData);

      console.log("Created product:", response.data.product);
      console.log(
        "Saved image path:",
        response.data.product?.image
      );

      toast.success("Product created successfully!");

      navigate("/admin/products");
    } catch (err) {
      console.error("Create product error:", err);
      console.error("Server response:", err.response?.data);

      toast.error(
        err.response?.data?.message ||
          "Failed to create product"
      );
    } finally {
      setLoading(false);
    }
  };

  const inputClass =
    "w-full px-4 py-3 bg-gray-50 border border-gray-200 rounded-lg text-sm text-gray-900 placeholder:text-gray-400 outline-none transition focus:bg-white focus:border-blue-500 focus:ring-2 focus:ring-blue-500/10";

  const labelClass =
    "block text-sm font-semibold text-gray-700 mb-2";

  return (
    <div className="max-w-4xl mx-auto space-y-6 pb-8">

      {/* Header */}
      <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4">
        <div>
          <div className="flex items-center gap-2 text-sm text-gray-400 mb-2">
            <span>Products</span>
            <span>/</span>
            <span className="text-gray-600">Add Product</span>
          </div>

          <h1 className="text-2xl font-bold tracking-tight text-gray-900">
            Create Product
          </h1>

          <p className="text-sm text-gray-500 mt-1">
            Add a new item to your GadgetHub store.
          </p>
        </div>

        <button
          type="button"
          onClick={() => navigate("/admin/products")}
          className="inline-flex items-center justify-center gap-2 px-4 py-2.5 text-sm font-medium text-gray-600 bg-white border border-gray-200 rounded-lg hover:bg-gray-50 hover:text-gray-900 transition"
        >
          <ArrowLeft size={16} />
          Back to Products
        </button>
      </div>

      {/* Product Form */}
      <form onSubmit={handleSubmit}>
        <div className="bg-white border border-gray-200 rounded-xl shadow-sm overflow-hidden">

          {/* Form heading */}
          <div className="px-6 py-5 border-b border-gray-100 flex items-center gap-3">
            <div className="w-10 h-10 rounded-lg bg-blue-100 text-blue-600 flex items-center justify-center">
              <PackagePlus size={20} />
            </div>

            <div>
              <h2 className="text-base font-semibold text-gray-900">
                Product Information
              </h2>
              <p className="text-xs text-gray-500 mt-0.5">
                Enter the details of your new product.
              </p>
            </div>
          </div>

          <div className="p-6 space-y-6">

            {/* Product Name */}
            <div>
              <label className={labelClass}>
                Product Name <span className="text-[#BE1E2D]">*</span>
              </label>

              <input
                type="text"
                name="name"
                value={form.name}
                onChange={handleChange}
                placeholder="e.g. iPhone 15 Pro"
                className={inputClass}
                required
              />
            </div>

            {/* Price and Stock */}
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-5">
              <div>
                <label className={labelClass}>
                  Price (NPR) <span className="text-[#BE1E2D]">*</span>
                </label>

                <input
                  type="number"
                  name="price"
                  value={form.price}
                  onChange={handleChange}
                  placeholder="e.g. 79999"
                  min="0"
                  step="any"
                  className={inputClass}
                  required
                />
              </div>

              <div>
                <label className={labelClass}>
                  Stock Quantity
                </label>

                <input
                  type="number"
                  name="stock"
                  value={form.stock}
                  onChange={handleChange}
                  placeholder="e.g. 50"
                  min="0"
                  className={inputClass}
                />
              </div>
            </div>

            {/* Category */}
            <div>
              <label className={labelClass}>Category</label>

              <select
                name="category"
                value={form.category}
                onChange={handleChange}
                disabled={loadingCategories}
                className={`${inputClass} bg-gray-50 disabled:opacity-60`}
              >
                <option value="">
                  {loadingCategories
                    ? "Loading categories..."
                    : categories.length === 0
                      ? "No categories available"
                      : "Select a category"}
                </option>

                {categories.map((cat) => (
                  <option key={cat.name} value={cat.name}>
                    {cat.name}
                  </option>
                ))}
              </select>

              <p className="text-xs text-gray-400 mt-2">
                Manage categories from the Admin Categories page.
              </p>

              {!loadingCategories && categories.length === 0 && (
                <p className="text-xs text-red-600 mt-2">
                  No categories found. Add a category before creating products.
                </p>
              )}
            </div>

            {/* Description */}
            <div>
              <label className={labelClass}>Description</label>

              <textarea
                name="description"
                value={form.description}
                onChange={handleChange}
                placeholder="Write a short description about this product..."
                rows={4}
                className={`${inputClass} resize-y`}
              />
            </div>

            {/* Image Upload */}
            <div className="space-y-4">
              <div>
                <label className={labelClass}>
                  Upload Product Image
                </label>

                <input
                  id="product-image"
                  type="file"
                  accept="image/jpeg,image/png,image/webp,image/gif"
                  onChange={handleImageChange}
                  className="w-full text-sm text-gray-600 file:mr-4 file:py-2.5 file:px-4 file:rounded-lg file:border-0 file:bg-gray-100 file:text-gray-700 file:font-medium hover:file:bg-gray-200 file:cursor-pointer"
                />

                <p className="text-xs text-gray-400 mt-2">
                  JPG, PNG, WEBP or GIF. Maximum file size: 5 MB.
                </p>
              </div>

              {/* Image URL */}
              <div>
                <label className={labelClass}>
                  Or use an Image URL
                </label>

                <div className="relative">
                  <ImageIcon
                    size={18}
                    className="absolute left-4 top-3.5 text-gray-400"
                  />

                  <input
                    type="text"
                    name="image"
                    value={form.image}
                    onChange={handleChange}
                    placeholder="https://example.com/image.jpg"
                    className={`${inputClass} pl-11`}
                  />
                </div>

                <p className="text-xs text-gray-400 mt-2">
                  An uploaded image will be used instead of the URL.
                </p>
              </div>

              {/* Image Preview */}
              {(imagePreview || form.image) && (
                <div className="border border-gray-200 rounded-lg p-4">
                  <p className="text-sm font-medium text-gray-700 mb-3">
                    Image Preview
                  </p>

                  <img
                    src={imagePreview || form.image}
                    alt="Product preview"
                    className="w-32 h-32 object-contain rounded-lg border border-gray-200 bg-gray-50"
                  />

                  {selectedImage && (
                    <div className="mt-3 flex items-center gap-3">
                      <span className="text-xs text-gray-500 truncate">
                        {selectedImage.name}
                      </span>

                      <button
                        type="button"
                        onClick={handleRemoveImage}
                        className="text-xs font-medium text-blue-600 hover:text-blue-700"
                      >
                        Remove upload
                      </button>
                    </div>
                  )}
                </div>
              )}
            </div>
          </div>

          {/* Footer */}
          <div className="px-6 py-5 bg-gray-50 border-t border-gray-100 flex flex-col-reverse sm:flex-row sm:items-center sm:justify-between gap-3">
            <p className="text-xs text-gray-400">
              Fields marked <span className="text-blue-600">*</span> are required.
            </p>

            <div className="flex items-center gap-3">
              <button
                type="button"
                onClick={() => navigate("/admin/products")}
                disabled={loading}
                className="px-5 py-2.5 text-sm font-medium text-gray-600 bg-white border border-gray-200 rounded-lg hover:bg-gray-100 transition disabled:opacity-50"
              >
                Cancel
              </button>

              <button
                type="submit"
                disabled={loading || loadingCategories}
                className="px-5 py-2.5 text-sm font-semibold text-white bg-blue-600 rounded-lg hover:bg-blue-700 transition disabled:opacity-50 disabled:cursor-not-allowed"
              >
                {loading ? "Creating Product..." : "Create Product"}
              </button>
            </div>
          </div>
        </div>
      </form>
    </div>
  );
}
