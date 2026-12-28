
import { useState } from "react";

const API_URL =
  process.env.REACT_APP_API_URL || "http://localhost:5000";

function AddMedicine({ editing, onSaved, onCancel }) {
  const [form, setForm] = useState({
    medicineName: editing?.medicineName || "",
    dosage: editing?.dosage || "",
    date: editing?.date?.slice(0, 10) || "",
    time: editing?.time || "",
    notes: editing?.notes || "",
  });

  const handleChange = (e) => {
    setForm({ ...form, [e.target.name]: e.target.value });
  };

  const handleSubmit = async (e) => {
    e.preventDefault();

    const url = editing
      ? `${API_URL}/medicines/${editing._id}`
      : `${API_URL}/medicines`;

    try {
      const res = await fetch(url, {
        method: editing ? "PUT" : "POST",
        headers: {
          "Content-Type": "application/json",
          Authorization: `Bearer ${localStorage.getItem("token")}`,
        },
        body: JSON.stringify(form),
      });

      const data = await res.json();

      if (!res.ok) {
        throw new Error(data.message || data.error || "Save failed");
      }

      alert(editing ? "Medicine updated!" : "Medicine added!");

      setForm({
        medicineName: "",
        dosage: "",
        date: "",
        time: "",
        notes: "",
      });

      onSaved();
    } catch (error) {
      console.error("Medicine save error:", error);
      alert(error.message || "Error saving medicine");
    }
  };

  return (
    <div>
      <h2>{editing ? "Edit Medicine" : "Add Medicine"}</h2>

      <form onSubmit={handleSubmit}>
        <input
          name="medicineName"
          placeholder="Medicine Name"
          value={form.medicineName}
          onChange={handleChange}
          required
        />

        <input
          name="dosage"
          placeholder="Dosage"
          value={form.dosage}
          onChange={handleChange}
          required
        />

        <input
          name="date"
          type="date"
          value={form.date}
          onChange={handleChange}
          required
        />

        <input
          name="time"
          type="time"
          value={form.time}
          onChange={handleChange}
          required
        />

        <textarea
          name="notes"
          placeholder="Notes"
          value={form.notes}
          onChange={handleChange}
        />

        <button type="submit">
          {editing ? "Save Changes" : "Add Medicine"}
        </button>

        {editing && (
          <button type="button" onClick={onCancel}>
            Cancel
          </button>
        )}
      </form>
    </div>
  );
}

export default AddMedicine;
