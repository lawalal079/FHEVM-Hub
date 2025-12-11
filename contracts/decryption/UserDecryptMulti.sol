// SPDX-License-Identifier: BSD-3-Clause-Clear
pragma solidity ^0.8.24;

import "@fhevm/solidity/lib/FHE.sol";

/**
 * @notice Demonstrates User Decryption of Multiple Values.
 * @dev This pattern allows a user to decrypt multiple encrypted values they own.
 *      The user must be granted access via FHE.allow() before they can re-encrypt.
 * 
 * PITFALL: Always call FHE.allow() for the user BEFORE returning handles.
 * ANTI-PATTERN: Never store decrypted values on-chain - use re-encryption instead.
 */
contract UserDecryptMulti {
    struct EncryptedPair {
        euint32 valueA;
        euint32 valueB;
    }

    mapping(address => EncryptedPair) private userPairs;

    /**
     * @notice Store two encrypted values for the caller.
     * @param a First encrypted value
     * @param proofA Proof for first value
     * @param b Second encrypted value  
     * @param proofB Proof for second value
     */
    function store(
        externalEuint32 a, bytes calldata proofA,
        externalEuint32 b, bytes calldata proofB
    ) public {
        euint32 encA = FHE.fromExternal(a, proofA);
        euint32 encB = FHE.fromExternal(b, proofB);
        
        // Store the values
        userPairs[msg.sender].valueA = encA;
        userPairs[msg.sender].valueB = encB;
        
        // Allow contract to use these values
        FHE.allowThis(encA);
        FHE.allowThis(encB);
        
        // Allow the user to re-encrypt (decrypt) their own values
        FHE.allow(encA, msg.sender);
        FHE.allow(encB, msg.sender);
    }

    /**
     * @notice Get both encrypted values for re-encryption by the user.
     * @dev The caller must have been granted access via FHE.allow().
     * @return valueA First encrypted handle
     * @return valueB Second encrypted handle
     */
    function getMyValues() public view returns (euint32 valueA, euint32 valueB) {
        return (userPairs[msg.sender].valueA, userPairs[msg.sender].valueB);
    }

    /**
     * @notice Grant transient access to another address for this transaction.
     * @dev Useful for composability - allowing another contract to use values temporarily.
     */
    function shareTransient(address recipient) public {
        FHE.allowTransient(userPairs[msg.sender].valueA, recipient);
        FHE.allowTransient(userPairs[msg.sender].valueB, recipient);
    }
}
