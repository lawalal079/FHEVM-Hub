// SPDX-License-Identifier: BSD-3-Clause-Clear
pragma solidity ^0.8.24;

import "@fhevm/solidity/lib/FHE.sol";

/**
 * @notice Confidential Voting (Ballot DAO).
 */
contract ConfidentialVoting {
    address public admin;
    bool public votingEnded;
    
    euint32 private encryptedYesTotal;
    euint32 private encryptedNoTotal;

    mapping(address => bool) public hasVoted;

    constructor() {
        admin = msg.sender;
        encryptedYesTotal = FHE.asEuint32(0);
        encryptedNoTotal = FHE.asEuint32(0);
        FHE.allowThis(encryptedYesTotal);
        FHE.allowThis(encryptedNoTotal);
    }

    function vote(externalEuint32 encryptedVote, bytes calldata proof) public {
        require(!votingEnded, "Voting ended");
        require(!hasVoted[msg.sender], "Already voted");

        euint32 userVote = FHE.fromExternal(encryptedVote, proof);
        FHE.allowThis(userVote);
        
        encryptedYesTotal = FHE.add(encryptedYesTotal, userVote);
        
        hasVoted[msg.sender] = true;
    }

    function endVoting() public {
        require(msg.sender == admin, "Not admin");
        votingEnded = true;
    }

    function revealResult() public returns (euint32 yes, euint32 no) {
        require(votingEnded, "Voting not ended");
        FHE.makePubliclyDecryptable(encryptedYesTotal);
        FHE.makePubliclyDecryptable(encryptedNoTotal);
        return (encryptedYesTotal, encryptedNoTotal);
    }
}
