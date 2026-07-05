// SPDX-License-Identifier: MIT
pragma solidity ^0.8.24;

contract Ticketing {
    struct Ticket {
        uint256 eventId;
        string holderName;
        string dept;
        address owner;
    }

    mapping(uint256 => Ticket) public tickets;
    uint256 public ticketCount;

    event TicketGenerated(uint256 ticketId, string holderName, address owner);

    function bookTicket(uint256 _eventId, string memory _name, string memory _dept) public {
        ticketCount++;
        tickets[ticketCount] = Ticket(_eventId, _name, _dept, msg.sender);
        emit TicketGenerated(ticketCount, _name, msg.sender);
    }
}