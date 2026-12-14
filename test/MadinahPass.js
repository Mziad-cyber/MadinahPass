
const { expect } = require("chai");
const { ethers } = require("hardhat");

describe("MadinahPass", function () {
    let contract;
    let admin, operator, verifier, visitor, visitor2, unauthorized;

    let attractionId;
    let slotId;
    let ticketId;

    async function createTestSlot(capacity = 10) {
        const latestBlock = await ethers.provider.getBlock("latest");
        const startTime = latestBlock.timestamp + 3600;
        const endTime = startTime + 3600;

        await contract.connect(operator).createSlot(attractionId,
            startTime,
            endTime,
            capacity
        );

        return { startTime, endTime };
    }

    async function createTestTicket() {
        await createTestSlot();

        await contract.issueTicket(slotId, visitor.address);
    }

    beforeEach(async function () {
        [admin, operator, verifier, visitor, visitor2, unauthorized] =
            await ethers.getSigners();

        const MadinahPass = await ethers.getContractFactory("MadinahPass");
        contract = await MadinahPass.deploy();

        await contract.waitForDeployment();

        await contract.addOperator(operator.address);
        await contract.addVerifier(verifier.address);

        await contract.createAttraction("Madinah Museum");

        attractionId = 1;
        slotId = 1;
        ticketId = 1;
    });

    // 1. Deployment

    it("Should assign deployer as admin", async function () {
        expect(await contract.admin()).to.equal(admin.address);
    });

    // 2. Role management

    it("Should add an operator", async function () {
        expect(await contract.operators(operator.address)).to.equal(true);
    });

    it("Should add a verifier", async function () {
        expect(await contract.verifiers(verifier.address)).to.equal(true);
    });

    it("Should prevent unauthorized role assignment", async function () {
        await expect(
            contract.connect(unauthorized).addOperator(visitor.address)
        ).to.be.revertedWith("Not admin");
    });

    it("Should remove an operator", async function () {
        await contract.removeOperator(operator.address);

        expect(await contract.operators(operator.address)).to.equal(false);
    });

    it("Should remove a verifier", async function () {
        await contract.removeVerifier(verifier.address);

        expect(await contract.verifiers(verifier.address)).to.equal(false);
    });

    // 3. Attraction management

    it("Should create an attraction", async function () {
        const attraction = await contract.getAttraction(attractionId);

        expect(attraction.name).to.equal("Madinah Museum");
        expect(attraction.active).to.equal(true);
    });

    it("Should reject an empty attraction name", async function () {
        await expect(
            contract.createAttraction("")
        ).to.be.revertedWith("Name required");
    });

    it("Should deactivate an attraction", async function () {
        await contract.deactivateAttraction(attractionId);

        const attraction = await contract.getAttraction(attractionId);

        expect(attraction.active).to.equal(false);
    });

    // 4. Slot management

    it("Should allow an operator to create a slot", async function () {
        await createTestSlot();

        const slot = await contract.getSlot(slotId);

        expect(slot.attractionId).to.equal(attractionId);
        expect(slot.capacity).to.equal(10);
        expect(slot.active).to.equal(true);
    });

    it("Should reject slot creation by unauthorized users", async function () {
        const latestBlock = await ethers.provider.getBlock("latest");

        await expect(
            contract.connect(unauthorized).createSlot(
                attractionId,
                latestBlock.timestamp + 3600,
                latestBlock.timestamp + 7200,
                10
            )
        ).to.be.revertedWith("Not operator");
    });

    it("Should reject zero slot capacity", async function () {
        const latestBlock = await ethers.provider.getBlock("latest");

        await expect(
            contract.connect(operator).createSlot(
                attractionId,
                latestBlock.timestamp + 3600,
                latestBlock.timestamp + 7200,
                0
            )
        ).to.be.revertedWith("Invalid capacity");
    });

    it("Should deactivate a slot", async function () {
        await createTestSlot();

        await contract.connect(operator).deactivateSlot(slotId);

        const slot = await contract.getSlot(slotId);

        expect(slot.active).to.equal(false);
    });

    // 5. Ticket issuance

    it("Should issue a ticket to a visitor", async function () {
        await createTestSlot();

        await contract.connect(operator).issueTicket(slotId, visitor.address);

        const ticket = await contract.getTicket(ticketId);

        expect(ticket.owner).to.equal(visitor.address);
        expect(ticket.status).to.equal(0);
    });

    it("Should reject ticket issuance when capacity is full", async function () {
        await createTestSlot(1);

        await contract.connect(operator).issueTicket(slotId, visitor.address);

        await expect(
            contract.connect(operator).issueTicket(slotId, visitor2.address)
        ).to.be.revertedWith("Slot full");
    });

    it("Should reject ticket issuance to the zero address", async function () {
        await createTestSlot();

        await expect(
            contract.connect(operator).issueTicket(
                slotId,
                ethers.ZeroAddress
            )
        ).to.be.revertedWith("Invalid visitor");
    });

    // 6. Ticket transfer

    it("Should allow the ticket owner to transfer a ticket", async function () {
        await createTestSlot();

        await contract.connect(operator).issueTicket(slotId, visitor.address);

        await contract.connect(visitor).transferTicket(
            ticketId,
            visitor2.address
        );

        const ticket = await contract.getTicket(ticketId);

        expect(ticket.owner).to.equal(visitor2.address);
    });

    it("Should reject transfers by non-owners", async function () {
        await createTestSlot();

        await contract.connect(operator).issueTicket(slotId, visitor.address);

        await expect(
            contract.connect(unauthorized).transferTicket(
                ticketId,
                visitor2.address
            )
        ).to.be.revertedWith("Not ticket owner");
    });

    // 7. Ticket validation

    it("Should reject ticket validation by unauthorized users", async function () {
        await createTestSlot();

        await contract.connect(operator).issueTicket(slotId, visitor.address);

        await expect(
            contract.connect(unauthorized).validateTicket(ticketId)
        ).to.be.revertedWith("Not verifier");
    });

    it("Should validate a ticket during its time slot", async function () {
        const { startTime } = await createTestSlot();

        await contract.connect(operator).issueTicket(slotId, visitor.address);

        await ethers.provider.send("evm_setNextBlockTimestamp", [startTime]);
        await ethers.provider.send("evm_mine", []);

        await contract.connect(verifier).validateTicket(ticketId);

        const ticket = await contract.getTicket(ticketId);

        expect(ticket.status).to.equal(1);
    });

    it("Should prevent a ticket from being used twice", async function () {
        const { startTime } = await createTestSlot();

        await contract.connect(operator).issueTicket(slotId, visitor.address);

        await ethers.provider.send("evm_setNextBlockTimestamp", [startTime]);
        await ethers.provider.send("evm_mine", []);

        await contract.connect(verifier).validateTicket(ticketId);

        await expect(
            contract.connect(verifier).validateTicket(ticketId)
        ).to.be.revertedWith("Ticket not active");
    });

    // 8. Ticket cancellation

    it("Should allow an operator to cancel a ticket", async function () {
        await createTestSlot();

        await contract.connect(operator).issueTicket(slotId, visitor.address);

        await contract.connect(operator).cancelTicket(ticketId);

        const ticket = await contract.getTicket(ticketId);
        const slot = await contract.getSlot(slotId);

        expect(ticket.status).to.equal(2);
        expect(slot.ticketsIssued).to.equal(0);
    });

    // 9. Ticket expiration

    it("Should expire a ticket after its slot ends", async function () {
        const { endTime } = await createTestSlot();

        await contract.connect(operator).issueTicket(slotId, visitor.address);

        await ethers.provider.send("evm_setNextBlockTimestamp", [endTime + 1]);
        await ethers.provider.send("evm_mine", []);

        await contract.connect(operator).expireTicket(ticketId);

        const ticket = await contract.getTicket(ticketId);

        expect(ticket.status).to.equal(3);
    });
});
