
import { useState } from "react";
import axios from "axios";

function AddMedicine() {
  const [medicineName, setMedicineName] = useState("");
  const [dosage, setDosage] = useState("");
  const [date, setDate] = useState("");
  const [time, setTime] = useState("");
  const [notes, setNotes] = useState("");

  const handleSubmit = (e) => {
    e.preventDefault();

    const medicine = {
      medicineName,
      dosage,
      date,
      time,
      notes,
      status: "Pending"
    };

    axios.post("http://localhost:5000/medicines", medicine)
      .then((response) => {
        alert("Medicine added successfully!");
        console.log(response.data);

        setMedicineName("");
        setDosage("");
        setDate("");
        setTime("");
        setNotes("");
      })
      .catch((error) => {
        console.log(error);
        alert("Error adding medicine");
      });
  };

  return (
    <div>
      <h2>Add Medicine</h2>

      <form onSubmit={handleSubmit}>
        <input
          type="text"
          placeholder="Medicine Name"
          value={medicineName}
          onChange={(e) => setMedicineName(e.target.value)}
          required
        />

        <input
          type="text"
          placeholder="Dosage"
          value={dosage}
          onChange={(e) => setDosage(e.target.value)}
          required
        />

        <input
          type="date"
          value={date}
          onChange={(e) => setDate(e.target.value)}
          required
        />

        <input
          type="time"
          value={time}
          onChange={(e) => setTime(e.target.value)}
          required
        />

        <textarea
          placeholder="Notes"
          value={notes}
          onChange={(e) => setNotes(e.target.value)}
        />

        <button type="submit">Add Medicine</button>
      </form>
    </div>
  );
}

export default AddMedicine;
