
import { useState, useEffect, useCallback } from "react";
import AddMedicine from "./components/AddMedicine";
import MedicineList from "./components/MedicineList";
import Register from "./components/Register";
import Login from "./components/login";

const API_URL =
  process.env.REACT_APP_API_URL || "http://localhost:5000";

function App() {
  const [medicines, setMedicines] = useState([]);
  const [token, setToken] = useState(localStorage.getItem("token"));
  const [showRegister, setShowRegister] = useState(false);
  const [editing, setEditing] = useState(null);

  const logout = useCallback(() => {
    localStorage.removeItem("token");
    setToken(null);
    setMedicines([]);
    setEditing(null);
  }, []);

  const login = (newToken) => {
    localStorage.setItem("token", newToken);
    setToken(newToken);
  };

  const getMedicines = useCallback(async () => {
    try {
      const res = await fetch(`${API_URL}/medicines`, {
        headers: {
          Authorization: `Bearer ${localStorage.getItem("token")}`,
        },
      });

      if (res.status === 401) {
        logout();
        return;
      }

      if (!res.ok) {
        throw new Error("Failed to fetch medicines");
      }

      setMedicines(await res.json());
    } catch (error) {
      console.log(error);
    }
  }, [logout]);

  useEffect(() => {
    if (token) {
      getMedicines();
    }
  }, [token, getMedicines]);

  const handleSaved = () => {
    setEditing(null);
    getMedicines();
  };

  return (
    <div className="App">
      <h1>Medicine Reminder</h1>

      {!token ? (
        <>
          {showRegister ? (
            <Register onRegister={() => setShowRegister(false)} />
          ) : (
            <Login onLogin={login} />
          )}

          <p>
            <button onClick={() => setShowRegister(!showRegister)}>
              {showRegister ? "Back to Login" : "New user? Register"}
            </button>
          </p>
        </>
      ) : (
        <>
          <p>
            <button onClick={logout}>Logout</button>
          </p>

          <AddMedicine
            key={editing ? editing._id : "new"}
            editing={editing}
            onSaved={handleSaved}
            onCancel={() => setEditing(null)}
          />

          <MedicineList
            medicines={medicines}
            getMedicines={getMedicines}
            onEdit={setEditing}
          />
        </>
      )}
    </div>
  );
}

export default App;
