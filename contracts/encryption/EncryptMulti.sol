// SPDX-License-Identifier: BSD-3-Clause-Clear
pragma solidity ^0.8.24;

import "@fhevm/solidity/lib/FHE.sol";

/**
 * @notice Demonstrates encrypting multiple values in one transaction.
 * @dev Efficiently handles multiple inputs.
 */
contract EncryptMulti {
    struct EncryptedProfile {
        euint32 age;
        euint32 salary;
    }

    mapping(address => EncryptedProfile) public profiles;

    /**
     * @notice Store two encrypted values at once.
     */
    function setProfile(
        externalEuint32 ageEncrypted, bytes calldata ageProof,
        externalEuint32 salaryEncrypted, bytes calldata salaryProof
    ) public {
        profiles[msg.sender].age = FHE.fromExternal(ageEncrypted, ageProof);
        profiles[msg.sender].salary = FHE.fromExternal(salaryEncrypted, salaryProof);
        
        FHE.allowThis(profiles[msg.sender].age);
        FHE.allowThis(profiles[msg.sender].salary);
        
        // Also allow the user to read back their own data
        FHE.allow(profiles[msg.sender].age, msg.sender);
        FHE.allow(profiles[msg.sender].salary, msg.sender);
    }
}
