import { useEffect, useState } from "react";

interface ApiResponse {
  message: string;
}

function App() {
  const [data, setData] = useState<ApiResponse | null>(null);
  const [results, setResults] = useState<any[]>([]);
  const [ending, setEnding] = useState<string | null>(null);

  // 1. Check backend connection
  useEffect(() => {
    async function load() {
      const res = await fetch("http://127.0.0.1:8000/");
      const json = await res.json();
      setData(json);
    }
    load();
  }, []);

  // 2. Search movies
  async function handleSearch(query: string) {
    const res = await fetch(`http://127.0.0.1:8000/search?q=${query}`);
    const json = await res.json();
    setResults(json.results);
  }

  // 3. Get ending classification
  console.log("handleCheckEnding loaded");

  async function handleCheckEnding(title: string, year?: string) {
    console.log("→ sending request:", title, year);
  
    try {
      const res = await fetch("http://127.0.0.1:8000/check-ending", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ title, year }),
      });
      console.log("status:", res.status);
      const text = await res.text();
      console.log("raw response:", text);
      const json = JSON.parse(text);
      setEnding(json.ending);
    } catch (err) {
      console.error("fetch failed:", err);
    }
  }
  

  return (
    <div className="p-6">
      <h1 className="text-xl font-bold mb-4">
        {data ? data.message : "Connecting..."}
      </h1>

      {/* Search bar */}
      <div className="mb-4">
        <input
          type="text"
          placeholder="Search movie or series..."
          onKeyDown={(e) => {
            if (e.key === "Enter")
              handleSearch((e.target as HTMLInputElement).value);
          }}
          className="border p-2 rounded w-80"
        />
      </div>

      {/* Search results */}
      <div className="grid grid-cols-2 md:grid-cols-4 gap-4">
        {results.map((item) => (
          <div key={item.id} className="text-center border rounded p-2 hover:bg-gray-100">
            {item.poster_url && (
              <img
                src={item.poster_url}
                alt={item.title}
                onClick={() => handleCheckEnding(item.title, item.year)}
                className="w-full h-64 object-cover rounded cursor-pointer"
              />
            )}
            <p className="mt-2 font-semibold">
              {item.title} {item.year && `(${item.year})`}
            </p>
          </div>
        ))}
      </div>

      {/* Ending output */}
      {ending && (
        <div className="mt-6 text-lg">
          <strong>Ending:</strong> {ending}
        </div>
      )}
    </div>
  );
}

export default App;
