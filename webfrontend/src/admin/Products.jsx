import { useEffect, useState } from "react";
import { Link } from "react-router-dom";
import {
  Plus,
  Package,
  Pencil,
  Trash2,
  X,
  Power,
} from "lucide-react";

import API from "../services/api";

function Products() {
  const [products, setProducts] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");

  const [deletingId, setDeletingId] =
    useState(null);

  const [productToDelete, setProductToDelete] =
    useState(null);

  const [updatingStatusId, setUpdatingStatusId] =
    useState(null);


  // ========================================
  // FETCH ALL PRODUCTS FOR ADMIN
  // Includes ACTIVE + INACTIVE
  // ========================================
  const fetchProducts = async () => {
    try {
      setLoading(true);
      setError("");

      const response = await API.get(
        "/api/products/admin/all"
      );

      setProducts(response.data);
    } catch (error) {
      console.error(
        "Fetch Products Error:",
        error
      );

      setError(
        error.response?.data?.message ||
          "Failed to load products."
      );
    } finally {
      setLoading(false);
    }
  };


  useEffect(() => {
    fetchProducts();
  }, []);


  // ========================================
  // OPEN DELETE MODAL
  // ========================================
  const openDeleteModal = (product) => {
    setProductToDelete(product);
  };


  // ========================================
  // CLOSE DELETE MODAL
  // ========================================
  const closeDeleteModal = () => {
    if (deletingId) return;

    setProductToDelete(null);
  };


  // ========================================
  // DELETE PRODUCT
  // ========================================
  const handleDelete = async () => {
    if (!productToDelete) return;

    try {
      setDeletingId(
        productToDelete._id
      );

      setError("");

      await API.delete(
        `/api/products/${productToDelete._id}`
      );

      setProducts(
        (currentProducts) =>
          currentProducts.filter(
            (item) =>
              item._id !==
              productToDelete._id
          )
      );

      setProductToDelete(null);
    } catch (error) {
      console.error(
        "Delete Product Error:",
        error
      );

      setError(
        error.response?.data?.message ||
          "Failed to delete product."
      );
    } finally {
      setDeletingId(null);
    }
  };


  // ========================================
  // TOGGLE PRODUCT STATUS
  // ========================================
  const handleToggleStatus = async (
    product
  ) => {
    try {
      setUpdatingStatusId(
        product._id
      );

      setError("");

      const response =
        await API.patch(
          `/api/products/${product._id}/status`
        );

      // Update the product in the
      // current admin list.
      setProducts(
        (currentProducts) =>
          currentProducts.map(
            (item) =>
              item._id === product._id
                ? response.data.product
                : item
          )
      );
    } catch (error) {
      console.error(
        "Toggle Status Error:",
        error
      );

      setError(
        error.response?.data?.message ||
          "Failed to update product status."
      );
    } finally {
      setUpdatingStatusId(null);
    }
  };


  return (
    <div>

      {/* ========================================
          HEADER
          ======================================== */}
      <div className="flex flex-col md:flex-row md:items-end justify-between gap-5 mb-10">

        <div>
          <p className="text-[10px] tracking-[0.3em] uppercase text-black/40 mb-3">
            Inventory
          </p>

          <h1 className="text-3xl md:text-4xl font-light tracking-tight">
            Products
          </h1>

          <p className="text-sm text-black/45 mt-3">
            Manage your REIGN product catalog.
          </p>
        </div>


        <Link
          to="/admin/products/add"
          className="inline-flex items-center justify-center gap-3 bg-black text-white px-6 py-4 text-[10px] tracking-[0.15em] uppercase hover:bg-black/80 transition"
        >
          <Plus
            size={15}
            strokeWidth={1.5}
          />

          Add Product
        </Link>

      </div>


      {/* ========================================
          ERROR
          ======================================== */}
      {error && (
        <div className="border border-red-200 bg-red-50 text-red-600 px-5 py-4 text-sm mb-6">
          {error}
        </div>
      )}


      {/* ========================================
          LOADING
          ======================================== */}
      {loading ? (

        <div className="border border-black/10 bg-[#f8f7f4] py-20 text-center">

          <p className="text-[10px] tracking-[0.2em] uppercase text-black/40">
            Loading Products...
          </p>

        </div>

      ) : products.length === 0 ? (

        /* ========================================
           EMPTY STATE
           ======================================== */
        <div className="border border-black/10 bg-[#f8f7f4] py-24 text-center">

          <Package
            size={34}
            strokeWidth={1}
            className="mx-auto text-black/20"
          />

          <h2 className="text-lg font-light mt-6">
            No Products Yet
          </h2>

          <p className="text-sm text-black/40 mt-2">
            Start building your REIGN collection.
          </p>

          <Link
            to="/admin/products/add"
            className="inline-block mt-7 bg-black text-white px-6 py-4 text-[10px] tracking-[0.15em] uppercase hover:bg-black/80 transition"
          >
            Add Your First Product
          </Link>

        </div>

      ) : (

        /* ========================================
           PRODUCT TABLE
           ======================================== */
        <div className="border border-black/10 bg-[#f8f7f4] overflow-hidden">

          <div className="overflow-x-auto">

            <table className="w-full min-w-[850px]">

              <thead>

                <tr className="border-b border-black/10">

                  <th className="text-left px-6 py-5 text-[9px] tracking-[0.2em] uppercase text-black/40 font-normal">
                    Product
                  </th>

                  <th className="text-left px-6 py-5 text-[9px] tracking-[0.2em] uppercase text-black/40 font-normal">
                    Category
                  </th>

                  <th className="text-left px-6 py-5 text-[9px] tracking-[0.2em] uppercase text-black/40 font-normal">
                    Price
                  </th>

                  <th className="text-left px-6 py-5 text-[9px] tracking-[0.2em] uppercase text-black/40 font-normal">
                    Stock
                  </th>

                  <th className="text-left px-6 py-5 text-[9px] tracking-[0.2em] uppercase text-black/40 font-normal">
                    Status
                  </th>

                  <th className="text-right px-6 py-5 text-[9px] tracking-[0.2em] uppercase text-black/40 font-normal">
                    Actions
                  </th>

                </tr>

              </thead>


              <tbody>

                {products.map(
                  (product) => (

                    <tr
                      key={product._id}
                      className="border-b border-black/5 last:border-b-0 hover:bg-black/[0.02] transition"
                    >

                      {/* ========================================
                          PRODUCT
                          ======================================== */}
                      <td className="px-6 py-5">

                        <div className="flex items-center gap-4">

                          <div className="w-14 h-16 bg-black/5 overflow-hidden flex-shrink-0">

                            {product.images?.[0] ? (

                              <img
                                src={
                                  product.images[0]
                                }
                                alt={
                                  product.name
                                }
                                className="w-full h-full object-cover"
                              />

                            ) : (

                              <div className="w-full h-full flex items-center justify-center">

                                <Package
                                  size={18}
                                  strokeWidth={1}
                                  className="text-black/20"
                                />

                              </div>

                            )}

                          </div>


                          <div>

                            <p className="text-sm">
                              {product.name}
                            </p>

                            <p className="text-[10px] text-black/35 mt-1">
                              {product.slug}
                            </p>

                          </div>

                        </div>

                      </td>


                      {/* ========================================
                          CATEGORY
                          ======================================== */}
                      <td className="px-6 py-5">

                        <span className="text-xs text-black/60">
                          {product.category}
                        </span>

                      </td>


                      {/* ========================================
                          PRICE
                          ======================================== */}
                      <td className="px-6 py-5">

                        <p className="text-sm">

                          ₹
                          {Number(
                            product.price
                          ).toLocaleString(
                            "en-IN"
                          )}

                        </p>


                        {product.oldPrice && (

                          <p className="text-[10px] text-black/30 line-through mt-1">

                            ₹
                            {Number(
                              product.oldPrice
                            ).toLocaleString(
                              "en-IN"
                            )}

                          </p>

                        )}

                      </td>


                      {/* ========================================
                          STOCK
                          ======================================== */}
                      <td className="px-6 py-5">

                        <span className="text-sm">
                          {product.stock}
                        </span>

                      </td>


                      {/* ========================================
                          STATUS
                          ======================================== */}
                      <td className="px-6 py-5">

                        <span
                          className={`inline-block px-3 py-1.5 text-[9px] tracking-[0.1em] uppercase ${
                            product.isActive
                              ? "bg-black text-white"
                              : "bg-black/10 text-black/40"
                          }`}
                        >

                          {product.isActive
                            ? "Active"
                            : "Inactive"}

                        </span>

                      </td>


                      {/* ========================================
                          ACTIONS
                          ======================================== */}
                      <td className="px-6 py-5">

                        <div className="flex items-center justify-end gap-2">

                          {/* EDIT */}
                          <Link
                            to={`/admin/products/edit/${product._id}`}
                            className="w-9 h-9 border border-black/10 flex items-center justify-center hover:bg-black hover:text-white transition"
                            title="Edit product"
                          >

                            <Pencil
                              size={14}
                              strokeWidth={1.5}
                            />

                          </Link>


                          {/* ACTIVATE / DEACTIVATE */}
                          <button
                            type="button"
                            onClick={() =>
                              handleToggleStatus(
                                product
                              )
                            }
                            disabled={
                              updatingStatusId ===
                              product._id
                            }
                            className={`w-9 h-9 border flex items-center justify-center transition ${
                              product.isActive
                                ? "border-black/10 hover:bg-black hover:text-white"
                                : "border-black bg-black text-white hover:bg-black/80"
                            } disabled:opacity-40 disabled:cursor-not-allowed`}
                            title={
                              product.isActive
                                ? "Deactivate product"
                                : "Activate product"
                            }
                          >

                            <Power
                              size={14}
                              strokeWidth={1.5}
                            />

                          </button>


                          {/* DELETE */}
                          <button
                            type="button"
                            onClick={() =>
                              openDeleteModal(
                                product
                              )
                            }
                            disabled={
                              deletingId ===
                              product._id
                            }
                            className="w-9 h-9 border border-black/10 flex items-center justify-center hover:bg-black hover:text-white transition disabled:opacity-40 disabled:cursor-not-allowed"
                            title="Delete product"
                          >

                            <Trash2
                              size={14}
                              strokeWidth={1.5}
                            />

                          </button>

                        </div>

                      </td>

                    </tr>

                  )
                )}

              </tbody>

            </table>

          </div>

        </div>

      )}


      {/* ========================================
          DELETE CONFIRMATION MODAL
          ======================================== */}
      {productToDelete && (

        <div
          className="fixed inset-0 z-[100] flex items-center justify-center px-5"
          onMouseDown={(event) => {

            if (
              event.target ===
              event.currentTarget
            ) {
              closeDeleteModal();
            }

          }}
        >

          {/* BACKDROP */}
          <div className="absolute inset-0 bg-black/40 backdrop-blur-[3px]" />


          {/* MODAL */}
          <div className="relative w-full max-w-md bg-[#f8f7f4] shadow-2xl">


            {/* TOP */}
            <div className="flex items-center justify-between px-7 py-6 border-b border-black/10">

              <div>

                <p className="text-[9px] tracking-[0.3em] uppercase text-black/40 mb-2">
                  Remove Product
                </p>

                <h2 className="text-xl font-light">
                  Delete this product?
                </h2>

              </div>


              <button
                type="button"
                onClick={closeDeleteModal}
                disabled={!!deletingId}
                className="w-9 h-9 border border-black/10 flex items-center justify-center hover:bg-black hover:text-white transition disabled:opacity-40"
              >

                <X
                  size={15}
                  strokeWidth={1.5}
                />

              </button>

            </div>


            {/* CONTENT */}
            <div className="px-7 py-7">

              <div className="flex items-center gap-4">

                {/* PRODUCT IMAGE */}
                <div className="w-16 h-20 bg-black/5 overflow-hidden flex-shrink-0">

                  {productToDelete.images?.[0] ? (

                    <img
                      src={
                        productToDelete.images[0]
                      }
                      alt={
                        productToDelete.name
                      }
                      className="w-full h-full object-cover"
                    />

                  ) : (

                    <div className="w-full h-full flex items-center justify-center">

                      <Package
                        size={20}
                        strokeWidth={1}
                        className="text-black/20"
                      />

                    </div>

                  )}

                </div>


                {/* PRODUCT INFO */}
                <div>

                  <p className="text-sm">
                    {productToDelete.name}
                  </p>

                  <p className="text-[10px] tracking-[0.1em] uppercase text-black/40 mt-2">
                    {productToDelete.category}
                  </p>

                  <p className="text-sm mt-2">

                    ₹
                    {Number(
                      productToDelete.price
                    ).toLocaleString(
                      "en-IN"
                    )}

                  </p>

                </div>

              </div>


              <p className="text-xs text-black/45 leading-relaxed mt-7">
                This product will be permanently removed
                from your REIGN catalog. This action cannot
                be undone.
              </p>

            </div>


            {/* ACTIONS */}
            <div className="px-7 py-5 border-t border-black/10 flex justify-end gap-3">

              <button
                type="button"
                onClick={closeDeleteModal}
                disabled={!!deletingId}
                className="px-6 py-3 border border-black/10 text-[9px] tracking-[0.2em] uppercase hover:bg-black/5 transition disabled:opacity-40"
              >
                Cancel
              </button>


              <button
                type="button"
                onClick={handleDelete}
                disabled={!!deletingId}
                className="px-6 py-3 bg-black text-white text-[9px] tracking-[0.2em] uppercase hover:bg-black/80 transition disabled:opacity-50"
              >

                {deletingId
                  ? "Deleting..."
                  : "Delete Product"}

              </button>

            </div>

          </div>

        </div>

      )}

    </div>
  );
}

export default Products;