
// SPDX-License-Identifier: MIT
pragma solidity ^0.8.28;

contract MadinahPass {

address public immutable admin;
    enum TicketStatus {
        Active,
        Used,
        Cancelled,
        Expired
    }

    struct Attraction {
        uint256 id;
        string name;
        bool active;
    }

    struct TimeSlot {
        uint256 id;
        uint256 attractionId;
        uint256 startTime;
        uint256 endTime;
        uint256 capacity;
        uint256 ticketsIssued;
        bool active;
    }

    struct Ticket {
        uint256 id;
        uint256 slotId;
        address owner;
        TicketStatus status;
    }

    mapping(address => bool) public operators;
    mapping(address => bool) public verifiers;

    mapping(uint256 => Attraction) public attractions;
    mapping(uint256 => TimeSlot) public timeSlots;
    mapping(uint256 => Ticket) public tickets;

    uint256 public nextAttractionId = 1;
    uint256 public nextSlotId = 1;
    uint256 public nextTicketId = 1;

    event OperatorAdded(address indexed account);
    event OperatorRemoved(address indexed account);
    event VerifierAdded(address indexed account);
    event VerifierRemoved(address indexed account);

    event AttractionCreated(uint256 indexed attractionId, string name);
    event AttractionDeactivated(uint256 indexed attractionId);

    event SlotCreated(uint256 indexed slotId, uint256 indexed attractionId);
    event SlotDeactivated(uint256 indexed slotId);

    event TicketIssued(uint256 indexed ticketId, address indexed owner);
    event TicketValidated(uint256 indexed ticketId);
    event TicketCancelled(uint256 indexed ticketId);
    event TicketTransferred(uint256 indexed ticketId, address indexed newHolder);
    event TicketExpired(uint256 indexed ticketId);

    constructor() {
        admin = msg.sender;
    }

    modifier onlyAdmin() {
        require(msg.sender == admin, "Not admin");
        _;
    }

    modifier onlyOperator() {
        require(operators[msg.sender], "Not operator");
        _;
    }

    modifier onlyVerifier() {
        require(verifiers[msg.sender], "Not verifier");
        _;
    }

    // ROLE MANAGEMENT

    function addOperator(address account) external onlyAdmin {
        require(account != address(0), "Invalid address");
        require(!operators[account], "Already operator");

        operators[account] = true;
        emit OperatorAdded(account);
    }

    function addVerifier(address account) external onlyAdmin {
        require(account != address(0), "Invalid address");
        require(!verifiers[account], "Already verifier");

        verifiers[account] = true;
        emit VerifierAdded(account);
    }

    function removeOperator(address account) external onlyAdmin {
        require(operators[account], "Not operator");

        operators[account] = false;
        emit OperatorRemoved(account);
    }

    function removeVerifier(address account) external onlyAdmin {
        require(verifiers[account], "Not verifier");

        verifiers[account] = false;
        emit VerifierRemoved(account);
    }

    // ATTRACTION MANAGEMENT

    function createAttraction(string calldata name) external onlyAdmin {
        require(bytes(name).length > 0, "Name required");

        uint256 attractionId = nextAttractionId;

        attractions[attractionId] = Attraction({
            id: attractionId,
            name: name,
            active: true
        });

        nextAttractionId++;

        emit AttractionCreated(attractionId, name);
    }

    function deactivateAttraction(uint256 attractionId) external onlyAdmin {
        require(attractions[attractionId].id != 0, "Attraction not found");
        require(attractions[attractionId].active, "Already inactive");

        attractions[attractionId].active = false;

        emit AttractionDeactivated(attractionId);
    }

    // TIME SLOT MANAGEMENT

    function createSlot(
        uint256 attractionId,
        uint256 startTime,
        uint256 endTime,
        uint256 capacity
    ) external onlyOperator {
        require(attractions[attractionId].id != 0, "Attraction not found");
        require(attractions[attractionId].active, "Attraction inactive");
        require(startTime > block.timestamp, "Invalid start time");
        require(endTime > startTime, "Invalid end time");
        require(capacity > 0, "Invalid capacity");

        uint256 slotId = nextSlotId;

        timeSlots[slotId] = TimeSlot({
            id: slotId,
            attractionId: attractionId,
            startTime: startTime,
            endTime: endTime,
            capacity: capacity,
            ticketsIssued: 0,
            active: true
        });

        nextSlotId++;

        emit SlotCreated(slotId, attractionId);
    }

    function deactivateSlot(uint256 slotId) external onlyOperator {
        require(timeSlots[slotId].id != 0, "Slot not found");
        require(timeSlots[slotId].active, "Already inactive");

        timeSlots[slotId].active = false;

        emit SlotDeactivated(slotId);
    }

    // TICKET ISSUANCE

    function issueTicket(
        uint256 slotId,
        address visitor
    ) external onlyOperator {
        TimeSlot storage slot = timeSlots[slotId];

        require(slot.id != 0, "Slot not found");
        require(slot.active, "Slot inactive");
        require(attractions[slot.attractionId].active, "Attraction inactive");
        require(block.timestamp < slot.startTime, "Booking closed");
        require(slot.ticketsIssued < slot.capacity, "Slot full");
        require(visitor != address(0), "Invalid visitor");

        uint256 ticketId = nextTicketId;

        tickets[ticketId] = Ticket({
            id: ticketId,
            slotId: slotId,
            owner: visitor,
            status: TicketStatus.Active
        });

        slot.ticketsIssued++;
        nextTicketId++;

        emit TicketIssued(ticketId, visitor);
    }

    // TICKET VALIDATION

    function validateTicket(uint256 ticketId) external onlyVerifier {
        Ticket storage ticket = tickets[ticketId];

        require(ticket.id != 0, "Ticket not found");
        require(ticket.status == TicketStatus.Active, "Ticket not active");

        TimeSlot storage slot = timeSlots[ticket.slotId];

        require(slot.active, "Slot inactive");
        require(
            attractions[slot.attractionId].active,
            "Attraction inactive"
        );
        require(block.timestamp >= slot.startTime, "Too early");
        require(block.timestamp <= slot.endTime, "Slot expired");

        ticket.status = TicketStatus.Used;

        emit TicketValidated(ticketId);
    }

    // TICKET CANCELLATION

    function cancelTicket(uint256 ticketId) external onlyOperator {
        Ticket storage ticket = tickets[ticketId];

        require(ticket.id != 0, "Ticket not found");
        require(ticket.status == TicketStatus.Active, "Ticket not active");

        TimeSlot storage slot = timeSlots[ticket.slotId];

        require(
            block.timestamp < slot.startTime,
            "Cancellation period ended"
        );

        ticket.status = TicketStatus.Cancelled;
        slot.ticketsIssued--;

        emit TicketCancelled(ticketId);
    }

    // TICKET TRANSFER

    function transferTicket(
        uint256 ticketId,
        address newHolder
    ) external {
        Ticket storage ticket = tickets[ticketId];

        require(ticket.id != 0, "Ticket not found");
        require(ticket.owner == msg.sender, "Not ticket owner");
        require(ticket.status == TicketStatus.Active, "Ticket not active");
        require(newHolder != address(0), "Invalid address");
        require(newHolder != msg.sender, "Same owner");

        TimeSlot storage slot = timeSlots[ticket.slotId];

        require(slot.active, "Slot inactive");
        require(attractions[slot.attractionId].active, "Attraction inactive");
        require(block.timestamp < slot.startTime, "Transfer period ended");

        ticket.owner = newHolder;

        emit TicketTransferred(ticketId, newHolder);
    }

    // TICKET EXPIRATION

    function expireTicket(uint256 ticketId) external onlyOperator {
        Ticket storage ticket = tickets[ticketId];

        require(ticket.id != 0, "Ticket not found");
        require(ticket.status == TicketStatus.Active, "Ticket not active");

        TimeSlot storage slot = timeSlots[ticket.slotId];

        require(block.timestamp > slot.endTime, "Slot not ended");

        ticket.status = TicketStatus.Expired;
        slot.ticketsIssued--;

        emit TicketExpired(ticketId);
    }

    // READ FUNCTIONS

    function getAttraction(
        uint256 attractionId
    ) external view returns (Attraction memory) {
        require(attractions[attractionId].id != 0, "Attraction not found");

        return attractions[attractionId];
    }

    function getSlot(
        uint256 slotId
    ) external view returns (TimeSlot memory) {
        require(timeSlots[slotId].id != 0, "Slot not found");

        return timeSlots[slotId];
    }

    function getTicket(
        uint256 ticketId
    ) external view returns (Ticket memory) {
        require(tickets[ticketId].id != 0, "Ticket not found");

        return tickets[ticketId];
    }
}