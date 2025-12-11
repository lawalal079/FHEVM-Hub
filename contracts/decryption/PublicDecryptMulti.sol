// SPDX-License-Identifier: BSD-3-Clause-Clear
pragma solidity ^0.8.24;

import "@fhevm/solidity/lib/FHE.sol";

/**
 * @notice Demonstrates Public Decryption of Multiple Values.
 * @dev WARNING: makePubliclyDecryptable() reveals values to EVERYONE on-chain.
 *      Only use this for values that are meant to be public (e.g., auction results).
 * 
 * PITFALL: Once a value is publicly decryptable, it cannot be made private again.
 * ANTI-PATTERN: Never make sensitive user data publicly decryptable.
 */
contract PublicDecryptMulti {
    euint32 private valueA;
    euint32 private valueB;
    euint32 private valueC;
    
    bool public revealed;
    address public owner;

    constructor() {
        owner = msg.sender;
        // Initialize with encrypted zeros
        valueA = FHE.asEuint32(0);
        valueB = FHE.asEuint32(0);
        valueC = FHE.asEuint32(0);
        FHE.allowThis(valueA);
        FHE.allowThis(valueB);
        FHE.allowThis(valueC);
    }

    modifier onlyOwner() {
        require(msg.sender == owner, "Not owner");
        _;
    }

    /**
     * @notice Store three encrypted values.
     */
    function storeValues(
        externalEuint32 a, bytes calldata proofA,
        externalEuint32 b, bytes calldata proofB,
        externalEuint32 c, bytes calldata proofC
    ) public onlyOwner {
        require(!revealed, "Already revealed");
        
        valueA = FHE.fromExternal(a, proofA);
        valueB = FHE.fromExternal(b, proofB);
        valueC = FHE.fromExternal(c, proofC);
        
        FHE.allowThis(valueA);
        FHE.allowThis(valueB);
        FHE.allowThis(valueC);
    }

    /**
     * @notice Make all values publicly decryptable.
     * @dev After calling this, anyone can request decryption via the Gateway.
     *      The actual decrypted values are obtained off-chain through the Gateway/relayer.
     */
    function revealAll() public onlyOwner {
        require(!revealed, "Already revealed");
        revealed = true;
        
        // Mark all values as publicly decryptable
        FHE.makePubliclyDecryptable(valueA);
        FHE.makePubliclyDecryptable(valueB);
        FHE.makePubliclyDecryptable(valueC);
    }

    /**
     * @notice Get handles for all values (for off-chain decryption request).
     * @return a Handle for valueA
     * @return b Handle for valueB
     * @return c Handle for valueC
     */
    function getHandles() public view returns (euint32 a, euint32 b, euint32 c) {
        require(revealed, "Not yet revealed");
        return (valueA, valueB, valueC);
    }

    /**
     * @notice Check if a specific value is publicly decryptable.
     */
    function isValueADecryptable() public view returns (bool) {
        return FHE.isPubliclyDecryptable(valueA);
    }
}
