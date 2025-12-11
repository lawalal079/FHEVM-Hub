// SPDX-License-Identifier: BSD-3-Clause-Clear
pragma solidity ^0.8.24;

import "@fhevm/solidity/lib/FHE.sol";

/**
 * @notice Demonstrates Input Proof Validation.
 * @dev Input proofs are ZK proofs that validate encrypted inputs were created correctly.
 *      The proof ensures the ciphertext encrypts a value the user knows.
 * 
 * KEY CONCEPTS:
 * - externalEuintX: Type for encrypted values coming from outside the contract
 * - bytes calldata proof: The ZK proof validating the encrypted input
 * - FHE.fromExternal(): Validates the proof and converts to internal euintX
 * 
 * PITFALL: Always use fromExternal() for user inputs - never trust raw handles.
 * ANTI-PATTERN: Accepting euintX directly without proof validation is INSECURE.
 */
contract InputProof {
    euint32 private storedValue;
    euint8 private storedSmall;
    
    event ValueStored(address indexed user);
    event ProofValidated(address indexed user, bool success);

    /**
     * @notice Store a value with proof validation.
     * @dev The proof is validated inside FHE.fromExternal().
     *      If the proof is invalid, the transaction will revert.
     * @param encryptedValue The encrypted value from the user
     * @param proof The ZK proof validating the encryption
     */
    function storeWithProof(externalEuint32 encryptedValue, bytes calldata proof) public {
        // fromExternal validates the proof and converts to euint32
        // This is the ONLY correct way to accept encrypted user input
        storedValue = FHE.fromExternal(encryptedValue, proof);
        FHE.allowThis(storedValue);
        FHE.allow(storedValue, msg.sender);
        
        emit ValueStored(msg.sender);
    }

    /**
     * @notice Store a smaller value (euint8) with proof.
     * @dev Different encrypted types need matching externalEuintX types.
     */
    function storeSmallValue(externalEuint8 encryptedValue, bytes calldata proof) public {
        storedSmall = FHE.fromExternal(encryptedValue, proof);
        FHE.allowThis(storedSmall);
        FHE.allow(storedSmall, msg.sender);
    }

    /**
     * @notice Perform computation on validated inputs.
     * @dev Both inputs must be validated via fromExternal before computation.
     * @return The encrypted sum of both inputs
     */
    function addWithProofs(
        externalEuint32 a, bytes calldata proofA,
        externalEuint32 b, bytes calldata proofB
    ) public returns (euint32) {
        // Validate both inputs
        euint32 validA = FHE.fromExternal(a, proofA);
        euint32 validB = FHE.fromExternal(b, proofB);
        
        // Perform computation on validated values
        euint32 result = FHE.add(validA, validB);
        
        // Allow caller to access result
        FHE.allowThis(result);
        FHE.allow(result, msg.sender);
        
        return result;
    }

    /**
     * @notice Example showing the WRONG way (commented out).
     * @dev NEVER do this - accepting euint32 directly bypasses proof validation!
     */
    // function INSECURE_store(euint32 value) public {
    //     // BAD: No proof validation! Attacker could pass arbitrary handle.
    //     storedValue = value;
    // }

    /**
     * @notice Get the stored value handle.
     */
    function getStoredValue() public view returns (euint32) {
        return storedValue;
    }
}
