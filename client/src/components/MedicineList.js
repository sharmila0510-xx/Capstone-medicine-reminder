import { useState, useEffect } from "react";
import MedicineCard from "./MedicineCard";

const dueTime = (m) => new Date(`${m.date.slice(0, 10)}T${m.time}`);

// Due Now lasts for 60 minutes, then the medicine counts as Missed
const getLabel = (m, now) => {
  if (m.status === "Taken") return "";
  const minutesLate = (now - dueTime(m)) / 60000;
  if (minutesLate < 0) return "Upcoming";
  return minutesLate <= 60 ? "Due Now" : "Missed";
};

function MedicineList({ medicines, getMedicines, onEdit }) {
  const [now, setNow] = useState(new Date());

  // Refresh the labels every minute
  useEffect(() => {
    const timer = setInterval(() => setNow(new Date()), 60000);
    return () => clearInterval(timer);
  }, []);

  const today = now.toLocaleDateString("en-CA"); // YYYY-MM-DD
  const sorted = [...medicines].sort((a, b) => dueTime(a) - dueTime(b));
  const todays = sorted.filter((m) => m.date.slice(0, 10) === today);
  const others = sorted.filter((m) => m.date.slice(0, 10) !== today);

  const showCards = (list) =>
    list.map((m) => (
      <MedicineCard
        key={m._id}
        medicine={m}
        label={getLabel(m, now)}
        getMedicines={getMedicines}
        onEdit={onEdit}
      />
    ));

  return (
    <>
      <div>
        <h2>Today's Medicines</h2>
        {todays.length ? showCards(todays) : <p>No medicines for today.</p>}
      </div>
      {others.length > 0 && (
        <div>
          <h2>Other Days</h2>
          {showCards(others)}
        </div>
      )}
    </>
  );
}

export default MedicineList;