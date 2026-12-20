
import { useState, useEffect } from "react";
import AddMedicine from "./components/AddMedicine";
import MedicineList from "./components/MedicineList";
import Register from "./components/Register";

function App() {
  const [medicines, setMedicines] = useState([]);
  const [isRegistered, setIsRegistered] = useState(false);

  const getMedicines = () => {
    fetch("http://localhost:5000/medicines")
      .then((res) => res.json())
      .then((data) => {
        setMedicines(data);
      })
      .catch((error) => console.log(error));
  };

  useEffect(() => {
    getMedicines();
  }, []);

  return (
    <div className="App">
      <h1>Medicine Reminder</h1>

      {!isRegistered ? (
        <Register onRegister={() => setIsRegistered(true)} />
      ) : (
        <>
          <AddMedicine />
          <MedicineList
            medicines={medicines}
            getMedicines={getMedicines}
          />
        </>
      )}
    </div>
  );
}

export default App;
