import { useEffect, useState } from "react";
import { JsonRpcProvider } from "ethers";
import { CalendarDays, Clock, RefreshCw, Users } from "lucide-react";
import { getContract } from "../utils/contract";

const RPC_URL = "https://ethereum-sepolia-rpc.publicnode.com";

function formatDate(timestamp) {
  return new Date(Number(timestamp) * 1000).toLocaleString();
}

export default function TimeSlots() {
  const [slots, setSlots] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");

  async function loadSlots() {
    try {
      setLoading(true);
      setError("");

      const provider = new JsonRpcProvider(RPC_URL);
      const contract = getContract(provider);

      const nextId = Number(await contract.nextSlotId());
      const results = [];

      for (let id = 1; id < nextId; id++) {
        const item = await contract.getSlot(id);
        const attraction = await contract.getAttraction(item.attractionId);

        results.push({
          id: Number(item.id),
          attractionName: attraction.name,
          startTime: item.startTime,
          endTime: item.endTime,
          capacity: Number(item.capacity),
          ticketsIssued: Number(item.ticketsIssued),
          active: item.active
        });
      }

      setSlots(results);
    } catch (err) {
      console.error("Failed to load time slots:", err);
      setError(err.shortMessage || err.message || "Could not load time slots.");
    } finally {
      setLoading(false);
    }
  }

  useEffect(() => {
    loadSlots();
  }, []);

  return (
    <section className="attractions-section">
      <div className="section-heading">
        <div>
          <h2>Available time slots</h2>
          <p>Booking schedules retrieved directly from the Sepolia blockchain.</p>
        </div>

        <button className="refresh-button" onClick={loadSlots}>
          <RefreshCw size={15} /> Refresh
        </button>
      </div>

      {loading && <p className="data-message">Loading time slots from blockchain...</p>}

      {error && <p className="error-message">{error}</p>}

      {!loading && !error && slots.length === 0 && (
        <p className="data-message">No time slots have been registered yet.</p>
      )}

      {!loading && !error && slots.length > 0 && (
        <div className="attraction-grid">
          {slots.map((slot) => (
            <article className="attraction-card" key={slot.id}>
              <div className="attraction-icon">
                <CalendarDays size={22} />
              </div>

              <div className="attraction-details">
                <span className="attraction-id">TIME SLOT #{slot.id}</span>
                <h3>{slot.attractionName}</h3>

                <p><Clock size={14} /> Start: {formatDate(slot.startTime)}</p>
                <p><Clock size={14} /> End: {formatDate(slot.endTime)}</p>
                <p>
                  <Users size={14} /> {slot.capacity - slot.ticketsIssued} of {slot.capacity} tickets remaining
                </p>

                <span className={slot.active ? "active-status" : "inactive-status"}>
                  {slot.active ? "Active" : "Inactive"}
                </span>
              </div>
            </article>
          ))}
        </div>
      )}
    </section>
  );
}
