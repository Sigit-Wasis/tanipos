
"use client";

import { useEffect, useState } from "react";

export default function DataTembakau() {
  const [tobaccos, setTobaccos] = useState([]);
  const [loading, setLoading] = useState(true);

  const [showForm, setShowForm] = useState(false);
  const [editId, setEditId] = useState(null);

  const [name, setName] = useState("");
  const [description, setDescription] = useState("");
  const [unit, setUnit] = useState("kg");

  // Mengambil data tembakau
  useEffect(() => {
    async function fetchTobaccos() {
      try {
        const response = await fetch(
          "http://localhost:5000/api/tobaccos"
        );

        const result = await response.json();
        setTobaccos(result.data);
      } catch (error) {
        console.error("Gagal mengambil data tembakau:", error);
      } finally {
        setLoading(false);
      }
    }

    fetchTobaccos();
  }, []);

  // Mengosongkan form
  function resetForm() {
    setName("");
    setDescription("");
    setUnit("kg");
    setEditId(null);
    setShowForm(false);
  }

  // Membuka form edit
  function handleEdit(item) {
    setEditId(item.tobacco_id);
    setName(item.name);
    setDescription(item.description || "");
    setUnit(item.unit);
    setShowForm(true);
  }

  // Menambahkan atau mengubah data
  async function handleSubmit(e) {
    e.preventDefault();

    try {
      const isEditing = editId !== null;

      const url = isEditing
        ? `http://localhost:5000/api/tobaccos/${editId}`
        : "http://localhost:5000/api/tobaccos";

      const response = await fetch(url, {
        method: isEditing ? "PUT" : "POST",
        headers: {
          "Content-Type": "application/json",
        },
        body: JSON.stringify({
          name,
          description,
          unit,
        }),
      });

      const result = await response.json();

      if (!response.ok) {
        throw new Error(result.message);
      }

      if (isEditing) {
        setTobaccos((prev) =>
          prev.map((item) =>
            item.tobacco_id === editId
              ? { ...item, ...result.data }
              : item
          )
        );

        alert("Data tembakau berhasil diperbarui!");
      } else {
        setTobaccos((prev) => [...prev, result.data]);

        alert("Tembakau berhasil ditambahkan!");
      }

      resetForm();
    } catch (error) {
      alert(error.message);
    }
  }

  return (
    <main className="min-h-screen bg-slate-100 p-8">
      <h1 className="text-3xl font-bold text-slate-800">
        Data Tembakau
      </h1>

      <p className="mt-2 text-slate-500">
        Kelola informasi dan stok tembakau.
      </p>

      <div className="mt-6">
        <button
          onClick={() => {
            resetForm();
            setShowForm(true);
          }}
          className="rounded-lg bg-blue-600 px-5 py-3 text-white hover:bg-blue-700"
        >
          + Tambah Tembakau
        </button>
      </div>

      {showForm && (
        <form
          onSubmit={handleSubmit}
          className="mt-6 max-w-xl rounded-xl bg-white p-6 shadow-sm"
        >
          <h2 className="mb-5 text-xl font-bold text-slate-800">
            {editId !== null
              ? "Edit Tembakau"
              : "Tambah Tembakau"}
          </h2>

          <div className="mb-4">
            <label className="mb-2 block text-slate-700">
              Nama Tembakau
            </label>

            <input
              type="text"
              value={name}
              onChange={(e) => setName(e.target.value)}
              required
              className="w-full rounded-lg border border-slate-300 p-3 text-slate-800"
            />
          </div>

          <div className="mb-4">
            <label className="mb-2 block text-slate-700">
              Deskripsi
            </label>

            <textarea
              value={description}
              onChange={(e) => setDescription(e.target.value)}
              className="w-full rounded-lg border border-slate-300 p-3 text-slate-800"
            />
          </div>

          <div className="mb-5">
            <label className="mb-2 block text-slate-700">
              Satuan
            </label>

            <input
              type="text"
              value={unit}
              onChange={(e) => setUnit(e.target.value)}
              required
              className="w-full rounded-lg border border-slate-300 p-3 text-slate-800"
            />
          </div>

          <div className="flex gap-3">
            <button
              type="submit"
              className="rounded-lg bg-blue-600 px-5 py-2 text-white hover:bg-blue-700"
            >
              Simpan
            </button>

            <button
              type="button"
              onClick={resetForm}
              className="rounded-lg bg-slate-200 px-5 py-2 text-slate-700 hover:bg-slate-300"
            >
              Batal
            </button>
          </div>
        </form>
      )}

      {loading ? (
        <p className="mt-6 text-slate-500">
          Memuat data tembakau...
        </p>
      ) : (
        <div className="mt-8 overflow-x-auto rounded-xl bg-white shadow-sm">
          <table className="w-full text-left text-slate-700">
            <thead className="bg-slate-200 text-slate-800">
              <tr>
                <th className="p-4">No</th>
                <th className="p-4">Nama Tembakau</th>
                <th className="p-4">Deskripsi</th>
                <th className="p-4">Satuan</th>
                <th className="p-4">Stok</th>
                <th className="p-4">Aksi</th>
              </tr>
            </thead>

            <tbody>
              {tobaccos.map((item, index) => (
                <tr
                  key={item.tobacco_id}
                  className="border-t border-slate-200"
                >
                  <td className="p-4">{index + 1}</td>
                  <td className="p-4 font-medium">{item.name}</td>
                  <td className="p-4">{item.description}</td>
                  <td className="p-4">{item.unit}</td>
                  <td className="p-4">{item.stock}</td>

                  <td className="p-4">
                    <button
                      onClick={() => handleEdit(item)}
                      className="rounded-lg bg-amber-500 px-4 py-2 text-white hover:bg-amber-600"
                    >
                      Edit
                    </button>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      )}
    </main>
  );
}
