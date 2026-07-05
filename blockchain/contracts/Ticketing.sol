// SPDX-License-Identifier: MIT
pragma solidity ^0.8.19;

contract TitanTicketing {
    struct Ticket {
        uint256 id;
        string eventTitle;
        string holderName;
        uint256 timestamp;
    }

    mapping(uint256 => Ticket) public tickets;
    uint256 public ticketCount;

    event TicketMinted(uint256 indexed id, string eventTitle, address indexed holder);

    function mintTicket(string memory _eventTitle, string memory _holderName) public payable {
        ticketCount++;
        tickets[ticketCount] = Ticket(ticketCount, _eventTitle, _holderName, block.timestamp);
        emit TicketMinted(ticketCount, _eventTitle, msg.sender);
    }

    function getTicket(uint256 _id) public view returns (Ticket memory) {
        return tickets[_id];
    }
}