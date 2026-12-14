
import { useState } from "react";
import { PlusCircle } from "lucide-react";
import { getContract } from "../utils/contract";
import { useWallet } from "../context/WalletContext";

export default function CreateAttraction() {
  const { signer, account } = useWallet();

  const [name, setName] = useState("");
  const [loading, setLoading] = useState(false);
  const [message, setMessage] = useState("");
  const [error, setError] = useState("");

  async function handleCreate(e) {
    e.preventDefault();

    if (!signer || !account) {
      setError("Connect your MetaMask wallet first.");
      return;
    }

    try {
      setLoading(true);
      setMessage("");
      setError("");

      const contract = getContract(signer);
      const tx = await contract.createAttraction(name.trim());

      setMessage("Transaction submitted. Waiting for confirmation...");

      await tx.wait();

      setMessage("Attraction created successfully!");
      setName("");
    } catch (err) {
      console.error("Attraction creation failed:", err);
      setError(err.shortMessage || err.reason || err.message || "Transaction failed.");
    } finally {
      setLoading(false);
    }
  }

  return (
    <section className="attractions-section">
      <div className="section-heading">
        <div>
          <h2>Create Attraction</h2>
          <p>Register a new tourism attraction on the blockchain.</p>
        </div>
        <PlusCircle size={24} />
      </div>

      <form onSubmit={handleCreate}>
        <label htmlFor="attraction-name">Attraction name</label>

        <input
          id="attraction-name"
          type="text"
          value={name}
          onChange={(e) => setName(e.target.value)}
          placeholder="Enter attraction name"
          required
        />

        <button type="submit" disabled={loading || !name.trim()}>
          {loading ? "Processing..." : "Create Attraction"}
        </button>
      </form>

      {message && <p className="data-message">{message}</p>}
      {error && <p className="error-message">{error}</p>}
    </section>
  );
}
