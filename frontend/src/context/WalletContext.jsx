import { createContext, useContext, useState, useEffect } from "react";
import { BrowserProvider } from "ethers";
import { SEPOLIA_CHAIN_ID } from "../contracts/contractConfig";

const WalletContext = createContext(null);

export function WalletProvider({ children }) {
    const [account, setAccount] = useState(null);
    const [provider, setProvider] = useState(null);
    const [signer, setSigner] = useState(null);
    const [loading, setLoading] = useState(false);

    async function connectWallet() {
        if (!window.ethereum) {
            alert("Please install MetaMask.");
            return;
        }

        try {
            setLoading(true);

            await window.ethereum.request({
                method: "wallet_switchEthereumChain",
                params: [{ chainId: SEPOLIA_CHAIN_ID }],
            });

            const browserProvider = new BrowserProvider(window.ethereum);
            const accounts = await browserProvider.send("eth_requestAccounts", []);
            const walletSigner = await browserProvider.getSigner();

            setAccount(accounts[0]);
            setProvider(browserProvider);
            setSigner(walletSigner);
        } catch (error) {
            console.error("Wallet connection failed:", error);
            alert(error.shortMessage || error.message || "Connection failed.");
        } finally {
            setLoading(false);
        }
    }

    function disconnectWallet() {
        setAccount(null);
        setProvider(null);
        setSigner(null);
    }

    useEffect(() => {
        if (!window.ethereum) return;

        const handleAccountsChanged = () => disconnectWallet();
        const handleChainChanged = () => disconnectWallet();

        window.ethereum.on("accountsChanged", handleAccountsChanged);
        window.ethereum.on("chainChanged", handleChainChanged);

        return () => {
            window.ethereum.removeListener("accountsChanged", handleAccountsChanged);
            window.ethereum.removeListener("chainChanged", handleChainChanged);
        };
    }, []);

    return (
        <WalletContext.Provider
            value={{ account, provider, signer, loading, connectWallet, disconnectWallet }}
        >
            {children}
        </WalletContext.Provider>
    );
}

export function useWallet() {
    return useContext(WalletContext);
}
