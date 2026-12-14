import { Contract } from "ethers";
import { CONTRACT_ADDRESS, CONTRACT_ABI } from "../contracts/contractConfig";

export function getContract(signerOrProvider) {
    if (!signerOrProvider) {
        throw new Error("Wallet or provider is not connected.");
    }

    return new Contract(
        CONTRACT_ADDRESS,
        CONTRACT_ABI,
        signerOrProvider
    );
}
