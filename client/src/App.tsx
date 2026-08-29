import { useState } from "react";
import "./App.css";
import { GrammarExplainer } from "./components/GrammarExplainer";
import { ExerciseGenerator } from "./components/ExerciseGenerator";

type Tab = "explain" | "exercises";

function App() {
  const [tab, setTab] = useState<Tab>("explain");

  return (
    <div className="app">
      <header className="app-header">
        <h1>Norsk C1 Prep</h1>
        <nav className="tabs">
          <button
            className={tab === "explain" ? "active" : ""}
            onClick={() => setTab("explain")}
          >
            Граматика
          </button>
          <button
            className={tab === "exercises" ? "active" : ""}
            onClick={() => setTab("exercises")}
          >
            Вправи
          </button>
        </nav>
      </header>
      <main>
        {tab === "explain" ? <GrammarExplainer /> : <ExerciseGenerator />}
      </main>
    </div>
  );
}

export default App;
