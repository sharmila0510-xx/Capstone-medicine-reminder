
import MedicineCard from "./MedicineCard";

function MedicineList({ medicines, getMedicines }) {
  return (
    <div>
      <h2>Medicine List</h2>

      {medicines.map((medicine) => (
        <MedicineCard
          key={medicine._id}
          medicine={medicine}
          getMedicines={getMedicines}
        />
      ))}
    </div>
  );
}

export default MedicineList;
