
import { useEffect, useState } from "react";
import { isAddress, JsonRpcProvider } from "ethers";
import { CalendarPlus, Ticket, RefreshCw } from "lucide-react";
import { getContract } from "../utils/contract";
import { useWallet } from "../context/WalletContext";

const RPC_URL = "https://ethereum-sepolia-rpc.publicnode.com";

export default function OperatorTools() {
  const { signer } = useWallet();

  const [attractions, setAttractions] = useState([]);
  const [slots, setSlots] = useState([]);

  const [attractionId, setAttractionId] = useState("");
  const [startTime, setStartTime] = useState("");
  const [endTime, setEndTime] = useState("");
  const [capacity, setCapacity] = useState("50");

  const [slotId, setSlotId] = useState("");
  const [visitor, setVisitor] = useState("");

  const [loading, setLoading] = useState(false);
  const [message, setMessage] = useState("");
  const [error, setError] = useState("");

  async function loadData() {
    try {
      setError("");
      const contract = getContract(new JsonRpcProvider(RPC_URL));

      const attractionCount = Number(await contract.nextAttractionId());
      const attractionResults = [];

      for (let id = 1; id < attractionCount; id++) {
        const item = await contract.getAttraction(id);
        if (item.active) {
          attractionResults.push({
            id: Number(item.id),
            name: item.name
          });
        }
      }

      const slotCount = Number(await contract.nextSlotId());
      const slotResults = [];

      for (let id = 1; id < slotCount; id++) {
        const item = await contract.getSlot(id);
        if (item.active) {
          slotResults.push({
            id: Number(item.id),
            attractionId: Number(item.attractionId),
            startTime: Number(item.startTime),
            endTime: Number(item.endTime),
            capacity: Number(item.capacity),
            ticketsIssued: Number(item.ticketsIssued)
          });
        }
      }

      setAttractions(attractionResults);
      setSlots(slotResults);
    } catch (err) {
      setError(err.shortMessage || err.message || "Could not load blockchain data.");
    }
  }

  useEffect(() => {
    loadData();
  }, []);

  async function handleCreateSlot(e) {
    e.preventDefault();

    if (!signer) {
      setError("Connect your operator wallet first.");
      return;
    }

    const start = Math.floor(new Date(startTime).getTime() / 1000);
    const end = Math.floor(new Date(endTime).getTime() / 1000);

    if (!startTime || !endTime || start <= Math.floor(Date.now() / 1000)) {
      setError("Choose a future start date and time.");
      return;
    }

    if (end <= start || Number(capacity) <= 0 || !attractionId) {
      setError("Check the attraction, dates, and capacity.");
      return;
    }

    try {
      setLoading(true);
      setMessage("");
      setError("");

      const contract = getContract(signer);
      const tx = await contract.createSlot(
        Number(attractionId),
        start,
        end,
        Number(capacity)
      );

      setMessage("Transaction submitted. Waiting for confirmation...");
      await tx.wait();

      setMessage("Time slot created successfully!");
      setStartTime("");
      setEndTime("");
      setCapacity("50");
      await loadData();
    } catch (err) {
      setError(err.shortMessage || err.reason || err.message || "Transaction failed.");
    } finally {
      setLoading(false);
    }
  }

  async function handleIssueTicket(e) {
    e.preventDefault();

    if (!signer) {
      setError("Connect your operator wallet first.");
      return;
    }

    if (!slotId || !isAddress(visitor)) {
      setError("Select a time slot and enter a valid visitor wallet address.");
      return;
    }

    try {
      setLoading(true);
      setMessage("");
      setError("");

      const contract = getContract(signer);
      const tx = await contract.issueTicket(Number(slotId), visitor);

      setMessage("Transaction submitted. Waiting for confirmation...");
      await tx.wait();

      setMessage("Ticket issued successfully!");
      setVisitor("");
      await loadData();
    } catch (err) {
      setError(err.shortMessage || err.reason || err.message || "Transaction failed.");
    } finally {
      setLoading(false);
    }
  }

  return (
    <div className="operator-tools">
      <section className="attractions-section">
        <div className="section-heading">
          <div>
            <h2>Create Time Slot</h2>
            <p>Schedule a visit for a registered attraction.</p>
          </div>
          <CalendarPlus size={24} />
        </div>

        <form onSubmit={handleCreateSlot}>
          <label>Attraction</label>
          <select
            value={attractionId}
            onChange={(e) => setAttractionId(e.target.value)}
            required
          >
            <option value="">Select an attraction</option>
            {attractions.map((item) => (
              <option key={item.id} value={item.id}>
                #{item.id} — {item.name}
              </option>
            ))}
          </select>

          <label>Start date and time</label>
          <input
            type="datetime-local"
            value={startTime}
            onChange={(e) => setStartTime(e.target.value)}
            required
          />

          <label>End date and time</label>
          <input
            type="datetime-local"
            value={endTime}
            onChange={(e) => setEndTime(e.target.value)}
            required
          />

          <label>Ticket capacity</label>
          <input
            type="number"
            min="1"
            value={capacity}
            onChange={(e) => setCapacity(e.target.value)}
            required
          />

          <button type="submit" disabled={loading || attractions.length === 0}>
            {loading ? "Processing..." : "Create Time Slot"}
          </button>
        </form>
      </section>

      <section className="attractions-section">
        <div className="section-heading">
          <div>
            <h2>Issue Visitor Ticket</h2>
            <p>Issue a ticket to a visitor's wallet address.</p>
          </div>
          <Ticket size={24} />
        </div>

        <form onSubmit={handleIssueTicket}>
          <label>Available time slot</label>
          <select
            value={slotId}
            onChange={(e) => setSlotId(e.target.value)}
            required
          >
            <option value="">Select a time slot</option>
            {slots
              .filter((slot) =>
                slot.ticketsIssued < slot.capacity &&
                slot.startTime > Math.floor(Date.now() / 1000)
              )
              .map((slot) => (
                <option key={slot.id} value={slot.id}>
                  Slot #{slot.id} — Attraction #{slot.attractionId}
                  {" "}({slot.capacity - slot.ticketsIssued} remaining)
                </option>
              ))}
          </select>

          <label>Visitor wallet address</label>
          <input
            type="text"
            value={visitor}
            onChange={(e) => setVisitor(e.target.value)}
            placeholder="0x..."
            required
          />

          <button type="submit" disabled={loading || slots.length === 0}>
            {loading ? "Processing..." : "Issue Ticket"}
          </button>
        </form>
      </section>

      <button className="refresh-button" onClick={loadData}>
        <RefreshCw size={15} /> Refresh blockchain data
      </button>

      {message && <p className="data-message">{message}</p>}
      {error && <p className="error-message">{error}</p>}
    </div>
  );
}
