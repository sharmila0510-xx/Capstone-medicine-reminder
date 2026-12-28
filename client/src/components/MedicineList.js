
import { useState, useEffect } from "react";
import MedicineCard from "./MedicineCard";

const dueTime = (m) => new Date(`${m.date.slice(0, 10)}T${m.time}`);

const getLabel = (m, now) => {
  if (m.status === "Taken") return "";

  const minutesLate = (now - dueTime(m)) / 60000;

  if (minutesLate < 0) return "Upcoming";
  return minutesLate <= 60 ? "Due Now" : "Missed";
};

function MedicineList({ medicines, getMedicines, onEdit }) {
  const [now, setNow] = useState(new Date());

  useEffect(() => {
    const timer = setInterval(() => setNow(new Date()), 60000);
    return () => clearInterval(timer);
  }, []);

  const sorted = [...medicines].sort(
    (a, b) => dueTime(a) - dueTime(b)
  );

  return (
    <div>
      <h2>All Medicines</h2>

      {sorted.length > 0 ? (
        sorted.map((m) => (
          <MedicineCard
            key={m._id}
            medicine={m}
            label={getLabel(m, now)}
            getMedicines={getMedicines}
            onEdit={onEdit}
          />
        ))
      ) : (
        <p>No medicines found.</p>
      )}
    </div>
  );
}

export default MedicineList;
