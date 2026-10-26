import { useState } from "react";
import { Link, useNavigate } from "react-router-dom";
import { ArrowLeft, Plus, X, Upload } from "lucide-react";

import API from "../services/api";

function AddProduct() {
  const navigate = useNavigate();

  const [formData, setFormData] = useState({
    name: "",
    slug: "",
    description: "",
    productType: "clothing",
    gender: "men",
    category: "",
    price: "",
    oldPrice: "",
    stock: "",
    badge: "",
    isFeatured: false,
    sizes: [],
    colors: [],
    images: [],
  });

  const [sizeInput, setSizeInput] = useState("");
  const [colorInput, setColorInput] = useState("");

  const [loading, setLoading] = useState(false);
  const [uploadingImage, setUploadingImage] = useState(false);

  const [error, setError] = useState("");
  const [success, setSuccess] = useState("");

  /* ========================= */
  /* CATEGORY OPTIONS          */
  /* ========================= */

  const categoryOptions = {
    clothing: [
      "T-Shirts",
      "Shirts",
      "Trousers",
      "Bottoms",
      "Outerwear",
    ],

    accessory: [
      "Belts",
      "Chains",
      "Wallets",
      "Bracelets",
      "Bags",
      "Caps",
      "Sunglasses",
      "Rings",
      "Watches",
      "Other",
    ],

    footwear: [
      "Sneakers",
      "Casual Shoes",
      "Formal Shoes",
      "Boots",
      "Sandals",
      "Slippers",
      "Other",
    ],
  };

  /* ========================= */
  /* FORM CHANGE                */
  /* ========================= */

  const handleChange = (event) => {
    const { name, value, type, checked } = event.target;

    setFormData((current) => ({
      ...current,
      [name]: type === "checkbox" ? checked : value,
    }));
  };

  /* ========================= */
  /* PRODUCT TYPE CHANGE        */
  /* ========================= */

  const handleProductTypeChange = (event) => {
    const productType = event.target.value;

    setFormData((current) => ({
      ...current,
      productType,

      // Clothing defaults to men
      // Accessories and footwear default to unisex
      gender:
        productType === "clothing"
          ? "men"
          : "unisex",

      category: "",

      // Clear old clothing sizes
      // when changing product type
      sizes: [],
    }));

    setSizeInput("");
  };

  /* ========================= */
  /* SLUG                      */
  /* ========================= */

  const generateSlug = (name) => {
    return name
      .toLowerCase()
      .trim()
      .replace(/[^a-z0-9]+/g, "-")
      .replace(/(^-|-$)/g, "");
  };

  const handleNameChange = (event) => {
    const name = event.target.value;

    setFormData((current) => ({
      ...current,
      name,
      slug: generateSlug(name),
    }));
  };

  /* ========================= */
  /* SIZES                     */
  /* ========================= */

  const addSize = () => {
    const sizes = sizeInput
      .split(",")
      .map((size) => size.trim().toUpperCase())
      .filter(Boolean);

    if (sizes.length === 0) return;

    setFormData((current) => {
      const newSizes = sizes.filter(
        (size) => !current.sizes.includes(size)
      );

      return {
        ...current,
        sizes: [
          ...current.sizes,
          ...newSizes,
        ],
      };
    });

    setSizeInput("");
  };

  const addOneSize = () => {
    if (formData.sizes.includes("ONE SIZE")) {
      return;
    }

    setFormData((current) => ({
      ...current,
      sizes: [
        ...current.sizes,
        "ONE SIZE",
      ],
    }));
  };

  const removeSize = (sizeToRemove) => {
    setFormData((current) => ({
      ...current,
      sizes: current.sizes.filter(
        (size) => size !== sizeToRemove
      ),
    }));
  };

  /* ========================= */
  /* COLORS                    */
  /* ========================= */

  const addColor = () => {
    const color = colorInput.trim();

    if (!color) return;

    if (
      formData.colors.some(
        (existingColor) =>
          existingColor.toLowerCase() ===
          color.toLowerCase()
      )
    ) {
      setColorInput("");
      return;
    }

    setFormData((current) => ({
      ...current,
      colors: [
        ...current.colors,
        color,
      ],
    }));

    setColorInput("");
  };

  const removeColor = (colorToRemove) => {
    setFormData((current) => ({
      ...current,
      colors: current.colors.filter(
        (color) =>
          color !== colorToRemove
      ),
    }));
  };

  /* ========================= */
  /* CLOUDINARY IMAGE UPLOAD   */
  /* ========================= */

  const handleImageUpload = async (event) => {
    const file = event.target.files[0];

    if (!file) return;

    setError("");
    setSuccess("");

    if (!file.type.startsWith("image/")) {
      setError(
        "Please select a valid image file."
      );

      event.target.value = "";
      return;
    }

    if (file.size > 5 * 1024 * 1024) {
      setError(
        "Image must be smaller than 5MB."
      );

      event.target.value = "";
      return;
    }

    setUploadingImage(true);

    try {
      const data = new FormData();

      data.append("image", file);

      const response = await API.post(
        "/api/upload",
        data
      );

      const imageUrl =
        response.data.imageUrl;

      if (!imageUrl) {
        throw new Error(
          "Image URL was not returned."
        );
      }

      setFormData((current) => ({
        ...current,

        images: [
          ...current.images,
          imageUrl,
        ],
      }));
    } catch (error) {
      console.error(
        "Image Upload Error:",
        error
      );

      setError(
        error.response?.data?.message ||
          "Failed to upload image."
      );
    } finally {
      setUploadingImage(false);

      event.target.value = "";
    }
  };

  /* ========================= */
  /* REMOVE IMAGE              */
  /* ========================= */

  const removeImage = (imageToRemove) => {
    setFormData((current) => ({
      ...current,

      images: current.images.filter(
        (image) =>
          image !== imageToRemove
      ),
    }));
  };

  /* ========================= */
  /* CREATE PRODUCT            */
  /* ========================= */

  const handleSubmit = async (event) => {
    event.preventDefault();

    setError("");
    setSuccess("");

    if (uploadingImage) {
      setError(
        "Please wait for the image upload to finish."
      );

      return;
    }

    if (formData.images.length === 0) {
      setError(
        "Please upload at least one product image."
      );

      return;
    }

    if (!formData.productType) {
      setError(
        "Please select a product type."
      );

      return;
    }

    if (!formData.category) {
      setError(
        "Please select a category."
      );

      return;
    }

    setLoading(true);

    try {
      const productData = {
        ...formData,

        price: Number(formData.price),

        oldPrice:
          formData.oldPrice === ""
            ? null
            : Number(formData.oldPrice),

        stock:
          formData.stock === ""
            ? 0
            : Number(formData.stock),
      };

      await API.post(
        "/api/products",
        productData
      );

      setSuccess(
        "Product created successfully."
      );

      setTimeout(() => {
        navigate(
          "/admin/products"
        );
      }, 800);
    } catch (error) {
      console.error(
        "Create Product Error:",
        error
      );

      setError(
        error.response?.data?.message ||
          "Failed to create product."
      );
    } finally {
      setLoading(false);
    }
  };

  return (
    <div>

      {/* ========================= */}
      {/* HEADER                    */}
      {/* ========================= */}

      <div className="flex items-center gap-4 mb-10">

        <Link
          to="/admin/products"
          className="w-10 h-10 border border-black/10 flex items-center justify-center hover:bg-black hover:text-white transition"
        >
          <ArrowLeft
            size={16}
            strokeWidth={1.5}
          />
        </Link>

        <div>

          <p className="text-[10px] tracking-[0.3em] uppercase text-black/40 mb-2">
            Inventory
          </p>

          <h1 className="text-3xl md:text-4xl font-light tracking-tight">
            Add Product
          </h1>

        </div>

      </div>


      {/* ========================= */}
      {/* MESSAGES                  */}
      {/* ========================= */}

      {error && (
        <div className="mb-6 border border-red-200 bg-red-50 text-red-600 px-5 py-4 text-sm">
          {error}
        </div>
      )}

      {success && (
        <div className="mb-6 border border-green-200 bg-green-50 text-green-700 px-5 py-4 text-sm">
          {success}
        </div>
      )}


      <form
        onSubmit={handleSubmit}
        className="max-w-5xl"
      >

        {/* ========================= */}
        {/* BASIC INFORMATION          */}
        {/* ========================= */}

        <section className="bg-[#f8f7f4] border border-black/10 p-6 md:p-8">

          <div className="mb-8">

            <p className="text-[9px] tracking-[0.2em] uppercase text-black/40">
              01
            </p>

            <h2 className="text-xl font-light mt-1">
              Basic Information
            </h2>

          </div>


          <div className="grid grid-cols-1 md:grid-cols-2 gap-6">

            {/* PRODUCT NAME */}

            <div className="md:col-span-2">

              <label className="block text-[9px] tracking-[0.2em] uppercase mb-3">
                Product Name
              </label>

              <input
                type="text"
                name="name"
                value={formData.name}
                onChange={handleNameChange}
                required
                placeholder="Example: Signature Leather Belt"
                className="w-full bg-transparent border border-black/15 px-4 py-4 text-sm outline-none focus:border-black transition"
              />

            </div>


            {/* SLUG */}

            <div>

              <label className="block text-[9px] tracking-[0.2em] uppercase mb-3">
                Slug
              </label>

              <input
                type="text"
                name="slug"
                value={formData.slug}
                onChange={handleChange}
                required
                placeholder="signature-leather-belt"
                className="w-full bg-transparent border border-black/15 px-4 py-4 text-sm outline-none focus:border-black transition"
              />

            </div>


            {/* PRODUCT TYPE */}

            <div>

              <label className="block text-[9px] tracking-[0.2em] uppercase mb-3">
                Product Type
              </label>

              <select
                name="productType"
                value={formData.productType}
                onChange={handleProductTypeChange}
                required
                className="w-full bg-[#f8f7f4] border border-black/15 px-4 py-4 text-sm outline-none focus:border-black transition"
              >

                <option value="clothing">
                  Clothing
                </option>

                <option value="accessory">
                  Accessories
                </option>

                <option value="footwear">
                  Footwear
                </option>

              </select>

            </div>


            {/* CATEGORY */}

            <div>

              <label className="block text-[9px] tracking-[0.2em] uppercase mb-3">
                Category
              </label>

              <select
                name="category"
                value={formData.category}
                onChange={handleChange}
                required
                className="w-full bg-[#f8f7f4] border border-black/15 px-4 py-4 text-sm outline-none focus:border-black transition"
              >

                <option value="">
                  Select category
                </option>

                {categoryOptions[
                  formData.productType
                ].map((category) => (

                  <option
                    key={category}
                    value={category}
                  >
                    {category}
                  </option>

                ))}

              </select>

            </div>


            {/* GENDER */}

            <div>

              <label className="block text-[9px] tracking-[0.2em] uppercase mb-3">
                Gender
              </label>

              <select
                name="gender"
                value={formData.gender}
                onChange={handleChange}
                required
                className="w-full bg-[#f8f7f4] border border-black/15 px-4 py-4 text-sm outline-none focus:border-black transition"
              >

                <option value="men">
                  Men
                </option>

                <option value="unisex">
                  Unisex
                </option>

              </select>

            </div>


            {/* DESCRIPTION */}

            <div className="md:col-span-2">

              <label className="block text-[9px] tracking-[0.2em] uppercase mb-3">
                Description
              </label>

              <textarea
                name="description"
                value={formData.description}
                onChange={handleChange}
                required
                rows={5}
                placeholder="Describe the product..."
                className="w-full bg-transparent border border-black/15 px-4 py-4 text-sm outline-none focus:border-black transition resize-none"
              />

            </div>

          </div>

        </section>


        {/* ========================= */}
        {/* PRICING                   */}
        {/* ========================= */}

        <section className="bg-[#f8f7f4] border border-black/10 p-6 md:p-8 mt-5">

          <div className="mb-8">

            <p className="text-[9px] tracking-[0.2em] uppercase text-black/40">
              02
            </p>

            <h2 className="text-xl font-light mt-1">
              Pricing & Inventory
            </h2>

          </div>


          <div className="grid grid-cols-1 md:grid-cols-3 gap-6">

            {/* PRICE */}

            <div>

              <label className="block text-[9px] tracking-[0.2em] uppercase mb-3">
                Price
              </label>

              <input
                type="number"
                name="price"
                value={formData.price}
                onChange={handleChange}
                required
                min="0"
                placeholder="1499"
                className="w-full bg-transparent border border-black/15 px-4 py-4 text-sm outline-none focus:border-black transition"
              />

            </div>


            {/* OLD PRICE */}

            <div>

              <label className="block text-[9px] tracking-[0.2em] uppercase mb-3">
                Old Price
              </label>

              <input
                type="number"
                name="oldPrice"
                value={formData.oldPrice}
                onChange={handleChange}
                min="0"
                placeholder="1999"
                className="w-full bg-transparent border border-black/15 px-4 py-4 text-sm outline-none focus:border-black transition"
              />

            </div>


            {/* STOCK */}

            <div>

              <label className="block text-[9px] tracking-[0.2em] uppercase mb-3">
                Stock
              </label>

              <input
                type="number"
                name="stock"
                value={formData.stock}
                onChange={handleChange}
                min="0"
                placeholder="50"
                className="w-full bg-transparent border border-black/15 px-4 py-4 text-sm outline-none focus:border-black transition"
              />

            </div>

          </div>

        </section>


        {/* ========================= */}
        {/* VARIANTS                  */}
        {/* ========================= */}

        <section className="bg-[#f8f7f4] border border-black/10 p-6 md:p-8 mt-5">

          <div className="mb-8">

            <p className="text-[9px] tracking-[0.2em] uppercase text-black/40">
              03
            </p>

            <h2 className="text-xl font-light mt-1">
              Variants
            </h2>

          </div>


          <div className="grid grid-cols-1 md:grid-cols-2 gap-10">

            {/* ========================= */}
            {/* SIZES                     */}
            {/* ========================= */}

            <div>

              <label className="block text-[9px] tracking-[0.2em] uppercase mb-3">
                Sizes
              </label>


              {/* ONE SIZE BUTTON */}

              {(formData.productType ===
                "accessory" ||
                formData.productType ===
                  "footwear") && (

                <button
                  type="button"
                  onClick={addOneSize}
                  className="mb-3 border border-black/15 px-4 py-3 text-[9px] tracking-[0.15em] uppercase hover:bg-black hover:text-white transition"
                >
                  + Add One Size
                </button>

              )}


              <div className="flex gap-2">

                <input
                  type="text"
                  value={sizeInput}
                  onChange={(event) =>
                    setSizeInput(
                      event.target.value
                    )
                  }
                  onKeyDown={(event) => {

                    if (
                      event.key ===
                      "Enter"
                    ) {
                      event.preventDefault();
                      addSize();
                    }

                  }}
                  placeholder={
                    formData.productType ===
                    "clothing"
                      ? "S, M, L, XL"
                      : "34, 36, 38 or One Size"
                  }
                  className="flex-1 bg-transparent border border-black/15 px-4 py-4 text-sm outline-none focus:border-black transition"
                />

                <button
                  type="button"
                  onClick={addSize}
                  className="px-5 bg-black text-white hover:bg-black/80 transition"
                >
                  <Plus size={16} />
                </button>

              </div>


              <div className="flex flex-wrap gap-2 mt-4">

                {formData.sizes.map(
                  (size) => (

                    <span
                      key={size}
                      className="flex items-center gap-2 border border-black/10 px-3 py-2 text-xs"
                    >

                      {size}

                      <button
                        type="button"
                        onClick={() =>
                          removeSize(
                            size
                          )
                        }
                      >
                        <X
                          size={12}
                          strokeWidth={1.5}
                        />
                      </button>

                    </span>

                  )
                )}

              </div>

            </div>


            {/* ========================= */}
            {/* COLORS                    */}
            {/* ========================= */}

            <div>

              <label className="block text-[9px] tracking-[0.2em] uppercase mb-3">
                Colors
              </label>


              <div className="flex gap-2">

                <input
                  type="text"
                  value={colorInput}
                  onChange={(event) =>
                    setColorInput(
                      event.target.value
                    )
                  }
                  onKeyDown={(event) => {

                    if (
                      event.key ===
                      "Enter"
                    ) {
                      event.preventDefault();
                      addColor();
                    }

                  }}
                  placeholder="Black, Silver, Gold"
                  className="flex-1 bg-transparent border border-black/15 px-4 py-4 text-sm outline-none focus:border-black transition"
                />

                <button
                  type="button"
                  onClick={addColor}
                  className="px-5 bg-black text-white hover:bg-black/80 transition"
                >
                  <Plus size={16} />
                </button>

              </div>


              <div className="flex flex-wrap gap-2 mt-4">

                {formData.colors.map(
                  (color) => (

                    <span
                      key={color}
                      className="flex items-center gap-2 border border-black/10 px-3 py-2 text-xs"
                    >

                      {color}

                      <button
                        type="button"
                        onClick={() =>
                          removeColor(
                            color
                          )
                        }
                      >
                        <X
                          size={12}
                          strokeWidth={1.5}
                        />
                      </button>

                    </span>

                  )
                )}

              </div>

            </div>

          </div>

        </section>


        {/* ========================= */}
        {/* PRODUCT IMAGES             */}
        {/* ========================= */}

        <section className="bg-[#f8f7f4] border border-black/10 p-6 md:p-8 mt-5">

          <div className="mb-8">

            <p className="text-[9px] tracking-[0.2em] uppercase text-black/40">
              04
            </p>

            <h2 className="text-xl font-light mt-1">
              Product Images
            </h2>

            <p className="text-xs text-black/40 mt-2">
              Upload product images directly
              to Cloudinary.
            </p>

          </div>


          {/* UPLOAD AREA */}

          <label className="block">

            <input
              type="file"
              accept="image/jpeg,image/png,image/webp"
              onChange={
                handleImageUpload
              }
              disabled={
                uploadingImage
              }
              className="hidden"
            />


            <div className="border border-dashed border-black/20 px-6 py-14 text-center hover:border-black/50 transition cursor-pointer">

              <Upload
                size={25}
                strokeWidth={1}
                className="mx-auto text-black/40"
              />

              <p className="text-sm mt-5">

                {uploadingImage
                  ? "Uploading image..."
                  : "Choose Product Image"}

              </p>

              <p className="text-[10px] text-black/35 mt-2">
                JPG, PNG or WEBP ·
                Maximum 5MB
              </p>

            </div>

          </label>


          {/* IMAGE PREVIEW */}

          {formData.images.length >
            0 && (

            <div className="grid grid-cols-2 md:grid-cols-4 gap-4 mt-6">

              {formData.images.map(
                (image, index) => (

                  <div
                    key={`${image}-${index}`}
                    className="relative aspect-[3/4] bg-black/5 overflow-hidden"
                  >

                    <img
                      src={image}
                      alt={`Product ${
                        index + 1
                      }`}
                      className="w-full h-full object-cover"
                    />


                    <div className="absolute top-2 left-2 bg-black text-white px-2 py-1 text-[8px] tracking-[0.1em] uppercase">
                      Image{" "}
                      {index + 1}
                    </div>


                    <button
                      type="button"
                      onClick={() =>
                        removeImage(
                          image
                        )
                      }
                      className="absolute top-2 right-2 w-8 h-8 bg-black text-white flex items-center justify-center hover:bg-black/80 transition"
                    >
                      <X size={14} />
                    </button>

                  </div>

                )
              )}

            </div>

          )}

        </section>


        {/* ========================= */}
        {/* STORE SETTINGS             */}
        {/* ========================= */}

        <section className="bg-[#f8f7f4] border border-black/10 p-6 md:p-8 mt-5">

          <div className="mb-8">

            <p className="text-[9px] tracking-[0.2em] uppercase text-black/40">
              05
            </p>

            <h2 className="text-xl font-light mt-1">
              Store Settings
            </h2>

          </div>


          <div className="grid grid-cols-1 md:grid-cols-2 gap-6">

            {/* BADGE */}

            <div>

              <label className="block text-[9px] tracking-[0.2em] uppercase mb-3">
                Badge
              </label>

              <input
                type="text"
                name="badge"
                value={formData.badge}
                onChange={handleChange}
                placeholder="New, Sale, Bestseller"
                className="w-full bg-transparent border border-black/15 px-4 py-4 text-sm outline-none focus:border-black transition"
              />

            </div>


            {/* FEATURED */}

            <label className="flex items-center gap-4 border border-black/10 px-5 py-4 cursor-pointer">

              <input
                type="checkbox"
                name="isFeatured"
                checked={
                  formData.isFeatured
                }
                onChange={
                  handleChange
                }
                className="w-4 h-4"
              />

              <div>

                <p className="text-sm">
                  Featured Product
                </p>

                <p className="text-[10px] text-black/40 mt-1">
                  Show this product
                  in featured
                  collections.
                </p>

              </div>

            </label>

          </div>

        </section>


        {/* ========================= */}
        {/* SUBMIT                    */}
        {/* ========================= */}

        <div className="flex justify-end gap-3 mt-6 pb-10">

          <Link
            to="/admin/products"
            className="px-7 py-4 border border-black/10 text-[10px] tracking-[0.15em] uppercase hover:bg-black/5 transition"
          >
            Cancel
          </Link>


          <button
            type="submit"
            disabled={
              loading ||
              uploadingImage
            }
            className="px-8 py-4 bg-black text-white text-[10px] tracking-[0.15em] uppercase hover:bg-black/80 transition disabled:opacity-50"
          >

            {loading
              ? "Creating..."
              : uploadingImage
                ? "Uploading..."
                : "Create Product"}

          </button>

        </div>

      </form>

    </div>
  );
}

export default AddProduct;