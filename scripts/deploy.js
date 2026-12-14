const { ethers } = require("hardhat");

async function main() {
    const MadinahPass = await ethers.getContractFactory("MadinahPass");

    console.log("Deploying MadinahPass...");

    const contract = await MadinahPass.deploy();

    await contract.waitForDeployment();

    const address = await contract.getAddress();

    console.log("MadinahPass deployed successfully!");
    console.log("Contract address:", address);
}

main().catch((error) => {
    console.error(error);
    process.exitCode = 1;
});
