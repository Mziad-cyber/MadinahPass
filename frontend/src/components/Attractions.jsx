import { useEffect, useState } from "react";
import { JsonRpcProvider } from "ethers";
import { MapPin, RefreshCw } from "lucide-react";
import { getContract } from "../utils/contract";

const RPC_URL = "https://ethereum-sepolia-rpc.publicnode.com";

export default function Attractions() {
  const [attractions, setAttractions] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");

  async function loadAttractions() {
    try {
      setLoading(true);
      setError("");

      const provider = new JsonRpcProvider(RPC_URL);
      const contract = getContract(provider);

      const nextId = Number(await contract.nextAttractionId());
      const results = [];

      for (let id = 1; id < nextId; id++) {
        const item = await contract.getAttraction(id);

        results.push({
          id: Number(item.id),
          name: item.name,
          active: item.active
        });
      }

      setAttractions(results);
    } catch (err) {
      console.error("Failed to load attractions:", err);
      setError(err.shortMessage || err.message || "Could not load attractions.");
    } finally {
      setLoading(false);
    }
  }

  useEffect(() => {
    loadAttractions();
  }, []);

  return (
    <section className="attractions-section">
      <div className="section-heading">
        <div>
          <h2>Registered attractions</h2>
          <p>Attractions retrieved directly from the Sepolia blockchain.</p>
        </div>

        <button className="refresh-button" onClick={loadAttractions}>
          <RefreshCw size={15} /> Refresh
        </button>
      </div>

      {loading && <p className="data-message">Loading attractions from blockchain...</p>}

      {error && <p className="error-message">{error}</p>}

      {!loading && !error && attractions.length === 0 && (
        <p className="data-message">No attractions have been registered yet.</p>
      )}

      {!loading && !error && attractions.length > 0 && (
        <div className="attraction-grid">
          {attractions.map((attraction) => (
            <article className="attraction-card" key={attraction.id}>
              <div className="attraction-icon">
                <MapPin size={22} />
              </div>

              <div className="attraction-details">
                <span className="attraction-id">ATTRACTION #{attraction.id}</span>
                <h3>{attraction.name}</h3>
                <span className={attraction.active ? "active-status" : "inactive-status"}>
                  {attraction.active ? "Active" : "Inactive"}
                </span>
              </div>
            </article>
          ))}
        </div>
      )}
    </section>
  );
}
