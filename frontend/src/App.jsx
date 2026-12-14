
import { useState } from "react";
import TimeSlots from "./components/TimeSlots";
import MyTickets from "./components/MyTickets";
import Attractions from "./components/Attractions";
import CreateAttraction from "./components/CreateAttraction";
import OperatorTools from "./components/OperatorTools";
import GateVerification from "./components/GateVerification";

import {
  Ticket,
  LayoutDashboard,
  ShieldCheck,
  Landmark,
  Wallet,
  Menu,
  X,
  ArrowUpRight,
  MapPin,
  CalendarDays,
  Clock,
  ChevronRight,
  Shield,
  Globe
} from "lucide-react";

import { useWallet } from "./context/WalletContext";
import "./App.css";

const navigation = [
  { id: "visitor", label: "Visitor Portal", icon: Ticket },
  { id: "operator", label: "Operator Dashboard", icon: LayoutDashboard },
  { id: "verifier", label: "Gate Verification", icon: ShieldCheck },
];

function App() {
  const [activePage, setActivePage] = useState("visitor");
  const [menuOpen, setMenuOpen] = useState(false);
  const [showAttractions, setShowAttractions] = useState(false);
  const [showTimeSlots, setShowTimeSlots] = useState(false);
  const [showTickets, setShowTickets] = useState(false);

  const { account, connectWallet, loading } = useWallet();

  const shortAddress = account
    ? `${account.slice(0, 6)}...${account.slice(-4)}`
    : null;

  return (
    <div className="app-shell">
      <header className="topbar">
        <a
          className="brand"
          href="#"
          onClick={() => {
            setActivePage("visitor");
            setShowAttractions(false);
            setShowTimeSlots(false);
            setShowTickets(false);
            setMenuOpen(false);
          }}
        >
          <div className="brand-icon">
            <Landmark size={23} />
          </div>
          <div>
            <div className="brand-name">MadinahPass</div>
            <div className="brand-subtitle">
              SMART TOURISM TICKETING
            </div>
          </div>
        </a>

        <button
          className="mobile-menu"
          onClick={() => setMenuOpen(!menuOpen)}
          aria-label="Toggle navigation"
        >
          {menuOpen ? <X /> : <Menu />}
        </button>

        <div className={`header-actions ${menuOpen ? "mobile-open" : ""}`}>
          <div className="network-indicator">
            <span className="status-dot" />
            Sepolia Testnet
          </div>

          <button
            className="wallet-button"
            onClick={connectWallet}
            disabled={loading}
          >
            <Wallet size={17} />
            {loading
              ? "Connecting..."
              : shortAddress || "Connect Wallet"}
          </button>
        </div>
      </header>

      <div className="app-layout">
        <aside className={`sidebar ${menuOpen ? "sidebar-open" : ""}`}>
          <div className="sidebar-label">WORKSPACE</div>

          <nav>
            {navigation.map((item) => {
              const Icon = item.icon;

              return (
                <button
                  key={item.id}
                  className={`nav-item ${
                    activePage === item.id ? "active" : ""
                  }`}
                  onClick={() => {
                    setActivePage(item.id);
                    setShowAttractions(false);
                    setShowTimeSlots(false);
                    setShowTickets(false);
                    setMenuOpen(false);
                  }}
                >
                  <Icon size={19} />
                  <span>{item.label}</span>
                  {activePage === item.id && (
                    <ChevronRight size={16} />
                  )}
                </button>
              );
            })}
          </nav>

          <div className="sidebar-bottom">
            <div className="security-card">
              <div className="security-icon">
                <Shield size={18} />
              </div>

              <strong>Blockchain Secured</strong>

              <p>
                Ticket records are managed transparently on the
                Ethereum network.
              </p>

              <a
                href="https://sepolia.etherscan.io/address/0xC6847Af09c0A5880F7441c698AD55b7476676579#code"
                target="_blank"
                rel="noreferrer"
              >
                View smart contract <ArrowUpRight size={14} />
              </a>
            </div>

            <div className="sidebar-footer">
              <Globe size={15} />
              Madinah, Saudi Arabia
            </div>
          </div>
        </aside>

        <main className="main-content">
          <div className="breadcrumb">
            <span>Workspace</span>
            <span>/</span>
            <strong>
              {navigation.find(
                (item) => item.id === activePage
              )?.label}
            </strong>
          </div>

          <section className="welcome-section">
            <div>
              <div className="eyebrow">
                <span />
                MADINAH TOURISM PLATFORM
              </div>

              <h1>
                {activePage === "visitor" && (
                  <>
                    Discover Madinah.
                    <br />
                    <span>Experience more.</span>
                  </>
                )}

                {activePage === "operator" && (
                  <>
                    Manage your
                    <br />
                    <span>tourism operations.</span>
                  </>
                )}

                {activePage === "verifier" && (
                  <>
                    Verify tickets.
                    <br />
                    <span>Welcome visitors.</span>
                  </>
                )}
              </h1>

              <p>
                {activePage === "visitor" &&
                  "Explore attractions and manage your tourism tickets in one place."}

                {activePage === "operator" &&
                  "Manage attractions, time slots, and ticket issuance."}

                {activePage === "verifier" &&
                  "Validate visitor tickets securely using blockchain records."}
              </p>
            </div>

            <div className="welcome-art">
              <div className="art-circle circle-one" />
              <div className="art-circle circle-two" />
              <Landmark
                className="art-landmark"
                size={104}
                strokeWidth={1}
              />
              <span className="art-caption">MADINAH</span>
            </div>
          </section>

          {/* VISITOR PORTAL */}
          {activePage === "visitor" && (
            <>
              <div className="section-heading">
                <div>
                  <h2>Explore the platform</h2>
                  <p>Everything you need for your visit.</p>
                </div>
              </div>

              <div className="feature-grid">
                <div className="feature-card">
                  <div className="feature-icon green">
                    <MapPin />
                  </div>

                  <h3>Explore Attractions</h3>
                  <p>
                    Discover registered tourism attractions in Madinah.
                  </p>

                  <button
                    onClick={() =>
                      setShowAttractions(!showAttractions)
                    }
                  >
                    {showAttractions
                      ? "Hide attractions"
                      : "Explore attractions"}
                    <ArrowUpRight size={16} />
                  </button>
                </div>

                <div className="feature-card">
                  <div className="feature-icon gold">
                    <Ticket />
                  </div>

                  <h3>My Tickets</h3>
                  <p>
                    View your tickets and check their current status.
                  </p>

                  <button
                    onClick={() => setShowTickets(!showTickets)}
                  >
                    {showTickets
                      ? "Hide my tickets"
                      : "View my tickets"}
                    <ArrowUpRight size={16} />
                  </button>
                </div>

                <div className="feature-card">
                  <div className="feature-icon blue">
                    <CalendarDays />
                  </div>

                  <h3>Plan Your Visit</h3>
                  <p>
                    Choose a time slot for your selected attraction.
                  </p>

                  <button
                    onClick={() =>
                      setShowTimeSlots(!showTimeSlots)
                    }
                  >
                    {showTimeSlots
                      ? "Hide time slots"
                      : "View time slots"}
                    <ArrowUpRight size={16} />
                  </button>
                </div>
              </div>

              {showAttractions && <Attractions />}
              {showTimeSlots && <TimeSlots />}
              {showTickets && <MyTickets account={account} />}
            </>
          )}

          {/* OPERATOR DASHBOARD */}
          {activePage === "operator" && (
            <>
              <div className="placeholder-panel">
                <div className="feature-icon green">
                  <LayoutDashboard />
                </div>

                <h2>Operator workspace</h2>

                <p>
                  Manage attractions, schedules, and visitor tickets.
                </p>

                <div className="operator-actions">
                  <h3>Operator permissions</h3>
                  <p>
                    Connected wallet: {shortAddress || "Not connected"}
                  </p>
                  <span className="coming-soon">
                    OPERATOR DASHBOARD
                  </span>
                </div>
              </div>

              <CreateAttraction />
              <OperatorTools />
            </>
          )}

          {/* GATE VERIFICATION */}
          {activePage === "verifier" && (
            <GateVerification />
          )}

          <section className="bottom-banner">
            <div className="banner-icon">
              <ShieldCheck size={22} />
            </div>

            <div>
              <strong>Transparent. Secure. On-chain.</strong>
              <p>
                MadinahPass uses smart contracts to manage ticket
                records and validation.
              </p>
            </div>

            <a
              href="https://sepolia.etherscan.io/address/0xC6847Af09c0A5880F7441c698AD55b7476676579"
              target="_blank"
              rel="noreferrer"
            >
              Blockchain explorer <ArrowUpRight size={15} />
            </a>
          </section>

          <footer className="page-footer">
            <span>© 2026 MadinahPass</span>
            <span>
              <Clock size={13} />
              Powered by Ethereum Sepolia
            </span>
          </footer>
        </main>
      </div>
    </div>
  );
}

export default App;
