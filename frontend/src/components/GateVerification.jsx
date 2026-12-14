
import { useEffect, useRef, useState } from "react";
import { Html5QrcodeScanner } from "html5-qrcode";
import { ShieldCheck, ScanLine } from "lucide-react";
import { getContract } from "../utils/contract";
import { useWallet } from "../context/WalletContext";

export default function GateVerification() {
  const { signer } = useWallet();
  const scannerRef = useRef(null);

  const [ticketId, setTicketId] = useState("");
  const [loading, setLoading] = useState(false);
  const [message, setMessage] = useState("");
  const [error, setError] = useState("");

  useEffect(() => {
    const scanner = new Html5QrcodeScanner(
      "ticket-qr-reader",
      { fps: 10, qrbox: { width: 220, height: 220 } },
      false
    );

    scannerRef.current = scanner;

    scanner.render(
      (decodedText) => {
        setTicketId(decodedText.trim());
        setMessage("QR code scanned. You can now validate the ticket.");
        setError("");
      },
      () => {}
    );

    return () => {
      scanner.clear().catch(() => {});
      scannerRef.current = null;
    };
  }, []);

  async function handleValidate(e) {
    e.preventDefault();
    setMessage("");
    setError("");

    if (!signer) {
      setError("Connect an authorized verifier wallet first.");
      return;
    }

    if (!/^\d+$/.test(ticketId.trim()) || Number(ticketId) <= 0) {
      setError("Enter a valid ticket ID.");
      return;
    }

    try {
      setLoading(true);
      const contract = getContract(signer);

      const ticket = await contract.getTicket(Number(ticketId));

      if (Number(ticket.status) !== 0) {
        setError("This ticket is not active and cannot be validated.");
        return;
      }

      const tx = await contract.validateTicket(Number(ticketId));
      setMessage("Validation submitted. Waiting for confirmation...");

      await tx.wait();

      setMessage(`Ticket #${ticketId} successfully validated.`);
      setTicketId("");
    } catch (err) {
      console.error("Ticket validation failed:", err);
      setError(
        err.reason ||
        err.shortMessage ||
        err.message ||
        "Ticket validation failed."
      );
    } finally {
      setLoading(false);
    }
  }

  return (
    <div className="attractions-section">
      <div className="section-heading">
        <div>
          <h2>Gate Verification</h2>
          <p>Scan a visitor's QR code or enter their ticket ID.</p>
        </div>
        <ShieldCheck size={24} />
      </div>

      <div className="verification-scanner">
        <ScanLine size={22} />
        <h3>Scan Ticket QR Code</h3>
        <div id="ticket-qr-reader" />
      </div>

      <form onSubmit={handleValidate}>
        <label>Ticket ID</label>
        <input
          type="number"
          min="1"
          value={ticketId}
          onChange={(e) => setTicketId(e.target.value)}
          placeholder="Enter ticket ID"
          required
        />

        <button type="submit" disabled={loading}>
          {loading ? "Validating..." : "Validate Ticket"}
        </button>
      </form>

      {message && <p className="data-message">{message}</p>}
      {error && <p className="error-message">{error}</p>}
    </div>
  );
}
