
const API_URL =
  process.env.REACT_APP_API_URL || "http://localhost:5000";

function MedicineCard({ medicine, label, getMedicines, onEdit }) {
  const url = `${API_URL}/medicines/${medicine._id}`;

  const sendRequest = async (options, message) => {
    try {
      const res = await fetch(url, {
        ...options,
        headers: {
          "Content-Type": "application/json",
          ...options.headers,
          Authorization: `Bearer ${localStorage.getItem("token")}`,
        },
      });

      const data = await res.json();

      if (!res.ok) {
        throw new Error(data.message || data.error || "Request failed");
      }

      alert(message);
      getMedicines();
    } catch (error) {
      console.error("Medicine action error:", error);
      alert(error.message || "Something went wrong");
    }
  };

  const markAsTaken = () =>
    sendRequest(
      {
        method: "PUT",
        body: JSON.stringify({ status: "Taken" }),
      },
      "Medicine marked as Taken!"
    );

  return (
    <div>
      <h3>{medicine.medicineName}</h3>

      {label && (
        <strong
          style={{
            color: {
              "Due Now": "#d97706",
              Upcoming: "#2563eb",
              Missed: "#dc2626",
            }[label],
          }}
        >
          {label}
        </strong>
      )}

      <p>Dosage: {medicine.dosage}</p>
      <p>Date: {medicine.date?.slice(0, 10)}</p>
      <p>Time: {medicine.time}</p>
      <p>Notes: {medicine.notes}</p>
      <p>Status: {medicine.status}</p>

      <button
        onClick={markAsTaken}
        disabled={medicine.status === "Taken"}
      >
        Mark as Taken
      </button>

      <button onClick={() => onEdit(medicine)}>Edit</button>

      <button
        onClick={() =>
          sendRequest({ method: "DELETE" }, "Medicine deleted!")
        }
      >
        Delete
      </button>
    </div>
  );
}

export default MedicineCard;
