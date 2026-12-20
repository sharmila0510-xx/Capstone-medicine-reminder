
import axios from "axios";

function MedicineCard({ medicine, getMedicines }) {

  const deleteMedicine = () => {
    axios.delete(`http://localhost:5000/medicines/${medicine._id}`)
      .then(() => {
        alert("Medicine deleted successfully!");
        getMedicines();
      })
      .catch((error) => {
        console.log(error);
        alert("Error deleting medicine");
      });
  };

  const markAsTaken = () => {
    axios.put(`http://localhost:5000/medicines/${medicine._id}`, {
      status: "Taken"
    })
      .then(() => {
        alert("Medicine marked as Taken!");
        getMedicines();
      })
      .catch((error) => {
        console.log(error);
        alert("Error updating medicine");
      });
  };

  return (
    <div>
      <h3>{medicine.medicineName}</h3>
      <p>Dosage: {medicine.dosage}</p>
      <p>Date: {medicine.date}</p>
      <p>Time: {medicine.time}</p>
      <p>Status: {medicine.status}</p>

      <button onClick={markAsTaken}>Mark as Taken</button>
      <button>Edit</button>
      <button onClick={deleteMedicine}>Delete</button>
    </div>
  );
}

export default MedicineCard;
