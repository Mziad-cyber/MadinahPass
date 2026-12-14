
const { ethers } = require("hardhat");

async function main() {
    const [admin, operator, verifier, visitor, newVisitor] =
        await ethers.getSigners();

    // Deploy contract
    const MadinahPass = await ethers.getContractFactory("MadinahPass");
    const contract = await MadinahPass.deploy();

    const deploymentReceipt =
        await contract.deploymentTransaction().wait();

    // Setup roles
    await (await contract.addOperator(operator.address)).wait();
    await (await contract.addVerifier(verifier.address)).wait();

    // Create attraction (admin only)
    const attractionTx = await contract.createAttraction("Madinah Museum");
    const attractionReceipt = await attractionTx.wait();

    // Create time slot (operator only)
    const now = (await ethers.provider.getBlock("latest")).timestamp;

    const slotTx = await contract.connect(operator).createSlot(
        1,
        now + 3600,
        now + 7200,
        100
    );
    const slotReceipt = await slotTx.wait();

    // Issue ticket (operator only)
    const issueTx = await contract.connect(operator).issueTicket(
        1,
        visitor.address
    );
    const issueReceipt = await issueTx.wait();

    // Transfer ticket (ticket owner only)
    const transferTx = await contract.connect(visitor).transferTicket(
        1,
        newVisitor.address
    );
    const transferReceipt = await transferTx.wait();

    // Validate ticket (verifier only)
    await ethers.provider.send("evm_setNextBlockTimestamp", [now + 3600]);
    await ethers.provider.send("evm_mine", []);

    const validateTx = await contract.connect(verifier).validateTicket(1);
    const validateReceipt = await validateTx.wait();

    // Measure adding another operator
    const addOperatorTx = await contract.addOperator(newVisitor.address);
    const addOperatorReceipt = await addOperatorTx.wait();

    // Display gas results
    const results = {
        "Contract Deployment": deploymentReceipt.gasUsed,
        "Add Operator": addOperatorReceipt.gasUsed,
        "Create Attraction": attractionReceipt.gasUsed,
        "Create Time Slot": slotReceipt.gasUsed,
        "Issue Ticket": issueReceipt.gasUsed,
        "Transfer Ticket": transferReceipt.gasUsed,
        "Validate Ticket": validateReceipt.gasUsed,
    };

    console.log("\n===== MADINAHPASS GAS BASELINE =====");

    for (const [operation, gas] of Object.entries(results)) {
        console.log(`${operation}: ${gas.toString()} gas`);
    }
}

main().catch((error) => {
    console.error(error);
    process.exitCode = 1;
});
