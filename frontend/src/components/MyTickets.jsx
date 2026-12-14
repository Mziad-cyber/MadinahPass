
import { useEffect, useState } from "react";
import { JsonRpcProvider } from "ethers";
import { Ticket, RefreshCw, QrCode } from "lucide-react";
import { QRCodeSVG } from "qrcode.react";
import { getContract } from "../utils/contract";

const RPC_URL = "https://ethereum-sepolia-rpc.publicnode.com";

const statusNames = ["Active", "Used", "Cancelled", "Expired"];

export default function MyTickets({ account }) {
  const [tickets, setTickets] = useState([]);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState("");

  async function loadTickets() {
    if (!account) {
      setTickets([]);
      return;
    }

    try {
      setLoading(true);
      setError("");

      const provider = new JsonRpcProvider(RPC_URL);
      const contract = getContract(provider);
      const nextId = Number(await contract.nextTicketId());
      const results = [];

      for (let id = 1; id < nextId; id++) {
        const item = await contract.getTicket(id);

        if (item.owner.toLowerCase() === account.toLowerCase()) {
          results.push({
            id: Number(item.id),
            slotId: Number(item.slotId),
            status: Number(item.status)
          });
        }
      }

      setTickets(results);
    } catch (err) {
      console.error("Failed to load tickets:", err);
      setError(
        err.shortMessage || err.message || "Could not load tickets."
      );
    } finally {
      setLoading(false);
    }
  }

  useEffect(() => {
    loadTickets();
  }, [account]);

  return (
    <section className="attractions-section">
      <div className="section-heading">
        <div>
          <h2>My Tickets</h2>
          <p>Your ticket records retrieved from the Sepolia blockchain.</p>
        </div>

        <button className="refresh-button" onClick={loadTickets}>
          <RefreshCw size={15} /> Refresh
        </button>
      </div>

      {!account && (
        <p className="data-message">
          Connect your MetaMask wallet to view your tickets.
        </p>
      )}

      {loading && (
        <p className="data-message">Loading your tickets...</p>
      )}

      {error && (
        <p className="error-message">{error}</p>
      )}

      {account && !loading && !error && tickets.length === 0 && (
        <p className="data-message">
          No tickets found for this wallet.
        </p>
      )}

      {!loading && !error && tickets.length > 0 && (
        <div className="attraction-grid">
          {tickets.map((ticket) => (
            <article className="attraction-card" key={ticket.id}>
              <div className="attraction-icon">
                <Ticket size={22} />
              </div>

              <div className="attraction-details">
                <span className="attraction-id">
                  TICKET #{ticket.id}
                </span>

                <h3>Time Slot #{ticket.slotId}</h3>

                <span
                  className={
                    ticket.status === 0
                      ? "active-status"
                      : "inactive-status"
                  }
                >
                  {statusNames[ticket.status] || "Unknown"}
                </span>
              </div>

              <div
                style={{
                  marginTop: "20px",
                  padding: "16px",
                  background: "#ffffff",
                  borderRadius: "12px",
                  display: "flex",
                  flexDirection: "column",
                  alignItems: "center",
                  gap: "10px"
                }}
              >
                <QrCode size={20} color="#166534" />

                <QRCodeSVG
                  value={String(ticket.id)}
                  size={150}
                  level="H"
                  includeMargin={true}
                />

                <strong style={{ color: "#166534" }}>
                  Ticket #{ticket.id}
                </strong>

                <small style={{ color: "#64748b" }}>
                  Present this QR code at the entrance.
                </small>
              </div>
            </article>
          ))}
        </div>
      )}
    </section>
  );
}
