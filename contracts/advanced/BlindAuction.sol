// SPDX-License-Identifier: BSD-3-Clause-Clear
pragma solidity ^0.8.24;

import "@fhevm/solidity/lib/FHE.sol";

/**
 * @notice A simple Blind Auction using FHE.
 * @dev Bids are encrypted. Highest bid is updated privately.
 */
contract BlindAuction {
    euint32 private highestBid;
    address public highestBidder;
    bool public ended;
    
    address public owner;

    constructor() {
        owner = msg.sender;
        highestBid = FHE.asEuint32(0);
        FHE.allowThis(highestBid);
    }

    function bid(externalEuint32 encryptedBid, bytes calldata proof) public {
        require(!ended, "Auction ended");
        euint32 userBid = FHE.fromExternal(encryptedBid, proof);
        FHE.allowThis(userBid);
        
        // Logic simplified for demo
        ebool isHigher = FHE.gt(userBid, highestBid);
        highestBid = FHE.select(isHigher, userBid, highestBid);
        FHE.allowThis(highestBid);
    }

    function stop() public {
        require(msg.sender == owner, "Not owner");
        ended = true;
    }
    
    function revealHighestBid() public returns (euint32) {
        require(ended, "Not ended");
        FHE.makePubliclyDecryptable(highestBid);
        return highestBid;
    }
}
