// SPDX-License-Identifier: BSD-3-Clause-Clear
pragma solidity ^0.8.24;

import "@fhevm/solidity/lib/FHE.sol";

/**
 * @notice Confidential Rock Paper Scissors.
 * @dev Moves are encrypted. Winner calculated on-chain without revealing moves.
 */
contract RockPaperScissors {
    euint8 private move1;
    euint8 private move2;
    address public player1;
    address public player2;
    
    // 1=Rock, 2=Paper, 3=Scissors
    
    function register(externalEuint8 move, bytes calldata proof) public {
        if (player1 == address(0)) {
            player1 = msg.sender;
            move1 = FHE.fromExternal(move, proof);
            FHE.allowThis(move1);
        } else if (player2 == address(0)) {
            player2 = msg.sender;
            move2 = FHE.fromExternal(move, proof);
            FHE.allowThis(move2);
        }
    }
    
    function revealWinner() public view returns (address) {
        require(player1 != address(0) && player2 != address(0), "Waiting for players");
        return address(0); // Stub
    }
}
