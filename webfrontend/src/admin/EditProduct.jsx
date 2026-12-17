import { useEffect, useState } from "react";
import { Link, useNavigate, useParams } from "react-router-dom";
import {
  ArrowLeft,
  ImagePlus,
  Trash2,
} from "lucide-react";

import API from "../services/api";

function EditProduct() {
  const { id } = useParams();
  const navigate = useNavigate();

  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);
  const [uploading, setUploading] = useState(false);
  const [error, setError] = useState("");

  const [form, setForm] = useState({
    name: "",
    slug: "",
    description: "",
    category: "",
    subCategory: "",
    price: "",
    oldPrice: "",
    stock: "",
    badge: "",
    sizes: [],
    colors: [],
    images: [],
    gender: "men",
    isFeatured: false,
  });

  const [sizeInput, setSizeInput] = useState("");
  const [colorInput, setColorInput] = useState("");

  // ========================================
  // FETCH PRODUCT
  // ========================================

  useEffect(() => {
    const fetchProduct = async () => {
      try {
        setLoading(true);
        setError("");

        const response = await API.get(
          `/api/products/${id}`
        );

        const product = response.data;

        setForm({
          name: product.name || "",
          slug: product.slug || "",
          description: product.description || "",
          category: product.category || "",
          subCategory: product.subCategory || "",
          price: product.price ?? "",
          oldPrice: product.oldPrice ?? "",
          stock: product.stock ?? "",
          badge: product.badge || "",
          sizes: product.sizes || [],
          colors: product.colors || [],
          images: product.images || [],
          gender: product.gender || "men",
          isFeatured: product.isFeatured || false,
        });
      } catch (error) {
        console.error(
          "Fetch Product Error:",
          error
        );

        setError(
          error.response?.data?.message ||
            "Failed to load product."
        );
      } finally {
        setLoading(false);
      }
    };

    fetchProduct();
  }, [id]);

  // ========================================
  // INPUT CHANGE
  // ========================================

  const handleChange = (event) => {
    const {
      name,
      value,
      type,
      checked,
    } = event.target;

    setForm((current) => ({
      ...current,
      [name]:
        type === "checkbox"
          ? checked
          : value,
    }));
  };

  // ========================================
  // SIZE
  // ========================================

  const addSize = () => {
    const values = sizeInput
      .split(",")
      .map((value) =>
        value.trim().toUpperCase()
      )
      .filter(Boolean);

    if (!values.length) return;

    setForm((current) => {
      const newSizes = values.filter(
        (size) =>
          !current.sizes.includes(size)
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

  const removeSize = (size) => {
    setForm((current) => ({
      ...current,
      sizes: current.sizes.filter(
        (item) => item !== size
      ),
    }));
  };

  // ========================================
  // COLOR
  // ========================================

  const addColor = () => {
    const value = colorInput.trim();

    if (!value) return;

    const alreadyExists =
      form.colors.some(
        (color) =>
          color.toLowerCase() ===
          value.toLowerCase()
      );

    if (alreadyExists) {
      setColorInput("");
      return;
    }

    setForm((current) => ({
      ...current,
      colors: [
        ...current.colors,
        value,
      ],
    }));

    setColorInput("");
  };

  const removeColor = (color) => {
    setForm((current) => ({
      ...current,
      colors: current.colors.filter(
        (item) => item !== color
      ),
    }));
  };

  // ========================================
  // IMAGE UPLOAD
  // ========================================

  const handleImageUpload = async (event) => {
    const files = Array.from(
      event.target.files || []
    );

    if (!files.length) return;

    try {
      setUploading(true);
      setError("");

      for (const file of files) {
        if (!file.type.startsWith("image/")) {
          setError(
            "Only image files are allowed."
          );
          continue;
        }

        if (
          file.size >
          5 * 1024 * 1024
        ) {
          setError(
            `${file.name} is larger than 5MB.`
          );
          continue;
        }

        const formData = new FormData();

        formData.append(
          "image",
          file
        );

        const response = await API.post(
          "/api/upload",
          formData,
          {
            headers: {
              "Content-Type":
                "multipart/form-data",
            },
          }
        );

        const imageUrl =
          response.data.imageUrl;

        if (!imageUrl) {
          throw new Error(
            "Image URL was not returned."
          );
        }

        setForm((current) => ({
          ...current,
          images: [
            ...current.images,
            imageUrl,
          ],
        }));
      }
    } catch (error) {
      console.error(
        "Image Upload Error:",
        error
      );

      setError(
        error.response?.data?.message ||
          "Image upload failed."
      );
    } finally {
      setUploading(false);
      event.target.value = "";
    }
  };

  // ========================================
  // REMOVE IMAGE
  // ========================================

  const removeImage = (index) => {
    setForm((current) => ({
      ...current,
      images: current.images.filter(
        (_, imageIndex) =>
          imageIndex !== index
      ),
    }));
  };

  // ========================================
  // SUBMIT
  // ========================================

  const handleSubmit = async (event) => {
    event.preventDefault();

    setError("");

    if (!form.name.trim()) {
      setError(
        "Product name is required."
      );
      return;
    }

    if (!form.slug.trim()) {
      setError(
        "Product slug is required."
      );
      return;
    }

    if (!form.description.trim()) {
      setError(
        "Product description is required."
      );
      return;
    }

    if (!form.category.trim()) {
      setError(
        "Product category is required."
      );
      return;
    }

    if (
      form.category === "Accessories" &&
      !form.subCategory.trim()
    ) {
      setError(
        "Please select an accessory type."
      );
      return;
    }

    if (form.price === "") {
      setError(
        "Product price is required."
      );
      return;
    }

    if (!form.images.length) {
      setError(
        "Please add at least one product image."
      );
      return;
    }

    try {
      setSaving(true);

      await API.put(
        `/api/products/${id}`,
        {
          name: form.name.trim(),

          slug: form.slug.trim(),

          description:
            form.description.trim(),

          category:
            form.category.trim(),

          subCategory:
            form.subCategory.trim(),

          gender:
            form.gender || "men",

          price:
            Number(form.price),

          oldPrice:
            form.oldPrice === ""
              ? null
              : Number(form.oldPrice),

          stock:
            Number(form.stock) || 0,

          badge:
            form.badge.trim(),

          sizes:
            form.sizes,

          colors:
            form.colors,

          images:
            form.images,

          isFeatured:
            form.isFeatured,
        }
      );

      navigate(
        "/admin/products"
      );
    } catch (error) {
      console.error(
        "Update Product Error:",
        error
      );

      setError(
        error.response?.data?.message ||
          "Failed to update product."
      );
    } finally {
      setSaving(false);
    }
  };

  // ========================================
  // LOADING
  // ========================================

  if (loading) {
    return (
      <div className="min-h-[70vh] flex items-center justify-center">
        <p className="text-[10px] tracking-[0.3em] uppercase text-black/40">
          Loading Product...
        </p>
      </div>
    );
  }

  // ========================================
  // PAGE
  // ========================================

  return (
    <div className="max-w-5xl">

      {/* ================================= */}
      {/* HEADER */}
      {/* ================================= */}

      <div className="flex items-center gap-5 mb-10">

        <Link
          to="/admin/products"
          className="
            w-10
            h-10
            border
            border-black/10
            flex
            items-center
            justify-center
            hover:bg-black
            hover:text-white
            transition
          "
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
            Edit Product
          </h1>

          <p className="text-sm text-black/45 mt-2">
            Update your AELITE product.
          </p>

        </div>

      </div>

      {/* ================================= */}
      {/* ERROR */}
      {/* ================================= */}

      {error && (
        <div className="
          border
          border-red-200
          bg-red-50
          text-red-600
          px-5
          py-4
          text-sm
          mb-7
        ">
          {error}
        </div>
      )}

      <form onSubmit={handleSubmit}>

        {/* ================================= */}
        {/* BASIC INFORMATION */}
        {/* ================================= */}

        <section className="
          border
          border-black/10
          bg-[#f8f7f4]
          p-6
          md:p-8
          mb-6
        ">

          <div className="mb-7">

            <p className="text-[9px] tracking-[0.25em] uppercase text-black/40">
              01
            </p>

            <h2 className="text-xl font-light mt-2">
              Product Information
            </h2>

          </div>

          <div className="grid md:grid-cols-2 gap-6">

            {/* PRODUCT NAME */}

            <div className="md:col-span-2">

              <label className="block text-[9px] tracking-[0.2em] uppercase text-black/50 mb-2">
                Product Name
              </label>

              <input
                name="name"
                value={form.name}
                onChange={handleChange}
                required
                className="
                  w-full
                  border
                  border-black/15
                  bg-transparent
                  px-4
                  py-4
                  text-sm
                  outline-none
                  focus:border-black
                  transition
                "
              />

            </div>

            {/* SLUG */}

            <div>

              <label className="block text-[9px] tracking-[0.2em] uppercase text-black/50 mb-2">
                Slug
              </label>

              <input
                name="slug"
                value={form.slug}
                onChange={handleChange}
                required
                className="
                  w-full
                  border
                  border-black/15
                  bg-transparent
                  px-4
                  py-4
                  text-sm
                  outline-none
                  focus:border-black
                  transition
                "
              />

            </div>

            {/* CATEGORY */}

            <div>

              <label className="block text-[9px] tracking-[0.2em] uppercase text-black/50 mb-2">
                Category
              </label>

              <select
                name="category"
                value={form.category}
                onChange={(event) => {
                  handleChange(event);

                  if (
                    event.target.value !==
                    "Accessories"
                  ) {
                    setForm((current) => ({
                      ...current,
                      subCategory: "",
                    }));
                  }
                }}
                required
                className="
                  w-full
                  border
                  border-black/15
                  bg-[#f8f7f4]
                  px-4
                  py-4
                  text-sm
                  outline-none
                  focus:border-black
                  transition
                "
              >

                <option value="">
                  Select category
                </option>

                <option value="T-Shirts">
                  T-Shirts
                </option>

                <option value="Shirts">
                  Shirts
                </option>

                <option value="Trousers">
                  Trousers
                </option>

                <option value="Bottoms">
                  Bottoms
                </option>

                <option value="Outerwear">
                  Outerwear
                </option>

                <option value="Accessories">
                  Accessories
                </option>

              </select>

            </div>

            {/* ACCESSORY TYPE */}

            {form.category ===
              "Accessories" && (
              <div>

                <label className="block text-[9px] tracking-[0.2em] uppercase text-black/50 mb-2">
                  Accessory Type
                </label>

                <select
                  name="subCategory"
                  value={
                    form.subCategory
                  }
                  onChange={
                    handleChange
                  }
                  required
                  className="
                    w-full
                    border
                    border-black/15
                    bg-[#f8f7f4]
                    px-4
                    py-4
                    text-sm
                    outline-none
                    focus:border-black
                    transition
                  "
                >

                  <option value="">
                    Select accessory
                  </option>

                  <option value="Belts">
                    Belts
                  </option>

                  <option value="Chains">
                    Chains
                  </option>

                  <option value="Wallets">
                    Wallets
                  </option>

                  <option value="Bracelets">
                    Bracelets
                  </option>

                  <option value="Rings">
                    Rings
                  </option>

                  <option value="Sunglasses">
                    Sunglasses
                  </option>

                  <option value="Caps">
                    Caps
                  </option>

                  <option value="Bags">
                    Bags
                  </option>

                  <option value="Other">
                    Other
                  </option>

                </select>

              </div>
            )}

            {/* GENDER */}

            <div>

              <label className="block text-[9px] tracking-[0.2em] uppercase text-black/50 mb-2">
                Gender
              </label>

              <select
                name="gender"
                value={form.gender}
                onChange={handleChange}
                className="
                  w-full
                  border
                  border-black/15
                  bg-[#f8f7f4]
                  px-4
                  py-4
                  text-sm
                  outline-none
                  focus:border-black
                  transition
                "
              >

                <option value="men">
                  Men
                </option>

                <option value="women">
                  Women
                </option>

                <option value="unisex">
                  Unisex
                </option>

              </select>

            </div>

            {/* BADGE */}

            <div>

              <label className="block text-[9px] tracking-[0.2em] uppercase text-black/50 mb-2">
                Badge
              </label>

              <input
                name="badge"
                value={form.badge}
                onChange={handleChange}
                placeholder="New / Bestseller / Sale"
                className="
                  w-full
                  border
                  border-black/15
                  bg-transparent
                  px-4
                  py-4
                  text-sm
                  outline-none
                  focus:border-black
                  transition
                "
              />

            </div>

            {/* DESCRIPTION */}

            <div className="md:col-span-2">

              <label className="block text-[9px] tracking-[0.2em] uppercase text-black/50 mb-2">
                Description
              </label>

              <textarea
                name="description"
                value={form.description}
                onChange={handleChange}
                required
                rows={6}
                className="
                  w-full
                  border
                  border-black/15
                  bg-transparent
                  px-4
                  py-4
                  text-sm
                  outline-none
                  focus:border-black
                  transition
                  resize-none
                "
              />

            </div>

          </div>

        </section>

        {/* ================================= */}
        {/* PRICING */}
        {/* ================================= */}

        <section className="
          border
          border-black/10
          bg-[#f8f7f4]
          p-6
          md:p-8
          mb-6
        ">

          <div className="mb-7">

            <p className="text-[9px] tracking-[0.25em] uppercase text-black/40">
              02
            </p>

            <h2 className="text-xl font-light mt-2">
              Pricing & Inventory
            </h2>

          </div>

          <div className="grid md:grid-cols-3 gap-6">

            {/* PRICE */}

            <div>

              <label className="block text-[9px] tracking-[0.2em] uppercase text-black/50 mb-2">
                Price
              </label>

              <input
                name="price"
                type="number"
                min="0"
                value={form.price}
                onChange={handleChange}
                required
                className="
                  w-full
                  border
                  border-black/15
                  bg-transparent
                  px-4
                  py-4
                  text-sm
                  outline-none
                  focus:border-black
                  transition
                "
              />

            </div>

            {/* OLD PRICE */}

            <div>

              <label className="block text-[9px] tracking-[0.2em] uppercase text-black/50 mb-2">
                Old Price
              </label>

              <input
                name="oldPrice"
                type="number"
                min="0"
                value={form.oldPrice}
                onChange={handleChange}
                className="
                  w-full
                  border
                  border-black/15
                  bg-transparent
                  px-4
                  py-4
                  text-sm
                  outline-none
                  focus:border-black
                  transition
                "
              />

            </div>

            {/* STOCK */}

            <div>

              <label className="block text-[9px] tracking-[0.2em] uppercase text-black/50 mb-2">
                Stock
              </label>

              <input
                name="stock"
                type="number"
                min="0"
                value={form.stock}
                onChange={handleChange}
                className="
                  w-full
                  border
                  border-black/15
                  bg-transparent
                  px-4
                  py-4
                  text-sm
                  outline-none
                  focus:border-black
                  transition
                "
              />

            </div>

          </div>

          <label className="flex items-center gap-3 mt-7 cursor-pointer">

            <input
              type="checkbox"
              name="isFeatured"
              checked={form.isFeatured}
              onChange={handleChange}
              className="w-4 h-4 accent-black"
            />

            <span className="text-xs">
              Feature this product
            </span>

          </label>

        </section>

        {/* ================================= */}
        {/* VARIANTS */}
        {/* ================================= */}

        <section className="
          border
          border-black/10
          bg-[#f8f7f4]
          p-6
          md:p-8
          mb-6
        ">

          <div className="mb-7">

            <p className="text-[9px] tracking-[0.25em] uppercase text-black/40">
              03
            </p>

            <h2 className="text-xl font-light mt-2">
              Variants
            </h2>

            <p className="text-xs text-black/40 mt-2">
              Sizes are useful for belts,
              bags and selected accessories.
            </p>

          </div>

          <div className="grid md:grid-cols-2 gap-10">

            {/* SIZES */}

            <div>

              <label className="block text-[9px] tracking-[0.2em] uppercase text-black/50 mb-3">
                Sizes
              </label>

              <div className="flex gap-3">

                <input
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
                    form.category ===
                    "Accessories"
                      ? "30, 32, 34, 36"
                      : "S, M, L, XL"
                  }
                  className="
                    flex-1
                    border
                    border-black/15
                    bg-transparent
                    px-4
                    py-4
                    text-sm
                    outline-none
                    focus:border-black
                    transition
                  "
                />

                <button
                  type="button"
                  onClick={addSize}
                  className="
                    px-6
                    border
                    border-black
                    bg-black
                    text-white
                    text-[9px]
                    tracking-[0.2em]
                    uppercase
                  "
                >
                  Add
                </button>

              </div>

              <div className="flex flex-wrap gap-2 mt-4">

                {form.sizes.map(
                  (size) => (
                    <button
                      key={size}
                      type="button"
                      onClick={() =>
                        removeSize(size)
                      }
                      className="
                        border
                        border-black/15
                        px-4
                        py-2
                        text-xs
                        hover:bg-black
                        hover:text-white
                        transition
                      "
                    >
                      {size} ×
                    </button>
                  )
                )}

              </div>

            </div>

            {/* COLORS */}

            <div>

              <label className="block text-[9px] tracking-[0.2em] uppercase text-black/50 mb-3">
                Colors
              </label>

              <div className="flex gap-3">

                <input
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
                  className="
                    flex-1
                    border
                    border-black/15
                    bg-transparent
                    px-4
                    py-4
                    text-sm
                    outline-none
                    focus:border-black
                    transition
                  "
                />

                <button
                  type="button"
                  onClick={addColor}
                  className="
                    px-6
                    border
                    border-black
                    bg-black
                    text-white
                    text-[9px]
                    tracking-[0.2em]
                    uppercase
                  "
                >
                  Add
                </button>

              </div>

              <div className="flex flex-wrap gap-2 mt-4">

                {form.colors.map(
                  (color) => (
                    <button
                      key={color}
                      type="button"
                      onClick={() =>
                        removeColor(
                          color
                        )
                      }
                      className="
                        border
                        border-black/15
                        px-4
                        py-2
                        text-xs
                        hover:bg-black
                        hover:text-white
                        transition
                      "
                    >
                      {color} ×
                    </button>
                  )
                )}

              </div>

            </div>

          </div>

        </section>

        {/* ================================= */}
        {/* IMAGES */}
        {/* ================================= */}

        <section className="
          border
          border-black/10
          bg-[#f8f7f4]
          p-6
          md:p-8
          mb-6
        ">

          <div className="
            flex
            items-end
            justify-between
            gap-5
            mb-7
          ">

            <div>

              <p className="text-[9px] tracking-[0.25em] uppercase text-black/40">
                04
              </p>

              <h2 className="text-xl font-light mt-2">
                Product Images
              </h2>

              <p className="text-xs text-black/40 mt-2">
                Upload multiple images for
                product gallery and hover
                previews.
              </p>

            </div>

            <label className="
              inline-flex
              items-center
              gap-2
              bg-black
              text-white
              px-5
              py-3
              text-[9px]
              tracking-[0.15em]
              uppercase
              cursor-pointer
              hover:bg-black/80
              transition
            ">

              <ImagePlus
                size={14}
                strokeWidth={1.5}
              />

              {uploading
                ? "Uploading..."
                : "Add Images"}

              <input
                type="file"
                accept="image/jpeg,image/png,image/webp"
                multiple
                onChange={
                  handleImageUpload
                }
                disabled={uploading}
                className="hidden"
              />

            </label>

          </div>

          {form.images.length ===
          0 ? (
            <div className="
              border
              border-dashed
              border-black/15
              py-16
              text-center
            ">

              <ImagePlus
                size={28}
                strokeWidth={1}
                className="mx-auto text-black/20"
              />

              <p className="text-xs text-black/40 mt-4">
                No images added.
              </p>

            </div>
          ) : (
            <div className="
              grid
              grid-cols-2
              md:grid-cols-4
              gap-4
            ">

              {form.images.map(
                (image, index) => (
                  <div
                    key={`${image}-${index}`}
                    className="
                      relative
                      aspect-[3/4]
                      bg-black/5
                      overflow-hidden
                      group
                    "
                  >

                    <img
                      src={image}
                      alt={`${form.name} ${
                        index + 1
                      }`}
                      className="
                        w-full
                        h-full
                        object-cover
                      "
                    />

                    <button
                      type="button"
                      onClick={() =>
                        removeImage(
                          index
                        )
                      }
                      className="
                        absolute
                        top-3
                        right-3
                        w-9
                        h-9
                        bg-white
                        flex
                        items-center
                        justify-center
                        opacity-0
                        group-hover:opacity-100
                        transition
                        shadow-sm
                      "
                    >

                      <Trash2
                        size={14}
                        strokeWidth={1.5}
                      />

                    </button>

                    {index ===
                      0 && (
                      <span className="
                        absolute
                        bottom-3
                        left-3
                        bg-black
                        text-white
                        px-3
                        py-1.5
                        text-[8px]
                        tracking-[0.15em]
                        uppercase
                      ">
                        Main Image
                      </span>
                    )}

                  </div>
                )
              )}

            </div>
          )}

        </section>

        {/* ================================= */}
        {/* SAVE */}
        {/* ================================= */}

        <div className="
          flex
          justify-end
          gap-3
          pb-16
        ">

          <Link
            to="/admin/products"
            className="
              px-7
              py-4
              border
              border-black/10
              text-[9px]
              tracking-[0.2em]
              uppercase
              hover:bg-black/5
              transition
            "
          >
            Cancel
          </Link>

          <button
            type="submit"
            disabled={
              saving ||
              uploading
            }
            className="
              px-8
              py-4
              bg-black
              text-white
              text-[9px]
              tracking-[0.2em]
              uppercase
              hover:bg-black/80
              transition
              disabled:opacity-50
              disabled:cursor-not-allowed
            "
          >
            {saving
              ? "Saving Changes..."
              : uploading
              ? "Uploading..."
              : "Save Changes"}
          </button>

        </div>

      </form>

    </div>
  );
}

export default EditProduct;